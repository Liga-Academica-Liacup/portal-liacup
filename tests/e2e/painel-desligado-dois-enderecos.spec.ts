import { expect, test } from '@playwright/test'
import {
  ORIGEM_NAO_PUBLICADO,
  ORIGEM_NAO_PUBLICADO_R2_LIGADA,
  ORIGEM_PUBLICADO,
  ORIGEM_R2_LIGADA,
} from '../../playwright.config'
import {
  CABECALHOS_DO_PAINEL,
  ENDERECOS_DO_PAINEL,
  ENDERECOS_SO_DO_SITE,
  FORMAS_DE_ABRIR,
  lerResposta,
  MARCA_DO_PAINEL,
  NOMES,
  problemasDosCabecalhos,
  tudoDe,
} from '../dois-enderecos'
import { abrirPedinte } from '../pedido-fora-do-navegador'
import { TITULO_DA_404 } from './nao-encontrada'

/*
 * O PAINEL DESLIGADO, PELOS DOIS ENDEREÇOS (change painel-em-subdominio, D2 e D9; spec
 * publicacao-do-site), nos quatro servidores. É o que vale em produção enquanto o painel não for
 * ligado.
 *
 *   1. no endereço do painel, abrir qualquer coisa leva à raiz do site, e a resposta não diz que há um
 *      painel nem repete o caminho pedido;
 *   2. a barra a mais se resolve antes, com o 308 do próprio Next (Q6);
 *   3. outro método, inclusive o de cada ação, recebe 404 sem corpo, e nada acontece: este teste está
 *      em painel-desligado.spec.ts, com o outro que conta os pedidos ao serviço de contas;
 *   4. todo outro nome, também o parecido, é o site.
 *
 * Os pedidos vão a esta máquina, com o `Host` de cada nome (tests/pedido-fora-do-navegador.ts).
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
const O_SITE = 'https://liacup.com.br/'
const TODOS = ['/', '/robots.txt', ...ENDERECOS_DO_PAINEL, ...ENDERECOS_SO_DO_SITE]
/** O Next tira a barra do fim, e a dobrada, antes de o src/proxy.ts rodar. */
const temBarraAMais = (endereco: string) => /\/\/|.\/(\?|$)/.test(endereco)
const DIRETOS = TODOS.filter((endereco) => !temBarraAMais(endereco))
const COM_BARRA = TODOS.filter(temBarraAMais)

const pedinte = abrirPedinte()
const portaDe = (origem: string) => new URL(origem).port

/** Tudo o que a lista tem de errado, ou nada. */
const semFalhas = (falhas: string[]) => expect(falhas, falhas.join('\n')).toEqual([])

/** Os servidores e os nomes do painel, todos ao mesmo tempo. */
const emTodos = (fazer: (servidor: (typeof SERVIDORES)[number], host: string) => Promise<void>) =>
  Promise.all(
    SERVIDORES.flatMap((servidor) =>
      NOMES.painel(portaDe(servidor.origem)).map((host) => fazer(servidor, host))
    )
  )

