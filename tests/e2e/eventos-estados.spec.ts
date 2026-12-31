import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import {
  LARGURAS,
  ORIGEM_NAO_PUBLICADO,
  ORIGEM_NAO_PUBLICADO_R2_LIGADA,
  ORIGEM_PUBLICADO,
  ORIGEM_R2_LIGADA,
} from '../../playwright.config'
import { JANELAS, Medicao } from '../painel/medir-tela'
import { medirCurvas, medirPartes, SEM_ESPACO } from '../partes-do-evento'
import { contarPedidos, primeiraLinha } from './apoio'
import { ATRASO_DO_MODO_LENTO, TEXTO_DO_BANCO } from './banco-falso/constantes.mjs'
import { declararEstadosDaInicial } from './inicial-estados'
import type { MensagemEsperada, ModoDoBancoFalso } from './r2-ligada'
import {
  conferirMensagem,
  lerBancoFalso,
  medirAlvos,
  passarDaPausa,
  rolagemHorizontal,
  titulosDeNivelUm,
  trocarModo,
  violacoesDoAxe,
} from './r2-ligada'

/*
 * O QUE DE /EVENTOS DEPENDE DO MODO OU DA CONTAGEM DO BANCO FALSO (change pagina-eventos,
 * tarefas 3.4 a 3.7; design.md D5, D6 e D8), e o que as duas páginas da R2 têm em comum:
 *   - os três estados, com as abas na tela, e o banco lento, nas sete larguras;
 *   - a página sem JavaScript, e a troca de aba e de categoria sem ele;
 *   - o "Tentar de novo" com JavaScript, em /eventos e em /noticias;
 *   - o sinal de espera, nas abas e no filtro de Notícias, com e sem movimento reduzido;
 *   - com a R2 desligada ou o site não publicado, nenhuma consulta ao banco;
 *   - os estados da inicial, no fim (inicial-estados.ts, change inicio-com-agenda-e-noticias).
 *
 * O banco falso é um só. Este spec roda no projeto `eventos-estados`, depois do
 * `noticias-estados`, em série, e devolve o banco ao modo normal no fim: por isso a
 * contagem de consultas é só dele, e pode ser exata.
 */

test.describe.configure({ mode: 'serial' })

const ABAS = 'Escolher entre próximos e anteriores'
const FILTRO = 'Filtrar notícias por categoria'
const ANTERIORES = '/eventos?lista=anteriores'
const CARTOES_PROXIMOS = 3
const CARTOES_ANTERIORES = 2

const INSTAGRAM = {
  nome: 'Acompanhar no Instagram (abre em nova aba)',
  href: 'https://www.instagram.com/liacup.unb/',
  novaAba: true,
}

type Estado = MensagemEsperada & {
  nome: string
  modo: ModoDoBancoFalso
  endereco: string
  aba: string
}

const indisponivel = (endereco: string, aba: string): Estado => ({
  nome: `indisponível em ${aba}`,
  modo: 'indisponivel',
  endereco,
  aba,
  titulo: 'Não conseguimos carregar os eventos agora.',
  apoio: 'Tente de novo em alguns minutos.',
  acoes: [{ nome: 'Tentar de novo', href: endereco, novaAba: false }, INSTAGRAM],
})

const ESTADOS: readonly Estado[] = [
  {
    nome: 'nenhum próximo',
    modo: 'sem-proximos',
    endereco: '/eventos',
    aba: 'Próximos',
    titulo: 'Nosso próximo encontro está sendo preparado.',
    apoio: 'Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.',
    acoes: [INSTAGRAM],
  },
  {
    nome: 'nenhum anterior',
    modo: 'sem-anteriores',
    endereco: ANTERIORES,
    aba: 'Anteriores',
    titulo: 'Nenhum evento anterior por aqui ainda.',
    apoio: 'Os encontros da Liga que já aconteceram vão aparecer aqui.',
    acoes: [{ nome: 'Ver os próximos eventos', href: '/eventos', novaAba: false }],
  },
  indisponivel('/eventos', 'Próximos'),
  indisponivel(ANTERIORES, 'Anteriores'),
]

