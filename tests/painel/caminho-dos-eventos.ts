/*
 * O CAMINHO DE UM EVENTO NO PAINEL (change painel-de-eventos, 4.1; spec painel-de-eventos). Não é teste: usam-no
 * caminho-dos-eventos.painel.ts, no Chromium, e navegadores.painel.ts, no motor do iPhone.
 *
 * Entra, cria, vê na lista, busca, filtra, abre o arquivado, abre e cancela, edita e sai, sempre pela tela. O SERVIDOR
 * TEM AS PÁGINAS DA R2 LIGADAS: depois de salvar, `/eventos` também poderia ser a página pública, e é isso que se confere.
 */
import type { Page } from '@playwright/test'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  CONTEUDO_DOS_EVENTOS,
  EXPLICACAO_DA_SITUACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/eventos/conteudo'
import {
  abrirMenu,
  cookiesDaSessao,
  entrar,
  esperarOJavaScript,
  expect,
  porId,
  type Cenario,
} from './apoio'
import { avisoCom, botaoDeSalvar, itemDoMenu, linhaDe } from './apoio-das-noticias'
import {
  AS_19H,
  campo,
  DIA,
  esperarALista,
  lerCampos,
  linkDoEvento,
  noBanco,
  noveCampos,
  preencher,
} from './apoio-dos-eventos'
import { vigiarEnderecos } from './vigiar-enderecos'

