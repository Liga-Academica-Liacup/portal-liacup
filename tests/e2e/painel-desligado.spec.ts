import { expect, test } from '@playwright/test'
import {
  ORIGEM_NAO_PUBLICADO,
  ORIGEM_NAO_PUBLICADO_R2_LIGADA,
  ORIGEM_PUBLICADO,
  ORIGEM_R2_LIGADA,
} from '../../playwright.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import {
  acoesDoBuild,
  camposDaAcao,
  chamarAcao,
  ENDERECOS_SEM_INTERRUPTOR,
  FORMAS_DE_CHAMAR,
  FRASES_DAS_ACOES as FRASES,
  SESSAO_INVENTADA,
} from '../acoes-do-painel'
import {
  ABAIXO_DE_EVENTOS,
  ABAIXO_DE_NOTICIAS,
  ABAIXO_DO_PROCESSO_SELETIVO,
  CODIGO_INVENTADO as CODIGO,
  conferirComoImagem,
  DO_PAINEL_COMO_IMAGEM,
  ENDERECOS_CURTOS,
  ENDERECOS_DO_PAINEL,
  FORMAS_DE_ABRIR as FORMAS,
  gemeo,
  lerResposta,
  NOMES,
  PORTA_PUBLICA_DO_EDITAL,
  problemasDosCabecalhos,
  tudoDe,
} from '../dois-enderecos'
import { abrirPedinte } from '../pedido-fora-do-navegador'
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
 * tests/painel/. Tudo aqui se pede no endereço do site; o do painel, com ele desligado, está em
 * painel-desligado-dois-enderecos.spec.ts. As duas listas vêm de tests/dois-enderecos.ts.
 *
 * As duas telas e as duas ações da recuperação da senha entraram na change recuperar-a-senha, 4.3, as
 * telas e as duas ações das notícias, na painel-de-noticias, 4.1, e as quatro que mudam a situação, com a
 * confirmação, na publicar-noticias, 4.1. As telas, a porta e as quatro ações do edital, na edital-como-arquivo, 4.1.
 * As duas confirmações e as três ações das inscrições, na estado-das-inscricoes, 4.1.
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

/**
 * A porta pública do edital também responde como um endereço que não existe: sem o painel, não há edital (change
 * edital-como-arquivo, Q3). Ligado, ela é do site, e por isso não está na lista dos dois lados.
 */
const ENDERECOS = [...ENDERECOS_DO_PAINEL, PORTA_PUBLICA_DO_EDITAL]

/* Um de cada vez: dois testes contam os pedidos ao serviço de contas, e um deles faz dois. */
test.describe.configure({ mode: 'default' })

const pedinte = abrirPedinte()

/** As páginas do painel, no endereço exato: a resposta de cada uma é fixada, e não só comparada. */
const PAGINA_DO_PAINEL =
  /^\/(painel|painel\/noticias|(painel\/)?(entrar|recuperar-senha|nova-senha|noticias\/(nova|[\da-f-]{36}(\/(publicar|tirar-do-ar|arquivar))?))|painel\/(noticias\/)?x\.(png|woff2)|(painel\/)?processo-seletivo\/(publicar|tirar-do-ar|descartar|arquivo\/[\da-f-]{36}|inscricoes\/(publicar|tirar-do-ar))|painel\/processo-seletivo|processo-seletivo\/edital\/[\da-f-]{36})(\?.*)?$/

/* Um caso por servidor: junto com o outro arquivo, os quatro chegaram a 25 dos 30 segundos de um caso. */
for (const { nome, origem, publicado } of SERVIDORES)
  test(`cada endereço do painel responde como um que não existe, ${nome}`, async ({ request }) => {
    const falhas: string[] = []
    const porStatus: Record<string, number> = {}
    let comparadas = 0
    let fixadas = 0
    let bytes = 0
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
      `painel desligado, ${nome}: endereços ${ENDERECOS.length} · formas ` +
        `${FORMAS.length} · respostas comparadas ${comparadas}, ${fixadas} com o status fixado · status ${JSON.stringify(porStatus)} · ` +
        `bytes ${bytes} · diferentes ${falhas.length}`
    )
    expect(falhas, falhas.join('\n')).toEqual([])
    expect(comparadas).toBe(ENDERECOS.length * FORMAS.length)
  })

