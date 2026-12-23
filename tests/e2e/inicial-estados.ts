/*
 * O QUE DA INICIAL DEPENDE DO MODO DO BANCO FALSO (change inicio-com-agenda-e-noticias, tarefa
 * 3.3, 3.6 e 3.7; design.md D2, D3b, D5b e D8): quantos itens, os últimos eventos quando não há
 * futuro, o painel de cada estado, a espera de 1,5 s e a inicial sem JavaScript.
 *
 * Não é spec: o eventos-estados.spec.ts chama `declararEstadosDaInicial` no fim, e estes
 * testes rodam no projeto dele, em série, sem mais ninguém lendo o banco falso. Por isso toda
 * contagem é exata: cada visita faz UMA consulta de próximos eventos e UMA de notícias, e UMA de
 * anteriores só quando não há próximo. Nenhuma se repete.
 *
 * A página abre uma vez por estado, e a janela passa pelas sete larguras: o servidor manda o
 * mesmo HTML para todas. O tempo é o do documento inteiro, do pedido ao fim.
 *
 * O banco falso responde 203, que o Next não guarda. Então "a segunda visita já traz os
 * itens", depois de um banco em 3 s, não se mede aqui: aqui se mede que o pedido vai até o
 * fim. O resto é medição do líder técnico, no relatorio.md da change.
 */
import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { LARGURAS, ORIGEM_R2_LIGADA } from '../../playwright.config'
import { lerDesenhoDoAnel, medirAnelDoLink } from './anel-de-foco'
import { esperarAnimacoes } from './apoio'
import { ATRASO_DO_MODO_LENTO_CURTO } from './banco-falso/constantes.mjs'
import type { BlocosEsperados } from './inicial-da-r2'
import {
  ACOMPANHAR,
  AGENDA,
  DOIS_ANTERIORES,
  DOIS_EVENTOS,
  FORA,
  MUITOS,
  MUITOS_ANTERIORES,
  NOME_DO_INSTAGRAM,
  NORMAL,
  NOTICIAS,
  SEM_EVENTOS_NO_AR,
  SEM_NOTICIAS_NO_AR,
  SEM_SABER,
  TENTAR_DE_NOVO,
  TODAS_AS_NOTICIAS,
  TRES_ANTERIORES,
  TRES_NOTICIAS,
  ULTIMOS,
  UMA_NOTICIA,
  UM_ANTERIOR,
  UM_EVENTO,
  VAZIOS,
  VER_AGENDA,
  abrirInicial,
  conferirOFoco,
  medirAcessibilidade,
  problemasDaInicial,
} from './inicial-da-r2'
import type { Rgb } from './leitura-da-inicial'
import { REF, contraste, nomeDaCor, razao } from './leitura-da-inicial'
import { corDoTexto, coresDaBeira } from './pixel-da-tela'
import type { EstadoDoBancoFalso, ModoDoBancoFalso } from './r2-ligada'
import { contorno, lerBancoFalso, rolagemHorizontal, tabAte, trocarModo } from './r2-ligada'

/* A espera da inicial, escrita aqui e não lida de src/, e a folga da D8: longe dos 5 s. */
const ESPERA_DA_INICIAL = 1_500
const TETO_DA_RESPOSTA = 2_500
/*
 * Quanto o texto do painel alarga, botão incluído, para a quebra de outra máquina aparecer nesta
 * (D5b): no Linux a letra é cerca de 8% mais larga que no Windows.
 */
const ALARGAMENTO = 0.1

type Caso = {
  nome: string
  modo: ModoDoBancoFalso
  esperado: BlocosEsperados
  /** O tempo da resposta, em ms: de quanto a quanto. */
  tempo: readonly [number, number]
  /** Consultas de eventos anteriores: só sem próximo. Padrão: 0. */
  anteriores?: 1
  /** As consultas canceladas no tempo limite, eventos/notícias. As outras vão até o fim. */
  canceladas?: '1/0' | '1/1'
}

const SEM_ESPERAR = [0, ESPERA_DA_INICIAL - 1] as const
const NO_LIMITE = [ESPERA_DA_INICIAL, TETO_DA_RESPOSTA] as const
/* Menos que as duas leituras de 1 s somadas: a segunda só espera o que sobrou da primeira. */
const DIVIDINDO_A_ESPERA = [ESPERA_DA_INICIAL, 2 * ATRASO_DO_MODO_LENTO_CURTO - 50] as const