export async function percorrerOsEventos(
  page: Page,
  cenario: Cenario,
  origem: string,
  comJavaScript: boolean
) {
  const { telas, contagem, naTela, terminar } = vigiarEnderecos(page, origem, comJavaScript)
  const titulo = (nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
  const naLista = async () => {
    await naTela(telas.eventos, titulo(TEXTOS_DA_LISTA.titulo))
    await esperarALista(page, origem)
    await expect(page.getByText(CONTEUDO_DOS_EVENTOS.titulo), 'a página pública').toHaveCount(0)
  }
  /* Com JavaScript, o aviso sai do endereço, e recarregar não o traz. Sem ele, repete: limite declarado. */
  const avisouUmaVez = async (frase: string) => {
    await expect(avisoCom(page, frase)).toBeVisible()
    if (comJavaScript) await expect(page).toHaveURL(origem + telas.eventos)
    await page.reload()
    await naLista()
    await expect(avisoCom(page, frase)).toHaveCount(comJavaScript ? 0 : 1)
  }

  /* Sem sessão, a lista leva à entrada. Entra, e vai à lista pelo menu. */
  await page.goto(origem + telas.eventos)
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta, origem)
  await abrirMenu(page)
  await itemDoMenu(page, 'eventos').click()
  await naLista()

  /* Cria. A data vem vazia: a de hoje, já escrita, seria gravada por engano. */
  await page.getByRole('link', { name: TEXTOS_DA_LISTA.novo, exact: true }).click()
  await naTela(telas.eventoNovo, titulo(TEXTOS_DO_FORMULARIO.tituloDoNovo))
  await expect(campo(page, 'data')).toHaveValue('')
  await expect(page.getByText(EXPLICACAO_DA_SITUACAO.rascunho)).toBeVisible()
  const novo = noveCampos(cenario.tituloNovo('Evento'))
  await preencher(page, novo, comJavaScript)
  await botaoDeSalvar(page).click()
  await naLista()
  await avisouUmaVez(AVISOS_DA_LISTA['rascunho-salvo'])
  const [criado, ...outros] = await cenario.eventos()
  if (!criado) throw new Error('o evento não está no banco')
  expect(outros, 'eventos a mais no banco').toEqual([])
  expect(criado).toMatchObject({
    ...noBanco(novo),
    publicado: false,
    arquivado: false,
    autor_id: conta.id,
  })

  /* A linha dele: a situação, o lado, o dia com o ano, que não é o corrente, e o lugar. */
  const linha = linhaDe(page, novo.titulo)
  for (const texto of [ROTULO_DA_SITUACAO.rascunho, TEXTOS_DA_LISTA.lados.proximos, novo.local])
    await expect(linha).toContainText(texto)
  await expect(linha.getByText('22/Ago/2031', { exact: true })).toBeVisible()

  /* Busca pelo título, e filtra pela situação: o arquivado, que só se lê. */
  const arquivado = await cenario.novoEvento(conta, { arquivado: true, tipo: 'Cine Paliativo' })
  const marca = /suite-\S+(?=-\d{3}$)/.exec(novo.titulo)?.[0] ?? 'sem marca'
  const buscar = async (busca: string, situacao: string) => {
    if (comJavaScript) await esperarOJavaScript(page.getByRole('search'))
    await page.getByLabel(TEXTOS_DA_BUSCA.rotulo).fill(busca)
    await page.getByLabel(TEXTOS_DA_BUSCA.situacao, { exact: true }).selectOption(situacao)
    await page.getByRole('button', { name: TEXTOS_DA_BUSCA.buscar, exact: true }).click()
  }
  await buscar(marca.toUpperCase(), '')
  await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(2), { exact: true })).toBeVisible()
  await expect(linha).toHaveCount(1)
  await buscar(marca, 'arquivada')
  await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(1), { exact: true })).toBeVisible()
  await naLista()
  await expect(linha, 'o filtro trouxe o rascunho').toHaveCount(0)
  await expect(linhaDe(page, arquivado.titulo)).toContainText(ROTULO_DA_SITUACAO.arquivada)
  await linkDoEvento(page, arquivado.titulo, AS_19H, TEXTOS_DA_LISTA.abrir).click()
  await naTela(`${telas.eventos}/${arquivado.id}`, titulo(TEXTOS_DO_FORMULARIO.tituloDoArquivado))
  await expect(page.getByRole('main')).toContainText('Cine Paliativo')
  await expect(page.getByRole('main')).toContainText(DIA)
  await expect(page.locator('main form, main input, main textarea')).toHaveCount(0)
  await page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.voltarALista, exact: true }).click()
  await naLista()

  /* Abre a edição, com o que foi salvo, muda e cancela: nada se grava. */
  const abrirAEdicao = async (nome: string) => {
    await linkDoEvento(page, nome, AS_19H, TEXTOS_DA_LISTA.editar).click()
    await naTela(`${telas.eventos}/${criado.id}`, titulo(TEXTOS_DO_FORMULARIO.tituloDaEdicao))
  }
  await abrirAEdicao(novo.titulo)
  expect(await lerCampos(page), 'a edição não traz o que foi salvo').toEqual(novo)
  await preencher(page, { titulo: cenario.tituloNovo('Cancelado') }, comJavaScript)
  await page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.cancelar, exact: true }).click()
  await naLista()
  expect(porId(await cenario.eventos()), 'cancelar gravou').toEqual(porId([criado, arquivado]))

  /* Muda e salva. Os sete campos que podem ficar vazios ficam: a lista diz só o dia. */
  await abrirAEdicao(novo.titulo)
  const mudado = {
    ...novo,
    titulo: cenario.tituloNovo('Mudado'),
    tipo: '',
    descricao: '',
    local: '',
    inicio: '',
    fim: '',
    observacao: '',
    inscricao_url: '',
  }
  await preencher(page, mudado, comJavaScript)
  await botaoDeSalvar(page).click()
  await naLista()
  await expect(linkDoEvento(page, mudado.titulo, DIA)).toHaveCount(1)
  await expect(linhaDe(page, novo.titulo)).toHaveCount(0)
  await avisouUmaVez(AVISOS_DA_LISTA['alteracoes-salvas'])
  const todos = await cenario.eventos()
  const depois = todos.find(({ id }) => id === criado.id)
  expect(
    todos.filter((um) => um !== depois),
    'salvar mexeu no outro, ou criou'
  ).toEqual([arquivado])
  expect(depois).toMatchObject({
    ...noBanco(mudado),
    id: criado.id,
    autor_id: conta.id,
    publicado: false,
  })
  expect(depois?.alterado_em, 'a versão não mudou').not.toBe(criado.alterado_em)

  /* Sai, da lista. */
  await abrirMenu(page)
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  expect(await cookiesDaSessao(page, origem), 'cookies depois de sair').toEqual([])

  await terminar(
    'o caminho dos eventos',
    'criados 1 · buscas 2 · arquivados abertos 1 · cancelados 1 · mudados 1'
  )
  expect(contagem.telas).toBe(14)
}