test('um endereço do painel terminado como imagem responde como os outros dele, e nada o cita', async ({
  request,
}) => {
  const falhas: string[] = []
  let comparadas = 0
  for (const { origem } of SERVIDORES) {
    const conferido = await conferirComoImagem(request, origem)
    falhas.push(...conferido.falhas)
    comparadas += conferido.comparadas
  }
  console.log(
    `painel desligado, terminado como imagem: servidores ${SERVIDORES.length} · endereços ` +
      `${DO_PAINEL_COMO_IMAGEM.length} · respostas comparadas ${comparadas} · falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(comparadas).toBe(SERVIDORES.length * DO_PAINEL_COMO_IMAGEM.length * FORMAS.length)
})

/* O src/proxy.ts não roda nos terminados como imagem: aqui quem fecha é a primeira linha da própria porta (D5). */
test('a porta pública do edital terminada como imagem, onde o interruptor não roda: 404 sem corpo e sem cópia', async () => {
  let lidas = 0
  for (const { nome, origem } of SERVIDORES)
    for (const host of [new URL(origem).host, `painel.${new URL(origem).host}`])
      for (const fim of ['x.png', 'x.woff2']) {
        const url = `${origem}/processo-seletivo/edital/${fim}`
        const resposta = await pedinte.get(url, { headers: { host } })
        const lido = [
          resposta.status(),
          (await resposta.body()).length,
          resposta.headers()['cache-control'],
        ]
        expect(lido, `${nome} · ${host} · ${fim}`).toEqual([404, 0, 'private, no-store'])
        expect(await tudoDe(resposta), `${nome} · ${host} · ${fim}`).not.toMatch(/painel|supabase/i)
        lidas += 1
      }
  console.log(`porta do edital como imagem, painel desligado: respostas ${lidas} · abertas 0`)
  expect(lidas).toBe(SERVIDORES.length * 2 * 2)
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
        /* O curto não tem regra nenhuma no site: nem esta diferença ele tem. */
        if (ENDERECOS_CURTOS.includes(endereco) && doPainel.daReescrita !== 'nenhum')
          falhas.push(`${onde}: "${doPainel.daReescrita}" num endereço curto`)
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
const ACOES_CONHECIDAS = [
  'arquivarEvento',
  'arquivarNoticia',
  'criarEvento',
  'criarNoticia',
  'descartarEdital',
  'entrar',
  'enviarEdital',
  'pedirLink',
  'publicarEdital',
  'publicarEvento',
  'publicarInscricoes',
  'publicarNoticia',
  'restaurarEvento',
  'restaurarNoticia',
  'sair',
  'salvarEvento',
  'salvarInscricoes',
  'salvarNoticia',
  'tirarEditalDoAr',
  'tirarEventoDoAr',
  'tirarInscricoesDoAr',
  'tirarNoticiaDoAr',
  'trocarSenha',
]

/*
 * O QUE FARIA CADA AÇÃO AGIR, para o "com efeito 0" provar algo (painel-de-noticias, 4.1):
 *   - os campos de todas, na forma certa: errados, a ação pararia neles, sem pedir nada;
 *   - um cookie com a forma de uma sessão: sem ele, "Sair" e as dezenove do conteúdo parariam na guarda sem
 *     perguntar ao serviço de contas, e a contagem de pedidos seria 0 com o painel aberto;
 *   - as telas que as conhecem, entre os endereços: em outra, o Next não acha a ação.
 */
const CAMPOS = {
  email: 'ninguem@example.com',
  senha: 'uma frase de teste',
  codigo: CODIGO,
}
const COM_SESSAO = { Cookie: `__Host-liacup-painel=${SESSAO_INVENTADA}` }
const TELAS_COM_ACAO = [
  '/painel',
  '/painel/entrar',
  '/painel/recuperar-senha',
  `/painel/nova-senha?codigo=${CODIGO}`,
  ...ABAIXO_DE_NOTICIAS.map((endereco) => `/painel${endereco}`),
  ...ABAIXO_DE_EVENTOS.map((endereco) => `/painel${endereco}`),
  '/painel/processo-seletivo',
  ...ABAIXO_DO_PROCESSO_SELETIVO.map((endereco) => `/painel${endereco}`),
  '/entrar',
  '/recuperar-senha',
  `/nova-senha?codigo=${CODIGO}`,
  ...ABAIXO_DE_NOTICIAS,
  ...ABAIXO_DE_EVENTOS,
  ...ABAIXO_DO_PROCESSO_SELETIVO,
  ...DO_PAINEL_COMO_IMAGEM,
]

/* Um caso por servidor e por forma de chamar: com as três ações das inscrições, os quatro juntos passavam do tempo de um caso. */
for (const { nome, origem } of SERVIDORES)
  for (const forma of FORMAS_DE_CHAMAR)
    test(`nenhuma ação do painel acontece, em endereço nenhum, ${nome}, ${forma}`, async ({
      request,
    }) => {
      const acoes = acoesDoBuild(process.cwd())
      const nomes = acoes.map(({ nome }) => nome)
      const enderecos = ['/', '/sobre', ...TELAS_COM_ACAO, ...ENDERECOS_SEM_INTERRUPTOR]
      const { contas: antes } = await lerBancoFalso()
      const falhas: string[] = []
      let chamadas = 0
      for (const acao of acoes)
        for (const endereco of enderecos) {
          const onde = `${nome} · ${acao.nome} em ${endereco}, ${forma}`
          const url = origem + endereco
          const campos = camposDaAcao(acao.nome, CAMPOS)
          const resposta = await chamarAcao(request, url, acao, forma, campos, COM_SESSAO)
          const cabecalhos = resposta.headers()
          const corpo = await resposta.text()
          chamadas += 1
          if (cabecalhos['set-cookie']) falhas.push(`${onde}: gravou cookie`)
          for (const nomeDoDestino of ['location', 'x-action-redirect'])
            /* O 307 do site não publicado é para `/`; o da ação que entra, para `/;push`. */
            if (/painel|entrar|;/.test(cabecalhos[nomeDoDestino] ?? ''))
              falhas.push(`${onde}: levou ao painel`)
          /* O estado que a ação devolve à tela, e as frases que a tela escreve com ele. */
          if (/"(situacao|erros?|aviso)":/.test(corpo) || FRASES.some((f) => corpo.includes(f)))
            falhas.push(`${onde}: a ação respondeu`)
        }
      /* O e-mail do link sai depois da resposta: a folga é para um pedido atrasado ser contado. */
      await new Promise((pronto) => setTimeout(pronto, 1000))
      const { contas: depois } = await lerBancoFalso()
      console.log(
        `painel desligado, ${nome}, ${forma}: ações ${acoes.length} (${nomes.join(', ')}) · ` +
          `endereços ${enderecos.length} · chamadas ${chamadas} · ` +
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

/* Mora aqui, e não com os outros do endereço do painel, porque o contador do banco falso é um só. Um caso por
   servidor e por nome do painel: com as telas e as ações do edital e das inscrições, juntos eles encostavam no tempo de um caso. */
for (const { nome, origem } of SERVIDORES)
  for (const host of NOMES.painel(new URL(origem).port))
    test(`no endereço do painel, outro método recebe 404 sem corpo, e nenhuma ação acontece, ${nome}, ${host}`, async () => {
      const acoes = acoesDoBuild(process.cwd())
      const enderecos = ['/', '/sobre', ...TELAS_COM_ACAO]
      const { contas: antes } = await lerBancoFalso()
      const falhas: string[] = []
      let chamadas = 0
      let outros = 0
      const conferir = async (onde: string, resposta: Awaited<ReturnType<typeof pedinte.get>>) => {
        const corpo = await resposta.body()
        if (resposta.status() !== 404) falhas.push(`${onde}: ${resposta.status()}`)
        if (corpo.length > 0) falhas.push(`${onde}: ${corpo.length} bytes de corpo`)
        for (const nome of ['location', 'x-action-redirect', 'set-cookie'])
          if (nome in resposta.headers()) falhas.push(`${onde}: trouxe ${nome}`)
        if (/painel/i.test(await tudoDe(resposta))) falhas.push(`${onde}: fala de painel`)
        for (const problema of problemasDosCabecalhos(resposta)) falhas.push(`${onde}: ${problema}`)
      }
      for (const endereco of enderecos) {
        for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS']) {
          const resposta = await pedinte.fetch(origem + endereco, { method, headers: { host } })
          await conferir(`${nome} · ${method} ${host}${endereco}`, resposta)
          outros += 1
        }
        for (const acao of acoes)
          for (const forma of FORMAS_DE_CHAMAR) {
            const headers = { host, Origin: `http://${host}`, ...COM_SESSAO }
            await conferir(
              `${nome} · ${acao.nome} em ${host}${endereco}, ${forma}`,
              await chamarAcao(
                pedinte,
                origem + endereco,
                acao,
                forma,
                camposDaAcao(acao.nome, CAMPOS),
                headers
              )
            )
            chamadas += 1
          }
      }
      /* O e-mail do link sai depois da resposta: a folga é para um pedido atrasado ser contado. */
      await new Promise((pronto) => setTimeout(pronto, 1000))
      const { contas: depois } = await lerBancoFalso()
      console.log(
        `painel desligado, no endereço dele, ${nome}, ${host}: ações ${acoes.length} · chamadas ${chamadas} · outros ` +
          `pedidos ${outros} · pedidos ao serviço de contas ${depois - antes} · falhas ${falhas.length}`
      )
      expect(falhas, falhas.join('\n')).toEqual([])
      expect(depois - antes, 'pedidos ao serviço de contas').toBe(0)
      expect(acoes.length).toBeGreaterThanOrEqual(4)
    })

