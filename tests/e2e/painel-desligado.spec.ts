import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'
import {
  ORIGEM_NAO_PUBLICADO,
  ORIGEM_NAO_PUBLICADO_R2_LIGADA,
  ORIGEM_PUBLICADO,
  ORIGEM_R2_LIGADA,
} from '../../playwright.config'
import { MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO } from '../../src/features/entrada/conteudo'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { acoesDoBuild, chamarAcao, FORMAS_DE_CHAMAR } from '../acoes-do-painel'
import { ORIGEM_DO_BANCO_FALSO } from './banco-falso/constantes.mjs'
import { lerBancoFalso } from './r2-ligada'

/*
 * O PAINEL DESLIGADO, nos quatro servidores (change entrar-no-painel, D1 e D6; spec
 * publicacao-do-site, "O painel fica fora do ar até ser ligado").
 *
 *   1. cada endereço do painel responde igual a um que não existe, letra por letra, menos os dois
 *      cabeçalhos que o Next escreve ao mostrar outra página, que têm um teste só deles;
 *   2. nenhuma ação do painel acontece, em endereço nenhum: 0 pedidos ao serviço de contas, 0
 *      cookies, 0 idas ao painel. O identificador de cada ação vem do build;
 *   3. nenhuma página pública, nem o robots.txt nem o sitemap.xml, cita o painel.
 *
 * O painel ligado, e a prova de que o pedido montado aqui de fato chama a ação, estão em
 * tests/painel/.
 *
 * As duas telas e as duas ações da recuperação da senha entraram na change recuperar-a-senha, 4.3.
 */

const SERVIDORES = [
  { nome: '3000 publicado', origem: ORIGEM_PUBLICADO, publicado: true },
  { nome: '3001 não publicado', origem: ORIGEM_NAO_PUBLICADO, publicado: false },
  { nome: '3003 publicado, R2 ligada', origem: ORIGEM_R2_LIGADA, publicado: true },
  {
    nome: '3004 não publicado, R2 ligada',
    origem: ORIGEM_NAO_PUBLICADO_R2_LIGADA,
    publicado: false,
  },
]

/** Um código inventado, com a forma dos do link (src/features/entrada/regras.ts). */
const CODIGO = 'codigo-inventado-para-o-painel-desligado'

const ENDERECOS = [
  '/painel',
  '/painel/entrar',
  '/painel/entrar?x=1',
  '/painel/nao-existe',
  '/painel/entrar/abaixo',
  '/painel.html',
  '/painel.rsc',
  '/painel/entrar.html',
  '/painel/entrar.rsc',
  /* Com a barra no fim, e as formas codificadas: %61 é "a", %2F é "/", %65 é "e". */
  '/painel/',
  '/p%61inel',
  '/p%61inel/entrar',
  '/painel/%65ntrar',
  '/painel%2Fentrar',
  '//painel',
  /* As duas telas da recuperação da senha, nas mesmas formas: %72 é "r" e %6E é "n". */
  '/painel/recuperar-senha',
  '/painel/recuperar-senha/',
  '/painel/recuperar-senha/abaixo',
  '/painel/recuperar-senha.html',
  '/painel/recuperar-senha.rsc',
  '/painel/recuperar-senha.segments/_tree.segment.rsc',
  '/painel/%72ecuperar-senha',
  '/p%61inel/recuperar-senha',
  '/painel%2Frecuperar-senha',
  '/painel/nova-senha',
  `/painel/nova-senha?codigo=${CODIGO}`,
  '/painel/nova-senha?codigo=curto',
  `/painel/nova-senha/?codigo=${CODIGO}`,
  '/painel/nova-senha/abaixo',
  '/painel/nova-senha.html',
  `/painel/nova-senha.rsc?codigo=${CODIGO}`,
  '/painel/nova-senha.segments/_tree.segment.rsc',
  '/painel/%6Eova-senha',
  `/p%61inel/nova-senha?codigo=${CODIGO}`,
  '/painel%2Fnova-senha',
]
/** As páginas do painel, no endereço exato: a resposta de cada uma é fixada, e não só comparada. */
const PAGINA_DO_PAINEL = /^\/painel(\/(entrar|recuperar-senha|nova-senha))?(\?.*)?$/
/** O mesmo endereço com o nome de uma pasta que não existe, do mesmo tamanho. */
const gemeo = (endereco: string) => endereco.replace('inel', 'inex')

