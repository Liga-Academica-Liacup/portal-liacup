import { expect, test } from '@playwright/test'
import { LARGURAS, ORIGEM_R2_LIGADA } from '../../playwright.config'
import { contarPedidos, primeiraLinha } from './apoio'
import { ATRASO_DO_MODO_LENTO, TEXTO_DO_BANCO } from './banco-falso/constantes.mjs'
import type { ModoDoBancoFalso } from './r2-ligada'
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
 * OS ESTADOS DE /NOTICIAS QUE DEPENDEM DO BANCO (change pagina-noticias, tarefa 3.5).
 *
 * Vazio, categoria vazia e indisponível (banco recusando), cada um nas sete larguras, com
 * a R2 ligada e o banco falso no modo do estado. O modo do banco falso é um só para todos
 * os testes: por isso este spec roda no projeto `noticias-estados`, depois dos projetos das
 * larguras (playwright.config.ts), em série, e devolve o banco ao modo normal no fim.
 *
 * Em todo estado: status 200, o título de nível 2 e a frase de apoio do estado (rodada 5,
 * nota de design D3 a D5), as ações com o destino certo, nenhum texto do banco na página,
 * um título de nível 1, axe 0, nenhuma rolagem horizontal, alvos de 44 px e nenhum pedido
 * externo. No fim, a página com o banco lento (chega pronta, sem carregando) e a página
 * com o JavaScript desligado (rodada 6, Q13 (a)). O "Tentar de novo" com JavaScript, nas duas
 * páginas da R2, está em eventos-estados.spec.ts.
 *
 * Os textos esperados estão escritos aqui, e não importados de src/: o teste confere o
 * código e não pode partir do mesmo valor.
 */

test.describe.configure({ mode: 'serial' })

const INSTAGRAM = {
  nome: 'Acompanhar no Instagram (abre em nova aba)',
  href: 'https://www.instagram.com/liacup.unb/',
  novaAba: true,
}

const ESTADOS: ReadonlyArray<{
  nome: string
  modo: ModoDoBancoFalso
  endereco: string
  titulo: string
  apoio: string
  acoes: ReadonlyArray<{ nome: string; href: string; novaAba: boolean }>
  comFiltro: boolean
}> = [
  {
    nome: 'vazio',
    modo: 'vazio',
    endereco: '/noticias',
    titulo: 'Nenhuma notícia publicada ainda.',
    apoio:
      'As notícias da Liga vão aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.',
    acoes: [INSTAGRAM],
    comFiltro: false,
  },
  {
    nome: 'categoria vazia',
    modo: 'categoria-vazia',
    endereco: '/noticias?categoria=paliativos',
    titulo: 'Nenhuma notícia nesta categoria ainda.',
    apoio: 'Escolha outra categoria acima ou veja todas as notícias de uma vez.',
    acoes: [{ nome: 'Ver todas as notícias', href: '/noticias', novaAba: false }],
    comFiltro: true,
  },
  {
    nome: 'indisponível (banco recusando)',
    modo: 'indisponivel',
    endereco: '/noticias?categoria=liga',
    titulo: 'Não conseguimos carregar as notícias agora.',
    apoio: 'Tente de novo em alguns minutos.',
    acoes: [
      { nome: 'Tentar de novo', href: '/noticias?categoria=liga', novaAba: false },
      INSTAGRAM,
    ],
    comFiltro: false,
  },
]

test.afterAll(async () => {
  await trocarModo('normal')
})

