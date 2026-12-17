import { expect, test } from '@playwright/test'
import { ORIGEM_PUBLICADO } from '../../playwright.config'
import { LINK_PARA_A_INICIAL, medirNaoEncontrada } from './nao-encontrada'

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