const FORMAS = [
  { nome: 'documento', headers: {} as Record<string, string> },
  { nome: 'troca de página', headers: { RSC: '1' } as Record<string, string> },
]

const DA_REESCRITA = ['x-middleware-rewrite', 'x-nextjs-rewritten-path']

/**
 * A resposta inteira, com o nome trocado e sem o que muda a cada pedido: a hora, o nonce e a chave
 * que o Next sorteia para o cabeçalho da página na troca de página.
 */
async function lerResposta(request: APIRequestContext, url: string, headers: object) {
  const resposta = await request.get(url, { maxRedirects: 0, headers: { ...headers } })
  const lidos = resposta.headersArray().map(({ name, value }) => [name.toLowerCase(), value])
  const cabecalhos = lidos
    .filter(([nome = '']) => nome !== 'date' && !DA_REESCRITA.includes(nome))
    .map(([nome, valor]) => `${nome}: ${valor}`)
    .sort()
  const texto = `${cabecalhos.join('\n')}\n\n${await resposta.text()}`
    .replace(/nonce(-|=\\?"|\\?":\\?")[\w+/=-]+/g, 'nonce')
    .replace(/"[\w-]{21}([vmh])"/g, '"sorteada-$1"')
    .replaceAll('inex', 'inel')
  const daReescrita = lidos
    .filter(([nome = '']) => DA_REESCRITA.includes(nome))
    .map(([nome, valor]) => `${nome}: ${valor}`)
  return {
    status: resposta.status(),
    destino: resposta.headers()['location'],
    texto,
    daReescrita: daReescrita.sort().join(' · ') || 'nenhum',
  }
}

test('cada endereço do painel responde como um que não existe, nos quatro servidores', async ({
  request,
}) => {
  const falhas: string[] = []
  const porStatus: Record<string, number> = {}
  let comparadas = 0
  let fixadas = 0
  let bytes = 0
  for (const { nome, origem, publicado } of SERVIDORES)
    for (const endereco of ENDERECOS)
      for (const forma of FORMAS) {
        const onde = `${nome} · ${endereco} · ${forma.nome}`
        const [doPainel, doGemeo] = await Promise.all([
          lerResposta(request, origem + endereco, forma.headers),
          lerResposta(request, origem + gemeo(endereco), forma.headers),
        ])
        comparadas += 1
        bytes += doPainel.texto.length
        porStatus[doPainel.status] = (porStatus[doPainel.status] ?? 0) + 1
        if (doPainel.status !== doGemeo.status)
          falhas.push(`${onde}: ${doPainel.status}, e o que não existe, ${doGemeo.status}`)
        else if (doPainel.texto !== doGemeo.texto) falhas.push(`${onde}: a resposta é outra`)
        if (PAGINA_DO_PAINEL.test(endereco)) {
          fixadas += 1
          const esperado = publicado ? '404 undefined' : '307 /'
          const lido = `${doPainel.status} ${doPainel.destino}`
          if (lido !== esperado) falhas.push(`${onde}: ${lido}, e não ${esperado}`)
        }
      }
  console.log(
    `painel desligado: servidores ${SERVIDORES.length} · endereços ${ENDERECOS.length} · formas ` +
      `${FORMAS.length} · respostas comparadas ${comparadas}, ${fixadas} com o status fixado · status ${JSON.stringify(porStatus)} · ` +
      `bytes ${bytes} · diferentes ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(comparadas).toBe(SERVIDORES.length * ENDERECOS.length * FORMAS.length)
})

/*
 * A DIFERENÇA QUE FICA, medida e fixada aqui. Ao mostrar outra página, o próprio Next escreve o
 * destino em dois cabeçalhos, depois do src/proxy.ts, e o código do portal não tem como tirá-los.
 * É o que já acontece com /noticias, com a R2 desligada. O destino é o caminho reservado, que não
 * diz de quem é. Este teste reprova outro destino, outro cabeçalho, a diferença com o site não
 * publicado, e um painel que se distinga de /noticias.
 */
const DESTINO_RESERVADO: Record<string, string> = {
  documento: 'x-middleware-rewrite: /_sem-pagina',
  'troca de página': 'x-middleware-rewrite: /_sem-pagina · x-nextjs-rewritten-path: /_sem-pagina',
}

test('o cabeçalho que o Next escreve ao mostrar o 404 não diz que o endereço é do painel', async ({
  request,
}) => {
  const falhas: string[] = []
  let comparadas = 0
  let comDestino = 0
  for (const { nome, origem, publicado } of SERVIDORES)
    for (const endereco of ENDERECOS)
      for (const forma of FORMAS) {
        const onde = `${nome} · ${endereco} · ${forma.nome}`
        const [doPainel, doGemeo] = await Promise.all([
          lerResposta(request, origem + endereco, forma.headers),
          lerResposta(request, origem + gemeo(endereco), forma.headers),
        ])
        comparadas += 1
        if (doPainel.daReescrita === doGemeo.daReescrita) continue
        comDestino += 1
        if (!publicado) falhas.push(`${onde}: "${doPainel.daReescrita}" com o site não publicado`)
        if (doPainel.daReescrita !== DESTINO_RESERVADO[forma.nome])
          falhas.push(`${onde}: "${doPainel.daReescrita}", e não o caminho reservado`)
        if (doGemeo.daReescrita !== 'nenhum')
          falhas.push(`${onde}: o endereço que não existe traz "${doGemeo.daReescrita}"`)
      }

  /* O outro endereço desligado, na 3000, onde a R2 não está no ar. */
  for (const forma of FORMAS) {
    const [doPainel, daR2] = await Promise.all([
      lerResposta(request, `${ORIGEM_PUBLICADO}/painel`, forma.headers),
      lerResposta(request, `${ORIGEM_PUBLICADO}/noticias`, forma.headers),
    ])
    if (doPainel.daReescrita !== daR2.daReescrita)
      falhas.push(`${forma.nome}: "${doPainel.daReescrita}", e /noticias, "${daR2.daReescrita}"`)
  }
  console.log(
    `cabeçalhos da reescrita: respostas comparadas ${comparadas} · com o caminho reservado ` +
      `${comDestino} · falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(comDestino, 'nenhuma resposta passou pelo caminho reservado').toBeGreaterThan(0)
})

/*
 * QUANTAS TRAVAS HÁ AQUI. O Next só acha uma ação no endereço de uma página que a usa, e as do painel
 * estão atrás do src/proxy.ts. Por isso este teste fica verde mesmo com a guarda tirada: para ver a
 * guarda sozinha, a ação tem de ser posta numa página pública. Foi assim que ele foi visto vermelho
 * (RP-12 da 4.3 da recuperar-a-senha). Quem cobra a guarda em cada ação é a AS-11
 * (tests/barreiras/acoes-e-rotas-com-guarda.test.mjs).
 */
const ACOES_CONHECIDAS = ['entrar', 'pedirLink', 'sair', 'trocarSenha']

test('nenhuma ação do painel acontece, em endereço nenhum, nos quatro servidores', async ({
  request,
}) => {
  const acoes = acoesDoBuild(process.cwd())
  const nomes = acoes.map(({ nome }) => nome)
  const enderecos = [
    '/',
    '/sobre',
    '/painel',
    '/painel/entrar',
    '/painel/recuperar-senha',
    `/painel/nova-senha?codigo=${CODIGO}`,
  ]
  /* Os campos de todas as ações, na forma certa: errados, a ação pararia neles, sem pedir nada. */
  const campos = { email: 'ninguem@example.com', senha: 'uma frase de teste', codigo: CODIGO }
  const frases = [MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO].flatMap((m) => Object.values(m))
  const { contas: antes } = await lerBancoFalso()
  const falhas: string[] = []
  let chamadas = 0
  for (const { nome, origem } of SERVIDORES)
    for (const acao of acoes)
      for (const endereco of enderecos)
        for (const forma of FORMAS_DE_CHAMAR) {
          const onde = `${nome} · ${acao.nome} em ${endereco}, ${forma}`
          const resposta = await chamarAcao(request, origem + endereco, acao, forma, campos)
          const cabecalhos = resposta.headers()
          const corpo = await resposta.text()
          chamadas += 1
          if (cabecalhos['set-cookie']) falhas.push(`${onde}: gravou cookie`)
          for (const nomeDoDestino of ['location', 'x-action-redirect'])
            if (cabecalhos[nomeDoDestino]?.includes('painel'))
              falhas.push(`${onde}: levou ao painel`)
          /* O estado que a ação devolve à tela, e as frases que a tela escreve com ele. */
          if (/"(situacao|erros?|aviso)":/.test(corpo) || frases.some((f) => corpo.includes(f)))
            falhas.push(`${onde}: a ação respondeu`)
        }
  /* O e-mail do link sai depois da resposta: a folga é para um pedido atrasado ser contado. */
  await new Promise((pronto) => setTimeout(pronto, 1000))
  const { contas: depois } = await lerBancoFalso()
  console.log(
    `painel desligado: servidores ${SERVIDORES.length} · ações ${acoes.length} (${nomes.join(', ')}) · ` +
      `endereços ${enderecos.length} · formas ${FORMAS_DE_CHAMAR.length} · chamadas ${chamadas} · ` +
      `pedidos ao serviço de contas ${depois - antes} · com efeito ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(depois - antes, 'pedidos ao serviço de contas').toBe(0)
  /* Ação nova reprova aqui até alguém conferir que os campos de cima a fariam agir. */
  expect([...nomes].sort(), 'as ações do build').toEqual(ACOES_CONHECIDAS)

  /* O que daria um falso 0: um pedido ao serviço de contas aparece na contagem. */
  await fetch(`${ORIGEM_DO_BANCO_FALSO}/auth/v1/token`, { method: 'POST' })
  await fetch(`${ORIGEM_DO_BANCO_FALSO}/rest/v1/rpc/contar_tentativa`, { method: 'POST' })
  expect((await lerBancoFalso()).contas - depois, 'a testemunha não conta').toBe(2)
})

test('nenhuma página pública, nem o robots.txt nem o sitemap.xml, cita o painel', async ({
  request,
}) => {
  const enderecos = [
    ...PAGINAS_PUBLICAS.map(({ endereco }) => endereco),
    '/robots.txt',
    '/sitemap.xml',
  ]
  const citam: string[] = []
  let lidas = 0
  let bytes = 0
  for (const { nome, origem } of SERVIDORES)
    for (const endereco of enderecos)
      for (const { nome: forma, headers } of FORMAS) {
        const corpo = await (await request.get(origem + endereco, { headers })).text()
        lidas += 1
        bytes += corpo.length
        if (corpo.includes('/painel')) citam.push(`${nome} · ${endereco} · ${forma}`)
      }
  console.log(
    `respostas públicas lidas: ${lidas} (${enderecos.length} endereços) · bytes ${bytes} · ` +
      `citam /painel: ${citam.length}`
  )
  expect(citam).toEqual([])
})
