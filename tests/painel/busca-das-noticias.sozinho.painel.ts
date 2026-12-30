import type { Page } from '@playwright/test'
import { NO_AR } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  CONTEUDO_DAS_NOTICIAS,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
} from '../../src/features/noticias/conteudo'
import { entrar, esperarOJavaScript, expect, NOTICIAS, test } from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import {
  abrirEmOutraAba,
  conferirQueNaoHaAviso,
  esperarALista,
  iconeDe,
  linhaDe,
} from './apoio-das-noticias'

/*
 * A BUSCA E O FILTRO DA LISTA (change publicar-noticias, 4.1; spec painel-de-noticias, "A busca e o filtro
 * procuram em todas as notícias"). `.sozinho` porque põe mais de cem notícias novas no banco, e elas
 * empurrariam as dos outros testes para fora das cem que a lista mostra. Com o banco fora:
 * a-servico-fora.painel.ts.
 */
const campoDaBusca = (page: Page) => page.getByLabel(TEXTOS_DA_BUSCA.rotulo)
const campoDaSituacao = (page: Page) =>
  page.getByLabel(TEXTOS_DA_LISTA.colunas.situacao, { exact: true })
const buscar = (page: Page) =>
  page.getByRole('button', { name: TEXTOS_DA_BUSCA.buscar, exact: true }).click()
/** As linhas da lista, sem a dos nomes das colunas. */
const linhas = (page: Page) => page.locator('tbody tr')
const abrir = (page: Page, parametros: Record<string, string> | string) =>
  page.goto(`${NOTICIAS}?${new URLSearchParams(parametros)}`)
/** O fim do título, que só as notícias deste teste têm. */
const marcaDe = (titulo: string) => /suite-\S+(?=-\d{3}$)/.exec(titulo)?.[0] ?? 'sem marca'

for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })

    test('com 101 mais novas, a busca acha a que ficou fora das cem, conta as achadas e volta à lista inteira', async ({
      page,
      cenario,
    }) => {
      test.slow()
      const conta = await cenario.novaConta('editor')
      const antiga = await cenario.novaNoticia(conta, {
        titulo: cenario.tituloNovo('Encontro de abertura'),
        data_noticia: '2020-01-01',
      })
      for (let i = 0; i < 101; i += 1)
        await cenario.novaNoticia(conta, { data_noticia: '2999-12-30', arquivado: i % 2 === 0 })
      await entrar(page, conta)
      await page.goto(NOTICIAS)
      await expect(page.getByText(TEXTOS_DA_LISTA.soAsMaisNovas)).toBeVisible()
      await expect(linhas(page)).toHaveCount(100)
      await expect(linhaDe(page, antiga.titulo)).toHaveCount(0)

      /* O aviso sobre nome de pessoa saiu (Emenda 1 da imagem-das-noticias), e o campo não aponta para o vazio. */
      await conferirQueNaoHaAviso(page)

      const marca = marcaDe(antiga.titulo)
      if (javaScriptEnabled) await esperarOJavaScript(page.getByRole('search'))
      await campoDaBusca(page).fill('ENCÔNTRO de abertura')
      await buscar(page)
      await expect(linhaDe(page, antiga.titulo)).toHaveCount(1)
      expect(new URL(page.url()).searchParams.get('busca')).toBe('ENCÔNTRO de abertura')
      await expect(campoDaBusca(page)).toHaveValue('ENCÔNTRO de abertura')
      await expect(page.getByText(/^\d+ (item encontrado|itens encontrados)$/)).toBeVisible()

      /* Mais de cem achadas: as cem, o total e o que fazer. */
      await abrir(page, { busca: marca })
      await expect(
        page.getByText(
          `${TEXTOS_DA_LISTA.encontradas(102)} · ${TEXTOS_DA_LISTA.soAsMaisNovas} ${TEXTOS_DA_LISTA.escrevaMais}`
        )
      ).toBeVisible()
      await expect(linhas(page)).toHaveCount(100)

      /* A busca e a situação se somam, e continuam nos campos. */
      if (javaScriptEnabled) await esperarOJavaScript(page.getByRole('search'))
      await campoDaSituacao(page).selectOption('arquivada')
      await buscar(page)
      await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(51), { exact: true })).toBeVisible()
      await expect(linhas(page)).toHaveCount(51)
      await expect(campoDaBusca(page)).toHaveValue(marca)
      await expect(campoDaSituacao(page)).toHaveValue('arquivada')
      const situacoes = await page.getByRole('cell', { name: /^(Rascunho|Publicada)$/ }).count()
      expect(situacoes, 'linhas de outra situação').toBe(0)

      /* Nada encontrado, e a volta à lista inteira, com os campos vazios. */
      if (javaScriptEnabled) await esperarOJavaScript(page.getByRole('search'))
      await campoDaBusca(page).fill('nada tem este título')
      await buscar(page)
      await expect(
        page.getByRole('heading', { name: TEXTOS_DA_BUSCA.semResultado.titulo })
      ).toBeVisible()
      await expect(page.getByText(TEXTOS_DA_LISTA.vazia)).toHaveCount(0)
      await page
        .getByRole('link', { name: CONTEUDO_DAS_NOTICIAS.estadosDaLista.acoes.verTodas })
        .click()
      await expect(linhas(page)).toHaveCount(100)
      await expect(page).toHaveURL(NOTICIAS)
      await expect(campoDaBusca(page)).toHaveValue('')
      await expect(campoDaSituacao(page)).toHaveValue('')
      console.log('busca com 101 mais novas: achou 1 fora das cem · somadas 51 · voltas à lista 1')
    })
  })

