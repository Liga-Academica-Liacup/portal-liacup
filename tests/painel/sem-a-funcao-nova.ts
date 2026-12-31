import type { Page } from '@playwright/test'
import { entrar, esperarOJavaScript, expect, NOTICIA_NOVA, NOTICIAS, type Cenario } from './apoio'
import { esperarAFoto, naPorta, porFoto } from './apoio-da-foto'
import { botaoDeSalvar, esperarALista, preencher, seisCampos } from './apoio-das-noticias'
import { boa, DESCRICAO } from './recusas-da-foto'

/*
 * O IPHONE COM SISTEMA MAIS ANTIGO (change imagem-das-noticias, 4.5): o Safari 16.4 e o Chrome 111, que o Next atende,
 * não têm `Promise.withResolvers`. Aqui ela é retirada antes de cada página carregar. Não é teste: quem o roda é
 * foto-no-formulario.painel.ts, no Chromium, e navegadores.painel.ts, no motor do iPhone.
 */
export async function salvarSemAFuncaoNova(page: Page, cenario: Cenario) {
  await page.addInitScript(() => Reflect.deleteProperty(Promise, 'withResolvers'))
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  await page.goto(NOTICIA_NOVA)
  await esperarOJavaScript(page.locator('main form'))
  expect(await page.evaluate(() => 'withResolvers' in Promise), 'a função ainda existe').toBe(false)
  const digitado = seisCampos(cenario.tituloNovo('Sem a função nova'))
  await preencher(page, digitado)
  await porFoto(page, await boa(), DESCRICAO, true)
  await botaoDeSalvar(page).click()
  await esperarALista(page)
  const [salva, ...outras] = await cenario.noticias()
  expect(outras).toEqual([])
  expect(salva).toMatchObject({ titulo: digitado.titulo, foto_descricao: DESCRICAO })
  await page.goto(`${NOTICIAS}/${salva?.id}`)
  await esperarAFoto(page.getByRole('main'), naPorta(salva?.foto_arquivo ?? ''), DESCRICAO)
}