for (const estado of ESTADOS) {
  test(`/noticias no estado ${estado.nome}, nas ${LARGURAS.length} larguras`, async ({ page }) => {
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
        if ((await page.content()).includes(TEXTO_DO_BANCO))
          problemas.push('a página mostra texto interno do banco')
        const cartoes = await page.locator('main article').count()
        if (cartoes !== 0) problemas.push(`${cartoes} cartões, e não 0`)
        const filtro = await page
          .getByRole('navigation', { name: 'Filtrar notícias por categoria' })
          .count()
        if (filtro !== (estado.comFiltro ? 1 : 0))
          problemas.push(`filtro aparece ${filtro} vez(es), e não ${estado.comFiltro ? 1 : 0}`)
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
    const consultas = depois.consultas - antes.consultas
    if (consultas < LARGURAS.length)
      falhas.push(`${consultas} consultas ao banco falso, menos que ${LARGURAS.length} larguras`)
    console.log(
      `[estado ${estado.nome}] ${estado.endereco} · banco falso no modo ${depois.modo}\n` +
        `  larguras verificadas: ${larguras} de ${LARGURAS.length} · alvos medidos: ${alvos} · ` +
        `violações do axe: ${violacoes} · pedidos externos: ${externos} · consultas ao banco falso: ${consultas}`
    )
    expect(falhas, `estado ${estado.nome}:\n${falhas.join('\n')}`).toEqual([])
    expect(larguras).toBe(LARGURAS.length)
  })
}

/*
 * A PÁGINA CHEGA PRONTA DO SERVIDOR (rodada 6, Q13 (a) do gestor, 21/12/2026). A lista não
 * fica mais dentro de um <Suspense>: o servidor espera a leitura e manda a página inteira.
 * Com o banco falso no modo lento (3 s), o documento que chega já tem os dois cartões, e
 * nenhum carregando, nenhum fantasma e nenhuma região status: a página não troca nada
 * depois de aberta, então não pula. Os pedidos externos contam como nos outros estados.
 *
 * Desde a pagina-eventos (3.7), o teste prova que o banco estava mesmo lento: cada visita faz
 * exatamente uma consulta, e a resposta demora pelo menos o atraso do modo. E mede o axe e
 * os alvos da página que chegou.
 */
const CARREGANDO = 'Carregando as notícias.'