test('acento, maiúscula e sinais: o texto é procurado como texto, e nenhum sinal vira comando', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const SINAIS = [
    '.*',
    '(',
    ')',
    '%',
    '\\',
    '_',
    ',',
    '"',
    "'",
    '*',
    '[a]',
    '$',
    '^',
    '|',
    '?',
    '+1',
    '\\d',
    '&',
    '#',
    '🦋',
  ]
  const [marca] = [marcaDe(cenario.tituloNovo())]
  const comSinal = new Map<string, string>()
  for (const sinal of SINAIS) {
    const titulo = `[EXEMPLO] x${sinal}y ${cenario.tituloNovo().slice(-3)} ${marca}`
    await cenario.novaNoticia(conta, { titulo })
    comSinal.set(sinal, titulo)
  }
  const acentuada = await cenario.novaNoticia(conta, {
    titulo: `[EXEMPLO] Notícia da Ação ${marca}`,
  })
  await entrar(page, conta)
  let buscas = 0
  for (const [sinal, titulo] of comSinal) {
    /* Entre o x e o y: as outras também têm sinais, e nenhuma pode aparecer. */
    await abrir(page, { busca: `x${sinal}y` })
    await esperarALista(page)
    const achados = await linhas(page).locator('td:first-child').allInnerTexts()
    expect(
      achados.filter((achado) => achado.includes(marca)),
      `a busca "x${sinal}y"`
    ).toEqual([titulo])
    await expect(campoDaBusca(page)).toHaveValue(`x${sinal}y`)
    buscas += 1
  }
  for (const texto of [
    'noticia da acao',
    'NOTÍCIA DA AÇÃO',
    'notícia da ação',
    'Noti\u0301cia da ac\u0327a\u0303o',
  ]) {
    await abrir(page, { busca: texto })
    await expect(linhaDe(page, acentuada.titulo), texto).toHaveCount(1)
    buscas += 1
  }
  console.log(`busca com sinais e acentos: ${buscas} · com erro 0 · que acharam outra 0`)
  expect(buscas).toBe(24)
})

test('o que se digita aparece escapado, e o endereço torto vale como sem filtro', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  const avisos: string[] = []
  page.on('dialog', (dialogo) => {
    avisos.push(dialogo.message())
    void dialogo.dismiss()
  })
  const perigosos = [
    '<script>alert(1)</script>',
    '"><img src=x onerror=alert(1)>',
    "' onfocus='alert(1)' autofocus='",
    '</input><svg onload=alert(1)>',
  ]
  for (const busca of perigosos) {
    const endereco = `${NOTICIAS}?${new URLSearchParams({ busca })}`
    await page.goto(endereco)
    await expect(campoDaBusca(page)).toHaveValue(busca)
    await expect(
      page.getByRole('heading', { name: TEXTOS_DA_BUSCA.semResultado.titulo })
    ).toBeVisible()
    const html = await (await pedinteDaPagina.get(NO_AR.origem + endereco)).text()
    /* O que não abre etiqueta aparece igual no texto do Next, entre aspas duplas, onde não faz nada. */
    if (busca.includes('<')) expect(html.includes(busca), `"${busca}" saiu cru no HTML`).toBe(false)
    await expect(page.locator('main img, main svg[onload], [onfocus]')).toHaveCount(0)
  }
  expect(avisos, 'o texto digitado rodou como código').toEqual([])

  /* Desconhecido ou repetido é ignorado; acima de 60 caracteres, só os 60 valem. */
  const marca = marcaDe(noticia.titulo)
  let tortos = 0
  for (const parametros of [
    'situacao=apagada',
    'situacao=RASCUNHO',
    'situacao=constructor',
    'situacao=arquivada&situacao=publicada',
    'busca=nada&busca=nenhuma',
    'busca=&situacao=',
    'busca=%20%20%20',
    'busca=nada%00',
    'busca[]=nada',
  ]) {
    const resposta = await abrir(page, parametros)
    expect(resposta?.status(), parametros).toBe(200)
    await expect(linhaDe(page, noticia.titulo), parametros).toHaveCount(1)
    await expect(page.getByText(/(item|itens) nesta seção/), parametros).toBeVisible()
    await expect(campoDaBusca(page)).toHaveValue('')
    await expect(campoDaSituacao(page)).toHaveValue('')
    tortos += 1
  }
  await abrir(page, { busca: marca.padEnd(60, ' ') + 'sobra' })
  await expect(linhaDe(page, noticia.titulo), 'acima de 60').toHaveCount(1)
  await expect(campoDaBusca(page)).toHaveAttribute('maxlength', '60')
  await page.goto(`${NOTICIAS}?busca=${'%'}`)
  await esperarALista(page)
  console.log(
    `busca: textos perigosos ${perigosos.length} · rodaram 0 · endereços tortos ${tortos}`
  )
})