/*
 * O mesmo endereço do painel, onde o interruptor não roda. Aqui a resposta é a página não encontrada, e
 * não o 404 sem corpo do caso de cima: por isso um caso à parte, que confere só o efeito.
 */
test('no endereço do painel, onde o interruptor não roda, nenhuma ação acontece', async () => {
  const acoes = acoesDoBuild(process.cwd())
  const { contas: antes } = await lerBancoFalso()
  const falhas: string[] = []
  const status: Record<string, number> = {}
  let chamadas = 0
  for (const { nome, origem } of SERVIDORES)
    /* Em minúsculas: com maiúsculas no nome, quem recusa é a conferência de origem do Next. */
    for (const host of NOMES.painel(new URL(origem).port).map((h) => h.toLowerCase()))
      for (const endereco of ENDERECOS_SEM_INTERRUPTOR)
        for (const acao of acoes)
          for (const forma of FORMAS_DE_CHAMAR) {
            /* Com um defeito, cada chamada demora: dez falhas já dizem qual é. */
            if (falhas.length >= 10) continue
            const onde = `${nome} · ${acao.nome} em ${host}${endereco}, ${forma}`
            const headers = { host, Origin: `http://${host}`, ...COM_SESSAO }
            const url = origem + endereco
            const campos = camposDaAcao(acao.nome, CAMPOS)
            const resposta = await chamarAcao(pedinte, url, acao, forma, campos, headers)
            const corpo = await resposta.text()
            chamadas += 1
            status[resposta.status()] = (status[resposta.status()] ?? 0) + 1
            for (const cabecalho of ['set-cookie', 'location', 'x-action-redirect'])
              if (cabecalho in resposta.headers()) falhas.push(`${onde}: trouxe ${cabecalho}`)
            if (/"(situacao|erros?|aviso)":/.test(corpo) || FRASES.some((f) => corpo.includes(f)))
              falhas.push(`${onde}: a ação respondeu`)
          }
  /* O e-mail do link sai depois da resposta: a folga é para um pedido atrasado ser contado. */
  await new Promise((pronto) => setTimeout(pronto, 1000))
  const { contas: depois } = await lerBancoFalso()
  console.log(
    `painel desligado, sem o interruptor: ações ${acoes.length} · endereços ` +
      `${ENDERECOS_SEM_INTERRUPTOR.length} · chamadas ${chamadas} · status ${JSON.stringify(status)} · ` +
      `pedidos ao serviço de contas ${depois - antes} · com efeito ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(depois - antes, 'pedidos ao serviço de contas').toBe(0)
  expect(acoes.length).toBeGreaterThanOrEqual(4)
  /* Servidores, 3 nomes, endereços, ações e formas. */
  expect(chamadas).toBe(
    SERVIDORES.length *
      3 *
      ENDERECOS_SEM_INTERRUPTOR.length *
      acoes.length *
      FORMAS_DE_CHAMAR.length
  )
})
