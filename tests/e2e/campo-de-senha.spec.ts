import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { ALVO_MINIMO, FONTE_MINIMA_DE_CAMPO, TAGS_DO_AXE } from './apoio'
import { esperarAssentar, medir } from './refluxo'

/*
 * O CAMPO DE SENHA, COM O OLHO POR DENTRO (change recuperar-a-senha, 4.3 e D7; spec
 * entrada-no-painel, "Mostrar a senha" e "O campo de senha"), medido na vitrine.
 *
 * Num navegador de verdade, porque o jsdom não desenha a tela, não move o foco com o mouse e não
 * mostra o cursor que o Chromium zerava ao trocar o tipo da caixa.
 *
 * As sete larguras são os projetos do Playwright. As outras duas janelas entram na largura da
 * ponta, e não em teste pulado nas outras: 320 px, na de 360; e 640 × 450, que é 1280 × 900 com o
 * zoom de 200%, na de 1280.
 */
const JANELA_A_MAIS: Record<number, { width: number; height: number }> = {
  360: { width: 320, height: 900 },
  1280: { width: 640, height: 450 },
}

const MOSTRAR = 'Mostrar senha'
const OCULTAR = 'Ocultar senha'
const LONGO = 'M'.repeat(80)

/* Para o toque valer, além do mouse. */
test.use({ hasTouch: true })

const caixaDaSenha = (page: Page) => page.getByLabel('Sua senha', { exact: true }).first()
const olhoDe = (caixa: Locator) => caixa.locator('xpath=..').getByRole('button')

function janelasDe(page: Page) {
  const daVez = page.viewportSize()
  if (!daVez) throw new Error('sem janela')
  const aMais = JANELA_A_MAIS[daVez.width]
  return aMais ? [daVez, aMais] : [daVez]
}

async function abrir(page: Page, janela: { width: number; height: number }) {
  await page.setViewportSize(janela)
  await page.goto('/vitrine')
  await expect(olhoDe(caixaDaSenha(page))).toBeVisible()
  await esperarAssentar(page)
}

/** Espera a tela ser desenhada duas vezes: o cursor se perdia depois da troca, e não durante. */
const desenhar = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((pronto) =>
        requestAnimationFrame(() => requestAnimationFrame(() => pronto()))
      )
  )

const lerCaixa = (caixa: Locator) =>
  caixa.evaluate((elemento) => {
    const { type, value, selectionStart, selectionEnd } = elemento as HTMLInputElement
    return { type, value, selecao: [selectionStart, selectionEnd] }
  })

