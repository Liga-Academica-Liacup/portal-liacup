/*
 * O CAMINHO DE UMA NOTÍCIA NO PAINEL (change painel-de-noticias, 4.1; spec painel-de-noticias, "Criar
 * um rascunho", "Editar um rascunho", e publicacao-do-site, "O caminho inteiro"). Não é teste: usam-no
 * caminho-das-noticias.painel.ts, no Chromium, e navegadores.painel.ts, no motor do iPhone.
 *
 * Entra, cria, vê na lista, abre e cancela, edita e sai, sempre pela tela. O SERVIDOR TEM AS PÁGINAS DA R2
 * LIGADAS: depois de salvar, `/noticias` também poderia ser a página pública, e é isso que se confere.
 */
import type { Page } from '@playwright/test'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  CONTEUDO_DAS_NOTICIAS,
  EXPLICACAO_DA_SITUACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import { hojeEmBrasilia } from '../../src/lib/utils/hoje-em-brasilia'
import { abrirMenu, cookiesDaSessao, entrar, expect, type Cenario } from './apoio'
import {
  avisoCom,
  botaoDeSalvar,
  campo,
  esperarALista,
  itemDoMenu,
  lerCampos,
  linhaDe,
  linkDaEdicao,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { vigiarEnderecos } from './vigiar-enderecos'

export async function percorrerAsNoticias(
  page: Page,
  cenario: Cenario,
  origem: string,
  comJavaScript: boolean
) {
  const { telas, contagem, naTela, terminar } = vigiarEnderecos(page, origem, comJavaScript)
  const titulo = (nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
  const naLista = async () => {
    await naTela(telas.noticias, titulo(TEXTOS_DA_LISTA.titulo))
    await esperarALista(page, origem)
    await expect(page.getByText(CONTEUDO_DAS_NOTICIAS.titulo), 'a página pública').toHaveCount(0)
  }
  /* Com JavaScript, o aviso sai do endereço, e recarregar não o traz. Sem ele, repete: limite declarado. */
  const avisouUmaVez = async (frase: string) => {
    await expect(avisoCom(page, frase)).toBeVisible()
    if (comJavaScript) await expect(page).toHaveURL(origem + telas.noticias)
    await page.reload()
    await naLista()
    await expect(avisoCom(page, frase)).toHaveCount(comJavaScript ? 0 : 1)
  }
  const abrirAEdicao = async (nome: string, id: string) => {
    await linkDaEdicao(page, nome).click()
    await naTela(`${telas.noticias}/${id}`, titulo(TEXTOS_DO_FORMULARIO.tituloDaEdicao))
  }

  /* Sem sessão, a lista leva à entrada. Entra, e vai à lista pelo menu. */
  await page.goto(origem + telas.noticias)
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta, origem)
  await abrirMenu(page)
  await itemDoMenu(page, 'noticias').click()
  await naLista()

  /* Cria. A data já vem com o dia de hoje em Brasília. */
  const antes = hojeEmBrasilia()
  await page.getByRole('link', { name: TEXTOS_DA_LISTA.nova, exact: true }).click()
  await naTela(telas.nova, titulo(TEXTOS_DO_FORMULARIO.tituloDaNova))
  expect([antes, hojeEmBrasilia()]).toContain(await campo(page, 'data_noticia').inputValue())
  await expect(page.getByText(EXPLICACAO_DA_SITUACAO.rascunho)).toBeVisible()
  const nova = seisCampos(cenario.tituloNovo())
  await preencher(page, nova, comJavaScript)
  await botaoDeSalvar(page).click()
  await naLista()
  await expect(linhaDe(page, nova.titulo)).toContainText(ROTULO_DA_SITUACAO.rascunho)
  await avisouUmaVez(AVISOS_DA_LISTA['rascunho-salvo'])
  const [criada, ...outras] = await cenario.noticias()
  if (!criada) throw new Error('a notícia não está no banco')
  expect(outras, 'notícias a mais no banco').toEqual([])
  const { publicado, arquivado, autor_id } = criada
  expect(criada).toMatchObject(nova)
  expect({ publicado, arquivado, autor_id }).toEqual({
    publicado: false,
    arquivado: false,
    autor_id: conta.id,
  })

  /* Abre a edição, com o que foi salvo, muda e cancela: nada se grava. */
  await abrirAEdicao(nova.titulo, criada.id)
  expect(await lerCampos(page), 'a edição não traz o que foi salvo').toEqual(nova)
  await preencher(page, { titulo: cenario.tituloNovo('Cancelada') }, comJavaScript)
  await page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.cancelar, exact: true }).click()
  await naLista()
  expect(await cenario.noticias(), 'cancelar gravou').toEqual([criada])

  /* Muda e salva. Os dois campos que podem ficar vazios ficam. */
  await abrirAEdicao(nova.titulo, criada.id)
  const mudada = {
    ...nova,
    titulo: cenario.tituloNovo('Mudada'),
    categoria: 'liga',
    fonte: '',
    link_externo: '',
  }
  await preencher(page, mudada, comJavaScript)
  await botaoDeSalvar(page).click()
  await naLista()
  await expect(linhaDe(page, mudada.titulo)).toContainText(TEXTOS_DA_LISTA.semLink)
  await expect(linhaDe(page, nova.titulo)).toHaveCount(0)
  await avisouUmaVez(AVISOS_DA_LISTA['alteracoes-salvas'])
  const depois = await cenario.noticias()
  expect(depois).toHaveLength(1)
  expect(depois[0]).toMatchObject({
    ...mudada,
    id: criada.id,
    autor_id: conta.id,
    publicado: false,
    fonte: null,
    link_externo: null,
  })
  expect(depois[0]?.alterado_em, 'a versão não mudou').not.toBe(criada.alterado_em)

  /* Sai, da lista. */
  await abrirMenu(page)
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  expect(await cookiesDaSessao(page, origem), 'cookies depois de sair').toEqual([])

  await terminar('o caminho das notícias', 'criadas 1 · canceladas 1 · mudadas 1')
  expect(contagem.telas).toBe(11)
}