const comItens = (nome: string, modo: ModoDoBancoFalso, esperado: BlocosEsperados): Caso => ({
  nome,
  modo,
  esperado,
  tempo: SEM_ESPERAR,
})

/* Sem evento futuro (D3b): a segunda leitura, a dos anteriores, acontece. */
const semFuturo = (
  nome: string,
  modo: ModoDoBancoFalso,
  esperado: BlocosEsperados,
  resto: Partial<Caso> = {}
): Caso => ({ ...comItens(nome, modo, esperado), anteriores: 1, ...resto })

const CASOS: readonly Caso[] = [
  comItens('um evento', 'um-evento', UM_EVENTO),
  comItens('dois eventos', 'dois-eventos', DOIS_EVENTOS),
  comItens('uma notícia', 'uma-noticia', UMA_NOTICIA),
  comItens('três notícias', 'tres-noticias', TRES_NOTICIAS),
  comItens('mais de três de cada', 'muitos', MUITOS),
  semFuturo('os dois vazios', 'vazio', VAZIOS),
  semFuturo('um anterior e nenhum futuro', 'um-anterior', UM_ANTERIOR),
  semFuturo('dois anteriores e nenhum futuro', 'sem-proximos', DOIS_ANTERIORES),
  semFuturo('três anteriores e nenhum futuro', 'tres-anteriores', TRES_ANTERIORES),
  semFuturo('mais de três anteriores e nenhum futuro', 'muitos-anteriores', MUITOS_ANTERIORES),
  semFuturo('os anteriores em 503', 'anteriores-fora', SEM_SABER),
  semFuturo('os anteriores em 3 s', 'anteriores-lentos', SEM_SABER, { tempo: NO_LIMITE }),
  semFuturo('os anteriores mudos', 'anteriores-mudos', SEM_SABER, {
    tempo: NO_LIMITE,
    canceladas: '1/0',
  }),
  semFuturo('próximos em 1 s e anteriores em 1 s', 'dois-lados-lentos', SEM_SABER, {
    tempo: DIVIDINDO_A_ESPERA,
  }),
  comItens('só os eventos fora', 'eventos-fora', SEM_EVENTOS_NO_AR),
  comItens('só as notícias fora', 'noticias-fora', SEM_NOTICIAS_NO_AR),
  comItens('banco em 503', 'indisponivel', FORA),
  {
    nome: 'banco em 1 s',
    modo: 'lento-curto',
    esperado: NORMAL,
    tempo: [ATRASO_DO_MODO_LENTO_CURTO, TETO_DA_RESPOSTA],
  },
  { nome: 'banco em 3 s', modo: 'lento', esperado: FORA, tempo: NO_LIMITE },
  { nome: 'banco mudo', modo: 'mudo', esperado: FORA, tempo: NO_LIMITE, canceladas: '1/1' },
]

/*
 * O que mudou no banco falso desde `antes`: as consultas, próximos + anteriores / notícias; e
 * como acabaram, eventos/notícias.
 */
function contagens(antes: EstadoDoBancoFalso, agora: EstadoDoBancoFalso) {
  const mudou = (qual: 'terminadas' | 'canceladas') =>
    `${agora[qual].eventos - antes[qual].eventos}/${agora[qual].noticias - antes[qual].noticias}`
  const { porLado: a, porTabela } = antes
  const { porLado: b } = agora
  return {
    consultas:
      `${b.proximos - a.proximos}+${b.anteriores - a.anteriores}/` +
      `${agora.porTabela.noticias - porTabela.noticias}`,
    terminadas: mudou('terminadas'),
    canceladas: mudou('canceladas'),
    desconhecidas: agora.desconhecidas - antes.desconhecidas,
  }
}

/* Espera as consultas de uma visita acabarem, até os 5 s da leitura e uma folga. */
async function esperarOFim(antes: EstadoDoBancoFalso, { anteriores = 0, canceladas }: Caso) {
  const [semFimDeEventos = 0, semFimDeNoticias = 0] = (canceladas ?? '0/0').split('/').map(Number)
  const certo = {
    consultas: `1+${anteriores}/1`,
    terminadas: `${1 + anteriores - semFimDeEventos}/${1 - semFimDeNoticias}`,
    canceladas: canceladas ?? '0/0',
    desconhecidas: 0,
  }
  await expect
    .poll(async () => contagens(antes, await lerBancoFalso()), { timeout: 8_000 })
    .toEqual(certo)
    .catch(() => undefined)
  const lidas = contagens(antes, await lerBancoFalso())
  const problemas =
    JSON.stringify(lidas) === JSON.stringify(certo)
      ? []
      : [`consultas ${JSON.stringify(lidas)}, e não ${JSON.stringify(certo)}`]
  return { lidas, problemas }
}