test('a caixa tem a largura da de e-mail, com um olho de 44 px dentro, e o texto para antes dele', async ({
  page,
}) => {
  const falhas: string[] = []
  const linhas: string[] = []
  let caixasMedidas = 0
  let capturas = 0
  const janelas = janelasDe(page)
  for (const janela of janelas) {
    await abrir(page, janela)
    const onde = `${janela.width} × ${janela.height}`
    const senhas = page.getByLabel(/^Sua senha/).filter({ visible: true })
    const quantas = await senhas.count()
    if (quantas !== 4) falhas.push(`${onde}: ${quantas} campos de senha na vitrine, e não 4`)

    for (let i = 0; i < quantas; i += 1) {
      const caixa = senhas.nth(i)
      const olhos = await olhoDe(caixa).count()
      if (olhos !== 1) {
        falhas.push(`${onde}, senha ${i + 1}: ${olhos} botões, e não 1`)
        continue
      }
      const medida = await caixa.evaluate((elemento) => {
        const olho = elemento.parentElement!.querySelector('button')!
        /*
         * As duas caixas na mesma coluna, como nos formulários do painel. A amostra da vitrine é
         * uma linha flexível: nela, cada caixa tem a largura do que está dentro, e a de senha
         * passa da de e-mail pelo espaço do olho. A amostra volta como estava antes do resto.
         */
        const amostra = elemento.parentElement!.parentElement!.parentElement!
        const email = document.querySelector('input[type="email"]')!.closest('div')!
        const copia = email.cloneNode(true) as HTMLElement
        amostra.append(copia)
        amostra.style.display = 'block'
        const largura = elemento.getBoundingClientRect().width
        const larguraDoEmail = copia.querySelector('input')!.getBoundingClientRect().width
        const larguraDaColuna = copia.getBoundingClientRect().width
        amostra.style.display = ''
        copia.remove()
        const a = elemento.getBoundingClientRect()
        const b = olho.getBoundingClientRect()
        const estilo = getComputedStyle(elemento)
        return {
          larguraDoEmail,
          larguraDaColuna,
          largura,
          fonte: parseFloat(estilo.fontSize),
          olho: [b.width, b.height] as const,
          dentro: b.left >= a.left && b.right <= a.right && b.top >= a.top && b.bottom <= a.bottom,
          folga:
            b.left -
            (a.right - parseFloat(estilo.borderRightWidth) - parseFloat(estilo.paddingRight)),
        }
      })
      caixasMedidas += 1
      const falhou = (oQue: string) => falhas.push(`${onde}, senha ${i + 1}: ${oQue}`)
      if (Math.abs(medida.largura - medida.larguraDoEmail) > 0.5)
        falhou(`caixa de ${medida.largura} px, e a de e-mail, ${medida.larguraDoEmail} px`)
      if (Math.abs(medida.largura - medida.larguraDaColuna) > 0.5)
        falhou(`caixa de ${medida.largura} px numa coluna de ${medida.larguraDaColuna} px`)
      if (medida.olho.some((lado) => lado < ALVO_MINIMO))
        falhou(`olho de ${medida.olho.join(' × ')} px`)
      if (!medida.dentro) falhou('o olho sai da caixa')
      if (medida.folga < 0) falhou(`o texto entra ${-medida.folga} px por baixo do olho`)
      if (medida.fonte < FONTE_MINIMA_DE_CAMPO) falhou(`fonte de ${medida.fonte} px`)
      linhas.push(
        `${onde}, senha ${i + 1}: ${medida.largura} px (e-mail ${medida.larguraDoEmail}), olho ` +
          `${medida.olho.join(' × ')}, folga ${medida.folga}`
      )
    }

    /*
     * No pixel: a área do olho é a mesma com a caixa vazia e com um texto que não cabe nela, rolado
     * até o fim. A testemunha é a área à esquerda do olho, que tem de mudar: o texto chega até ali.
     */
    const caixa = caixaDaSenha(page)
    const olho = olhoDe(caixa)
    for (const nome of [MOSTRAR, OCULTAR]) {
      await expect(olho).toHaveAccessibleName(nome)
      const fotografar = async (texto: string) => {
        await caixa.fill(texto)
        await caixa.press('End')
        await page.mouse.move(0, 0)
        const lugar = await olho.boundingBox()
        if (!lugar) throw new Error('o olho não está na tela')
        const { x, y, width, height } = lugar
        capturas += 2
        return {
          olho: await page.screenshot({ clip: { x, y, width, height } }),
          antes: await page.screenshot({ clip: { x: x - width, y, width, height } }),
        }
      }
      const vazia = await fotografar('')
      const cheia = await fotografar(LONGO)
      if (!vazia.olho.equals(cheia.olho)) falhas.push(`${onde}, "${nome}": o texto aparece no olho`)
      if (vazia.antes.equals(cheia.antes))
        falhas.push(`${onde}, "${nome}": a testemunha não viu o texto`)
      await olho.click()
    }
  }
  console.log(
    `campo de senha: janelas ${janelas.length} · caixas medidas ${caixasMedidas} · capturas ` +
      `${capturas} · falhas ${falhas.length}\n  ${linhas.join('\n  ')}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(caixasMedidas).toBe(4 * janelas.length)
})

test('mostrar e ocultar: o digitado, o cursor e o foco ficam, com o mouse, o toque e o teclado', async ({
  page,
}) => {
  const TEXTO = 'uma frase de teste'
  const SELECOES = [
    [4, 4],
    [4, 9],
  ] as const
  const janelas = janelasDe(page)
  let trocas = 0
  let digitacoes = 0
  for (const janela of janelas) {
    await abrir(page, janela)
    const caixa = caixaDaSenha(page)
    const olho = olhoDe(caixa)
    for (const jeito of ['mouse', 'toque', 'Space', 'Enter'] as const)
      for (const [inicio, fim] of SELECOES) {
        const onde = `${janela.width} px, ${jeito}, cursor de ${inicio} a ${fim}`
        await caixa.fill(TEXTO)
        /* Ida e volta: mostrar e ocultar. */
        for (const [antes, tipo, depois] of [
          [MOSTRAR, 'text', OCULTAR],
          [OCULTAR, 'password', MOSTRAR],
        ] as const) {
          await expect(olho, onde).toHaveAccessibleName(antes)
          await caixa.focus()
          const peloTeclado = jeito === 'Space' || jeito === 'Enter'
          if (peloTeclado) await page.keyboard.press('Tab')
          await caixa.evaluate(
            (elemento, [de, ate]) => (elemento as HTMLInputElement).setSelectionRange(de, ate),
            [inicio, fim] as const
          )
          if (jeito === 'mouse') await olho.click()
          else if (jeito === 'toque') await olho.tap()
          else await olho.press(jeito)
          await expect(olho, onde).toHaveAccessibleName(depois)
          await desenhar(page)
          expect(await lerCaixa(caixa), onde).toEqual({
            type: tipo,
            value: TEXTO,
            selecao: [inicio, fim],
          })
          await expect(peloTeclado ? olho : caixa, `${onde}: o foco saiu`).toBeFocused()
          expect(await olho.getAttribute('aria-pressed'), onde).toBeNull()
          await expect(olho).toHaveCount(1)
          trocas += 1
          if (peloTeclado) continue
          /* O que a pessoa vê: a letra seguinte entra onde o cursor estava. */
          await page.keyboard.type('X')
          await expect(caixa, onde).toHaveValue(`${TEXTO.slice(0, inicio)}X${TEXTO.slice(fim)}`)
          await caixa.fill(TEXTO)
          digitacoes += 1
        }
      }
  }
  console.log(
    `campo de senha: janelas ${janelas.length} · trocas ${trocas} (mouse, toque, Space e Enter) · ` +
      `letras digitadas depois da troca ${digitacoes}`
  )
  expect(trocas).toBe(janelas.length * 4 * SELECOES.length * 2)
})

test('axe, rolagem, alvos e foco, com a senha escondida e à mostra', async ({ page }) => {
  const falhas: string[] = []
  const soma = { regras: 0, textos: 0, alvos: 0, focos: 0, estados: 0 }
  const janelas = janelasDe(page)
  for (const janela of janelas) {
    await abrir(page, janela)
    const caixa = caixaDaSenha(page)
    const olho = olhoDe(caixa)
    await caixa.fill('uma frase de teste')
    for (const nome of [MOSTRAR, OCULTAR]) {
      const onde = `${janela.width} × ${janela.height}, "${nome}"`
      await expect(olho).toHaveAccessibleName(nome)
      const medida = await medir(page, 'body')
      if (medida.scrollWidth > medida.clientWidth)
        falhas.push(`${onde}: rolagem, ${medida.scrollWidth} em ${medida.clientWidth} px`)
      const { violations, passes } = await new AxeBuilder({ page }).withTags(TAGS_DO_AXE).analyze()
      for (const { id, nodes } of violations) falhas.push(`${onde}: axe ${id}, ${nodes.length} nós`)

      const lados = await page
        .locator('a[href], button, input, textarea, select')
        .filter({ visible: true })
        .evaluateAll((todos) =>
          todos.map((um) => {
            const { width, height } = um.getBoundingClientRect()
            return { nome: um.getAttribute('aria-label') ?? um.textContent ?? '', width, height }
          })
        )
      for (const { nome: alvo, width, height } of lados)
        if (width < ALVO_MINIMO || height < ALVO_MINIMO)
          falhas.push(`${onde}: alvo "${alvo}" de ${width} × ${height} px`)

      /* O contorno, na caixa e no olho: com o Tab aparece, e o ponteiro sozinho não o desenha. */
      const contorno = (alvo: Locator) =>
        alvo.evaluate((um) => {
          const { outlineStyle, outlineWidth } = getComputedStyle(um)
          return outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2
        })
      await caixa.focus()
      await page.keyboard.press('Tab')
      await expect(olho, onde).toBeFocused()
      if (!(await contorno(olho))) falhas.push(`${onde}: o olho com foco não tem contorno`)
      await page.keyboard.press('Shift+Tab')
      await expect(caixa, onde).toBeFocused()
      if (!(await contorno(caixa))) falhas.push(`${onde}: a caixa com foco não tem contorno`)
      await caixa.blur()
      for (const alvo of [caixa, olho]) {
        await alvo.hover()
        if (await contorno(alvo)) falhas.push(`${onde}: o ponteiro desenha o contorno do foco`)
      }
      soma.regras += passes.length
      soma.textos += medida.textos
      soma.alvos += lados.length
      soma.focos += 2
      soma.estados += 1
      await olho.click()
    }
  }
  console.log(
    `campo de senha: janelas ${janelas.length} · estados ${soma.estados} · regras do axe ` +
      `${soma.regras} · textos ${soma.textos} · alvos ${soma.alvos} · focos ${soma.focos} · ` +
      `falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(soma.regras, 'o axe não mediu nada').toBeGreaterThan(0)
  expect(soma.alvos, 'nenhum alvo medido').toBeGreaterThan(0)
})

test('sem JavaScript, a caixa funciona e o olho não existe', async ({ browser, baseURL }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false, baseURL })
  try {
    const page = await contexto.newPage()
    await page.goto('/vitrine')
    const senhas = page.locator('input[type="password"]')
    const quantas = await senhas.count()
    await caixaDaSenha(page).fill('digitado')
    await expect(caixaDaSenha(page)).toHaveValue('digitado')
    const olhos = await page.getByRole('button', { name: /senha$/ }).count()
    console.log(`campo de senha sem JavaScript: caixas ${quantas} · olhos ${olhos}`)
    expect(quantas).toBe(4)
    expect(olhos).toBe(0)
  } finally {
    await contexto.close()
  }
})
