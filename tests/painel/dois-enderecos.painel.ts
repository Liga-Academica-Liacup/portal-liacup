import { NO_AR, PREVIA } from '../../playwright.painel.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  CABECALHOS_DO_PAINEL,
  ENDERECOS_DO_PAINEL,
  ENDERECOS_SO_DO_SITE,
  FORMAS_DE_ABRIR,
  gemeo,
  lerResposta,
  NOMES,
  problemasDosCabecalhos,
} from '../dois-enderecos'
import { LINK_PARA_A_INICIAL, TITULO_DA_404 } from '../e2e/nao-encontrada'
import { esperarAssentar, medir } from '../e2e/refluxo'
import type { Resposta } from '../pedido-fora-do-navegador'
import {
  abrirEntrada,
  cookiesDaSessao,
  digitar,
  campoDaSenha,
  campoDoEmail,
  botaoDeEntrar,
  ENTRADA,
  esperarAVez,
  expect,
  NOME_DO_COOKIE,
  PAINEL,
  test,
} from './apoio'
import { PEDIDO, TROCA } from './apoio-da-recuperacao'
import { JANELAS, Medicao } from './medir-tela'

/*
 * OS DOIS LADOS DO MESMO SERVIDOR, COM O PAINEL NO AR (change painel-em-subdominio, D1, D2, D4 e D6;
 * spec publicacao-do-site). Desligado, eles estão em tests/e2e/painel-desligado-dois-enderecos.spec.ts,
 * com a mesma lista de endereços.
 */

const semFalhas = (falhas: string[]) => expect(falhas, falhas.join('\n')).toEqual([])
/** O que só a moldura do site tem: o rodapé, o menu e os links dele. */
const DA_MOLDURA = ['<footer', '<nav', 'href="/sobre"', 'href="/contato"']
/** O caminho reservado é o que o Next conta de um endereço fora do ar, como em /noticias desligada. */
const DA_REESCRITA = [
  'nenhum',
  'x-middleware-rewrite: /_sem-pagina',
  'x-middleware-rewrite: /_sem-pagina · x-nextjs-rewritten-path: /_sem-pagina',
]

