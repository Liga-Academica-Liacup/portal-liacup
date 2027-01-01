/*
 * AS TELAS DO EDITAL MEDIDAS (change edital-como-arquivo, 4.2; spec entrada-no-painel, "As telas do painel cumprem as medidas
 * das páginas públicas"): axe, rolagem, texto cortado, alvos, campos e foco nas NOVE JANELAS, o contraste do botão e da linha
 * lido na imagem, e o envio só pelo teclado. Não é teste: usa-o a-edital.painel.ts, no Chromium.
 */
import type { Locator, Page, Route } from '@playwright/test'
import sharp from 'sharp'
import { R2_LIGADA } from '../../playwright.painel.config'
import {
  ERRO_DO_NUMERO,
  ERROS_DO_ARQUIVO,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_TELA,
  TEXTOS_DO_ENVIO,
} from '../../src/features/edital/conteudo'
import type { PassoDoEdital } from '../../src/features/edital/regras'
import { comPeso } from '../banco/pdfs-gerados'
import { EDITAL, entrar, esperarOJavaScript, expect, type Cenario } from './apoio'
import {
  avisoDoEdital,
  botaoDeEnviar,
  botaoDoPasso,
  campoDoNumero,
  campoDoPdf,
  EDITAIS_DE_TESTE,
  formularioDoEdital,
  perguntaDe,
  telaDoPasso,
  type LinhaEArquivos,
  type Pdf,
} from './apoio-do-edital'
import { contorno, CONTRASTE_MINIMO, JANELAS, Medicao, quemSeVe } from './medir-tela'
import { medidorDe } from './telas-dos-eventos'

/** O número e o peso mais largos que o portal aceita: algarismos largos, e o arquivo no teto, "3,5 MB". */
export const NO_TETO: Pdf = { numero: '88/8888', bytes: comPeso(3_670_016) }
/** Um nome de arquivo no maior tamanho do Windows, sem nenhum espaço. */
export const NOME_COMPRIDO = `${'W'.repeat(251)}.pdf`
const { primeiro } = EDITAIS_DE_TESTE

/** Um título principal, e cada campo de `onde` com nome e, se há erro, com ele na descrição. Devolve quantos campos leu. */
export async function conferirEstrutura(
  page: Page,
  erros: readonly string[] = [],
  onde = page.locator('main')
) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  const campos = onde.locator('input:not([type="hidden"])')
  const descricoes: string[] = []
  for (const campo of await campos.all()) {
    await expect(campo).toHaveAccessibleName(/\S/)
    if ((await campo.getAttribute('aria-invalid')) !== 'true') continue
    descricoes.push(
      await campo.evaluate((elemento) =>
        (elemento.getAttribute('aria-describedby') ?? '')
          .split(' ')
          .map((id) => document.getElementById(id)?.textContent ?? '')
          .join(' ')
      )
    )
  }
  const tudo = descricoes.join(' ')
  for (const erro of erros) expect(tudo, 'o erro ligado ao campo').toContain(erro)
  return campos.count()
}

/** A tela com os dois lugares ocupados e os dois campos recusados, e as três confirmações. */
export async function medirOPainelDoEdital(page: Page, cenario: Cenario, edital: LinhaEArquivos) {
  const { nasJanelas, terminar } = medidorDe(page, 'edital')
  await entrar(page, await cenario.novaConta('editor'))
  await edital.por({ noSite: primeiro, aEspera: NO_TETO })

  await page.goto(EDITAL)
  await esperarOJavaScript(formularioDoEdital(page))
  await campoDoNumero(page).fill('8'.repeat(200))
  await campoDoPdf(page).setInputFiles({
    name: NOME_COMPRIDO,
    mimeType: 'application/pdf',
    buffer: Buffer.from('isto é um texto'),
  })
  await botaoDeEnviar(page).click()
  await expect(page.getByText(TEXTOS_DO_ENVIO.avisos.invalida)).toBeVisible()
  await expect(page.getByText(NOME_COMPRIDO)).toBeVisible()
  await expect(page.getByText(TEXTOS_DA_TELA.enviar.comUmAEspera)).toBeVisible()
  const doEnvio = [ERRO_DO_NUMERO, ERROS_DO_ARQUIVO['nao-e-pdf']]
  expect(await conferirEstrutura(page, doEnvio, formularioDoEdital(page))).toBe(2)
  await nasJanelas('com os dois, e os campos recusados')

  for (const passo of ['publicar', 'tirar-do-ar', 'descartar'] as const) {
    await abrirConfirmacao(page, passo)
    await nasJanelas(passo)
  }
  terminar(4)
}

