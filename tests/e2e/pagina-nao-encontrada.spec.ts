import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import type { TestInfo } from '@playwright/test'
import { LARGURAS, ORIGEM_PUBLICADO } from '../../playwright.config'
import {
  LIMITE_DE_UMA_COLUNA,
  LINK_PARA_A_INICIAL,
  medirEmendaDaNaoEncontrada,
  medirNaoEncontrada,
} from './nao-encontrada'

/*
 * A PÁGINA DE NÃO ENCONTRADA (preparar-lancamento, design.md D4; spec
 * navegacao-publica). Cada largura é um projeto do Playwright, e a falha
 * nomeia a largura e o que faltou. No WebKit, a mesma medição roda no
 * navegadores.spec.ts, em 390 e 1280 px.
 *
 * Com o site não publicado, o endereço inexistente leva 307 para / : isso já
 * é conferido no interruptor.spec.ts ("primeira resposta de /sobre e de um
 * endereço inexistente, nos dois modos").
 */

const ENDERECOS = [
  { nome: '/endereco-que-nao-existe', url: `${ORIGEM_PUBLICADO}/endereco-que-nao-existe` },
  /* O endereço próprio da página em construção, com o site publicado. */
  { nome: '/em-construcao (publicado)', url: `${ORIGEM_PUBLICADO}/em-construcao` },
] as const

for (const { nome, url } of ENDERECOS) {
  test(`${nome}: 404 com a moldura, o título, o link para a inicial, axe, rolagem, alvos e pedidos`, async ({
    page,
  }, informacoes) => {
    const largura = page.viewportSize()?.width ?? 0
    const medida = await medirNaoEncontrada(page, url)

    console.log(
      `[${informacoes.project.name}] ${nome} em ${largura} px: status ${medida.status}` +
        ` · Violacoes de acessibilidade: ${medida.axe} (regras aplicadas ${medida.regrasDoAxe})` +
        ` · rolagem ${medida.rolagem}` +
        ` · alvos medidos: ${medida.alvos} · abaixo de 44 px: ${medida.alvosPequenos}` +
        ` · link "${LINK_PARA_A_INICIAL}": ${medida.link}` +
        ` · pedidos ${medida.pedidos}, externos ${medida.externos} · menu: ${medida.menu}`
    )
    expect(
      medida.problemas,
      `${largura} px, ${nome}:\n${medida.problemas.map((linha) => `${largura} px: ${linha}`).join('\n')}`
    ).toEqual([])
    expect(medida.alvos, 'a medição precisa ter visto algum alvo').toBeGreaterThan(0)
    expect(medida.regrasDoAxe, 'o axe precisa ter aplicado alguma regra').toBeGreaterThan(0)
  })
}

/*
 * Teclado (constitution e ADR-0006): o Tab chega ao link, o foco aparece e é
 * diferente do repouso, e o Enter leva à inicial.
 */
