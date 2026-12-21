import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { LARGURAS, ORIGEM_R2_LIGADA } from '../../playwright.config'
import { contarPedidos, primeiraLinha } from './apoio'
import { TEXTO_DO_BANCO } from './banco-falso/constantes.mjs'
import type { ModoDoBancoFalso } from './r2-ligada'
import {
  lerBancoFalso,
  medirAlvos,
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
 * externo. O carregando (modo lento do banco falso) está no fim, com a medida do pulo.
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

/* O título, a frase e as ações do estado, dentro do <main>. Devolve os problemas. */
async function conferirMensagem(page: Page, estado: (typeof ESTADOS)[number]): Promise<string[]> {
  const problemas: string[] = []
  const main = page.getByRole('main')
  const titulos = await main.getByRole('heading', { level: 2 }).allInnerTexts()
  if (titulos.length !== 1 || titulos[0]?.trim() !== estado.titulo)
    problemas.push(`títulos de nível 2 [${titulos.join(' | ')}], e não só "${estado.titulo}"`)
  if (!(await main.getByText(estado.apoio, { exact: true }).isVisible()))
    problemas.push(`sem a frase de apoio "${estado.apoio}"`)
  const regiao = main.getByRole('status')
  if ((await regiao.count()) !== 1)
    problemas.push(`${await regiao.count()} regiões status, e não 1`)
  else if (!(await regiao.innerText()).includes(estado.titulo))
    problemas.push('o título do estado fora da região status')
  if ((await main.getByRole('alert').count()) !== 0) problemas.push('o estado usa role="alert"')
  for (const acao of estado.acoes) {
    const link = main.getByRole('link', { name: acao.nome, exact: true })
    if ((await link.count()) !== 1) {
      problemas.push(`a ação "${acao.nome}" aparece ${await link.count()} vez(es), e não 1`)
      continue
    }
    const href = await link.getAttribute('href')
    if (href !== acao.href) problemas.push(`"${acao.nome}" leva a ${href}, e não a ${acao.href}`)
    const alvo = await link.getAttribute('target')
    const rel = (await link.getAttribute('rel')) ?? ''
    if (acao.novaAba && (alvo !== '_blank' || rel !== 'noopener noreferrer'))
      problemas.push(`"${acao.nome}": target "${alvo}" e rel "${rel}"`)
    if (!acao.novaAba && alvo !== null) problemas.push(`"${acao.nome}" abre em outra aba`)
  }
  return problemas
}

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
 * O CARREGANDO (rodada 5, nota de design D7 e D8): o banco falso no modo lento segura a
 * resposta por 3 s. Enquanto isso, a página mostra o filtro e três cartões fantasma,
 * escondidos do leitor de tela, e a região status com "Carregando as notícias.". Quando a
 * lista chega, a página não pode pular: o filtro fica no mesmo lugar, e o primeiro cartão
 * começa onde o primeiro fantasma começava. A diferença de altura entre o primeiro fantasma
 * e o primeiro cartão é medida e impressa em cada largura.
 */
const CARREGANDO = 'Carregando as notícias.'
const LIMITE_DO_PULO = 0.5

type Caixa = { topo: number; altura: number }

async function caixa(page: Page, seletor: string): Promise<Caixa | null> {
  return page.evaluate((seletor) => {
    const elemento = document.querySelector(seletor)
    if (!elemento) return null
    const retangulo = elemento.getBoundingClientRect()
    return { topo: retangulo.top + window.scrollY, altura: retangulo.height }
  }, seletor)
}

test(`/noticias carregando, nas ${LARGURAS.length} larguras: filtro, fantasmas e nenhum pulo`, async ({
  page,
}) => {
  test.setTimeout(240_000)
  await trocarModo('lento')
  const falhas: string[] = []
  const medidas: string[] = []
  let larguras = 0
  let violacoes = 0
  let alvos = 0

  for (const largura of LARGURAS) {
    await page.setViewportSize({ width: largura, height: 900 })
    const problemas: string[] = []
    try {
      await page.goto(`${ORIGEM_R2_LIGADA}/noticias`, { waitUntil: 'commit' })
      const regiao = page.getByRole('main').getByRole('status')
      await expect(regiao).toHaveText(CARREGANDO, { timeout: 2_000 })
      const fantasmas = page.locator('main [data-fantasma="noticia"]')
      if ((await fantasmas.count()) !== 3)
        problemas.push(`${await fantasmas.count()} fantasmas, e não 3`)
      const escondidos = await fantasmas.evaluateAll(
        (todos) =>
          todos.filter((fantasma) => fantasma.closest('[aria-hidden="true"]') !== null).length
      )
      if (escondidos !== 3)
        problemas.push(`${escondidos} fantasmas escondidos do leitor de tela, e não 3`)
      const filtro = page.getByRole('navigation', { name: 'Filtrar notícias por categoria' })
      if ((await filtro.count()) !== 1) problemas.push('sem o filtro no carregando')
      const doAxe = await violacoesDoAxe(page)
      violacoes += doAxe.length
      problemas.push(...doAxe.map((v) => `axe no carregando: ${v}`))
      const rolagem = await rolagemHorizontal(page)
      if (rolagem.rola) problemas.push(`rolagem horizontal no carregando: ${rolagem.texto}`)
      const medida = await medirAlvos(page)
      problemas.push(...medida.abaixo)
      const filtroAntes = await caixa(page, 'main nav')
      const fantasmaAntes = await caixa(page, 'main [data-fantasma="noticia"]')
      if ((await page.locator('main article').count()) !== 0)
        problemas.push('a lista chegou antes da medida do carregando')

      await expect(page.locator('main article')).toHaveCount(2, { timeout: 8_000 })
      const filtroDepois = await caixa(page, 'main nav')
      const cartaoDepois = await caixa(page, 'main article')
      if (!filtroAntes || !fantasmaAntes || !filtroDepois || !cartaoDepois)
        problemas.push('não achou o filtro, o fantasma ou o cartão para medir')
      else {
        const pulaFiltro = Math.abs(filtroDepois.topo - filtroAntes.topo)
        const pulaCartao = Math.abs(cartaoDepois.topo - fantasmaAntes.topo)
        const alturas = cartaoDepois.altura - fantasmaAntes.altura
        medidas.push(
          `${largura} px: filtro ${pulaFiltro.toFixed(2)} px · início do 1º cartão ${pulaCartao.toFixed(2)} px · ` +
            `altura do 1º cartão ${cartaoDepois.altura.toFixed(2)} contra ${fantasmaAntes.altura.toFixed(2)} do fantasma (${alturas >= 0 ? '+' : ''}${alturas.toFixed(2)} px)`
        )
        if (pulaFiltro > LIMITE_DO_PULO) problemas.push(`o filtro pulou ${pulaFiltro} px`)
        if (pulaCartao > LIMITE_DO_PULO)
          problemas.push(`o 1º cartão começa ${pulaCartao} px longe do 1º fantasma`)
      }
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
    `[estado carregando] /noticias · banco falso no modo lento\n` +
      `  larguras verificadas: ${larguras} de ${LARGURAS.length} · alvos medidos: ${alvos} · violações do axe: ${violacoes}\n` +
      `  o pulo, quando a lista chega:\n    ${medidas.join('\n    ')}`
  )
  expect(falhas, `estado carregando:\n${falhas.join('\n')}`).toEqual([])
  expect(larguras).toBe(LARGURAS.length)
})
