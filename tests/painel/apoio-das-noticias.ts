/*
 * O APOIO DOS TESTES DAS NOTÍCIAS NO PAINEL (change painel-de-noticias, 4.1 e 4.2). Não é teste.
 */
import type { Locator, Page } from '@playwright/test'
import { TEXTOS_DA_MOLDURA } from '../../src/app/(painel)/textos-da-moldura'
import {
  AVISOS_DO_FORMULARIO,
  ROTULO_DA_ACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import type { AvisoDoFormulario } from '../../src/features/noticias/tipos'
import type { AcaoSobreANoticia } from '../../src/lib/supabase/ciclo-de-vida'
import { AVISO_SEM_CONTA } from '../../src/lib/utils/aviso-sem-conta'
import { expect, esperarOJavaScript, telasEm } from './apoio'

/** Na ordem da tela, que é a do teclado e a do leitor de tela. */
export const CAMPOS = [
  'titulo',
  'categoria',
  'resumo',
  'fonte',
  'data_noticia',
  'link_externo',
] as const
export type Valores = Record<(typeof CAMPOS)[number], string>

/** Um texto que põe o pedido acima do limite do Next, de 4 MB (change imagem-das-noticias, Q3). */
export const MAIS_DE_4_MB = 4 * 1024 * 1024 + 1000

const OPCIONAIS: readonly (keyof Valores)[] = ['fonte', 'link_externo']
/** O campo, achado pelo rótulo inteiro que a pessoa lê, com o "(opcional)" dos que podem ficar vazios. */
export const campo = (page: Page, nome: keyof Valores) => {
  const { campos, opcional } = TEXTOS_DO_FORMULARIO
  const rotulo = OPCIONAIS.includes(nome) ? `${campos[nome]} ${opcional}` : campos[nome]
  return page.getByLabel(rotulo, { exact: true })
}
export const botaoDeSalvar = (page: Page) =>
  page.getByRole('button', {
    name: new RegExp(`^(${TEXTOS_DO_FORMULARIO.salvar}|${TEXTOS_DO_FORMULARIO.salvando})$`),
  })
/** O aviso roxo com uma frase: o Next também tem uma região `alert`, vazia. */
export const avisoCom = (page: Page, frase: string) =>
  page.getByRole('alert').filter({ hasText: frase })
export const linhaDe = (page: Page, titulo: string) =>
  page.getByRole('row').filter({ hasText: titulo })
export const linkDaEdicao = (page: Page, titulo: string) =>
  page.getByRole('link', { name: `${TEXTOS_DA_LISTA.editar}: ${titulo}`, exact: true })

/** O ícone de uma ação na linha da notícia: link para a confirmação, ou o botão de restaurar. */
export const iconeDe = (page: Page, acao: AcaoSobreANoticia, titulo: string) =>
  page.getByRole(acao === 'restaurar' ? 'button' : 'link', {
    name: `${ROTULO_DA_ACAO[acao]}: ${titulo}`,
    exact: true,
  })
/** O botão da confirmação, que faz a ação. */
export const botaoDaAcao = (page: Page, acao: AcaoSobreANoticia) =>
  page.getByRole('main').getByRole('button', { name: ROTULO_DA_ACAO[acao], exact: true })

/** Toca num link que abre outra aba, e devolve a aba. */
export async function abrirEmOutraAba(page: Page, link: Locator): Promise<Page> {
  const [aba] = await Promise.all([page.waitForEvent('popup'), link.click()])
  return aba
}

/** Uma notícia que preenche os seis campos. */
export const seisCampos = (titulo: string): Valores => ({
  titulo,
  categoria: 'paliativos',
  resumo: 'Um resumo com acentuação — e “aspas”.\nNa segunda linha, <b>sem</b> marcação.',
  data_noticia: '2026-11-20',
  fonte: 'Comunicação da UnB',
  link_externo: 'https://exemplo.org.br/noticia?a=1&b=2',
})

/** Escreve nos campos dados. Com JavaScript, só depois de ele assumir a tela. */
export async function preencher(page: Page, valores: Partial<Valores>, comJavaScript = true) {
  if (comJavaScript) await esperarOJavaScript(page.locator('main form'))
  for (const nome of CAMPOS) {
    const valor = valores[nome]
    if (valor === undefined) continue
    if (nome === 'categoria') await campo(page, nome).selectOption(valor)
    else await campo(page, nome).fill(valor)
  }
}

/** O que está nos seis campos da tela. */
export async function lerCampos(page: Page): Promise<Valores> {
  const lidos: Partial<Valores> = {}
  for (const nome of CAMPOS) lidos[nome] = await campo(page, nome).inputValue()
  return lidos as Valores
}

/** Espera o aviso no formulário, e nenhum outro. */
export async function esperarAviso(page: Page, qual: AvisoDoFormulario) {
  await expect(
    avisoCom(page, qual === 'sem-conta' ? AVISO_SEM_CONTA : AVISOS_DO_FORMULARIO[qual])
  ).toBeVisible()
  await expect(botaoDeSalvar(page)).toHaveText(TEXTOS_DO_FORMULARIO.salvar)
}

/**
 * Espera a lista do PAINEL. O endereço não basta: `/noticias` é também a página pública, que tem outro
 * título, o cabeçalho e o rodapé do site.
 */
export async function esperarALista(page: Page, origem = '') {
  await expect
    .poll(() => new URL(page.url()).pathname, { message: 'não chegou à lista' })
    .toBe(telasEm(origem).noticias)
  await expect(
    page.getByRole('heading', { level: 1, name: TEXTOS_DA_LISTA.titulo, exact: true }),
    'a página não é a lista do painel'
  ).toBeVisible()
  await expect(page.getByRole('link', { name: TEXTOS_DA_LISTA.nova, exact: true })).toBeVisible()
  await expect(page.getByRole('contentinfo'), 'o rodapé do site').toHaveCount(0)
}

/** A busca da lista, sem o aviso sobre nome de pessoa, que saiu, nem descrição apontando para o que não existe. */
export async function conferirQueNaoHaAviso(page: Page) {
  const campoDaBusca = page.getByRole('search').getByLabel(TEXTOS_DA_BUSCA.rotulo)
  await expect(campoDaBusca).toBeVisible()
  await expect(campoDaBusca).toHaveAccessibleDescription('')
  await expect(campoDaBusca).not.toHaveAttribute('aria-describedby')
  await expect(page.getByRole('main')).not.toContainText(/nome de pessoa|fica no endereço/i)
}

/** O menu, que no computador está à vista e no celular se abre. */
export const menuDoPainel = (page: Page) => page.locator('#menu-do-painel')
export const itemDoMenu = (page: Page, item: 'inicio' | 'noticias' | 'eventos') =>
  menuDoPainel(page).getByRole('link', { name: TEXTOS_DA_MOLDURA[item], exact: true })