/* As duas abas à vista, com a do endereço como atual. */
async function problemasDasAbas(page: Page, aba: string): Promise<string[]> {
  const abas = page.getByRole('navigation', { name: ABAS })
  const visiveis = await abas.getByRole('link').filter({ visible: true }).allInnerTexts()
  const atuais = await abas.locator('a[aria-current="page"]').allInnerTexts()
  const problemas: string[] = []
  if (visiveis.join(' | ') !== 'Próximos | Anteriores')
    problemas.push(`abas à vista [${visiveis.join(' | ')}]`)
  if (atuais.join(' | ') !== aba) problemas.push(`aba atual [${atuais.join(' | ')}], e não ${aba}`)
  return problemas
}

test.afterAll(async () => {
  await trocarModo('normal')
})

for (const estado of ESTADOS) {
  test(`/eventos no estado ${estado.nome}, nas ${LARGURAS.length} larguras`, async ({ page }) => {
    test.setTimeout(180_000)
    await trocarModo(estado.modo)
    const antes = await lerBancoFalso()
    const falhas: string[] = []
    let larguras = 0
    let alvos = 0
    let violacoes = 0
    let externos = 0
    for (const largura of LARGURAS) {
      await page.setViewportSize({ width: largura, height: 900 })
      const problemas: string[] = []
      try {
        /* No indisponível, a visita anterior deixou a lista em pausa. */
        await passarDaPausa()
        let status: number | undefined
        const pedidos = await contarPedidos(page, async () => {
          const resposta = await page.goto(`${ORIGEM_R2_LIGADA}${estado.endereco}`, {
            waitUntil: 'networkidle',
          })
          status = resposta?.status()
        })
        externos += pedidos.externos.length
        problemas.push(...pedidos.externos.map((url) => `pedido a domínio externo: ${url}`))
        if (status !== 200) problemas.push(`status ${status}, e não 200`)
        problemas.push(...(await conferirMensagem(page, estado)))
        problemas.push(...(await problemasDasAbas(page, estado.aba)))
        if ((await page.content()).includes(TEXTO_DO_BANCO))
          problemas.push('a página mostra texto interno do banco')
        const cartoes = await page.locator('main article').count()
        if (cartoes !== 0) problemas.push(`${cartoes} cartões, e não 0`)
        const titulos = await titulosDeNivelUm(page)
        if (titulos !== 1) problemas.push(`${titulos} títulos de nível 1, e não 1`)
        const doAxe = await violacoesDoAxe(page)
        violacoes += doAxe.length
        problemas.push(...doAxe.map((v) => `axe: ${v}`))
        const rolagem = await rolagemHorizontal(page)
        if (rolagem.rola) problemas.push(`rolagem horizontal: ${rolagem.texto}`)
        const medida = await medirAlvos(page)
        problemas.push(...medida.abaixo)
        if (problemas.length === 0) {
          larguras += 1
          alvos += medida.medidos
        }
      } catch (erro) {
        problemas.push(primeiraLinha(erro))
      }
      falhas.push(...problemas.map((problema) => `${largura} px: ${problema}`))
    }

    const depois = await lerBancoFalso()
    const consultas = depois.porTabela.eventos - antes.porTabela.eventos
    if (consultas < LARGURAS.length)
      falhas.push(`${consultas} consultas de eventos, menos que ${LARGURAS.length} larguras`)
    if (depois.desconhecidas !== antes.desconhecidas)
      falhas.push(`${depois.desconhecidas - antes.desconhecidas} consultas desconhecidas`)
    console.log(
      `[estado ${estado.nome}] ${estado.endereco} · banco falso no modo ${depois.modo}\n` +
        `  larguras verificadas: ${larguras} de ${LARGURAS.length} · alvos medidos: ${alvos} · ` +
        `violações do axe: ${violacoes} · pedidos externos: ${externos} · consultas de eventos: ${consultas}`
    )
    expect(falhas, `estado ${estado.nome}:\n${falhas.join('\n')}`).toEqual([])
    expect(larguras).toBe(LARGURAS.length)
  })
}