test('no endereço do painel, abrir qualquer coisa leva à raiz do site, e nada diz que há um painel', async () => {
  const falhas: string[] = []
  let respostas = 0
  const formas = [
    ...FORMAS_DE_ABRIR.map((forma) => ({ ...forma, method: 'GET' })),
    { nome: 'só os cabeçalhos', headers: {}, method: 'HEAD' },
  ]
  const pedirTudo = async ({ nome, origem }: (typeof SERVIDORES)[number], host: string) => {
    for (const endereco of DIRETOS)
      for (const { nome: forma, headers, method } of formas) {
        const onde = `${nome} · ${host}${endereco} · ${forma}`
        const resposta = await pedinte.fetch(origem + endereco, {
          method,
          headers: { ...headers, host },
        })
        respostas += 1
        const lido = `${resposta.status()} ${resposta.headers()['location']}`
        if (lido !== `307 ${O_SITE}`) falhas.push(`${onde}: ${lido}`)
        const tudo = await tudoDe(resposta)
        if (/painel/i.test(tudo)) falhas.push(`${onde}: a resposta fala de painel`)
        if (endereco !== '/' && tudo.includes(endereco))
          falhas.push(`${onde}: a resposta repete o caminho pedido`)
        if (resposta.headers()['set-cookie']) falhas.push(`${onde}: gravou cookie`)
        for (const problema of problemasDosCabecalhos(resposta)) falhas.push(`${onde}: ${problema}`)
      }
  }
  await emTodos(pedirTudo)
  console.log(
    `painel desligado, no endereço dele: servidores ${SERVIDORES.length} · nomes 3 · endereços ` +
      `${DIRETOS.length} · formas ${formas.length} · respostas ${respostas} · cabeçalhos em cada uma ` +
      `${CABECALHOS_DO_PAINEL.length} · falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(respostas).toBe(SERVIDORES.length * 3 * DIRETOS.length * formas.length)
})

test('com a barra a mais, dois desvios nesta ordem: 308 para o endereço sem ela, e 307 ao site', async () => {
  const falhas: string[] = []
  let pares = 0
  for (const { nome, origem } of SERVIDORES)
    for (const host of NOMES.painel(portaDe(origem)))
      for (const endereco of COM_BARRA) {
        const onde = `${nome} · ${host}${endereco}`
        const primeira = await pedinte.get(origem + endereco, { headers: { host } })
        const sem = endereco.replace(/^\/\//, '/').replace(/\/(\?|$)/, '$1')
        const destino = new URL(primeira.headers()['location'] ?? '', origem)
        const lido = `${primeira.status()} ${destino.pathname}${destino.search}`
        if (lido !== `308 ${sem}`) falhas.push(`${onde}: ${lido}, e não 308 ${sem}`)
        const segunda = await pedinte.get(origem + sem, { headers: { host } })
        const depois = `${segunda.status()} ${segunda.headers()['location']}`
        if (depois !== `307 ${O_SITE}`) falhas.push(`${onde}: depois, ${depois}`)
        pares += 1
      }
  console.log(
    `barra a mais: endereços ${COM_BARRA.length} (${COM_BARRA.join(' ')}) · pares de desvios ${pares} · ` +
      `falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(COM_BARRA).toContain('/painel/')
  expect(COM_BARRA).toContain('/entrar/')
})

test('todo outro nome é o site, também o parecido com o do painel e o que só diz ter vindo por ele', async () => {
  const falhas: string[] = []
  let comparadas = 0
  const pedidos = ['/', '/sobre', '/noticias', '/robots.txt', '/sitemap.xml', '/em-construcao']
  pedidos.push('/endereco-que-nao-existe', '/painel', '/painel/entrar', '/painel/nova-senha')
  pedidos.push('/entrar', '/recuperar-senha', '/nova-senha')
  for (const { nome, origem } of SERVIDORES) {
    const [oDaqui = '', ...outros] = NOMES.site(portaDe(origem))
    const jeitos: Record<string, string>[] = outros.map((host) => ({ host }))
    jeitos.push({ host: oDaqui, 'x-forwarded-host': 'painel.liacup.com.br' })
    for (const endereco of pedidos)
      for (const forma of FORMAS_DE_ABRIR) {
        const modelo = await lerResposta(pedinte, origem + endereco, {
          ...forma.headers,
          host: oDaqui,
        })
        for (const jeito of jeitos) {
          const lida = await lerResposta(pedinte, origem + endereco, { ...forma.headers, ...jeito })
          comparadas += 1
          if (JSON.stringify(lida) !== JSON.stringify(modelo))
            falhas.push(
              `${nome} · ${JSON.stringify(jeito)}${endereco} · ${forma.nome}: ${lida.status} ` +
                `${lida.destino}, e em ${oDaqui}, ${modelo.status} ${modelo.destino}`
            )
        }
      }
  }
  console.log(
    `nomes do site comparados com localhost: respostas ${comparadas} · falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(comparadas).toBe(SERVIDORES.length * pedidos.length * 2 * 8)
})

test('a página não encontrada do site não tem nada do painel, nem os cabeçalhos dele', async () => {
  const falhas: string[] = []
  let paginas = 0
  for (const { nome, origem, publicado } of SERVIDORES) {
    if (!publicado) continue
    for (const endereco of ['/endereco-que-nao-existe', '/x/y', '/sobre/x', '/PAINE']) {
      const onde = `${nome} · ${endereco}`
      const resposta = await pedinte.get(origem + endereco)
      const corpo = await resposta.text()
      paginas += 1
      if (resposta.status() !== 404) falhas.push(`${onde}: ${resposta.status()}`)
      if (!corpo.includes(TITULO_DA_404)) falhas.push(`${onde}: não é a página não encontrada`)
      for (const parte of ['<header', '<footer', 'href="/sobre"'])
        if (!corpo.includes(parte)) falhas.push(`${onde}: sem ${parte}`)
      const achado = /.{0,60}painel.{0,60}/i.exec(corpo)
      if (achado) falhas.push(`${onde}: fala de painel, em ${achado[0]}`)
      const { 'referrer-policy': referencia, 'cross-origin-opener-policy': janela } =
        resposta.headers()
      if (referencia !== 'strict-origin-when-cross-origin')
        falhas.push(`${onde}: Referrer-Policy ${referencia}`)
      if (janela !== undefined) falhas.push(`${onde}: Cross-Origin-Opener-Policy ${janela}`)
    }
  }
  console.log(`páginas não encontradas do site: ${paginas} · falhas ${falhas.length}`)
  semFalhas(falhas)
  expect(paginas).toBe(8)
})

/*
 * A MARCA DO PEDIDO INTERNO, MANDADA DE FORA (change enderecos-do-painel, D1; Portão 1). Ela só fecha: no
 * endereço do site, 404 sem corpo; no do painel, com ele desligado, o desvio de sempre. E não aparece
 * em resposta nenhuma. Com o painel ligado: tests/painel/dois-enderecos.painel.ts.
 */
test('a marca do painel, mandada de fora: 404 sem corpo no site, nada se abre, e ela não sai em resposta', async () => {
  const falhas: string[] = []
  const contagem = { marcadas: 0, semMarca: 0, comBarra: 0 }
  const enderecos = ['/', '/sobre', '/noticias', '/robots.txt', '/sitemap.xml', '/em-construcao']
  enderecos.push('/painel', '/painel/entrar', '/entrar', '/recuperar-senha', '/nova-senha')
  const pedirTudo = async ({ nome, origem }: (typeof SERVIDORES)[number]) => {
    const doSite = NOMES.site(portaDe(origem))
    for (const host of [...doSite, ...NOMES.painel(portaDe(origem))])
      for (const endereco of enderecos)
        for (const forma of FORMAS_DE_ABRIR) {
          const onde = `${nome} · ${host}${endereco} · ${forma.nome}`
          const ler = (marca: Record<string, string>) =>
            pedinte.get(origem + endereco, { headers: { ...forma.headers, ...marca, host } })
          const antes = await ler({})
          contagem.semMarca += 1
          if ((await tudoDe(antes)).toLowerCase().includes(MARCA_DO_PAINEL))
            falhas.push(`${onde}: a marca saiu na resposta`)
          for (const valor of ['1', '', 'qualquer']) {
            const resposta = await ler({ [MARCA_DO_PAINEL]: valor })
            contagem.marcadas += 1
            const tudo = await tudoDe(resposta)
            if (tudo.toLowerCase().includes(MARCA_DO_PAINEL))
              falhas.push(`${onde}, marca "${valor}": ela saiu na resposta`)
            const lido = [
              resposta.status(),
              resposta.headers()['location'],
              (await resposta.body()).length,
            ].join()
            const esperado = doSite.includes(host)
              ? '404,,0'
              : [307, O_SITE, (await antes.body()).length].join()
            if (lido !== esperado)
              falhas.push(`${onde}, marca "${valor}": ${lido}, e não ${esperado}`)
            if (!resposta.headers()['cache-control']?.includes('no-store'))
              falhas.push(`${onde}, marca "${valor}": pode ser guardada`)
          }
          /* A marca não deixa rastro: o pedido seguinte, sem ela, é o de sempre. */
          if ((await ler({})).status() !== antes.status()) falhas.push(`${onde}: mudou depois dela`)
        }
    /* Com a barra no fim, quem responde primeiro é o Next, com ou sem a marca. */
    for (const host of [`localhost:${portaDe(origem)}`, 'painel.liacup.com.br']) {
      const headers = { host, [MARCA_DO_PAINEL]: '1' }
      const resposta = await pedinte.get(`${origem}/entrar/`, { headers })
      const destino = new URL(resposta.headers()['location'] ?? '', origem).pathname
      contagem.comBarra += 1
      if (`${resposta.status()} ${destino}` !== '308 /entrar')
        falhas.push(`${nome} · ${host}/entrar/: ${resposta.status()} ${destino}`)
      if ((await tudoDe(resposta)).toLowerCase().includes(MARCA_DO_PAINEL))
        falhas.push(`${nome} · ${host}/entrar/: a marca saiu na resposta`)
    }
  }
  await Promise.all(SERVIDORES.map(pedirTudo))
  console.log(
    `a marca de fora, painel desligado: servidores ${SERVIDORES.length} · nomes 11 · endereços ` +
      `${enderecos.length} · respostas com ela ${contagem.marcadas} · sem ela ${contagem.semMarca} · ` +
      `com barra no fim ${contagem.comBarra} · falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(contagem.marcadas).toBe(SERVIDORES.length * 11 * enderecos.length * 2 * 3)
})
