import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { ORIGEM_R2_LIGADA } from '../../playwright.config'
import {
  CHAVE_DO_BANCO_FALSO,
  ORIGEM_DO_BANCO_FALSO,
  TEXTO_DO_BANCO,
} from './banco-falso/constantes.mjs'
import { hojeEmBrasilia } from './eventos-de-exemplo'
import type { EstadoDoBancoFalso, ModoDoBancoFalso } from './r2-ligada'
import {
  adiantarRelogio,
  esperarConsultas,
  lerBancoFalso,
  mudarData,
  passarDaPausa,
  trocarModo,
} from './r2-ligada'
import type { SiteAParte } from './site-a-parte'
import { ORIGEM_A_PARTE, PORTA_DO_RELOGIO_A_PARTE, subirSiteAParte } from './site-a-parte'

/*
 * O SITE COM O BANCO LENTO, MUDO OU FORA (change banco-sempre-acordado, tarefas 3.2 e 3.3;
 * design.md D1, D2, D4 e D7):
 *   - 20 visitas juntas à inicial fazem um pedido por lista, e ninguém espera o banco;
 *   - depois de uma falha, 30 s sem perguntar, e "Tentar de novo" dentro e fora deles;
 *   - num site à parte, com a resposta guardada: a virada do dia com o banco fora, a atualização
 *     por trás com o banco mudo, e o que o site escreve no registro.
 *
 * Roda por último, em série, no projeto `banco-com-falha`: ninguém mais lê o banco falso, e toda
 * contagem é exata. Os 30 s passam pelo relógio de teste (banco-falso/relogio-de-teste.mjs).
 */

test.describe.configure({ mode: 'serial' })

const EVENTOS_FORA = 'Não conseguimos carregar os eventos agora.'
const NOTICIAS_FORA = 'Não conseguimos carregar as notícias agora.'
const VISITAS_JUNTAS = 20
/* Longe dos 5 s do pedido, e perto do 1,5 s da espera. */
const TETO_DA_INICIAL = 2_500
/* Quem não espera o banco responde antes do 1,5 s da espera da inicial. */
const NA_HORA = 1_000
const FIM_DO_PEDIDO = 5_500

type Tabela = 'eventos' | 'noticias'
type PorTabela = Record<Tabela, number>
const NENHUM: PorTabela = { eventos: 0, noticias: 0 }
const UM_DE_CADA: PorTabela = { eventos: 1, noticias: 1 }

/** Uma visita sem navegador: o tempo do documento inteiro, os cartões e os avisos dele. */
async function visitar(endereco: string) {
  const comeco = performance.now()
  const resposta = await fetch(endereco)
  const documento = await resposta.text()
  return {
    status: resposta.status,
    demora: Math.round(performance.now() - comeco),
    cartoes: documento.match(/<article[\s>]/g)?.length ?? 0,
    avisos: [EVENTOS_FORA, NOTICIAS_FORA].filter((aviso) => documento.includes(aviso)),
  }
}

const juntas = (endereco: string) =>
  Promise.all(Array.from({ length: VISITAS_JUNTAS }, () => visitar(endereco)))

const mudou = (
  qual: 'porTabela' | 'canceladas' | 'comItens',
  antes: EstadoDoBancoFalso,
  agora: EstadoDoBancoFalso
): PorTabela => ({
  eventos: agora[qual].eventos - antes[qual].eventos,
  noticias: agora[qual].noticias - antes[qual].noticias,
})
const pedidos = (antes: EstadoDoBancoFalso, agora: EstadoDoBancoFalso) =>
  mudou('porTabela', antes, agora)

test.afterAll(async () => {
  await trocarModo('normal')
})

const LENTIDOES: ReadonlyArray<readonly [string, ModoDoBancoFalso]> = [
  ['em 3 s', 'lento'],
  ['em 503', 'indisponivel'],
  ['mudo', 'mudo'],
]

for (const [nome, modo] of LENTIDOES) {
  test(`${VISITAS_JUNTAS} visitas juntas à inicial com o banco ${nome}: um pedido por lista`, async () => {
    const antes = await trocarModo(modo)
    const visitas = await juntas(`${ORIGEM_R2_LIGADA}/`)
    const depois = await esperarConsultas()
    const feitos = pedidos(antes, depois)
    const maior = Math.max(...visitas.map(({ demora }) => demora))
    const certas = visitas.filter(
      ({ status, avisos, cartoes }) => status === 200 && avisos.length === 2 && cartoes === 0
    ).length
    const { eventos, noticias } = depois.ultimaDuracao
    console.log(
      `[visitas juntas, banco ${nome}] pedidos: ${feitos.eventos} de eventos e ${feitos.noticias} de notícias · ` +
        `com os dois avisos: ${certas} de ${VISITAS_JUNTAS} · maior resposta: ${maior} ms · ` +
        `pedidos abertos por ${eventos} e ${noticias} ms`
    )
    expect(feitos).toEqual(UM_DE_CADA)
    expect(certas).toBe(VISITAS_JUNTAS)
    expect(maior).toBeLessThan(TETO_DA_INICIAL)
    expect(Math.max(eventos, noticias)).toBeLessThanOrEqual(FIM_DO_PEDIDO)
  })
}