/* O tipo, o fim e a observação (change publicar-eventos, D1): no cartão, os três; na linha da inicial, sem a observação. */
test(`o tipo, o fim e a observação do evento, em /eventos, nos anteriores e na inicial, nas ${LARGURAS.length} larguras`, async ({
  page,
}) => {
  test.setTimeout(180_000)
  const TIPO = '[EXEMPLO] Roda de conversa'
  const OBSERVACAO = '[EXEMPLO] Aberto ao público'
  const LUGARES = [
    { endereco: '/eventos', observacao: true, horas: ['19h00 – 21h00', '14h00 – 16h00'] },
    { endereco: ANTERIORES, observacao: true, horas: ['19h00 – 21h00'] },
    { endereco: '/', observacao: false, horas: ['19h00 – 21h00', '14h00 – 16h00'] },
  ] as const
  await trocarModo('eventos-completos')
  const falhas: string[] = []
  const contagem = { paginas: 0, eventos: 0, alvos: 0 }
  for (const largura of LARGURAS) {
    await page.setViewportSize({ width: largura, height: 900 })
    for (const { endereco, observacao, horas } of LUGARES) {
      const onde = `${largura} px, ${endereco}`
      await page.goto(ORIGEM_R2_LIGADA + endereco, { waitUntil: 'networkidle' })
      const cartoes = page.getByRole('article').filter({ hasText: '[EXEMPLO] Evento' })
      await expect(cartoes, onde).toHaveCount(horas.length)
      for (const [indice, hora] of horas.entries()) {
        const cartao = cartoes.nth(indice)
        const [de, ate] = hora.split(' – ')
        await expect(cartao.getByText(TIPO, { exact: true }), `${onde}: o tipo`).toBeVisible()
        await expect(cartao.getByText(hora, { exact: true }), `${onde}: as horas`).toBeVisible()
        await expect(
          cartao.getByText(`das ${de} às ${ate}`),
          `${onde}: as horas por extenso`
        ).toHaveCount(1)
        await expect(
          cartao.getByText(OBSERVACAO, { exact: true }),
          `${onde}: a observação`
        ).toHaveCount(observacao ? 1 : 0)
        contagem.eventos += 1
      }
      const rolagem = await rolagemHorizontal(page)
      if (rolagem.rola) falhas.push(`${onde}: rolagem horizontal: ${rolagem.texto}`)
      falhas.push(...(await violacoesDoAxe(page)).map((violacao) => `${onde}: axe: ${violacao}`))
      const medida = await medirAlvos(page)
      falhas.push(...medida.abaixo.map((alvo) => `${onde}: ${alvo}`))
      contagem.alvos += medida.medidos
      contagem.paginas += 1
    }
  }
  console.log(
    `[tipo, fim e observação] páginas ${contagem.paginas} · eventos conferidos ${contagem.eventos} · ` +
      `alvos medidos ${contagem.alvos} · falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(contagem).toMatchObject({ paginas: LARGURAS.length * 3, eventos: LARGURAS.length * 5 })
})

/*
 * TODO TEXTO NO MAIOR TAMANHO, sem nenhum espaço e com palavras, nas nove janelas e nos dois motores (Q5 e 4.2 da
 * publicar-eventos). O do iPhone é aberto aqui porque só este spec troca o modo do banco falso.
 */
for (const motor of ['chromium', 'webkit'] as const)
  test(`os textos do evento no maior tamanho, no ${motor}: /eventos, os anteriores e a inicial, nas ${JANELAS.length} janelas`, async ({
    playwright,
  }) => {
    test.setTimeout(240_000)
    await trocarModo('eventos-no-maximo')
    const navegador = await playwright[motor].launch()
    try {
      const page = await (await navegador.newContext()).newPage()
      const medicao = new Medicao(page, `eventos no maior tamanho, ${motor}`)
      const contrastes = new Set<string>()
      const falhas: string[] = []
      let cartoes = 0
      let etiquetas = 0
      const quebradas = { largas: 0, palavras: 0 }
      for (const [endereco, observacao] of [
        ['/eventos', true],
        [ANTERIORES, true],
        ['/', false],
      ] as const)
        for (const janela of JANELAS) {
          await page.setViewportSize(janela)
          await page.goto(ORIGEM_R2_LIGADA + endereco, { waitUntil: 'networkidle' })
          const onde = `${endereco} em ${janela.width}`
          await medicao.tela(onde)
          const doEvento = page.getByRole('article').filter({ hasText: '19h00 – 21h00' })
          await expect(doEvento, onde).toHaveCount(2)
          for (const cartao of await doEvento.all()) {
            const semEspaco = ((await cartao.textContent()) ?? '').includes(SEM_ESPACO.tipo)
            const textos = semEspaco
              ? [SEM_ESPACO.tipo, ...(observacao ? [SEM_ESPACO.observacao] : [])]
              : []
            const lido = await medirPartes(cartao, onde, { intervalo: '19h00 – 21h00', textos })
            falhas.push(...lido.falhas)
            for (const contraste of lido.contrastes) contrastes.add(contraste)
            const curvas = await medirCurvas(cartao, onde)
            falhas.push(...curvas.falhas)
            etiquetas += curvas.medidas
            quebradas[semEspaco ? 'largas' : 'palavras'] += curvas.quebradas
            cartoes += 1
          }
        }
      console.log(
        `${medicao.registro()}\n  cartões ${cartoes} · etiquetas ${etiquetas}, em duas linhas ou mais ` +
          `${quebradas.palavras} com palavras e ${quebradas.largas} com letras largas · falhas nos cartões ${falhas.length} · ` +
          `tipo e observação: ${[...contrastes].join(' · ')}`
      )
      falhas.push(...medicao.falhas)
      expect(falhas, falhas.join('\n')).toEqual([])
      expect(medicao.estados).toHaveLength(3 * JANELAS.length)
      expect(cartoes).toBe(2 * 3 * JANELAS.length)
      /* Em /eventos, só o tipo; na inicial, também "Inscrição prévia". E alguma tem de quebrar, de cada texto. */
      expect(etiquetas).toBe(2 * (1 + 1 + 2) * JANELAS.length)
      expect(quebradas.palavras, 'nenhuma etiqueta com palavras quebrou').toBeGreaterThan(0)
      expect(quebradas.largas, 'nenhuma etiqueta com letras largas quebrou').toBeGreaterThan(0)
    } finally {
      await navegador.close()
    }
  })

test(`/eventos com o banco lento chega pronta, nas ${LARGURAS.length} larguras, depois do atraso e com uma consulta`, async ({
  page,
}) => {
  test.setTimeout(240_000)
  await trocarModo('lento')
  const falhas: string[] = []
  const demoras: number[] = []
  let larguras = 0
  let consultas = 0
  let violacoes = 0
  let alvos = 0
  for (const largura of LARGURAS) {
    await page.setViewportSize({ width: largura, height: 900 })
    const problemas: string[] = []
    try {
      const antes = await lerBancoFalso()
      const inicio = performance.now()
      const resposta = await page.goto(`${ORIGEM_R2_LIGADA}/eventos`, { waitUntil: 'load' })
      const documento = (await resposta?.text()) ?? ''
      const demora = Math.round(performance.now() - inicio)
      demoras.push(demora)
      if (demora < ATRASO_DO_MODO_LENTO)
        problemas.push(`a resposta demorou ${demora} ms, menos que ${ATRASO_DO_MODO_LENTO}`)
      const feitas = (await lerBancoFalso()).porTabela.eventos - antes.porTabela.eventos
      consultas += feitas
      if (feitas !== 1) problemas.push(`${feitas} consultas de eventos, e não 1`)
      const noDocumento = documento.match(/<article[\s>]/g)?.length ?? 0
      const naTela = await page.locator('main article').count()
      if (noDocumento !== CARTOES_PROXIMOS || naTela !== CARTOES_PROXIMOS)
        problemas.push(
          `${noDocumento} cartões no documento e ${naTela} na tela, e não ${CARTOES_PROXIMOS}`
        )
      if ((await page.getByRole('main').getByRole('status').count()) !== 0)
        problemas.push('a lista chega com uma região status')
      const doAxe = await violacoesDoAxe(page)
      violacoes += doAxe.length
      problemas.push(...doAxe.map((v) => `axe: ${v}`))
      const medida = await medirAlvos(page)
      problemas.push(...medida.abaixo)
      if (problemas.length === 0) {
        larguras += 1
        alvos += medida.medidos
      }
    } catch (erro) {
      problemas.push(primeiraLinha(erro))
    }
    falhas.push(...problemas.map((problema) => `${largura} px: ${problema}`))
  }
  await trocarModo('normal')
  console.log(
    `[banco lento] /eventos · larguras verificadas: ${larguras} de ${LARGURAS.length}\n` +
      `  atraso do modo: ${ATRASO_DO_MODO_LENTO} ms · respostas em ${demoras.join(', ')} ms · ` +
      `consultas de eventos: ${consultas} em ${LARGURAS.length} visitas\n` +
      `  violações do axe: ${violacoes} · alvos medidos: ${alvos}`
  )
  expect(falhas, `banco lento:\n${falhas.join('\n')}`).toEqual([])
  expect(larguras).toBe(LARGURAS.length)
})

test('/eventos sem JavaScript: as abas, a lista e os estados aparecem e funcionam, e o filtro de /noticias também', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const contexto = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 900 },
  })
  const page = await contexto.newPage()
  const falhas: string[] = []
  const respostas: string[] = []
  let conferidos = 0
  const casos: ReadonlyArray<{
    nome: string
    modo: ModoDoBancoFalso
    endereco: string
    aba: string
    cartoes: number
    estado?: Estado
  }> = [
    {
      nome: 'próximos',
      modo: 'normal',
      endereco: '/eventos',
      aba: 'Próximos',
      cartoes: CARTOES_PROXIMOS,
    },
    {
      nome: 'anteriores',
      modo: 'normal',
      endereco: ANTERIORES,
      aba: 'Anteriores',
      cartoes: CARTOES_ANTERIORES,
    },
    ...ESTADOS.map((estado) => ({ ...estado, cartoes: 0, estado })),
  ]
  let trocas = 0
  try {
    for (const caso of casos) {
      await trocarModo(caso.modo)
      const problemas: string[] = []
      const resposta = await page.goto(`${ORIGEM_R2_LIGADA}${caso.endereco}`)
      respostas.push(`${caso.nome} ${resposta?.status()}`)
      if (resposta?.status() !== 200) problemas.push(`status ${resposta?.status()}, e não 200`)
      if ((await page.content()).includes(TEXTO_DO_BANCO))
        problemas.push('a página mostra texto interno do banco')
      problemas.push(...(await problemasDasAbas(page, caso.aba)))
      if (caso.estado) problemas.push(...(await conferirMensagem(page, caso.estado)))
      const cartoes = await page.locator('main article').count()
      if (cartoes !== caso.cartoes) problemas.push(`${cartoes} cartões, e não ${caso.cartoes}`)
      if (caso.modo === 'indisponivel') {
        await trocarModo('normal')
        await page.getByRole('main').getByRole('link', { name: 'Tentar de novo' }).click()
        await page.waitForLoadState('load')
        const { pathname, search } = new URL(page.url())
        const esperados = caso.aba === 'Próximos' ? CARTOES_PROXIMOS : CARTOES_ANTERIORES
        const depois = await page.locator('main article').count()
        if (`${pathname}${search}` !== caso.endereco || depois !== esperados)
          problemas.push(`"Tentar de novo" levou a ${pathname}${search}, com ${depois} cartões`)
      }
      if (problemas.length === 0) conferidos += 1
      falhas.push(...problemas.map((problema) => `${caso.nome}: ${problema}`))
    }

    /* A troca de aba e de categoria pelo clique, sem script: o navegador abre a página nova. */
    await trocarModo('normal')
    for (const [inicio, regiao, opcao, destino, cartoes] of [
      ['/eventos', ABAS, 'Anteriores', ANTERIORES, CARTOES_ANTERIORES],
      ['/noticias', FILTRO, 'Notícias da liga', '/noticias?categoria=liga', 1],
    ] as const) {
      await page.goto(`${ORIGEM_R2_LIGADA}${inicio}`)
      const opcoes = page.getByRole('navigation', { name: regiao })
      await opcoes.getByRole('link', { name: opcao, exact: true }).click()
      await page.waitForLoadState('load')
      const { pathname, search } = new URL(page.url())
      const atuais = await opcoes.locator('a[aria-current="page"]').allInnerTexts()
      const lidos = await page.locator('main article').count()
      if (`${pathname}${search}` !== destino || atuais.join() !== opcao || lidos !== cartoes)
        falhas.push(
          `"${opcao}" levou a ${pathname}${search}, atual [${atuais.join()}], ${lidos} cartões`
        )
      else trocas += 1
    }
  } finally {
    await contexto.close()
    await trocarModo('normal')
  }
  console.log(
    `[sem JavaScript] /eventos, 390 px · casos conferidos: ${conferidos} de ${casos.length} · ` +
      `trocas pelo clique: ${trocas} de 2 (abas e filtro de Notícias)\n` +
      `  status: ${respostas.join(' · ')} · texto do banco procurado em cada um`
  )
  expect(falhas, `sem JavaScript:\n${falhas.join('\n')}`).toEqual([])
  expect(conferidos).toBe(casos.length)
  expect(trocas).toBe(2)
})

/*
 * O "TENTAR DE NOVO" COM JAVASCRIPT, nas duas páginas (3.7): com o banco de volta, o clique
 * recarrega a página inteira, faz UMA consulta a mais e traz o número exato de cartões da
 * mesma aba ou categoria. A contagem é exata porque nada mais lê o banco falso agora.
 */
test('"Tentar de novo", em /eventos e /noticias, recarrega e faz uma consulta a mais', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const falhas: string[] = []
  const lidas: string[] = []
  const casos = [
    { endereco: '/eventos', tabela: 'eventos', cartoes: CARTOES_PROXIMOS },
    { endereco: ANTERIORES, tabela: 'eventos', cartoes: CARTOES_ANTERIORES },
    { endereco: '/noticias', tabela: 'noticias', cartoes: 2 },
    { endereco: '/noticias?categoria=liga', tabela: 'noticias', cartoes: 1 },
  ] as const
  let conferidos = 0
  for (const { endereco, tabela, cartoes } of casos) {
    const problemas: string[] = []
    await trocarModo('indisponivel')
    await page.goto(`${ORIGEM_R2_LIGADA}${endereco}`, { waitUntil: 'networkidle' })
    const semLista = await page.locator('main article').count()
    if (semLista !== 0) problemas.push(`${semLista} cartões com o banco recusando, e não 0`)
    const aberturaDeAntes = await page.evaluate(() => performance.timeOrigin)
    const antes = (await trocarModo('normal')).porTabela[tabela]
    await page.getByRole('main').getByRole('link', { name: 'Tentar de novo', exact: true }).click()
    await expect(page.locator('main article'))
      .toHaveCount(cartoes, { timeout: 10_000 })
      .catch(() => undefined)
    await page.waitForLoadState('networkidle')
    const depois = (await lerBancoFalso()).porTabela[tabela]
    const lidos = await page.locator('main article').count()
    if (depois - antes !== 1) problemas.push(`${depois - antes} consultas a mais, e não 1`)
    if (lidos !== cartoes) problemas.push(`${lidos} cartões, e não ${cartoes}`)
    if ((await page.evaluate(() => performance.timeOrigin)) === aberturaDeAntes)
      problemas.push('a página não foi recarregada')
    const { pathname, search } = new URL(page.url())
    if (`${pathname}${search}` !== endereco) problemas.push(`levou a ${pathname}${search}`)
    if (problemas.length === 0) conferidos += 1
    lidas.push(`${endereco}: consultas ${antes} → ${depois} · cartões ${semLista} → ${lidos}`)
    falhas.push(...problemas.map((problema) => `${endereco}: ${problema}`))
  }
  await trocarModo('normal')
  console.log(
    `["Tentar de novo"] conferidos: ${conferidos} de ${casos.length}\n  ${lidas.join('\n  ')}`
  )
  expect(falhas, `"Tentar de novo":\n${falhas.join('\n')}`).toEqual([])
  expect(conferidos).toBe(casos.length)
})

/*
 * O SINAL DE ESPERA (D6): com o banco lento, a opção escolhida fica marcada e ocupada até a
 * página nova chegar, sem mudar de tamanho, com a lista antiga na tela. A marca é uma linha
 * a mais, e não só cor; com movimento reduzido, ela fica e não se move.
 */
const SINAIS = [
  {
    endereco: '/eventos',
    regiao: ABAS,
    atual: 'Próximos',
    opcao: 'Anteriores',
    destino: ANTERIORES,
    cartoes: CARTOES_ANTERIORES,
  },
  {
    endereco: '/noticias',
    regiao: FILTRO,
    atual: 'Todas',
    opcao: 'Paliativos no geral',
    destino: '/noticias?categoria=paliativos',
    cartoes: 1,
  },
] as const

for (const { endereco, regiao, atual, opcao, destino, cartoes } of SINAIS) {
  test(`o sinal de espera em ${endereco}, nas ${LARGURAS.length} larguras, com e sem movimento reduzido`, async ({
    page,
  }) => {
    test.setTimeout(240_000)
    const falhas: string[] = []
    const tempos: string[] = []
    let larguras = 0
    let violacoes = 0
    const navegacao = page.getByRole('navigation', { name: regiao })
    const escolhida = navegacao.getByRole('link', { name: opcao, exact: true })
    const medirCaixas = () =>
      navegacao.getByRole('link').evaluateAll((links) =>
        links.map((link) => {
          const { width, height } = link.getBoundingClientRect()
          return `${width.toFixed(2)}x${height.toFixed(2)}`
        })
      )
    const lerMarca = () =>
      escolhida.evaluate((link) => {
        const sinal = link.querySelector('[aria-busy="true"]')
        if (!sinal) return null
        const estilo = getComputedStyle(sinal, '::after')
        const caixa = sinal.getBoundingClientRect()
        const altura = parseFloat(estilo.height)
        return {
          existe: estilo.content !== 'none' && estilo.backgroundImage !== 'none',
          altura,
          largura: parseFloat(estilo.width),
          cabe: caixa.bottom + altura <= link.getBoundingClientRect().bottom,
          animacao: estilo.animationName,
        }
      })

    for (const largura of LARGURAS) {
      const problemas: string[] = []
      try {
        await page.setViewportSize({ width: largura, height: 900 })
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await trocarModo('normal')
        await page.goto(`${ORIGEM_R2_LIGADA}${endereco}`, { waitUntil: 'networkidle' })
        const caixas = await medirCaixas()
        const titulos = await page.locator('main article h2').allInnerTexts()
        if ((await page.locator('main [aria-busy]').count()) !== 0)
          problemas.push('há opção ocupada antes da troca')
        await trocarModo('lento')

        const inicio = performance.now()
        await escolhida.click()
        await escolhida.locator('[aria-busy="true"]').waitFor({ timeout: 1_500 })
        const apareceu = Math.round(performance.now() - inicio)

        const marca = await lerMarca()
        if (!marca?.existe || marca.altura < 2 || marca.largura < 10 || !marca.cabe)
          problemas.push(`sem marca visível na opção: ${JSON.stringify(marca)}`)
        if (marca?.animacao === 'none') problemas.push('a marca não se move')
        await page.emulateMedia({ reducedMotion: 'reduce' })
        const parada = await lerMarca()
        if (!parada?.existe || parada.altura !== marca?.altura)
          problemas.push(`com movimento reduzido, a marca some: ${JSON.stringify(parada)}`)
        if (parada?.animacao !== 'none')
          problemas.push(`com movimento reduzido, a marca se move: ${parada?.animacao}`)

        const caixasEmEspera = await medirCaixas()
        if (caixasEmEspera.join() !== caixas.join())
          problemas.push(
            `as opções foram de ${caixas.join(', ')} para ${caixasEmEspera.join(', ')}`
          )
        const atuais = await navegacao.locator('a[aria-current="page"]').allInnerTexts()
        if (atuais.join() !== atual) problemas.push(`atual [${atuais.join()}] durante a espera`)
        const naTela = await page.locator('main article h2').allInnerTexts()
        if (naTela.length === 0 || naTela.join() !== titulos.join())
          problemas.push('a lista de antes não continua na tela')
        const doAxe = await violacoesDoAxe(page, `nav[aria-label="${regiao}"]`)
        violacoes += doAxe.length
        problemas.push(...doAxe.map((v) => `axe, em espera: ${v}`))
        /* Tudo acima só vale se a espera ainda não tinha acabado. */
        if ((await page.locator('main [aria-busy="true"]').count()) !== 1)
          problemas.push('a espera acabou antes do fim da medida, ou há mais de uma opção ocupada')
        const medido = Math.round(performance.now() - inicio)

        await page.waitForURL((url) => `${url.pathname}${url.search}` === destino)
        const chegou = Math.round(performance.now() - inicio)
        await expect(navegacao.locator('a[aria-current="page"]')).toHaveText([opcao])
        await expect(page.locator('main [aria-busy]')).toHaveCount(0)
        await expect(page.locator('main article')).toHaveCount(cartoes)
        if (chegou < ATRASO_DO_MODO_LENTO)
          problemas.push(`a página nova chegou em ${chegou} ms, antes do atraso`)
        tempos.push(`${largura} px ${apareceu}/${medido}/${chegou}`)
        if (problemas.length === 0) larguras += 1
      } catch (erro) {
        problemas.push(primeiraLinha(erro))
      }
      falhas.push(...problemas.map((problema) => `${largura} px: ${problema}`))
    }
    await trocarModo('normal')
    console.log(
      `[sinal de espera] ${endereco}, "${opcao}" · larguras verificadas: ${larguras} de ${LARGURAS.length} · ` +
        `violações do axe em espera: ${violacoes}\n` +
        `  ms até a marca aparecer/fim da medida/página nova: ${tempos.join(' · ')}`
    )
    expect(falhas, `sinal em ${endereco}:\n${falhas.join('\n')}`).toEqual([])
    expect(larguras).toBe(LARGURAS.length)
  })
}

/*
 * NENHUMA CONSULTA AO BANCO (spec publicacao-do-site): com a R2 desligada, ou com o site não
 * publicado, nem as páginas da R2 nem as outras leem o banco. A última visita, na R2 ligada,
 * prova que o contador anda.
 */
test('R2 desligada ou site não publicado: 0 consultas ao banco falso', async ({ request }) => {
  await trocarModo('normal')
  const total = async () => {
    const { consultas, recusadas, desconhecidas } = await lerBancoFalso()
    return consultas + recusadas + desconhecidas
  }
  const rotas = [
    ...['/noticias', '/noticias?categoria=liga', '/noticias/x', '/noticias.rsc'],
    ...['/eventos', ANTERIORES, '/eventos/x', '/eventos.rsc'],
    ...['/', '/sobre', '/processo-seletivo', '/projetos', '/equipe', '/contato', '/sitemap.xml'],
  ]
  const antes = await total()
  let pedidos = 0
  let consultasAteAqui = antes
  const falhas: string[] = []
  for (const [origem, statusDaR2] of [
    [ORIGEM_PUBLICADO, 404],
    [ORIGEM_NAO_PUBLICADO, 307],
    [ORIGEM_NAO_PUBLICADO_R2_LIGADA, 307],
  ] as const)
    for (const rota of rotas) {
      const resposta = await request.get(`${origem}${rota}`, { maxRedirects: 0 })
      pedidos += 1
      const agora = await total()
      if (agora !== consultasAteAqui)
        falhas.push(`${origem}${rota}: ${agora - consultasAteAqui} consultas ao banco, e não 0`)
      consultasAteAqui = agora
      const destino = resposta.headers()['location']
      if (!/^\/(noticias|eventos)/.test(rota)) continue
      const naRaiz = destino !== undefined && new URL(destino, origem).pathname === '/'
      if (resposta.status() !== statusDaR2 || naRaiz !== (statusDaR2 === 307))
        falhas.push(`${origem}${rota}: ${resposta.status()} → ${destino ?? 'sem Location'}`)
    }
  const depois = await total()
  await request.get(`${ORIGEM_R2_LIGADA}/eventos`)
  const comR2 = await total()
  console.log(
    `[0 consultas] ${pedidos} pedidos em 3 servidores (R2 desligada, não publicado, não publicado com a R2 ligada): ` +
      `${depois - antes} consultas · uma visita a /eventos com a R2 ligada: ${comR2 - depois}`
  )
  if (depois !== antes) falhas.push(`${depois - antes} consultas ao banco, e não 0`)
  if (comR2 - depois !== 1)
    falhas.push(`a visita com a R2 ligada fez ${comR2 - depois} consultas, e não 1`)
  expect(falhas, `R2 desligada ou site não publicado:\n${falhas.join('\n')}`).toEqual([])
})

declararEstadosDaInicial()
