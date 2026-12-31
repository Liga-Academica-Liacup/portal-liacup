/*
 * O MOTIVO DA RECUSA À VISTA (Emenda 1 da imagem-das-noticias, Q28; spec painel-de-noticias, "O formulário põe, troca e
 * tira a foto, sempre com descrição"). Não é teste: usam-no foto-no-formulario.painel.ts, no Chromium, e
 * navegadores.painel.ts, no motor do iPhone.
 */
import type { Locator, Page } from '@playwright/test'
import { ERROS_DA_FOTO, ERROS_DOS_CAMPOS } from '../../src/features/noticias/conteudo'
import { SVG } from '../banco/fotos-geradas'
import { entrar, esperarOJavaScript, expect, NOTICIA_NOVA, type Cenario } from './apoio'
import { campoDaDescricao, campoDaFoto, escolher } from './apoio-da-foto'
import { botaoDeSalvar, campo, esperarAviso, preencher, seisCampos } from './apoio-das-noticias'
import { quemSeVe } from './medir-tela'
import { boa, DESCRICAO } from './recusas-da-foto'

/** Largura, altura e se o campo cabe com o erro. Na de 600 px de altura, o link fica no fim da tela. */
const JANELAS = [
  [1280, 720, true],
  [1280, 600, true],
  [390, 844, true],
  [640, 150, false],
] as const

const lugar = (alvo: Locator) =>
  alvo.evaluate((elemento) => {
    const { top, bottom } = elemento.getBoundingClientRect()
    return { cima: Math.round(top), baixo: Math.round(bottom), janela: innerHeight, em: scrollY }
  })

export async function conferirMotivoAVista(page: Page, cenario: Cenario) {
  await entrar(page, await cenario.novaConta('editor'))
  const recusas = [
    {
      nome: 'link',
      alvo: campo(page, 'link_externo'),
      erro: ERROS_DOS_CAMPOS.endereco,
      por: () => campo(page, 'link_externo').fill('http://a'),
    },
    {
      nome: 'foto',
      alvo: campoDaFoto(page),
      erro: ERROS_DA_FOTO['nao-e-foto'],
      por: async () => {
        await escolher(page, SVG)
        await campoDaDescricao(page).fill(DESCRICAO)
      },
    },
    {
      nome: 'descrição',
      alvo: campoDaDescricao(page),
      erro: ERROS_DA_FOTO.semDescricao,
      por: async () => escolher(page, await boa()),
    },
  ]
  const registros: string[] = []
  const fora: string[] = []
  for (const [width, height, cabem] of JANELAS)
    for (const { nome, alvo, erro, por } of recusas) {
      await page.setViewportSize({ width, height })
      await page.goto(NOTICIA_NOVA)
      await esperarOJavaScript(page.locator('main form'))
      await preencher(page, seisCampos(cenario.tituloNovo('Recusada')))
      await por()
      await botaoDeSalvar(page).click()
      await esperarAviso(page, 'invalida')
      await expect(alvo, nome).toBeFocused()
      expect(await alvo.getAttribute('aria-invalid'), nome).toBe('true')
      const motivo = page.getByRole('main').getByRole('alert').filter({ hasText: erro })
      const doErro = await lugar(motivo)
      const doCampo = await lugar(await quemSeVe(alvo))
      /* Sem animação: um quarto de segundo depois, a tela está no mesmo lugar. */
      await page.waitForTimeout(250)
      const parada = (await lugar(motivo)).em === doErro.em
      const { cima, baixo, janela } = {
        ...doErro,
        cima: cabem ? Math.min(doCampo.cima, doErro.cima) : doErro.cima,
        baixo: cabem ? Math.max(doCampo.baixo, doErro.baixo) : doErro.baixo,
      }
      registros.push(`${nome} em ${width} × ${height}: ${cima} a ${baixo} de ${janela} px`)
      if (cima < 0 || baixo > janela || !parada) fora.push(registros.at(-1) ?? nome)
    }
  console.log(`o motivo à vista: ${registros.length} recusas\n  ${registros.join('\n  ')}`)
  expect(registros).toHaveLength(JANELAS.length * recusas.length)
  expect(fora.join('\n')).toBe('')
}