const PAGINAS: ReadonlyArray<{
  endereco: string
  avisos: readonly string[]
  /** Uma visita que pergunta faz um pedido de cada lista da página. */
  umaVisita: PorTabela
  cartoes: number
}> = [
  { endereco: '/', avisos: [EVENTOS_FORA, NOTICIAS_FORA], umaVisita: UM_DE_CADA, cartoes: 5 },
  {
    endereco: '/noticias',
    avisos: [NOTICIAS_FORA],
    umaVisita: { ...NENHUM, noticias: 1 },
    cartoes: 2,
  },
  {
    endereco: '/eventos',
    avisos: [EVENTOS_FORA],
    umaVisita: { ...NENHUM, eventos: 1 },
    cartoes: 3,
  },
]

test('a pausa: depois da falha, 0 pedidos até os 30 s, mesmo com o banco de volta, e um depois deles', async () => {
  const lidos: string[] = []
  const soma = ({ eventos, noticias }: PorTabela) => eventos + noticias
  for (const { endereco, avisos, umaVisita, cartoes } of PAGINAS) {
    const url = `${ORIGEM_R2_LIGADA}${endereco}`
    const comAviso = { status: 200, avisos, cartoes: 0 }
    let antes = await trocarModo('indisponivel')
    expect(await visitar(url), `${endereco}: a visita que falha`).toMatchObject(comAviso)
    const naFalha = pedidos(antes, await lerBancoFalso())
    expect(naFalha, `${endereco}: a visita que falha`).toEqual(umaVisita)

    antes = await trocarModo('normal', { naPausa: true })
    const naPausa = [await visitar(url), await visitar(url)]
    await adiantarRelogio(20_000)
    naPausa.push(await visitar(url))
    const agora = await lerBancoFalso()
    const durante = pedidos(antes, agora)
    const maior = Math.max(...naPausa.map(({ demora }) => demora))
    expect(durante, `${endereco}: na pausa`).toEqual(NENHUM)
    for (const visita of naPausa) expect(visita, `${endereco}: na pausa`).toMatchObject(comAviso)
    expect(maior, `${endereco}: na pausa`).toBeLessThan(NA_HORA)

    await adiantarRelogio(11_000)
    const volta = await visitar(url)
    const naVolta = pedidos(agora, await lerBancoFalso())
    expect(naVolta, `${endereco}: depois dos 30 s`).toEqual(umaVisita)
    expect(volta, `${endereco}: depois dos 30 s`).toMatchObject({
      status: 200,
      avisos: [],
      cartoes,
    })
    lidos.push(
      `${endereco}: ${soma(naFalha)} na falha, ${soma(durante)} em ${naPausa.length} visitas na pausa ` +
        `(maior resposta ${maior} ms), ${soma(naVolta)} depois dos 30 s, com ${volta.cartoes} cartões`
    )
  }
  console.log(
    `[pausa] páginas: ${lidos.length} de ${PAGINAS.length} · pedidos:\n  ${lidos.join('\n  ')}`
  )
  expect(lidos).toHaveLength(PAGINAS.length)
})

