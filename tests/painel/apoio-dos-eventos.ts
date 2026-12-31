/*
 * O APOIO DOS TESTES DOS EVENTOS NO PAINEL (change painel-de-eventos, 4.1 e 4.2). Não é teste. O que é igual nas duas
 * seções, como "Salvar" e o menu, está em apoio-das-noticias.ts.
 */
import type { Page } from '@playwright/test'
import {
  AVISOS_DO_FORMULARIO,
  ROTULO_DA_ACAO,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/eventos/conteudo'
import { CAMPOS_DO_FORMULARIO, type AvisoDoFormulario } from '../../src/features/eventos/tipos'
import type { AcaoDaSituacao } from '../../src/lib/utils/acoes-da-situacao'
import { AVISO_SEM_CONTA } from '../../src/lib/utils/aviso-sem-conta'
import { esperarOJavaScript, expect, telasEm, type EventoNoBanco } from './apoio'
import { avisoCom, botaoDeSalvar } from './apoio-das-noticias'

/** Na ordem da tela, que é a do teclado e a do leitor de tela. */
export const CAMPOS = CAMPOS_DO_FORMULARIO
export type Valores = Record<(typeof CAMPOS)[number], string>

/** O campo, achado pelo rótulo inteiro que a pessoa lê, com o "(opcional)" dos que podem ficar vazios. */
export const campo = (page: Page, nome: keyof Valores) => {
  const { campos, opcional } = TEXTOS_DO_FORMULARIO
  const obrigatorio = nome === 'titulo' || nome === 'data'
  return page.getByLabel(obrigatorio ? campos[nome] : `${campos[nome]} ${opcional}`, {
    exact: true,
  })
}
export const caixaDoFim = (page: Page) =>
  page.getByRole('checkbox', { name: TEXTOS_DO_FORMULARIO.apagarOFim, exact: true })

/** O nome falado do ícone da linha: o título, a data por extenso e a hora, se há (spec, "Como se vê a lista"). */
export const linkDoEvento = (page: Page, titulo: string, quando: string, acao = 'Editar') =>
  page.getByRole('link', { name: `${acao}: ${titulo}, ${quando}`, exact: true })
/** O ícone de um passo na linha do evento: link para a confirmação, ou o botão de restaurar. */
export const iconeDoEvento = (
  page: Page,
  acao: AcaoDaSituacao,
  titulo: string,
  quando: string = AS_19H
) =>
  page.getByRole(acao === 'restaurar' ? 'button' : 'link', {
    name: `${ROTULO_DA_ACAO[acao]}: ${titulo}, ${quando}`,
    exact: true,
  })
/** Como os eventos dos testes se dizem: o dia é sempre o mesmo, longe, para o ano nunca ser o corrente. */
export const DIA = '22 de agosto de 2031'
export const AS_19H = `${DIA}, 19h00`

/** Um evento que preenche os nove campos. */
export const noveCampos = (titulo: string): Valores => ({
  titulo,
  data: '2031-08-22',
  tipo: 'Roda de conversa',
  descricao: 'Com acentuação — e “aspas”.\nNa segunda linha, <b>sem</b> marcação.',
  local: 'Auditório 3, Faculdade de Saúde',
  inicio: '19:00',
  fim: '21:30',
  observacao: 'Aberto ao público',
  inscricao_url: 'https://exemplo.org.br/inscricao?a=1&b=2',
})

const instante = (dia: string, hora: string) =>
  new Date(`${dia}T${hora || '00:00'}:00-03:00`).toISOString().replace('.000Z', '+00:00')
/** O que o banco tem de guardar para o que se digitou: as horas são as de Brasília, e o vazio é nulo. */
export const noBanco = ({ data, inicio, fim, titulo, ...resto }: Valores) => ({
  titulo,
  data_evento: instante(data, inicio),
  data_fim: fim ? instante(data, fim) : null,
  tipo: resto.tipo || null,
  descricao: resto.descricao || null,
  local: resto.local || null,
  observacao: resto.observacao || null,
  inscricao_url: resto.inscricao_url || null,
})

/** Escreve nos campos dados. Com JavaScript, só depois de ele assumir a tela. */
export async function preencher(page: Page, valores: Partial<Valores>, comJavaScript = true) {
  if (comJavaScript) await esperarOJavaScript(page.locator('main form'))
  for (const nome of CAMPOS) {
    const valor = valores[nome]
    if (valor !== undefined) await campo(page, nome).fill(valor)
  }
}

/** O que está nos nove campos da tela. */
export async function lerCampos(page: Page): Promise<Valores> {
  const lidos: Partial<Valores> = {}
  for (const nome of CAMPOS) lidos[nome] = await campo(page, nome).inputValue()
  return lidos as Valores
}

/** O que o leitor de tela lê junto de um campo: a ajuda e o erro. */
export const descricaoDe = (page: Page, nome: keyof Valores) =>
  campo(page, nome).evaluate((elemento) =>
    (elemento.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
  )

/** Espera o aviso no formulário, com a frase dos eventos. */
export async function esperarAviso(page: Page, qual: AvisoDoFormulario) {
  await expect(
    avisoCom(page, qual === 'sem-conta' ? AVISO_SEM_CONTA : AVISOS_DO_FORMULARIO[qual])
  ).toBeVisible()
  await expect(botaoDeSalvar(page)).toHaveText(TEXTOS_DO_FORMULARIO.salvar)
}

/** Espera a lista do PAINEL: `/eventos` é também a página pública, com o cabeçalho e o rodapé do site. */
export async function esperarALista(page: Page, origem = '') {
  await expect
    .poll(() => new URL(page.url()).pathname, { message: 'não chegou à lista' })
    .toBe(telasEm(origem).eventos)
  await expect(
    page.getByRole('heading', { level: 1, name: TEXTOS_DA_LISTA.titulo, exact: true }),
    'a página não é a lista do painel'
  ).toBeVisible()
  await expect(page.getByRole('link', { name: TEXTOS_DA_LISTA.novo, exact: true })).toBeVisible()
  await expect(page.getByRole('contentinfo'), 'o rodapé do site').toHaveCount(0)
}

/** Um fim gravado por fora do painel que o formulário não sabe mostrar, e a frase de cada um (D4). */
export const FINS_POR_FORA = {
  'em outro dia': {
    linha: { data_evento: '2031-08-22T22:00:00Z', data_fim: '2031-08-23T15:00:00Z' },
    frase:
      'O fim gravado é 23 de agosto de 2031, às 12h00, e este formulário só guarda o fim no mesmo dia do início. Informe outra hora de fim ou marque a caixa para apagar.',
  },
  'sem hora de início': {
    linha: { data_evento: '2031-08-22T03:00:00Z', data_fim: '2031-08-22T15:00:00Z' },
    frase:
      'Há um fim gravado, 22 de agosto de 2031, às 12h00, e nenhuma hora de início. Informe as duas horas ou marque a caixa para apagar o fim.',
  },
} satisfies Record<string, { linha: Partial<EventoNoBanco>; frase: string }>
