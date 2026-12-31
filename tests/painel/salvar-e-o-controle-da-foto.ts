/*
 * "SALVAR" À VISTA E UM CONTROLE SÓ PARA A FOTO (Emenda 1 da imagem-das-noticias; spec painel-de-noticias, "O formulário
 * põe, troca e tira a foto, sempre com descrição"). Não é teste: usam-no foto-no-formulario.painel.ts, no Chromium, e
 * navegadores.painel.ts, no motor do iPhone.
 */
import type { Page } from '@playwright/test'
import {
  ERROS_DA_FOTO,
  ERROS_DOS_CAMPOS,
  TEXTOS_DA_FOTO,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import { CAMPOS_DA_FOTO } from '../../src/features/noticias/tipos'
import { DESTINO_DO_FORMULARIO } from '../../src/lib/utils/painel-publicado'
import { lisa, SVG } from '../banco/fotos-geradas'
import { ALVO_MINIMO } from '../e2e/apoio'
import {
  entrar,
  esperarOJavaScript,
  expect,
  NA_HOSPEDAGEM,
  NOTICIA_NOVA,
  NOTICIAS,
  type Cenario,
} from './apoio'
import {
  botaoDeNaoUsar,
  caixaDeTirar,
  campoDaDescricao,
  campoDaFoto,
  escolher,
  esperarAFoto,
  naPorta,
  previaDaFoto,
} from './apoio-da-foto'
import {
  botaoDeSalvar,
  campo,
  CAMPOS,
  esperarAviso,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { contorno, quemSeVe } from './medir-tela'
import { boa, DESCRICAO } from './recusas-da-foto'

/* ---------- "SALVAR" À VISTA ---------------------------------------------------------------- */

/** Onde está "Salvar" na janela, e se ele aparece inteiro, sem nada por cima. */
export const lerSalvar = (page: Page) =>
  botaoDeSalvar(page).evaluate((botao) => {
    const { left, right, top, bottom } = botao.getBoundingClientRect()
    const [x, y] = [(left + right) / 2, (top + bottom) / 2]
    const pontos = [
      [left + 2, y],
      [right - 2, y],
      [x, top + 2],
      [x, bottom - 2],
    ] as const
    return {
      cima: Math.round(top),
      baixo: Math.round(bottom),
      rolagem: Math.round(scrollY),
      inteiro:
        top >= 0 &&
        bottom <= innerHeight &&
        pontos.every(([a, b]) => botao.contains(document.elementFromPoint(a, b))),
    }
  })

/** Como no protótipo: os campos à esquerda; à direita, "Salvar" em cima e a foto logo embaixo, com o mesmo vão. */
async function conferirAsColunas(page: Page) {
  const cartoes = await page.locator('main form').evaluate((formulario) => {
    const [campos, coluna] = [...formulario.children].filter(({ tagName }) => tagName !== 'INPUT')
    return [campos, ...(coluna?.children ?? [])].flatMap((cartao) => {
      if (!cartao) return []
      const { left, right, top, bottom } = cartao.getBoundingClientRect()
      return [{ left, right, top, bottom }]
    })
  })
  /* Na ordem do HTML, que mudou por decisão do Gabriel (31/12/2026 03:01): "Salvar" é o último, e se vê em cima. */
  const [campos, foto, salvar] = cartoes
  if (!campos || !foto || !salvar || cartoes.length !== 3) throw new Error('não são três cartões')
  const perto = (a: number, b: number, oQue: string) =>
    expect(Math.abs(a - b), oQue).toBeLessThanOrEqual(0.5)
  perto(salvar.top, campos.top, '"Salvar" no alto, com os campos')
  perto(foto.left, salvar.left, 'a foto na coluna de "Salvar"')
  perto(foto.right, salvar.right, 'a foto da largura de "Salvar"')
  const vao = salvar.left - campos.right
  expect(vao, '"Salvar" à direita dos campos').toBeGreaterThan(0)
  perto(foto.top - salvar.bottom, vao, 'a foto logo embaixo de "Salvar"')
  return `campos à esquerda; "Salvar" e, ${vao.toFixed(1)} px embaixo, a foto`
}

/**
 * Em 1280 por 720, "Salvar" inteiro ao abrir e com a recusa em todos os campos ou só no último. Com a recusa só da foto,
 * o foco vai a ela e a tela rola; e em 1024 os cartões ficam um embaixo do outro: ali o número só vai para o registro.
 *
 * A ORDEM mudou por decisão do Gabriel (31/12/2026 03:01, change painel-de-eventos): no HTML, no teclado e no celular, os
 * campos, a foto e "Salvar". Só com duas colunas ele se vê antes da foto. Antes, era campos, "Salvar" e a foto.
 */
export async function conferirSalvarAVista(page: Page, cenario: Cenario) {
  const conta = await cenario.novaConta('editor')
  /* Cada notícia com a própria foto: o banco não aceita a mesma em duas. */
  const comFoto = async () => ({
    foto_arquivo: await cenario.novaFoto(await lisa(800, 500).webp().toBuffer()),
    foto_descricao: DESCRICAO,
  })
  const rascunho = await cenario.novaNoticia(conta, await comFoto())
  /* O texto de cima do botão é maior na publicada. No projeto de teste ela apareceria nas prévias. */
  const publicada = NA_HOSPEDAGEM
    ? null
    : await cenario.novaNoticia(conta, { ...(await comFoto()), publicado: true })
  await entrar(page, conta)
  await page.setViewportSize({ width: 1280, height: 720 })
  const registros: string[] = []
  const fora: string[] = []
  /** `rola`: o erro não caberia na janela, e a tela vai até ele. "Salvar" continua inteiro. */
  const ler = async (estado: string, exigido = true, rola = false) => {
    const { cima, baixo, rolagem, inteiro } = await lerSalvar(page)
    registros.push(
      `${estado}: ${cima} a ${baixo} px, rolagem ${rolagem}, ${inteiro ? 'inteiro' : 'NÃO inteiro'}`
    )
    if (exigido && (!inteiro || (!rola && rolagem !== 0))) fora.push(registros.at(-1) ?? estado)
  }
  /** Com "Salvar" fora da vista, o motivo da recusa tem de estar inteiro na janela. */
  const erroAVista = (erro: string) =>
    expect(page.getByRole('main').getByRole('alert').filter({ hasText: erro })).toBeInViewport({
      ratio: 1,
    })
  const abrirNova = async () => {
    await page.goto(NOTICIA_NOVA)
    await esperarOJavaScript(page.locator('main form'))
  }

  await abrirNova()
  await ler('sem foto')
  registros.push(await conferirAsColunas(page))
  await page.setViewportSize({ width: 1024, height: 720 })
  await ler('sem foto, em 1024', false)
  await page.setViewportSize({ width: 1280, height: 720 })
  for (const [nome, noticia] of [
    ['rascunho com foto', rascunho],
    ['publicada com foto', publicada],
  ] as const) {
    if (!noticia) continue
    await page.goto(`${NOTICIAS}/${noticia.id}`)
    await esperarOJavaScript(page.locator('main form'))
    await expect(page.getByRole('img', { name: DESCRICAO, exact: true })).toHaveAttribute(
      'src',
      naPorta(noticia.foto_arquivo ?? '')
    )
    await ler(nome)
    registros.push(await conferirAsColunas(page))
  }
  const { arquivo, descricao, tirar } = CAMPOS_DA_FOTO
  const { salvar, cancelar } = TEXTOS_DO_FORMULARIO
  /* A última aberta: no projeto de teste, o rascunho, que tem o botão de revisar. */
  const doCartao = publicada ? [salvar, cancelar] : [salvar, DESTINO_DO_FORMULARIO.campo, cancelar]
  /* O Safari, de fábrica, pula os links no Tab, e "Cancelar" é um link: ali, ele não conta. */
  const semLinks = page.context().browser()?.browserType().name() === 'webkit'
  const doTeclado = (lista: readonly string[]) =>
    lista.filter((parada) => !(semLinks && parada === cancelar))
  /* A ordem do teclado, na edição com foto: os campos, a foto, "Salvar" e os outros do cartão dele. Mudou por decisão do
     Gabriel (31/12/2026 03:01): a foto vinha por último. */
  const esperadas = doTeclado([...CAMPOS, arquivo, descricao, tirar, ...doCartao])
  await campo(page, 'titulo').focus()
  const paradas = ['titulo']
  for (let i = 0; i < 20 && paradas.at(-1) !== esperadas.at(-1); i += 1) {
    await page.keyboard.press('Tab')
    const parada = await page.evaluate(
      () =>
        document.activeElement?.getAttribute('name') ?? document.activeElement?.textContent ?? ''
    )
    /* O campo de data tem uma parada para o dia, o mês, o ano e o calendário. */
    if (parada !== paradas.at(-1)) paradas.push(parada)
  }
  expect(paradas).toEqual(esperadas)

  await abrirNova()
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  await expect(campo(page, 'titulo')).toBeFocused()
  await ler('com a recusa nos campos')

  await abrirNova()
  await preencher(page, { ...seisCampos(cenario.tituloNovo('Recusada')), link_externo: 'http://a' })
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  await expect(campo(page, 'link_externo')).toBeFocused()
  await ler('só o link recusado', true, true)
  await erroAVista(ERROS_DOS_CAMPOS.endereco)

  await abrirNova()
  await preencher(page, seisCampos(cenario.tituloNovo('Recusada')))
  await escolher(page, SVG)
  await campoDaDescricao(page).fill(DESCRICAO)
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  await expect(campoDaFoto(page)).toBeFocused()
  await ler('só a foto recusada', false)
  await erroAVista(ERROS_DA_FOTO['nao-e-foto'])

  await abrirNova()
  await preencher(page, seisCampos(cenario.tituloNovo('Recusada')))
  await escolher(page, await boa())
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  await expect(campoDaDescricao(page)).toBeFocused()
  await ler('só a descrição recusada', false)
  await erroAVista(ERROS_DA_FOTO.semDescricao)

  /* No celular, um embaixo do outro: a foto antes de "Salvar", na notícia nova e na edição com foto. Mudou por decisão do
     Gabriel (31/12/2026 03:01): era "Salvar" antes da foto, como no protótipo. */
  for (const tela of [NOTICIA_NOVA, `${NOTICIAS}/${rascunho.id}`]) {
    await page.goto(tela)
    await esperarOJavaScript(page.locator('main form'))
    for (const width of [390, 1024]) {
      await page.setViewportSize({ width, height: 844 })
      const alvos = [
        campo(page, 'link_externo'),
        await quemSeVe(campoDaFoto(page)),
        campoDaDescricao(page),
        botaoDeSalvar(page),
      ]
      const ordem: number[] = []
      for (const alvo of alvos) ordem.push(Math.round((await alvo.boundingBox())?.y ?? NaN))
      expect(ordem, `em ${width}: os campos, a foto e "Salvar"`).toEqual(
        ordem.toSorted((a, b) => a - b)
      )
      registros.push(`em ${width}: campo, foto, descrição e "Salvar" em ${ordem.join(', ')} px`)
    }
    /* Um pixel a mais, e são duas colunas. */
    await page.setViewportSize({ width: 1025, height: 844 })
    registros.push(`em 1025: ${await conferirAsColunas(page)}`)
  }
  /* E a recusa só da foto, no celular, também leva o foco a ela. */
  await page.setViewportSize({ width: 390, height: 844 })
  await abrirNova()
  await preencher(page, seisCampos(cenario.tituloNovo('Recusada')))
  await escolher(page, SVG)
  await campoDaDescricao(page).fill(DESCRICAO)
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  await expect(campoDaFoto(page)).toBeFocused()
  await erroAVista(ERROS_DA_FOTO['nao-e-foto'])
  console.log(
    `"Salvar" em 1280 × 720:\n  ${registros.join('\n  ')}\n  teclado: ${paradas.join(', ')}`
  )
  expect(fora.join('\n')).toBe('')
}

/* ---------- UM CONTROLE SÓ -------------------------------------------------------------------- */

/** O que se vê para escolher a foto: o botão desenhado, o campo do navegador e o nome do arquivo em texto. */
const lerControles = (page: Page) =>
  campoDaFoto(page).evaluate((elemento) => {
    const campo = elemento as HTMLInputElement
    const seVe = (alvo: Element | null | undefined) => {
      if (!alvo?.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
      const { width, height } = alvo.getBoundingClientRect()
      for (let no: Element | null = alvo; no; no = no.parentElement)
        if (getComputedStyle(no).clipPath !== 'none') return false
      return width > 2 && height > 2
    }
    const arquivo = campo.files?.[0]?.name ?? ''
    const textos = [...(campo.closest('[role="group"]')?.querySelectorAll('p') ?? [])]
    return {
      botao: seVe(campo.labels?.[0]),
      campo: seVe(campo),
      arquivo,
      nomes: textos.filter((texto) => /\.(jpg|png)$/.test(texto.textContent ?? '') && seVe(texto))
        .length,
    }
  })

export async function conferirUmControleSo(page: Page, cenario: Cenario, comJavaScript: boolean) {
  /* Uma escuta desde o começo: a lista de arquivos do aparelho abriria antes de a primeira espera a pegar. */
  page.on('filechooser', () => {})
  const conta = await cenario.novaConta('editor')
  const foto_arquivo = await cenario.novaFoto(await lisa(800, 500).webp().toBuffer())
  const { id } = await cenario.novaNoticia(conta, { foto_arquivo, foto_descricao: DESCRICAO })
  await entrar(page, conta)
  let conferidos = 0
  /** `escolhido`: há um arquivo no campo. O nome dele em texto só com JavaScript: sem ele, o campo o mostra. */
  const conferir = async (quando: string, escolhido: boolean) => {
    await expect
      .poll(() => lerControles(page), { message: quando })
      .toEqual({
        botao: comJavaScript,
        campo: !comJavaScript,
        arquivo: escolhido ? 'foto.jpg' : '',
        nomes: escolhido && comJavaScript ? 1 : 0,
      })
    conferidos += 1
  }
  const abrir = async (caminho: string) => {
    await page.goto(caminho)
    if (comJavaScript) await esperarOJavaScript(page.locator('main form'))
  }

  await abrir(NOTICIA_NOVA)
  await conferir('ao abrir', false)
  const daFoto = campoDaFoto(page)
  await expect(daFoto).toHaveAccessibleName(TEXTOS_DA_FOTO.escolher)
  await expect(daFoto).toHaveAccessibleDescription(new RegExp(TEXTOS_DA_FOTO.ajuda.slice(0, 20)))
  const visto = await quemSeVe(daFoto)
  const caixa = await visto.boundingBox()
  expect(Math.min(caixa?.width ?? 0, caixa?.height ?? 0)).toBeGreaterThanOrEqual(ALVO_MINIMO)

  /* O anel só com o foco do teclado, e em quem se vê. */
  expect((await contorno(visto)).desenhado, 'anel sem foco').toBe(false)
  await campo(page, 'link_externo').focus()
  await page.keyboard.press('Tab')
  /* Mudou por decisão do Gabriel (31/12/2026 03:01): entre os dois ficava o cartão "Salvar". */
  await expect(daFoto, 'depois do link, a foto').toBeFocused()
  const anel = await contorno(visto)
  expect(anel.desenhado, 'o anel no que se vê').toBe(true)
  expect(anel.contraste).toBeGreaterThanOrEqual(3)

  /* O toque no que se vê abre a lista de arquivos. */
  const [lista] = await Promise.all([page.waitForEvent('filechooser'), visto.click()])
  await lista.setFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: await boa() })
  await conferir('depois da escolha', true)
  if (comJavaScript) {
    await expect(previaDaFoto(page)).toBeVisible()
    await expect(daFoto).toHaveAccessibleName(TEXTOS_DA_FOTO.trocar)
  }
  await daFoto.setInputFiles([])
  await conferir('depois de desistir', false)
  if (comJavaScript) {
    await escolher(page, await boa())
    await conferir('escolhida de novo', true)
    /* Numa notícia sem foto guardada não há o que tirar: quem desiste usa o outro (painel-de-eventos, D8). */
    await expect(caixaDeTirar(page)).toHaveCount(0)
    await botaoDeNaoUsar(page).click()
    await conferir('depois de "Não usar esta foto"', false)
  }

  await abrir(`${NOTICIAS}/${id}`)
  await esperarAFoto(page.getByRole('main'), naPorta(foto_arquivo), DESCRICAO)
  await expect(campoDaFoto(page)).toHaveAccessibleName(TEXTOS_DA_FOTO.trocar)
  await conferir('com a foto guardada', false)
  await escolher(page, await boa())
  await conferir('com outra no lugar da guardada', true)
  if (comJavaScript) {
    await caixaDeTirar(page).check()
    await conferir('depois de marcar "Tirar a foto"', false)
  }

  console.log(
    `um controle só, ${comJavaScript ? 'com' : 'sem'} JavaScript: momentos ${conferidos} · com os dois 0 · ` +
      `${caixa?.width.toFixed(0)} × ${caixa?.height.toFixed(0)} px · anel com ${anel.contraste.toFixed(2)}:1`
  )
  expect(conferidos).toBe(comJavaScript ? 8 : 5)
}