test('"Tentar de novo": dentro da pausa recarrega e repete o aviso, sem pedido; depois dela, traz a lista', async ({
  page,
}) => {
  const lidos: string[] = []
  const tentar = async () => {
    const abertura = await page.evaluate(() => performance.timeOrigin)
    const antes = await lerBancoFalso()
    const links = page.getByRole('main').getByRole('link', { name: 'Tentar de novo', exact: true })
    await links.first().click()
    await page.waitForFunction((de) => performance.timeOrigin !== de, abertura)
    await page.waitForLoadState('networkidle')
    return pedidos(antes, await lerBancoFalso())
  }
  for (const { endereco, avisos, umaVisita, cartoes } of PAGINAS) {
    await trocarModo('indisponivel')
    await page.goto(`${ORIGEM_R2_LIGADA}${endereco}`, { waitUntil: 'networkidle' })
    await trocarModo('normal', { naPausa: true })

    expect(await tentar(), `${endereco}: na pausa`).toEqual(NENHUM)
    for (const aviso of avisos)
      await expect(page.getByRole('main').getByRole('heading', { name: aviso })).toBeVisible()
    await expect(page.locator('main article')).toHaveCount(0)

    await passarDaPausa()
    expect(await tentar(), `${endereco}: depois da pausa`).toEqual(umaVisita)
    await expect(page.locator('main article')).toHaveCount(cartoes)
    expect(new URL(page.url()).pathname).toBe(endereco)
    lidos.push(`${endereco}: aviso com 0 pedidos, depois ${cartoes} cartões`)
  }
  console.log(
    `["Tentar de novo" e a pausa] páginas: ${lidos.length} de ${PAGINAS.length} · ${lidos.join(' · ')}`
  )
  expect(lidos).toHaveLength(PAGINAS.length)
})