soNoBancoLocal(
  'o filtro de cada situação traz só as dela (só no banco local)',
  async ({ page, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const daSituacao = {
      rascunho: await cenario.novaNoticia(conta),
      publicada: await cenario.novaNoticia(conta, { publicado: true }),
      arquivada: await cenario.novaNoticia(conta, { publicado: true, arquivado: true }),
    }
    await entrar(page, conta)
    for (const [situacao, { titulo }] of Object.entries(daSituacao)) {
      await abrir(page, { situacao, busca: marcaDe(titulo) })
      await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(1), { exact: true })).toBeVisible()
      await expect(linhaDe(page, titulo)).toContainText(
        ROTULO_DA_SITUACAO[situacao as keyof typeof daSituacao]
      )
    }
  }
)

/*
 * O QUE A PESSOA BUSCOU NÃO VAI A OUTRO SITE. O navegador diz a quem recebe um link de onde se veio, no
 * `Referer`. Nada sai da máquina: os dois endereços de fora são respondidos aqui.
 */
test('o endereço com a busca não vai no Referer de "Voltar ao site" nem do link da notícia', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const externo = 'https://exemplo.org.br/noticia'
  const noticia = await cenario.novaNoticia(conta, { link_externo: externo })
  const paraFora: { onde: string; referer: string | undefined }[] = []
  await page.context().route(/^https:\/\/(liacup\.com\.br|exemplo\.org\.br)\//, async (rota) => {
    const onde = new URL(rota.request().url()).hostname
    paraFora.push({ onde, referer: (await rota.request().allHeaders()).referer })
    return rota.fulfill({ contentType: 'text/html; charset=utf-8', body: '<p>de fora</p>' })
  })
  await entrar(page, conta)
  const busca = marcaDe(noticia.titulo)
  const comBusca = `${NOTICIAS}?${new URLSearchParams({ busca, situacao: 'rascunho' })}`

  /* O que daria um falso 0: dentro do painel, o endereço com a busca vai, e aqui se vê. */
  await page.goto(comBusca)
  const [dentro] = await Promise.all([
    page.waitForRequest((p) => p.isNavigationRequest() && p.url().endsWith('?busca=dentro')),
    page.evaluate(() => {
      location.href = '/noticias?busca=dentro'
    }),
  ])
  expect((await dentro.allHeaders()).referer, 'o Referer não se lê aqui').toContain(busca)

  /* A confirmação aberta da lista com a busca, sem JavaScript assumido, por um pedido inteiro. */
  await page.goto(comBusca)
  const endereco = await iconeDe(page, 'publicar', noticia.titulo).getAttribute('href')
  await page.evaluate((para) => {
    location.href = para ?? ''
  }, endereco)
  const doCartao = page.getByRole('article').getByRole('link')
  await expect(doCartao).toHaveAttribute('href', externo)
  const aba = await abrirEmOutraAba(page, doCartao)
  await expect(aba.getByText('de fora')).toBeVisible()
  await aba.close()

  await page.goto(comBusca)
  await page.getByRole('link', { name: TEXTOS_DA_ENTRADA.voltar }).click()
  await expect(page.getByText('de fora')).toBeVisible()

  console.log(
    `pedidos para fora: ${paraFora.map(({ onde }) => onde).join(', ')} · com Referer ` +
      `${paraFora.filter(({ referer }) => referer).length}`
  )
  expect(paraFora, 'o que saiu').toEqual([
    { onde: 'exemplo.org.br', referer: undefined },
    { onde: 'liacup.com.br', referer: undefined },
  ])
})
