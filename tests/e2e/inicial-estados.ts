/*
 * O QUE DA INICIAL DEPENDE DO MODO DO BANCO FALSO (change inicio-com-agenda-e-noticias, tarefa
 * 3.3 e 3.6; design.md D2, D3b, D5 e D8): quantos itens, os últimos eventos quando não há
 * futuro, os estados de cada bloco, a espera de 1,5 s e a inicial sem JavaScript.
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
import type { Page } from '@playwright/test'
import { LARGURAS, ORIGEM_R2_LIGADA } from '../../playwright.config'
import { medirAnelDoLink } from './anel-de-foco'
import { ATRASO_DO_MODO_LENTO_CURTO } from './banco-falso/constantes.mjs'
import type { BlocosEsperados } from './inicial-da-r2'
import {
  AGENDA,
  DOIS_ANTERIORES,
  DOIS_EVENTOS,
  FORA,
  MUITOS,
  MUITOS_ANTERIORES,
  NOME_DO_INSTAGRAM,
  NORMAL,
  SEM_EVENTOS_NO_AR,
  SEM_NOTICIAS_NO_AR,
  SO_A_FRASE,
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
import type { EstadoDoBancoFalso, ModoDoBancoFalso } from './r2-ligada'
import { lerBancoFalso, trocarModo } from './r2-ligada'

/* A espera da inicial, escrita aqui e não lida de src/, e a folga da D8: longe dos 5 s. */
const ESPERA_DA_INICIAL = 1_500
const TETO_DA_RESPOSTA = 2_500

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
  semFuturo('os anteriores em 503', 'anteriores-fora', SO_A_FRASE),
  semFuturo('os anteriores em 3 s', 'anteriores-lentos', SO_A_FRASE, { tempo: NO_LIMITE }),
  semFuturo('os anteriores mudos', 'anteriores-mudos', SO_A_FRASE, {
    tempo: NO_LIMITE,
    canceladas: '1/0',
  }),
  semFuturo('próximos em 1 s e anteriores em 1 s', 'dois-lados-lentos', SO_A_FRASE, {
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
    } finally {
      await contexto.close()
    }
    console.log(
      `[inicial, sem JavaScript] 390 px · casos conferidos: ${conferidos} de ${casos.length} · ` +
        `${tempos.join(' · ')} · links seguidos: 2 de 2`
    )
    expect(falhas, `inicial sem JavaScript:\n${falhas.join('\n')}`).toEqual([])
    expect(conferidos).toBe(casos.length)
  })

  test('a inicial sem evento futuro, com e sem os últimos: o link do Instagram tem anel que não cruza letra, contraste e 44 px', async ({
    page,
  }) => {
    const falhas: string[] = []
    const registros: string[] = []
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const [modo, titulo] of [
      ['vazio', AGENDA],
      ['tres-anteriores', ULTIMOS],
    ] as const) {
      await trocarModo(modo)
      for (const largura of [390, 1280]) {
        await page.setViewportSize({ width: largura, height: 900 })
        await abrirInicial(page, ORIGEM_R2_LIGADA)
        const secao = secaoDe(page, titulo)
        const link = secao.getByRole('link', { name: NOME_DO_INSTAGRAM, exact: true })
        const medida = await medirAnelDoLink(page, secao, link, 'Tab', { semCirculo: true })
        registros.push(`"${titulo}", ${largura} px: ${medida.registro}`)
        falhas.push(...medida.falhas.map((falha) => `"${titulo}", ${largura} px: ${falha}`))
      }
    }
    console.log(`[inicial, sem evento futuro] anel do Instagram\n  ${registros.join('\n  ')}`)
    expect(falhas, falhas.join('\n')).toEqual([])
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
}
