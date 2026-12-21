import { expect, test } from '@playwright/test'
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
 * Em todo estado: status 200, a frase do estado, nenhum texto do banco na página, um título
 * de nível 1, axe 0, nenhuma rolagem horizontal, alvos de 44 px e nenhum pedido externo.
 *
 * Os textos esperados estão escritos aqui, e não importados de src/: o teste confere o
 * código e não pode partir do mesmo valor.
 */

test.describe.configure({ mode: 'serial' })

const ESTADOS: ReadonlyArray<{
  nome: string
  modo: ModoDoBancoFalso
  endereco: string
  frase: string
  comFiltro: boolean
}> = [
  {
    nome: 'vazio',
    modo: 'vazio',
    endereco: '/noticias',
    frase: 'Nenhuma notícia publicada ainda.',
    comFiltro: false,
  },
  {
    nome: 'categoria vazia',
    modo: 'categoria-vazia',
    endereco: '/noticias?categoria=paliativos',
    frase: 'Nenhuma notícia nesta categoria ainda.',
    comFiltro: true,
  },
  {
    nome: 'indisponível (banco recusando)',
    modo: 'indisponivel',
    endereco: '/noticias',
    frase: 'Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.',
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
        const main = page.getByRole('main')
        if (!(await main.getByText(estado.frase, { exact: true }).isVisible()))
          problemas.push(`sem a frase "${estado.frase}"`)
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