test.describe('com a resposta guardada, num site à parte', () => {
  const MINUTO = 60_000
  const DO_DIA = '[EXEMPLO] Evento de hoje, sem horário informado'
  let site: SiteAParte | undefined

  test.beforeAll(async () => {
    test.setTimeout(120_000)
    site = await subirSiteAParte()
  })

  test.afterAll(async () => {
    /* Sem o site, o erro é o da subida, e não há cópia para apagar. */
    if (!site) return
    const apagada = await site.parar()
    console.log(`[site à parte] encerrado · cópia do build apagada: ${apagada ? 'sim' : 'não'}`)
    expect(apagada, 'a cópia do build ficou no disco').toBe(true)
  })

  /** Os títulos que a página mostra, e se o do evento do dia está entre eles. */
  async function eventosEm(page: Page, caminho: string, itens: string) {
    const resposta = await page.goto(`${ORIGEM_A_PARTE}${caminho}`, { waitUntil: 'load' })
    expect(resposta?.status(), caminho).toBe(200)
    const titulos = await page.locator(itens).allInnerTexts()
    const comODoDia = titulos.some((titulo) => titulo.trim().startsWith(DO_DIA))
    return `${titulos.length} eventos, ${comODoDia ? 'com' : 'sem'} o do dia`
  }

  const lerAgendas = async (page: Page) => ({
    inicial: await eventosEm(
      page,
      '/',
      'main section:has(h2:text-is("Próximos eventos")) article h3'
    ),
    proximos: await eventosEm(page, '/eventos', 'main article h2'),
    anteriores: await eventosEm(page, '/eventos?lista=anteriores', 'main article h2'),
  })

  test('a virada do dia com o banco fora: o evento do dia vai de "Próximos" a "Anteriores", sem resposta nova', async ({
    page,
  }) => {
    /* Guarda as listas. Se a meia-noite de verdade passar no meio, guarda as do dia novo, com os
       dois relógios 10 min adiante: o Next grava a hora pela data e conta a validade pelo outro. */
    let hoje = hojeEmBrasilia()
    for (let vez = 0; ; vez += 1) {
      const antes = await trocarModo('guardavel')
      if (vez > 0) await adiantarRelogio(10 * MINUTO, PORTA_DO_RELOGIO_A_PARTE)
      await mudarData(vez * 10 * MINUTO, PORTA_DO_RELOGIO_A_PARTE)
      for (const caminho of ['/', '/noticias', '/eventos', '/eventos?lista=anteriores']) {
        expect((await visitar(`${ORIGEM_A_PARTE}${caminho}`)).avisos, caminho).toEqual([])
        await esperarConsultas()
      }
      const guardou = await lerBancoFalso()
      expect(pedidos(antes, guardou), 'quatro visitas, duas listas').toEqual(UM_DE_CADA)
      expect(mudou('comItens', antes, guardou), 'respostas guardadas').toEqual(UM_DE_CADA)
      const agora = hojeEmBrasilia()
      if (agora === hoje) break
      hoje = agora
    }

    /* O banco cai: daqui em diante, toda resposta dele é 503. */
    const antes = await trocarModo('indisponivel')
    const meiaNoite = Date.parse(`${hoje}T00:00:00-03:00`) + 24 * 60 * MINUTO
    const lidos = []
    for (const minutos of [-1, 1]) {
      await mudarData(meiaNoite + minutos * MINUTO - Date.now(), PORTA_DO_RELOGIO_A_PARTE)
      /* A guardada vence nas duas horas: a página sai com ela, e a pergunta por trás falha. */
      await adiantarRelogio(10 * MINUTO, PORTA_DO_RELOGIO_A_PARTE)
      lidos.push(await lerAgendas(page))
    }
    const depois = await esperarConsultas()
    const feitos = pedidos(antes, depois)
    const novas = mudou('comItens', antes, depois)
    const [as23h59, as00h01] = lidos
    console.log(
      `[virada do dia, banco fora] respostas novas: ${novas.eventos} de eventos e ${novas.noticias} de notícias · pedidos: ${feitos.eventos} e ${feitos.noticias}\n` +
        `  23h59: ${JSON.stringify(as23h59)}\n  00h01: ${JSON.stringify(as00h01)}`
    )
    expect(as23h59).toEqual({
      inicial: '3 eventos, com o do dia',
      proximos: '3 eventos, com o do dia',
      anteriores: '2 eventos, sem o do dia',
    })
    expect(as00h01).toEqual({
      inicial: '2 eventos, sem o do dia',
      proximos: '2 eventos, sem o do dia',
      anteriores: '3 eventos, com o do dia',
    })
    expect(novas, 'respostas novas do banco').toEqual(NENHUM)
    /* O banco foi mesmo perguntado, uma vez por lista em cada hora, e recusou. */
    expect(feitos).toEqual({ eventos: 2, noticias: 2 })
  })

  test('a atualização por trás com o banco mudo: a página na hora, com a lista, e o pedido cancelado aos 5 s', async () => {
    await mudarData(0, PORTA_DO_RELOGIO_A_PARTE)
    await adiantarRelogio(10 * MINUTO, PORTA_DO_RELOGIO_A_PARTE)
    const antes = await trocarModo('mudo')
    const visitas = await juntas(`${ORIGEM_A_PARTE}/`)
    const depois = await esperarConsultas()
    const feitos = pedidos(antes, depois)
    const maior = Math.max(...visitas.map(({ demora }) => demora))
    const certas = visitas.filter(
      ({ status, avisos, cartoes }) => status === 200 && avisos.length === 0 && cartoes === 5
    ).length
    const { eventos, noticias } = depois.ultimaDuracao
    console.log(
      `[por trás, banco mudo] ${VISITAS_JUNTAS} visitas juntas com a resposta vencida: ${certas} com a lista · ` +
        `maior resposta: ${maior} ms · pedidos: ${feitos.eventos} de eventos e ${feitos.noticias} de notícias, ` +
        `cancelados aos ${eventos} e ${noticias} ms`
    )
    expect(certas).toBe(VISITAS_JUNTAS)
    expect(maior).toBeLessThan(NA_HORA)
    expect(feitos).toEqual(UM_DE_CADA)
    expect(mudou('canceladas', antes, depois)).toEqual(UM_DE_CADA)
    expect(Math.max(eventos, noticias)).toBeLessThanOrEqual(FIM_DO_PEDIDO)
    expect(Math.min(eventos, noticias)).toBeGreaterThanOrEqual(4_500)
  })

  test('o registro do site: diz o tipo da falha, e nada do banco, do conteúdo, do endereço nem da chave', async () => {
    const saida = site?.saida() ?? ''
    const linhas = saida.split('\n').filter((linha) => linha.trim() !== '')
    const proibidos = {
      'texto do banco': [TEXTO_DO_BANCO, '42P01'],
      conteúdo: ['[EXEMPLO]', 'exemplo.invalid'],
      endereço: [new URL(ORIGEM_DO_BANCO_FALSO).host, '/rest/v1'],
      chave: [CHAVE_DO_BANCO_FALSO],
    }
    const achados = Object.entries(proibidos).map(([nome, termos]) => {
      const vezes = termos.reduce((soma, termo) => soma + saida.split(termo).length - 1, 0)
      return `${nome} ${vezes}`
    })
    const contar = (texto: string) => linhas.filter((linha) => linha.includes(texto)).length
    const em503 = contar('leitura indisponivel: resposta do banco (503)')
    const noLimite = contar('leitura indisponivel: tempo esgotado')
    const doNext = contar('revalidating cache with key')
    console.log(
      `[registro do site à parte] linhas lidas: ${linhas.length} · ocorrências: ${achados.join(', ')} · ` +
        `falhas ditas: ${em503} em 503, ${noLimite} no tempo limite, ${doNext} linhas do Next por trás`
    )
    expect(achados).toEqual(['texto do banco 0', 'conteúdo 0', 'endereço 0', 'chave 0'])
    /* Uma linha por pedido que falhou nos dois testes acima. Sem elas, o zero não provaria nada. */
    expect({ em503, noLimite }).toEqual({ em503: 4, noLimite: 2 })
    expect(doNext).toBeGreaterThan(0)
  })
})