test(`/noticias com o banco lento chega pronta, nas ${LARGURAS.length} larguras: sem carregando e sem pulo`, async ({
  page,
}) => {
  test.setTimeout(240_000)
  await trocarModo('lento')
  const falhas: string[] = []
  let larguras = 0
  let externos = 0
  let violacoes = 0
  let alvos = 0
  let consultas = 0
  const demoras: number[] = []

  for (const largura of LARGURAS) {
    await page.setViewportSize({ width: largura, height: 900 })
    const problemas: string[] = []
    try {
      let documento = ''
      const antes = await lerBancoFalso()
      const inicio = performance.now()
      const pedidos = await contarPedidos(page, async () => {
        const resposta = await page.goto(`${ORIGEM_R2_LIGADA}/noticias`, { waitUntil: 'load' })
        documento = (await resposta?.text()) ?? ''
      })
      const demora = Math.round(performance.now() - inicio)
      demoras.push(demora)
      if (demora < ATRASO_DO_MODO_LENTO)
        problemas.push(`a resposta demorou ${demora} ms, menos que ${ATRASO_DO_MODO_LENTO}`)
      const feitas = (await lerBancoFalso()).porTabela.noticias - antes.porTabela.noticias
      consultas += feitas
      if (feitas !== 1) problemas.push(`${feitas} consultas de notícias, e não 1`)
      externos += pedidos.externos.length
      problemas.push(...pedidos.externos.map((url) => `pedido a domínio externo: ${url}`))
      const artigos = documento.match(/<article[\s>]/g)?.length ?? 0
      if (artigos !== 2) problemas.push(`o documento chega com ${artigos} cartões, e não 2`)
      if (documento.includes(CARREGANDO)) problemas.push('o documento traz o carregando')
      if (documento.includes('data-fantasma')) problemas.push('o documento traz cartões fantasma')
      const regioes = await page.getByRole('main').getByRole('status').count()
      if (regioes !== 0) problemas.push(`${regioes} regiões status na lista, e não 0`)
      if ((await page.locator('main article').count()) !== 2)
        problemas.push(`${await page.locator('main article').count()} cartões na tela, e não 2`)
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
    `[banco lento] /noticias · larguras verificadas: ${larguras} de ${LARGURAS.length} · ` +
      `pedidos externos: ${externos}\n` +
      `  atraso do modo: ${ATRASO_DO_MODO_LENTO} ms · respostas em ${demoras.join(', ')} ms · ` +
      `consultas de notícias: ${consultas} em ${LARGURAS.length} visitas\n` +
      `  violações do axe: ${violacoes} · alvos medidos: ${alvos}`
  )
  expect(falhas, `banco lento:\n${falhas.join('\n')}`).toEqual([])
  expect(larguras).toBe(LARGURAS.length)
})

/*
 * SEM JAVASCRIPT (rodada 6, Q13 (a)): com o JavaScript desligado no navegador, a lista, o
 * vazio, a categoria vazia e o indisponível aparecem, em 390 px, e o "Tentar de novo"
 * funciona: é um link comum que recarrega a página, e com o banco de volta a lista chega.
 */
const SEM_JAVASCRIPT: ReadonlyArray<{ nome: string; modo: ModoDoBancoFalso; endereco: string }> = [
  { nome: 'lista', modo: 'normal', endereco: '/noticias' },
  ...ESTADOS.map(({ nome, modo, endereco }) => ({ nome, modo, endereco })),
]

test('/noticias sem JavaScript: a lista e os três estados aparecem, e o "Tentar de novo" funciona', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const contexto = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 900 },
  })
  const page = await contexto.newPage()
  const falhas: string[] = []
  let conferidos = 0
  let externos = 0
  const respostas: string[] = []
  try {
    for (const caso of SEM_JAVASCRIPT) {
      await trocarModo(caso.modo)
      const problemas: string[] = []
      let status: number | undefined
      const pedidos = await contarPedidos(page, async () => {
        const resposta = await page.goto(`${ORIGEM_R2_LIGADA}${caso.endereco}`, {
          waitUntil: 'load',
        })
        status = resposta?.status()
      })
      respostas.push(`${caso.nome} ${status}`)
      if (status !== 200) problemas.push(`status ${status}, e não 200`)
      if ((await page.content()).includes(TEXTO_DO_BANCO))
        problemas.push('a página mostra texto interno do banco')
      externos += pedidos.externos.length
      problemas.push(...pedidos.externos.map((url) => `pedido a domínio externo: ${url}`))
      if ((await page.locator('main [data-fantasma]').count()) !== 0)
        problemas.push('a página ficou nos cartões fantasma')
      const estado = ESTADOS.find((possivel) => possivel.modo === caso.modo)
      if (estado) problemas.push(...(await conferirMensagem(page, estado)))
      else if ((await page.locator('main article').count()) !== 2)
        problemas.push(`${await page.locator('main article').count()} cartões, e não 2`)

      if (caso.modo === 'indisponivel') {
        await trocarModo('normal')
        const tentar = page.getByRole('main').getByRole('link', { name: 'Tentar de novo' })
        if ((await tentar.count()) !== 1) problemas.push('sem o "Tentar de novo" para clicar')
        else await tentar.click({ timeout: 10_000 })
        await page.waitForLoadState('load')
        if (new URL(page.url()).search !== '?categoria=liga')
          problemas.push(`"Tentar de novo" levou a ${page.url()}`)
        const cartoes = await page.locator('main article').count()
        if (cartoes !== 1)
          problemas.push(`"Tentar de novo", com o banco de volta: ${cartoes} cartões, e não 1`)
      }
      if (problemas.length === 0) conferidos += 1
      falhas.push(...problemas.map((problema) => `${caso.nome}: ${problema}`))
    }
  } finally {
    await contexto.close()
    await trocarModo('normal')
  }
  console.log(
    `[sem JavaScript] 390 px · casos conferidos: ${conferidos} de ${SEM_JAVASCRIPT.length} · ` +
      `pedidos externos: ${externos}\n  status: ${respostas.join(' · ')} · texto do banco procurado em cada um`
  )
  expect(falhas, `sem JavaScript:\n${falhas.join('\n')}`).toEqual([])
  expect(conferidos).toBe(SEM_JAVASCRIPT.length)
})