const secaoDe = (page: Page, titulo: string) =>
  page
    .getByRole('main')
    .locator('section')
    .filter({ has: page.getByRole('heading', { level: 2, name: titulo, exact: true }) })

/* A linha de evento mais baixa, a de título em uma linha só, na largura em que a página está. */
const alturaDaLinhaDeEvento = async (page: Page) =>
  Math.min(
    ...(await secaoDe(page, AGENDA)
      .locator('article')
      .evaluateAll((linhas) => linhas.map((linha) => linha.getBoundingClientRect().height)))
  )

/*
 * A MARGEM DO PAINEL: a linha de evento mais UMA linha do texto de apoio, as duas medidas na hora
 * (gestor, 22/12/2026, 14:50 e 16:05). O painel não pode pesar mais que um cartão, mas o título
 * dele cabe numa linha por pouco no Linux, e pode quebrar uma vez numa máquina e não na outra.
 */
const linhaDoApoio = (painel: Locator) =>
  painel.locator('p').evaluate((apoio) => parseFloat(getComputedStyle(apoio).lineHeight))

const passaDaMargem = (altura: number, linhaDeEvento: number, linhaDeApoio: number) =>
  altura <= linhaDeEvento + linhaDeApoio + 0.5
    ? []
    : [
        `painel de ${altura} px, acima da linha de evento, ${linhaDeEvento}, mais uma de apoio, ${linhaDeApoio}`,
      ]

const problemasDoTempo = (demora: number, [de, ate]: Caso['tempo']) =>
  demora < de || demora > ate ? [`respondeu em ${demora} ms, e não de ${de} a ${ate}`] : []