test('o link para a inicial se alcança pelo Tab, com foco visível, e o Enter leva a /', async ({
  page,
}, informacoes) => {
  const largura = page.viewportSize()?.width ?? 0
  await page.goto(`${ORIGEM_PUBLICADO}/endereco-que-nao-existe`)
  await page.mouse.move(0, 0)
  const link = page.getByRole('main').getByRole('link', { name: LINK_PARA_A_INICIAL })
  expect(await link.count(), `${largura} px: link "${LINK_PARA_A_INICIAL}" ausente`).toBe(1)

  let teclas = 0
  let chegou = false
  for (; teclas < 40 && !chegou; teclas += 1) {
    await page.keyboard.press('Tab')
    chegou = await link.evaluate((elemento) => document.activeElement === elemento)
  }
  expect(chegou, `${largura} px: o Tab não chegou ao link em 40 teclas`).toBe(true)

  const anel = () =>
    link.evaluate((elemento) => {
      const estilo = window.getComputedStyle(elemento)
      return {
        contorno: `${estilo.outlineStyle} ${estilo.outlineWidth} ${estilo.outlineColor}`,
        sombra: estilo.boxShadow,
        focoVisivel: elemento.matches(':focus-visible'),
      }
    })
  const comFoco = await anel()
  await link.evaluate((elemento: HTMLElement) => elemento.blur())
  const emRepouso = await anel()
  await link.hover()
  const noHover = await anel()
  await page.mouse.move(0, 0)

  console.log(
    `[${informacoes.project.name}] link alcançado na tecla Tab ${teclas}` +
      ` · :focus-visible ${comFoco.focoVisivel}` +
      ` · focado: contorno ${comFoco.contorno}, sombra ${comFoco.sombra}` +
      ` · repouso: contorno ${emRepouso.contorno}, sombra ${emRepouso.sombra}` +
      ` · hover: contorno ${noHover.contorno}, sombra ${noHover.sombra}`
  )
  expect(comFoco.focoVisivel, `${largura} px: o link focado por Tab sem :focus-visible`).toBe(true)
  expect(
    comFoco.contorno !== emRepouso.contorno || comFoco.sombra !== emRepouso.sombra,
    `${largura} px: o foco não muda o anel em relação ao repouso`
  ).toBe(true)
  expect(
    noHover.contorno === emRepouso.contorno && noHover.sombra === emRepouso.sombra,
    `${largura} px: o hover muda o anel, que devia ser só do foco`
  ).toBe(true)

  await link.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(`${ORIGEM_PUBLICADO}/`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
})

/*
 * EMENDA 1 (decisão do Gabriel, 16/12/2026): o "404", o parágrafo literal, a
 * arte decorativa fora do leitor de tela e a composição por largura. EMENDA 2
 * (17/12/2026): até 1024 px a arte fica oculta; acima, ao lado do texto. O resto
 * da página (h1 único, link e alvo, axe, rolagem, pedidos) é o teste de cima.
 *
 * Em quantas larguras a composição foi medida: cada largura é um projeto, num
 * processo próprio, então cada um grava o seu na saída do Playwright (apagada
 * no começo de toda execução) e imprime o total da pasta, como o
 * menu-por-teclado.spec.ts. Quem termina por último imprime as 7.
 */
type ComposicaoDaLargura = { largura: number; falhas: number; arteVisivel: boolean | null }

function registrarComposicao(informacoes: TestInfo, resultado: ComposicaoDaLargura): string {
  const pasta = join(informacoes.project.outputDir, 'composicao-da-404')
  mkdirSync(pasta, { recursive: true })
  writeFileSync(join(pasta, `${resultado.largura}.json`), JSON.stringify(resultado))
  const todas = readdirSync(pasta)
    .filter((arquivo) => arquivo.endsWith('.json'))
    .map((arquivo) => JSON.parse(readFileSync(join(pasta, arquivo), 'utf8')) as ComposicaoDaLargura)
    .sort((a, b) => a.largura - b.largura)
  const colunaUnica = todas.filter((r) => r.largura <= LIMITE_DE_UMA_COLUNA)
  const oculta = todas.filter((r) => r.arteVisivel === false).map((r) => r.largura)
  const visivel = todas.filter((r) => r.arteVisivel === true).map((r) => r.largura)
  return (
    `[${informacoes.project.name}] composição da 404 medida em ${todas.length} de ${LARGURAS.length} larguras` +
    ` (${todas.map((r) => r.largura).join(', ')}) · uma coluna em ${colunaUnica.length}` +
    ` · lado a lado em ${todas.length - colunaUnica.length}` +
    ` · arte oculta em ${oculta.length} (${oculta.join(', ')}) · arte visível em ${visivel.length} (${visivel.join(', ')})` +
    ` · com falha em ${todas.filter((r) => r.falhas > 0).length}`
  )
}

test('Emendas 1 e 2: o "404", o parágrafo literal, a arte fora do leitor de tela, oculta em uma coluna e ao lado do texto acima', async ({
  page,
}, informacoes) => {
  const largura = page.viewportSize()?.width ?? 0
  const resposta = await page.goto(`${ORIGEM_PUBLICADO}/endereco-que-nao-existe`, {
    waitUntil: 'networkidle',
  })
  expect(resposta?.status(), `${largura} px: status`).toBe(404)
  const medida = await medirEmendaDaNaoEncontrada(page, largura)
  console.log(
    `[${informacoes.project.name}] Emendas 1 e 2 em ${largura} px · anunciados no conteúdo principal: ${medida.anunciados}` +
      ` · arte: ${medida.arte} · ${medida.composicao}\n` +
      registrarComposicao(informacoes, {
        largura,
        falhas: medida.problemas.length,
        arteVisivel: medida.arteVisivel,
      })
  )
  expect(
    medida.problemas,
    `${largura} px, Emendas 1 e 2:\n${medida.problemas.map((linha) => `${largura} px: ${linha}`).join('\n')}`
  ).toEqual([])
  expect(medida.composicao, 'a composição precisa ter sido medida').not.toBe('não medida')
})