export async function abrirConfirmacao(page: Page, passo: PassoDoEdital, origem = '') {
  await page.goto(origem + telaDoPasso(origem, passo))
  await expect(perguntaDe(page, passo)).toBeVisible()
  await expect(page.getByText(TEXTOS_DA_CONFIRMACAO[passo].efeito)).toBeVisible()
  await conferirEstrutura(page)
}

/* ---------- O CONTRASTE, NA IMAGEM ---------------------------------------------------------- */

type Rgb = [number, number, number]
const luz = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((valor) => {
    const v = valor / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contraste = (a: Rgb, b: Rgb) => {
  const [x, y] = [luz(a), luz(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
/** O anel de foco fica de 2 a 4 px para fora do botão. */
const EM_VOLTA = 4

/**
 * O menor contraste do texto, da borda e do anel de um elemento com o que está atrás dele, ponto por ponto, na imagem. O axe
 * não lê o círculo da faixa, que é outro elemento por baixo. O texto e a borda somem só enquanto a imagem é feita.
 */
export async function contrasteNaImagem(page: Page, alvo: Locator) {
  await alvo.scrollIntoViewIfNeeded()
  const lido = await alvo.evaluate((elemento, emVolta) => {
    const tela = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    if (!tela) throw new Error('sem canvas para ler a cor')
    const rgba = (cor: string) => {
      tela.clearRect(0, 0, 1, 1)
      tela.fillStyle = cor
      tela.fillRect(0, 0, 1, 1)
      return Array.from(tela.getImageData(0, 0, 1, 1).data)
    }
    const { color, borderTopColor, borderTopWidth } = getComputedStyle(elemento)
    const { left, top, width, height } = elemento.getBoundingClientRect()
    const comBorda = parseFloat(borderTopWidth) > 0
    const cores = { texto: rgba(color), borda: comBorda ? rgba(borderTopColor) : null }
    const { style } = elemento as HTMLElement
    style.setProperty('transition', 'none', 'important')
    style.setProperty('color', 'transparent', 'important')
    style.setProperty('border-color', 'transparent', 'important')
    const x = Math.max(0, Math.floor(left - emVolta))
    const y = Math.max(0, Math.floor(top - emVolta))
    return {
      cores,
      caixa: {
        x,
        y,
        width: Math.min(innerWidth, Math.ceil(left + width + emVolta)) - x,
        height: Math.min(innerHeight, Math.ceil(top + height + emVolta)) - y,
      },
    }
  }, EM_VOLTA)
  const imagem = await page.screenshot({ clip: lido.caixa, scale: 'css' })
  await alvo.evaluate((elemento) => {
    for (const nome of ['transition', 'color', 'border-color'])
      (elemento as HTMLElement).style.removeProperty(nome)
  })
  const { data } = await sharp(imagem).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  let maisClaro: Rgb = [0, 0, 0]
  const menor = { texto: Infinity, borda: Infinity }
  for (let i = 0; i < data.length; i += 3) {
    const atras: Rgb = [data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0]
    if (luz(atras) > luz(maisClaro)) maisClaro = atras
    for (const parte of ['texto', 'borda'] as const) {
      const cor = lido.cores[parte]
      if (!cor) continue
      const alfa = (cor[3] ?? 255) / 255
      const sobre = atras.map((v, j) => (cor[j] ?? 0) * alfa + v * (1 - alfa)) as Rgb
      menor[parte] = Math.min(menor[parte], contraste(sobre, atras))
    }
  }
  const hex = `#${maisClaro.map((v) => v.toString(16).padStart(2, '0')).join('')}`
  return { ...menor, maisClaro: hex, pontos: data.length / 3 }
}

/** O botão e a linha sobre o roxo, nas nove janelas: 4,5 o texto, e 3 a borda. Devolve o que leu. */
export async function conferirOContraste(page: Page, onde: string) {
  const botao = page.getByRole('main').getByRole('link', { name: /^Baixar o edital \(PDF\)/ })
  const linha = page.getByRole('main').getByText(/, para consulta · /)
  const falhas: string[] = []
  const lidos: string[] = []
  let pontos = 0
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    const doBotao = await contrasteNaImagem(page, botao)
    const daLinha = await contrasteNaImagem(page, linha)
    pontos += doBotao.pontos + daLinha.pontos
    const f = (v: number) => v.toFixed(2)
    const lido =
      `${janela.width}: botão ${f(doBotao.texto)}, borda ${f(doBotao.borda)}, sobre até ${doBotao.maisClaro}; ` +
      `linha ${f(daLinha.texto)}, sobre até ${daLinha.maisClaro}`
    lidos.push(lido)
    if (Math.min(doBotao.texto, daLinha.texto) < CONTRASTE_MINIMO || doBotao.borda < 3)
      falhas.push(lido)
  }
  console.log(`contraste na imagem, ${onde}: pontos ${pontos}\n  ${lidos.join('\n  ')}`)
  expect(falhas.join('\n'), `${onde}: contraste baixo`).toBe('')
  expect(lidos).toHaveLength(JANELAS.length)
}

/**
 * A página do site nas nove janelas, do alto: rolada, o cabeçalho preso cobre o texto, e a medida o leria como sobreposição.
 * O foco, só no botão novo, pelo Tab a partir do link de antes; o do resto da página é do e2e, em processo-seletivo.spec.ts.
 */
export async function medirNoSite(visita: Page, medicao: Medicao, estado: string) {
  const botao = visita.getByRole('main').getByRole('link', { name: /^Baixar o edital \(PDF\)/ })
  const comEdital = (await botao.count()) > 0
  for (const janela of JANELAS) {
    await visita.setViewportSize(janela)
    await visita.evaluate(() => scrollTo(0, 0))
    await medicao.tela(`${estado} em ${janela.width}`)
    if (!comEdital) continue
    /* No WebKit do Playwright, nenhuma tecla para em link. */
    if (visita.context().browser()?.browserType().name() === 'webkit') await botao.focus()
    else {
      await visita
        .getByRole('main')
        .getByRole('link', { name: /@liacup\.unb/ })
        .first()
        .focus()
      await visita.keyboard.press('Tab')
    }
    await expect(botao, `${estado} em ${janela.width}: o Tab no botão`).toBeFocused()
    const anel = await contorno(botao)
    expect(anel.desenhado, `${estado} em ${janela.width}: o anel do botão`).toBe(true)
    expect(anel.contraste).toBeGreaterThanOrEqual(3)
    await botao.blur()
  }
}

/** Publica pela tela, para o site saber, mede a página com o edital mais largo, e a devolve sem ele. */
export async function medirOSiteDoEdital(
  page: Page,
  visita: Page,
  cenario: Cenario,
  edital: LinhaEArquivos
) {
  const { origem, origemDoSite } = R2_LIGADA
  await entrar(page, await cenario.novaConta('editor'), origem)
  await edital.por({ aEspera: NO_TETO })
  await abrirConfirmacao(page, 'publicar', origem)
  await conferirOContraste(page, 'a amostra da confirmação')
  await botaoDoPasso(page, 'publicar').click()
  await expect(avisoDoEdital(page, 'publicado')).toBeVisible()
  try {
    const medicao = new Medicao(visita, 'a página do site')
    await visita.goto(origemDoSite + EDITAL)
    await expect(visita.getByText('Edital 88/8888, para consulta · 3,5 MB')).toBeVisible()
    await conferirEstrutura(visita)
    await conferirOContraste(visita, 'a faixa do site')
    await medirNoSite(visita, medicao, 'com o edital')
    console.log(medicao.registro())
    expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
    expect(medicao.estados).toHaveLength(JANELAS.length)
  } finally {
    /* Sem isto, o site deste servidor guardaria o edital para os casos seguintes. */
    await abrirConfirmacao(page, 'tirar-do-ar', origem)
    await botaoDoPasso(page, 'tirar-do-ar').click()
    await expect(avisoDoEdital(page, 'fora-do-ar')).toBeVisible()
  }
}

/* ---------- SÓ PELO TECLADO ----------------------------------------------------------------- */

/**
 * Do campo do número ao envio, sem o ponteiro: a ordem, o anel no botão desenhado quando o foco está no campo transparente, a
 * lista de arquivos que a tecla abre, a troca do arquivo, "Salvando" lido durante o envio, um envio só, e o erro anunciado.
 */
export async function enviarPeloTeclado(page: Page, cenario: Cenario) {
  const { keyboard } = page
  await entrar(page, await cenario.novaConta('editor'))
  await page.goto(EDITAL)
  await esperarOJavaScript(formularioDoEdital(page))
  const dizendo = formularioDoEdital(page).locator('[role="status"]')
  await expect(dizendo).toBeAttached()
  await expect(dizendo).toHaveText('')

  await campoDoNumero(page).focus()
  await keyboard.type('02/2026')
  await keyboard.press('Tab')
  await expect(campoDoPdf(page)).toBeFocused()
  const anel = await contorno(await quemSeVe(campoDoPdf(page)))
  expect(anel.desenhado, 'o anel no botão desenhado').toBe(true)
  expect(anel.contraste).toBeGreaterThanOrEqual(3)
  const escolher = async (name: string) => {
    const [lista] = await Promise.all([page.waitForEvent('filechooser'), keyboard.press('Space')])
    await lista.setFiles({ name, mimeType: 'application/pdf', buffer: Buffer.from('um texto') })
    await expect(page.getByText(name, { exact: true })).toBeVisible()
    await expect(campoDoPdf(page), 'o foco depois da escolha').toBeFocused()
  }
  await escolher('o primeiro.pdf')
  await escolher('o segundo.pdf')
  await expect(page.getByText('o primeiro.pdf')).toHaveCount(0)
  await keyboard.press('Tab')
  await expect(botaoDeEnviar(page)).toBeFocused()

  /* O envio fica preso no caminho. */
  let envios = 0
  let soltar: (rota: Route) => void = () => {}
  const preso = new Promise<Route>((pronto) => (soltar = pronto))
  await page.route(`**${EDITAL}`, (rota) => {
    if (rota.request().method() !== 'POST') return rota.continue()
    envios += 1
    if (envios > 1) return rota.continue()
    soltar(rota)
  })
  await keyboard.press('Enter')
  const rota = await preso
  await expect(dizendo).toHaveText(TEXTOS_DO_ENVIO.enviando)
  const salvando = page.getByRole('button', { name: TEXTOS_DO_ENVIO.enviando, exact: true })
  await expect(salvando).toBeFocused()
  await expect(salvando).toHaveAttribute('aria-disabled', 'true')
  await keyboard.press('Enter')
  await rota.continue()

  await expect(
    page.getByRole('alert').filter({ hasText: TEXTOS_DO_ENVIO.avisos.invalida })
  ).toBeVisible()
  await expect(
    page.getByRole('alert').filter({ hasText: ERROS_DO_ARQUIVO['nao-e-pdf'] })
  ).toBeVisible()
  await expect(dizendo).toHaveText('')
  await expect(campoDoPdf(page), 'o foco no campo recusado').toBeFocused()
  expect(envios, 'envios').toBe(1)
  console.log(
    'edital pelo teclado: paradas 3, na ordem · listas de arquivos abertas 2 · envios 1 · anúncios 3'
  )
}