export function declararEstadosDaInicial() {
  for (const caso of CASOS) {
    test(`a inicial com ${caso.nome}, nas ${LARGURAS.length} larguras: blocos, tempo e uma consulta por leitura`, async ({
      page,
    }) => {
      test.setTimeout(60_000)
      await trocarModo(caso.modo)
      const antes = await lerBancoFalso()
      const aberta = await abrirInicial(page, ORIGEM_R2_LIGADA)
      const falhas = [...aberta.problemas, ...problemasDoTempo(aberta.demora, caso.tempo)]
      let larguras = 0
      let violacoes = 0
      let alvos = 0
      for (const largura of LARGURAS) {
        await page.setViewportSize({ width: largura, height: 900 })
        const medida = await medirAcessibilidade(page)
        const problemas = [
          ...(await problemasDaInicial(page, caso.esperado, aberta.hoje)),
          ...medida.problemas,
        ]
        violacoes += medida.violacoes
        alvos += medida.alvos
        if (problemas.length === 0) larguras += 1
        falhas.push(...problemas.map((problema) => `${largura} px: ${problema}`))
      }
      const { lidas, problemas } = await esperarOFim(antes, caso)
      falhas.push(...problemas)
      console.log(
        `[inicial, ${caso.nome}] larguras verificadas: ${larguras} de ${LARGURAS.length} · ` +
          `resposta em ${aberta.demora} ms · violações do axe: ${violacoes} · alvos medidos: ${alvos}\n` +
          `  próximos+anteriores/notícias: consultas ${lidas.consultas} · eventos/notícias: até o fim ${lidas.terminadas}, ` +
          `canceladas ${lidas.canceladas} · pedidos externos: ${aberta.externos}`
      )
      expect(falhas, `inicial com ${caso.nome}:\n${falhas.join('\n')}`).toEqual([])
      expect(larguras).toBe(LARGURAS.length)
    })
  }

  test('a inicial com mais de três eventos: "Ver agenda completa" leva a todos, em /eventos', async ({
    page,
  }) => {
    await trocarModo('muitos')
    await abrirInicial(page, ORIGEM_R2_LIGADA)
    await page.getByRole('main').getByRole('link', { name: VER_AGENDA, exact: true }).click()
    await page.waitForURL((url) => url.pathname === '/eventos')
    await expect(page.locator('main article h2')).toHaveCount(5)
    await abrirInicial(page, ORIGEM_R2_LIGADA)
    await page.getByRole('main').getByRole('link', { name: TODAS_AS_NOTICIAS, exact: true }).click()
    await page.waitForURL((url) => url.pathname === '/noticias')
    await expect(page.locator('main article h2')).toHaveCount(4)
    console.log('[inicial, mais de três] 3 na inicial, 5 em /eventos e 4 em /noticias')
  })

  test('a inicial sem JavaScript: itens, os últimos eventos, vazio, fora e banco mudo chegam prontos, e os links funcionam', async ({
    browser,
  }) => {
    test.setTimeout(60_000)
    const contexto = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 900 },
    })
    const page = await contexto.newPage()
    const falhas: string[] = []
    const tempos: string[] = []
    let conferidos = 0
    const nomes = [
      'os anteriores em 503',
      'banco em 503',
      'banco mudo',
      'os dois vazios',
      'três anteriores e nenhum futuro',
    ]
    const casos = [
      comItens('itens', 'normal', NORMAL),
      ...CASOS.filter(({ nome }) => nomes.includes(nome)),
    ]
    try {
      for (const caso of casos) {
        await trocarModo(caso.modo)
        const aberta = await abrirInicial(page, ORIGEM_R2_LIGADA)
        const problemas = [
          ...aberta.problemas,
          ...problemasDoTempo(aberta.demora, caso.tempo),
          ...(await problemasDaInicial(page, caso.esperado, aberta.hoje)),
        ]
        tempos.push(`${caso.nome} ${aberta.demora} ms`)
        if (problemas.length === 0) conferidos += 1
        falhas.push(...problemas.map((problema) => `${caso.nome}: ${problema}`))
      }
      await trocarModo('normal')
      for (const [rotulo, destino] of [
        [VER_AGENDA, '/eventos'],
        [TODAS_AS_NOTICIAS, '/noticias'],
      ] as const) {
        await abrirInicial(page, ORIGEM_R2_LIGADA)
        await page.getByRole('main').getByRole('link', { name: rotulo, exact: true }).click()
        await page.waitForURL((url) => url.pathname === destino)
      }
      for (const titulo of [AGENDA, NOTICIAS]) {
        await trocarModo('indisponivel')
        await abrirInicial(page, ORIGEM_R2_LIGADA)
        await trocarModo('normal')
        await secaoDe(page, titulo).getByRole('link', { name: TENTAR_DE_NOVO, exact: true }).click()
        await expect(
          page.locator('main article'),
          `"${TENTAR_DE_NOVO}" sem JavaScript`
        ).toHaveCount(NORMAL.eventos.length + NORMAL.noticias.length)
      }
    } finally {
      await contexto.close()
    }
    console.log(
      `[inicial, sem JavaScript] 390 px · casos conferidos: ${conferidos} de ${casos.length} · ` +
        `${tempos.join(' · ')} · links seguidos: 2 de 2 · "${TENTAR_DE_NOVO}": 2 de 2`
    )
    expect(falhas, `inicial sem JavaScript:\n${falhas.join('\n')}`).toEqual([])
    expect(conferidos).toBe(casos.length)
  })

  test('os painéis da inicial, em 390 e 1280 px: tamanho, foco, leitor de tela, e o contraste no pixel, nos dois fundos', async ({
    page,
  }) => {
    test.setTimeout(180_000)
    const falhas: string[] = []
    const pares = new Map<string, number>()
    const alturas: string[] = []
    let medidos = 0
    let estados = 0
    let anunciados = 0
    const par = (onde: string, cor: Rgb, fundo: Rgb, minimo: number) => {
      const valor = contraste(cor, fundo)
      medidos += 1
      const nome = `${onde}: ${nomeDaCor(cor)} sobre ${nomeDaCor(fundo)} ${razao(valor)}`
      pares.set(nome, (pares.get(nome) ?? 0) + 1)
      if (valor < minimo) falhas.push(`${nome}, abaixo de ${minimo}:1`)
    }
    for (const largura of [390, 1280]) {
      await page.setViewportSize({ width: largura, height: 900 })
      await trocarModo('normal')
      await abrirInicial(page, ORIGEM_R2_LIGADA)
      const linha = await alturaDaLinhaDeEvento(page)
      alturas.push(`${largura} px: linha de evento ${linha.toFixed(1)}`)
      for (const [modo, acoes] of [
        ['vazio', [ACOMPANHAR, NOME_DO_INSTAGRAM]],
        ['indisponivel', [TENTAR_DE_NOVO, TENTAR_DE_NOVO]],
      ] as const) {
        await trocarModo(modo)
        await abrirInicial(page, ORIGEM_R2_LIGADA)
        const foco = await conferirOFoco(page)
        falhas.push(...foco.problemas.map((problema) => `${modo}, ${largura} px: ${problema}`))
        const botoes = foco.ordem.filter((nome) => nome === ACOMPANHAR || nome === TENTAR_DE_NOVO)
        const certos = modo === 'vazio' ? [ACOMPANHAR] : [...acoes]
        if (botoes.join() !== certos.join())
          falhas.push(`${modo}, ${largura} px: botões no Tab [${botoes.join()}]`)
        if (modo === 'vazio' && foco.ordem[foco.ordem.indexOf(ACOMPANHAR) + 1] !== acoes[1])
          falhas.push(`${modo}, ${largura} px: depois do botão, o Tab não vai ao @ das notícias`)
        for (const [i, titulo] of [AGENDA, NOTICIAS].entries()) {
          const acao = acoes[i] ?? ''
          /* O @ da frase não tem borda, e o anel dele se mede no teste do anel. */
          const naFrase = acao === NOME_DO_INSTAGRAM
          const onde = `${titulo === AGENDA ? 'escuro' : 'claro'}`
          const local = `${modo}, "${titulo}", ${largura} px`
          const secao = secaoDe(page, titulo)
          const regiao = secao.getByRole('status')
          const painel = regiao.locator('..')
          const botao = painel.getByRole('link', { name: acao, exact: true })
          if ((await regiao.getByRole('heading', { level: 3 }).count()) === 1) anunciados += 1
          else falhas.push(`${local}: a região status não anuncia o título`)
          const altura = (await painel.boundingBox())?.height ?? Infinity
          alturas.push(`${local} ${altura.toFixed(1)}`)
          if (largura === 1280)
            falhas.push(
              ...passaDaMargem(altura, linha, await linhaDoApoio(painel)).map(
                (problema) => `${local}: ${problema}`
              )
            )

          const animacoes = () =>
            esperarAnimacoes(page, `main section:has(h2:text-is("${titulo}"))`)
          const noMeio = () =>
            painel.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
          const contornos: string[] = []
          const nomeDaAcao = naFrase ? 'link da frase' : 'ação'
          for (const estado of ['parado', 'mouse', 'foco', 'pressionado'] as const) {
            await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
            await page.mouse.move(0, 0)
            if (estado === 'foco' && (await tabAte(page, botao)) === null)
              falhas.push(`${local}: o Tab não chega à ação`)
            await noMeio()
            if (estado === 'mouse' || estado === 'pressionado') await botao.hover()
            if (estado === 'pressionado') await page.mouse.down()
            await animacoes()
            if (estado === 'parado')
              for (const [nome, alvo] of [
                ['título', regiao.locator('h3')],
                ['apoio', regiao.locator('p')],
              ] as const) {
                const { letra, fundo } = await corDoTexto(page, alvo)
                par(`${onde}, ${nome}`, letra, fundo, 4.5)
              }
            const { letra, fundo } = await corDoTexto(page, botao)
            par(`${onde}, ${nomeDaAcao}, ${estado}, texto`, letra, fundo, 4.5)
            if (naFrase) {
              const { desenho } = await lerDesenhoDoAnel(botao)
              contornos.push(desenho ? `${desenho.origem} ${desenho.cor}` : 'sem contorno')
            } else {
              const beira = await coresDaBeira(page, botao)
              par(`${onde}, ação, ${estado}, borda contra o painel`, beira.borda, beira.fora, 3)
              if (estado === 'foco') par(`${onde}, ação, anel`, beira.anel, beira.fora, 3)
              contornos.push(await contorno(botao))
            }
            if (estado === 'pressionado') {
              /* Solta fora do alvo: não é um clique. */
              await page.mouse.move(0, 0)
              await page.mouse.up()
            }
            estados += 1
          }
          if (contornos[2] === 'sem contorno' || contornos[2] === contornos[1])
            falhas.push(`${local}: o foco "${contornos[2]}" não se distingue do mouse`)
        }
      }
    }
    console.log(
      `[inicial, painéis] estados da ação: ${estados} de 32 · anunciados como status, com h3: ${anunciados} de 8 · ` +
        `contrastes medidos no pixel: ${medidos}\n  alturas: ${alturas.join(' · ')}\n  ` +
        [...pares].map(([nome, vezes]) => `${nome} (${vezes}x)`).join('\n  ')
    )
    expect(falhas, `painéis da inicial:\n${falhas.join('\n')}`).toEqual([])
    expect([estados, anunciados, medidos]).toEqual([32, 8, 78])
  })

  test('as ações dos painéis: "Tentar de novo" recarrega a inicial, e as do Instagram abrem outra aba, sem acesso à de origem', async ({
    page,
    context,
  }) => {
    /* A resposta é daqui: nenhum pedido sai da máquina. */
    await context.route('https://www.instagram.com/**', (rota) =>
      rota.fulfill({ contentType: 'text/html', body: '<title>Instagram</title>' })
    )
    let recarregou = 0
    let abriu = 0
    for (const [titulo, noInstagram] of [
      [AGENDA, ACOMPANHAR],
      [NOTICIAS, NOME_DO_INSTAGRAM],
    ] as const) {
      await trocarModo('indisponivel')
      await abrirInicial(page, ORIGEM_R2_LIGADA)
      const antes = await trocarModo('normal')
      await secaoDe(page, titulo).getByRole('link', { name: TENTAR_DE_NOVO, exact: true }).click()
      await expect(page.locator('main article')).toHaveCount(5)
      expect(new URL(page.url()).pathname).toBe('/')
      expect(contagens(antes, await lerBancoFalso()).consultas).toBe('1+0/1')
      recarregou += 1

      await trocarModo('vazio')
      await abrirInicial(page, ORIGEM_R2_LIGADA)
      const nova = page.waitForEvent('popup')
      await secaoDe(page, titulo).getByRole('link', { name: noInstagram, exact: true }).click()
      const aberta = await nova
      await aberta.waitForLoadState()
      expect(aberta.url()).toBe(REF.contato.destinoDoInstagram)
      expect(await aberta.evaluate(() => window.opener)).toBeNull()
      await aberta.close()
      abriu += 1
    }
    console.log(
      `[inicial, ações dos painéis] recarregam a inicial: ${recarregou} de 2 · abrem o Instagram: ${abriu} de 2`
    )
  })

  test('o @ nas frases, acima dos últimos eventos e no painel das notícias vazias: anel que não cruza letra, contraste e 44 px', async ({
    page,
  }) => {
    const falhas: string[] = []
    const registros: string[] = []
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const [modo, titulo, tokenDoAnel] of [
      ['tres-anteriores', ULTIMOS, '--color-bg'],
      ['vazio', NOTICIAS, '--color-accent-700'],
    ] as const) {
      await trocarModo(modo)
      for (const largura of [390, 1280]) {
        await page.setViewportSize({ width: largura, height: 900 })
        await abrirInicial(page, ORIGEM_R2_LIGADA)
        const secao = secaoDe(page, titulo)
        const link = secao.getByRole('link', { name: NOME_DO_INSTAGRAM, exact: true })
        const opcoes = { semCirculo: true, tokenDoAnel }
        const medida = await medirAnelDoLink(page, secao, link, 'Tab', opcoes)
        registros.push(`"${titulo}", ${largura} px: ${medida.registro}`)
        falhas.push(...medida.falhas.map((falha) => `"${titulo}", ${largura} px: ${falha}`))
      }
    }
    console.log(`[inicial, o @ nas frases] anel do Instagram\n  ${registros.join('\n  ')}`)
    expect(falhas, falhas.join('\n')).toEqual([])
    expect(registros).toHaveLength(4)
  })

  test('os últimos eventos da inicial: a ordem do foco, as linhas paradas no mouse, e "Ver agenda completa" na aba "Anteriores"', async ({
    page,
  }) => {
    await trocarModo('muitos-anteriores')
    const falhas: string[] = []
    const lidos: string[] = []
    let paradas = 0
    for (const largura of [390, 1280]) {
      await page.setViewportSize({ width: largura, height: 900 })
      await abrirInicial(page, ORIGEM_R2_LIGADA)
      const foco = await conferirOFoco(page)
      falhas.push(...foco.problemas.map((problema) => `${largura} px: ${problema}`))
      const daAgenda = foco.ordem.indexOf(VER_AGENDA)
      if (daAgenda < 0 || foco.ordem[daAgenda + 1] !== NOME_DO_INSTAGRAM)
        falhas.push(`${largura} px: depois de "${VER_AGENDA}", "${foco.ordem[daAgenda + 1]}"`)
      lidos.push(`${largura} px: ${foco.focos} focos na ordem de leitura, com anel`)
      for (const linha of await secaoDe(page, ULTIMOS).locator('article').all()) {
        const desenho = () =>
          linha.evaluate((artigo) => {
            const { transform, boxShadow, backgroundColor, cursor } = getComputedStyle(artigo)
            return [transform, boxShadow, backgroundColor, cursor].join(' ')
          })
        await page.mouse.move(0, 0)
        const antes = await desenho()
        await linha.hover()
        if ((await desenho()) === antes) paradas += 1
        else falhas.push(`${largura} px: uma linha dos últimos eventos mudou no mouse`)
      }
    }
    await secaoDe(page, ULTIMOS).getByRole('link', { name: VER_AGENDA, exact: true }).click()
    await page.waitForURL((url) => `${url.pathname}${url.search}` === '/eventos?lista=anteriores')
    await expect(page.locator('main a[aria-current="page"]')).toHaveText(['Anteriores'])
    await expect(page.locator('main article h2')).toHaveCount(4)
    console.log(
      `[inicial, últimos eventos] ${lidos.join(' · ')} · linhas paradas no mouse: ${paradas} de 6 · ` +
        '3 na inicial e 4 em "Anteriores"'
    )
    expect(falhas, falhas.join('\n')).toEqual([])
    expect(paradas).toBe(6)
  })

  /*
   * A largura da letra muda com a máquina: no executor do GitHub o título quebrou, e aqui não.
   * Então o texto do painel é alargado, e a altura tem de ficar na margem assim mesmo: no máximo uma
   * quebra a mais, no título ou no apoio. A linha de evento é medida na mesma largura. Além de
   * 1024, 1100 e 1280: 1025 e 1279, as pontas, e 1260, onde o painel já está ao lado do texto.
   */
  test('os painéis, de 1024 a 1280 px, com o texto 10% mais largo: no máximo uma quebra, e a altura de um cartão mais uma linha de apoio', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    const larguras = [1024, 1025, 1100, 1260, 1279, 1280]
    const falhas: string[] = []
    const lidos: string[] = []
    const linhas = new Map<number, number>()
    let umaQuebra = 0
    const porCento = (valor: number) => `${(valor * 100).toFixed(1).replace('.', ',')}%`
    await trocarModo('normal')
    await abrirInicial(page, ORIGEM_R2_LIGADA)
    for (const largura of larguras) {
      await page.setViewportSize({ width: largura, height: 900 })
      linhas.set(largura, await alturaDaLinhaDeEvento(page))
    }
    for (const [modo, titulos] of [
      ['vazio', [AGENDA, NOTICIAS]],
      ['anteriores-fora', [AGENDA]],
      ['indisponivel', [AGENDA, NOTICIAS]],
    ] as const) {
      await trocarModo(modo)
      await abrirInicial(page, ORIGEM_R2_LIGADA)
      for (const titulo of titulos) {
        const painel = secaoDe(page, titulo).getByRole('status').locator('..')
        for (const largura of larguras) {
          await page.setViewportSize({ width: largura, height: 900 })
          const lido = await painel.evaluate((raiz, alargamento) => {
            /* O título, o apoio e o botão. O @ da frase herda o espaço dela. */
            const partes = Array.from(raiz.querySelectorAll<HTMLElement>('h3, p, a')).filter(
              (parte) => !parte.closest('p a')
            )
            const larguraDoTexto = (elemento: HTMLElement) => {
              elemento.style.setProperty('white-space', 'nowrap')
              const trecho = document.createRange()
              trecho.selectNodeContents(elemento)
              const { width } = trecho.getBoundingClientRect()
              elemento.style.removeProperty('white-space')
              return width
            }
            for (const parte of partes) parte.style.removeProperty('letter-spacing')
            const doTexto = partes.filter((parte) => parte.matches('h3, p'))
            const naturais = doTexto.map(larguraDoTexto)
            const sobras = doTexto.map(
              (parte, i) => parte.getBoundingClientRect().width / (naturais[i] || 1) - 1
            )
            /* O espaço entre letras desliga as ligaduras, que também alargam: por isso ele se
               calibra com duas medidas, para o total dar o alargamento pedido. */
            for (const parte of partes) {
              const com = (espaco: number) => {
                parte.style.setProperty('letter-spacing', `${espaco}px`)
                return larguraDoTexto(parte)
              }
              parte.style.removeProperty('letter-spacing')
              const alvo = larguraDoTexto(parte) * (1 + alargamento)
              const [pouco, muito] = [com(0.01), com(1.01)]
              com(0.01 + (alvo - pouco) / (muito - pouco))
            }
            return {
              altura: raiz.getBoundingClientRect().height,
              linhas: doTexto.map((parte) =>
                Math.round(
                  parte.getBoundingClientRect().height /
                    parseFloat(getComputedStyle(parte).lineHeight)
                )
              ),
              alargou: doTexto.map((parte, i) => larguraDoTexto(parte) / (naturais[i] || 1) - 1),
              sobras,
            }
          }, ALARGAMENTO)
          const linha = linhas.get(largura) ?? 0
          const onde = `${modo}, "${titulo}", ${largura} px`
          lidos.push(
            `${onde}: ${lido.altura.toFixed(1)} px, linha de evento ${linha.toFixed(1)} · ` +
              `linhas ${lido.linhas.join(' e ')} · sobra sem alargar ${lido.sobras.map(porCento).join(' e ')}`
          )
          const quebras = lido.linhas.reduce((soma, quantas) => soma + quantas - 1, 0)
          if (quebras > 1)
            falhas.push(`${onde}: ${quebras} quebras, em ${lido.linhas.join(' e ')} linhas`)
          if (quebras === 1) umaQuebra += 1
          if (lido.alargou.some((quanto) => Math.abs(quanto - ALARGAMENTO) > 0.01))
            falhas.push(`${onde}: o texto alargou ${lido.alargou.map(porCento).join(' e ')}`)
          falhas.push(
            ...passaDaMargem(lido.altura, linha, await linhaDoApoio(painel)).map(
              (problema) => `${onde}: ${problema}`
            )
          )
          const rolagem = await rolagemHorizontal(page)
          if (rolagem.rola) falhas.push(`${onde}: rolagem, ${rolagem.texto}`)
        }
      }
    }
    console.log(
      `[inicial, painéis alargados] medidos: ${lidos.length} de 30 · com uma quebra: ${umaQuebra}\n  ${lidos.join('\n  ')}`
    )
    expect(falhas, `painéis com o texto alargado:\n${falhas.join('\n')}`).toEqual([])
    expect(lidos).toHaveLength(30)
  })

  test('a coluna do texto da agenda, em 1280 px: a mesma largura e posição com eventos, últimos eventos, vazio e indisponível, o título numa linha, e o painel na coluna dos cartões', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const falhas: string[] = []
    const lidos: string[] = []
    let certa = ''
    for (const [modo, titulo, temPainel] of [
      ['normal', AGENDA, false],
      ['tres-anteriores', ULTIMOS, false],
      ['vazio', AGENDA, true],
      ['indisponivel', AGENDA, true],
    ] as const) {
      await trocarModo(modo)
      await abrirInicial(page, ORIGEM_R2_LIGADA)
      const lido = await secaoDe(page, titulo).evaluate((secao) => {
        const arredondar = (valor: number) => Math.round(valor * 10) / 10
        const topo = secao.getBoundingClientRect().top
        const caixa = (elemento: Element | null | undefined) => {
          const { left, width } = elemento?.getBoundingClientRect() ?? new DOMRect()
          return { esquerda: arredondar(left), largura: arredondar(width) }
        }
        const h2 = secao.querySelector('h2')
        const texto = h2?.parentElement
        const painel = secao.querySelector('[role="status"]')?.parentElement
        return {
          linhas: h2
            ? Math.round(
                h2.getBoundingClientRect().height / parseFloat(getComputedStyle(h2).lineHeight)
              )
            : 0,
          colunas: {
            texto: caixa(texto),
            topoDoTexto: arredondar((texto?.getBoundingClientRect().top ?? 0) - topo),
            cartoes: caixa(texto?.nextElementSibling),
          },
          painel: painel ? caixa(painel) : null,
        }
      })
      const colunas = JSON.stringify(lido.colunas)
      certa ||= colunas
      lidos.push(`${modo}: ${colunas}, título em ${lido.linhas} linha`)
      if (colunas !== certa) falhas.push(`${modo}: ${colunas}, e com eventos ${certa}`)
      if (lido.linhas !== 1) falhas.push(`${modo}: "${titulo}" em ${lido.linhas} linhas`)
      if ((lido.painel !== null) !== temPainel)
        falhas.push(`${modo}: ${temPainel ? 'sem painel' : 'com painel'}`)
      if (lido.painel && JSON.stringify(lido.painel) !== JSON.stringify(lido.colunas.cartoes))
        falhas.push(`${modo}: painel ${JSON.stringify(lido.painel)}, fora da coluna dos cartões`)
    }
    console.log(
      `[inicial, coluna da agenda] estados: ${lidos.length} de 4, em 1280 px\n  ${lidos.join('\n  ')}`
    )
    expect(falhas, `coluna da agenda:\n${falhas.join('\n')}`).toEqual([])
    expect(lidos).toHaveLength(4)
  })
}
