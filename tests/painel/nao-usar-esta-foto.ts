/*
 * "NÃO USAR ESTA FOTO", NUM NAVEGADOR DE VERDADE (change painel-de-eventos, D8; spec painel-de-noticias). O jsdom não tem o
 * campo de arquivo de um navegador nem envia nada: aqui se prova que o botão esvazia o campo, apaga o erro, devolve o
 * foco, não envia o arquivo e não mexe na foto guardada. Não é teste: usam-no foto-no-formulario.painel.ts, no Chromium,
 * e navegadores.painel.ts, no motor do iPhone.
 */
import type { Page } from '@playwright/test'
import { ERROS_DA_FOTO, TEXTOS_DA_FOTO } from '../../src/features/noticias/conteudo'
import { fotoDeMuitoDetalhe, lisa, SVG } from '../banco/fotos-geradas'
import { entrar, esperarOJavaScript, expect, NOTICIA_NOVA, NOTICIAS, type Cenario } from './apoio'
import {
  botaoDeNaoUsar,
  caixaDeTirar,
  campoDaDescricao,
  campoDaFoto,
  erroDe,
  escolher,
  esperarAFoto,
  naPorta,
  previaDaFoto,
} from './apoio-da-foto'
import { botaoDeSalvar, campo, esperarALista, preencher, seisCampos } from './apoio-das-noticias'
import { DESCRICAO } from './recusas-da-foto'

const arquivosNoCampo = (page: Page) =>
  campoDaFoto(page).evaluate((elemento) => (elemento as HTMLInputElement).files?.length ?? -1)

export async function conferirNaoUsar(page: Page, cenario: Cenario) {
  const conta = await cenario.novaConta('editor')
  const foto_arquivo = await cenario.novaFoto(await lisa(800, 500).webp().toBuffer())
  const guardada = await cenario.novaNoticia(conta, { foto_arquivo, foto_descricao: DESCRICAO })
  const pesada = await fotoDeMuitoDetalhe()
  await entrar(page, conta)
  const abrir = async (tela: string) => {
    await page.goto(tela)
    await esperarOJavaScript(page.locator('main form'))
    await expect(botaoDeNaoUsar(page), 'sem arquivo no campo').toHaveCount(0)
  }
  /** Toca no botão, e confere o que fica: o campo vazio, sem erro nem prévia, com o foco, e o botão fora da tela. */
  let desistencias = 0
  const desistir = async (onde: string, nomeDoCampo: string) => {
    expect(await arquivosNoCampo(page), `${onde}: não havia arquivo`).toBe(1)
    await botaoDeNaoUsar(page).click()
    await expect(botaoDeNaoUsar(page), onde).toHaveCount(0)
    await expect(campoDaFoto(page), `${onde}: o foco`).toBeFocused()
    expect(await arquivosNoCampo(page), `${onde}: o arquivo ficou`).toBe(0)
    expect(await erroDe(campoDaFoto(page)), `${onde}: o erro ficou`).toBe('')
    await expect(previaDaFoto(page), onde).toHaveCount(0)
    await expect(campoDaFoto(page)).toHaveAccessibleName(nomeDoCampo)
    desistencias += 1
  }
  /** Salva, e diz quantos bytes o pedido levou, se o navegador conta. */
  const salvar = async () => {
    const envio = page.waitForEvent('requestfinished', (pedido) => pedido.method() === 'POST')
    await botaoDeSalvar(page).click()
    await esperarALista(page)
    return Number((await (await envio).allHeaders())['content-length'] ?? NaN)
  }

  /* Numa notícia nova: uma que não é foto, com o erro, e uma boa. Nunca há o que tirar. */
  await abrir(NOTICIA_NOVA)
  const nova = seisCampos(cenario.tituloNovo('Sem a foto'))
  await preencher(page, nova)
  await escolher(page, SVG)
  await expect
    .poll(() => erroDe(campoDaFoto(page)), { message: 'o erro da foto recusada' })
    .toBe(ERROS_DA_FOTO['nao-e-foto'])
  await expect(caixaDeTirar(page)).toHaveCount(0)
  await desistir('nova, recusada', TEXTOS_DA_FOTO.escolher)
  await escolher(page, pesada)
  await expect(previaDaFoto(page)).toBeVisible()
  await expect(caixaDeTirar(page)).toHaveCount(0)
  await desistir('nova, aceita', TEXTOS_DA_FOTO.escolher)
  await expect(campo(page, 'titulo'), 'o texto').toHaveValue(nova.titulo)
  const semFoto = await salvar()
  const daNova = (await cenario.noticias()).find(({ titulo }) => titulo === nova.titulo)
  expect(daNova, 'a nova').toMatchObject({ foto_arquivo: null, foto_descricao: null })

  /* Na edição, com foto guardada: ela volta à tela, a caixa de tirar fica desmarcada, e salvar não mexe nela. */
  await abrir(`${NOTICIAS}/${guardada.id}`)
  const aGuardada = () => esperarAFoto(page.getByRole('main'), naPorta(foto_arquivo), DESCRICAO)
  await aGuardada()
  await escolher(page, pesada)
  await expect(previaDaFoto(page)).toBeVisible()
  await desistir('edição, aceita', TEXTOS_DA_FOTO.trocar)
  await aGuardada()
  await expect(caixaDeTirar(page), 'desistir marcou "Tirar a foto"').not.toBeChecked()
  await preencher(page, { titulo: cenario.tituloNovo('Com a guardada') })
  const comAGuardada = await salvar()
  const daEdicao = async () => (await cenario.noticias()).find(({ id }) => id === guardada.id)
  expect(await daEdicao(), 'a guardada').toMatchObject({ foto_arquivo, foto_descricao: DESCRICAO })

  /* O que daria um falso 0: sem desistir, o mesmo arquivo vai, troca a guardada, e o pedido é grande. */
  await abrir(`${NOTICIAS}/${guardada.id}`)
  await escolher(page, pesada)
  await expect(previaDaFoto(page)).toBeVisible()
  await campoDaDescricao(page).fill(DESCRICAO)
  const comFoto = await salvar()
  expect((await daEdicao())?.foto_arquivo, 'a testemunha não trocou a foto').not.toBe(foto_arquivo)
  console.log(
    `"Não usar esta foto": desistências ${desistencias} · arquivos que ficaram 0 · fotos guardadas mudadas 0 · ` +
      (Number.isNaN(comFoto)
        ? 'bytes enviados: não medidos neste navegador'
        : `bytes enviados sem a foto ${semFoto} e ${comAGuardada}, com ela ${comFoto}`)
  )
  expect(desistencias).toBe(3)
  /* Só o Chromium conta os bytes: no WebKit, quem manda o pedido é o apoio. Ali fica o que o banco diz. */
  if (page.context().browser()?.browserType().name() !== 'chromium') return
  expect(comFoto, 'o pedido com a foto').toBeGreaterThan(50_000)
  for (const bytes of [semFoto, comAGuardada])
    expect(bytes, 'o arquivo foi enviado').toBeLessThan(20_000)
}