test('no endereço do site, com o painel no ar, ele responde como o que não existe, e nada o cita', async ({
  pedinte,
}) => {
  const falhas: string[] = []
  let comparadas = 0
  const { origemDoSite, porta } = NO_AR
  const jeitos: Record<string, string>[] = NOMES.site(String(porta)).map((host) => ({ host }))
  jeitos.push({ 'x-forwarded-host': 'painel.liacup.com.br' })
  const comparar = async (jeito: Record<string, string>, endereco: string) => {
    for (const forma of FORMAS_DE_ABRIR) {
      const headers = { ...forma.headers, ...jeito }
      const [doPainel, doGemeo] = await Promise.all([
        lerResposta(pedinte, origemDoSite + endereco, headers),
        lerResposta(pedinte, origemDoSite + gemeo(endereco), headers),
      ])
      comparadas += 1
      const onde = `${Object.values(jeito)[0]}${endereco} · ${forma.nome}`
      if (doPainel.status !== doGemeo.status || ![404, 308].includes(doPainel.status))
        falhas.push(`${onde}: ${doPainel.status}, e o que não existe, ${doGemeo.status}`)
      else if (doPainel.texto !== doGemeo.texto) falhas.push(`${onde}: a resposta é outra`)
      if (!DA_REESCRITA.includes(doPainel.daReescrita))
        falhas.push(`${onde}: ${doPainel.daReescrita}`)
    }
  }
  for (const endereco of ENDERECOS_DO_PAINEL)
    await Promise.all(jeitos.map((jeito) => comparar(jeito, endereco)))

  let paginas = 0
  for (const endereco of [
    ...PAGINAS_PUBLICAS.map((pagina) => pagina.endereco),
    '/robots.txt',
    '/sitemap.xml',
    '/endereco-que-nao-existe',
  ]) {
    const { texto } = await lerResposta(pedinte, origemDoSite + endereco, {})
    paginas += 1
    const achado = /.{0,60}painel.{0,60}/i.exec(texto)
    if (achado) falhas.push(`${endereco} cita o painel, em ${achado[0]}`)
    if (/^(cross-origin-opener-policy:|referrer-policy: same-origin)/m.test(texto))
      falhas.push(`${endereco} tem cabeçalho do painel`)
  }
  console.log(
    `painel no ar, lado site: servidores 1 · nomes ${jeitos.length} · endereços ` +
      `${ENDERECOS_DO_PAINEL.length} · formas ${FORMAS_DE_ABRIR.length} · respostas comparadas ` +
      `${comparadas} · páginas do site lidas ${paginas} · falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(comparadas).toBe(9 * ENDERECOS_DO_PAINEL.length * 2)
})

/** O que cada endereço do painel responde a quem não tem sessão, no endereço dele. */
const NO_PAINEL: [endereco: string, resposta: string][] = [
  ['/', '307 /painel'],
  [PAINEL, `307 ${ENTRADA}`],
  [ENTRADA, '200'],
  [PEDIDO, '200'],
  [TROCA, '200'],
  /* O Next só acha a página pelo nome escrito por extenso. */
  ['/p%61inel/entrar', '404'],
  ['/robots.txt', '200'],
  ['/painel/nao-existe', '404'],
  ['/painel/entrar/abaixo', '404'],
  ...ENDERECOS_SO_DO_SITE.map((endereco): [string, string] => [endereco, '404']),
]
const dizer = (resposta: Resposta) => {
  const destino = resposta.headers()['location']
  if (!destino) return String(resposta.status())
  const { pathname } = new URL(destino, NO_AR.origem)
  return `${resposta.status()} ${pathname}`
}

test('no endereço do painel, só ele responde, com cada cabeçalho uma vez só no 200, no 404 e no desvio', async ({
  pedinte,
}) => {
  const falhas: string[] = []
  const porStatus: Record<string, number> = {}
  let respostas = 0
  const pedirTudo = async (host: string) => {
    for (const [endereco, esperado] of NO_PAINEL)
      for (const method of ['GET', 'HEAD']) {
        const onde = `${method} ${host}${endereco}`
        const resposta = await pedinte.fetch(NO_AR.origem + endereco, { method, headers: { host } })
        respostas += 1
        porStatus[resposta.status()] = (porStatus[resposta.status()] ?? 0) + 1
        if (dizer(resposta) !== esperado)
          falhas.push(`${onde}: ${dizer(resposta)}, e não ${esperado}`)
        for (const problema of problemasDosCabecalhos(resposta)) falhas.push(`${onde}: ${problema}`)
        if (method === 'HEAD') continue
        const corpo = await resposta.text()
        for (const parte of DA_MOLDURA)
          if (corpo.includes(parte)) falhas.push(`${onde}: traz ${parte}, do site`)
        if (endereco === '/robots.txt' && (/sitemap/i.test(corpo) || !corpo.includes('Allow: /')))
          falhas.push(`${onde}: ${JSON.stringify(corpo)}`)
        const temPagina = resposta.headers()['content-type']?.startsWith('text/html')
        if (esperado !== '404' || !temPagina) continue
        if (!corpo.includes(TITULO_DA_404)) falhas.push(`${onde}: não é a página não encontrada`)
        if (corpo.includes('<header')) falhas.push(`${onde}: tem o cabeçalho do site`)
        const links = [...corpo.matchAll(/<a\b[^>]*href="([^"]*)"/g)].map(([, href]) => href)
        if (links.join() !== '/') falhas.push(`${onde}: links ${links.join(' ')}`)
      }
  }
  await Promise.all(NOMES.painel(String(NO_AR.porta)).map(pedirTudo))
  console.log(
    `painel no ar, lado painel: servidores 1 · nomes 3 · endereços ${NO_PAINEL.length} · respostas ` +
      `${respostas} · status ${JSON.stringify(porStatus)} · cabeçalhos em cada uma ` +
      `${CABECALHOS_DO_PAINEL.length} · falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(Object.keys(porStatus)).toEqual(['200', '307', '404'])
})

test('na prévia, o site e o painel respondem no mesmo endereço, e só o painel tem os cabeçalhos dele', async ({
  pedinte,
}) => {
  const falhas: string[] = []
  let respostas = 0
  const esperados: [string, string][] = [
    ['/', '200'],
    ['/sobre', '200'],
    ['/noticias', '404'],
    ['/endereco-que-nao-existe', '404'],
    [PAINEL, `307 ${ENTRADA}`],
    [ENTRADA, '200'],
    [PEDIDO, '200'],
    [TROCA, '200'],
    ['/painel/nao-existe', '404'],
  ]
  const nomes = [
    `previa.localhost:${PREVIA.porta}`,
    'portal-liacup-git-uma-branch.vercel.app',
    'painel.liacup.com.br',
    'liacup.com.br',
  ]
  for (const host of nomes)
    for (const [endereco, esperado] of esperados) {
      const onde = `${host}${endereco}`
      const resposta = await pedinte.get(PREVIA.origem + endereco, { headers: { host } })
      const corpo = await resposta.text()
      respostas += 1
      if (dizer(resposta) !== esperado)
        falhas.push(`${onde}: ${dizer(resposta)}, e não ${esperado}`)
      const problemas = problemasDosCabecalhos(resposta)
      if (endereco.startsWith(PAINEL)) falhas.push(...problemas.map((p) => `${onde}: ${p}`))
      else if ('cross-origin-opener-policy' in resposta.headers())
        falhas.push(`${onde}: tem cabeçalho do painel`)
      if (endereco === ENTRADA && !/<a\b[^>]*href="\/"/.test(corpo))
        falhas.push(`${onde}: "Voltar ao site" não leva à raiz dali`)
      /* Ali a página não encontrada é a do site, com a moldura. */
      if (esperado === '404' && !corpo.includes('<header')) falhas.push(`${onde}: sem a moldura`)
    }
  console.log(
    `prévia, os dois lados juntos: servidores 1 · nomes ${nomes.length} · endereços ` +
      `${esperados.length} · respostas ${respostas} · falhas ${falhas.length}`
  )
  semFalhas(falhas)
})

test('na prévia, o cookie só vai àquele endereço, e acompanha também as páginas do site dali', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await abrirEntrada(page, PREVIA.origem)
  await digitar(campoDoEmail(page), conta.email)
  await digitar(campoDaSenha(page), conta.senha)
  await esperarAVez()
  await botaoDeEntrar(page).click()
  await expect(page).toHaveURL(PREVIA.origem + PAINEL)
  await expect(page.getByText(conta.email)).toBeVisible()

  expect((await cookiesDaSessao(page, PREVIA.origem)).length, 'na prévia').toBeGreaterThan(0)
  const levou: Record<string, boolean> = {}
  for (const url of [
    `${PREVIA.origem}/sobre`,
    `${NO_AR.origem}${PEDIDO}`,
    `${PREVIA.origemDoSite}/sobre`,
    `http://www.localhost:${PREVIA.porta}/sobre`,
  ]) {
    const [pedido] = await Promise.all([
      page.waitForRequest((p) => p.url() === url),
      page.goto(url),
    ])
    levou[url] = ((await pedido.allHeaders())['cookie'] ?? '').includes(NOME_DO_COOKIE)
  }
  expect(Object.values(levou), 'quem recebeu o cookie').toEqual([true, false, false, false])
  await page.goto(PREVIA.origem + PAINEL)
  await expect(page.getByText(conta.email), 'a sessão da prévia').toBeVisible()
})

test('"Voltar ao site" leva à raiz do endereço oficial do site, e a página não encontrada, ao começo do painel', async ({
  page,
}) => {
  /* O site de verdade não é pedido: quem responde é o teste. */
  await page.route('https://liacup.com.br/**', (rota) =>
    rota.fulfill({ contentType: 'text/html', body: '<p>o site</p>' })
  )
  await abrirEntrada(page)
  await page.getByRole('link', { name: TEXTOS_DA_ENTRADA.voltar }).click()
  await expect(page.getByText('o site')).toBeVisible()
  expect(page.url()).toBe('https://liacup.com.br/')

  await page.goto('/sobre')
  await page.getByRole('link', { name: LINK_PARA_A_INICIAL }).click()
  await expect(page).toHaveURL(NO_AR.origem + ENTRADA)
  await expect(botaoDeEntrar(page)).toBeVisible()
})

test('nas nove janelas: a página não encontrada do painel, só com o link para o começo dele', async ({
  page,
}) => {
  const medicao = new Medicao(page, `404 do painel, ${JANELAS.length} janelas`)
  /* A composição é a da 404 do site, com o que nela já se cruza: aqui não pode haver nada a mais. */
  await page.goto(`${NO_AR.origemDoSite}/endereco-que-nao-existe`)
  const noSite = new Map<string, string[]>()
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await esperarAssentar(page)
    const { sobreposicoes } = await medir(page, 'main')
    noSite.set(
      JSON.stringify(janela),
      sobreposicoes.map(({ par }) => par)
    )
    for (const { descricao } of sobreposicoes)
      console.log(`404 DO SITE em ${janela.width}, de antes: ${descricao}`)
  }

  const resposta = await page.goto('/endereco-que-nao-existe')
  expect(resposta?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1, name: TITULO_DA_404 })).toBeVisible()
  await expect(page.getByRole('main')).toHaveCount(1)
  for (const papel of ['banner', 'contentinfo', 'navigation'] as const)
    await expect(page.getByRole(papel), papel).toHaveCount(0)
  await expect(page.getByRole('link')).toHaveCount(1)
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`404 em ${janela.width}`, noSite.get(JSON.stringify(janela)))
    await medicao.foco(`404 em ${janela.width}`)
  }
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(JANELAS.length)
})
