/*
 * O PEDIDO QUE FAZ CADA AÇÃO DAS NOTÍCIAS E DOS EVENTOS AGIR, SEM A TELA (changes painel-de-noticias, publicar-noticias e
 * publicar-eventos, 4.1). Não é teste: usam-no pedidos-das-noticias.painel.ts, pedidos-dos-eventos.painel.ts e
 * acoes-da-situacao.painel.ts, entre outros.
 *
 * CADA AÇÃO PARTE DE UMA SITUAÇÃO: publicar uma arquivada não faz nada, e um teste que esquecesse disso
 * ficaria verde sem ter provado nada. Por isso a tabela diz de onde ela parte e como o conteúdo fica.
 */
import { NO_AR } from '../../playwright.painel.config'
import type { AvisoDaListaDeNoticias } from '../../src/lib/utils/painel-publicado'
import {
  acoesDoBuild,
  CAMPOS_DAS_NOTICIAS,
  CAMPOS_DOS_EVENTOS,
  chamarAcao,
  DA_SITUACAO,
  DAS_INSCRICOES,
  DO_EDITAL,
  DOS_EVENTOS,
  type Acao,
  type FormaDeChamar,
} from '../acoes-do-painel'
import type { Pedinte, Resposta } from '../pedido-fora-do-navegador'
import {
  EVENTO_NOVO,
  EVENTOS,
  expect,
  NOTICIA_NOVA,
  NOTICIAS,
  PASTA_DO_SITE,
  type Cenario,
  type Conta,
  type EventoNoBanco,
  type NoticiaNoBanco,
} from './apoio'

const RASCUNHO = { publicado: false, arquivado: false }
const PUBLICADA = { publicado: true, arquivado: false }
const ARQUIVADA = { publicado: false, arquivado: true }
/** As marcas de cada situação, no banco. */
export const MARCAS = { rascunho: RASCUNHO, publicada: PUBLICADA, arquivada: ARQUIVADA } as const

/** Uma notícia ou um evento, como está no banco. */
export type Conteudo = NoticiaNoBanco | EventoNoBanco

type OQueFaz = {
  /** As marcas do conteúdo antes, no banco. */
  readonly parte: typeof RASCUNHO
  /** E depois. */
  readonly fica: typeof RASCUNHO
  /** O nome do aviso com que se chega à lista: sucesso e falha terminam na mesma. */
  readonly aviso: AvisoDaListaDeNoticias
  /** A tela que a conhece, depois de `/noticias/<identificador>` ou `/eventos/<identificador>`. `null` é a própria lista. */
  readonly fim: string | null
}

export const O_QUE_FAZ: Readonly<Record<string, OQueFaz>> = {
  criarNoticia: { parte: RASCUNHO, fica: RASCUNHO, aviso: 'rascunho-salvo', fim: null },
  salvarNoticia: { parte: RASCUNHO, fica: RASCUNHO, aviso: 'alteracoes-salvas', fim: '' },
  publicarNoticia: { parte: RASCUNHO, fica: PUBLICADA, aviso: 'publicada', fim: '/publicar' },
  tirarNoticiaDoAr: { parte: PUBLICADA, fica: RASCUNHO, aviso: 'fora-do-ar', fim: '/tirar-do-ar' },
  arquivarNoticia: { parte: RASCUNHO, fica: ARQUIVADA, aviso: 'arquivada', fim: '/arquivar' },
  restaurarNoticia: { parte: ARQUIVADA, fica: RASCUNHO, aviso: 'restaurada', fim: null },
  criarEvento: { parte: RASCUNHO, fica: RASCUNHO, aviso: 'rascunho-salvo', fim: null },
  salvarEvento: { parte: RASCUNHO, fica: RASCUNHO, aviso: 'alteracoes-salvas', fim: '' },
  publicarEvento: { parte: RASCUNHO, fica: PUBLICADA, aviso: 'publicada', fim: '/publicar' },
  tirarEventoDoAr: { parte: PUBLICADA, fica: RASCUNHO, aviso: 'fora-do-ar', fim: '/tirar-do-ar' },
  arquivarEvento: { parte: RASCUNHO, fica: ARQUIVADA, aviso: 'arquivada', fim: '/arquivar' },
  restaurarEvento: { parte: ARQUIVADA, fica: RASCUNHO, aviso: 'restaurada', fim: null },
}

/** A linha da tabela, ou falha: ação nova precisa de alguém que diga o que a faz agir. */
export function oQueFaz(nome: string): OQueFaz {
  const faz = O_QUE_FAZ[nome]
  if (!faz) throw new Error(`a ação "${nome}" grava, e a tabela não a conhece: acrescente-a`)
  return faz
}

/** A lista da seção de uma ação. */
export const listaDe = (nome: string): string => (DOS_EVENTOS.includes(nome) ? EVENTOS : NOTICIAS)

/** As da entrada: não gravam notícia nem evento. */
const SEM_CONTEUDO = ['entrar', 'sair', 'pedirLink', 'trocarSenha']
/** As que gravam notícias são as do build que não são de nenhuma destas listas: ação nova cai aqui sozinha. */
const DE_OUTROS = [...SEM_CONTEUDO, ...DOS_EVENTOS, ...DO_EDITAL, ...DAS_INSCRICOES]
export const QUE_GRAVAM = acoesDoBuild(PASTA_DO_SITE).filter(
  ({ nome }) => !DE_OUTROS.includes(nome)
)
/** As dos eventos que estão no build (changes painel-de-eventos e publicar-eventos, D3). */
export const QUE_GRAVAM_EVENTOS = acoesDoBuild(PASTA_DO_SITE).filter(({ nome }) =>
  DOS_EVENTOS.includes(nome)
)
/** As que põem um conteúdo publicado no banco, antes ou depois: só rodam no banco local. As de SEM_CONTEUDO não mexem em
    conteúdo; qualquer outra fora da tabela falha aqui, para não rodar no projeto de teste sem ninguém ver. */
export const poePublicada = ({ nome }: Pick<Acao, 'nome'>) => {
  if (SEM_CONTEUDO.includes(nome)) return false
  /* As do edital e as das inscrições têm uma linha só, que é a do site: também só no banco local (a-edital.painel.ts e
     inscricoes.sozinho.painel.ts). */
  if (DO_EDITAL.includes(nome) || DAS_INSCRICOES.includes(nome)) return true
  const { parte, fica } = oQueFaz(nome)
  return parte.publicado || fica.publicado
}
export const QUE_PUBLICAM = QUE_GRAVAM.filter(poePublicada)
export const SEM_PUBLICAR = QUE_GRAVAM.filter((acao) => !poePublicada(acao))
export const ehDaSituacao = (nome: string) => DA_SITUACAO.includes(nome)
/** Nos eventos, as duas do formulário, que recusam campo a mais, e as quatro da situação, que não o leem. */
export const DO_FORMULARIO_DO_EVENTO = QUE_GRAVAM_EVENTOS.filter(({ nome }) => !ehDaSituacao(nome))
export const DA_SITUACAO_DO_EVENTO = QUE_GRAVAM_EVENTOS.filter(({ nome }) => ehDaSituacao(nome))

export type Campos = Record<string, string>
/** O pedido certo de cada ação: a tela que a conhece e os campos. */
export function pedidoCerto(
  nome: string,
  conteudo: Pick<Conteudo, 'id' | 'alterado_em'>,
  titulo: string
) {
  const doEvento = DOS_EVENTOS.includes(nome)
  const campos: Campos = {
    ...(doEvento ? CAMPOS_DOS_EVENTOS : CAMPOS_DAS_NOTICIAS),
    titulo,
    id: conteudo.id,
    versao: conteudo.alterado_em,
  }
  if (nome.startsWith('criar')) {
    delete campos.id
    delete campos.versao
    return { tela: doEvento ? EVENTO_NOVO : NOTICIA_NOVA, campos }
  }
  const { fim } = oQueFaz(nome)
  const lista = listaDe(nome)
  return { tela: fim === null ? lista : `${lista}/${conteudo.id}${fim}`, campos }
}

/** O que a resposta diz que aconteceu: para onde foi, com o aviso, ou o aviso e os campos com erro. */
export async function oQueAconteceu(resposta: Resposta) {
  const cabecalhos = resposta.headers()
  const destino = (cabecalhos['x-action-redirect'] ?? cabecalhos['location'])?.split(';')[0]
  if (destino) {
    const { origin, pathname, search } = new URL(destino, NO_AR.origem)
    /* Um destino de outro endereço aparece inteiro. Na prévia, o endereço é o dela. */
    const daqui = /^http:\/\/[\w.]*localhost:\d+$/.test(origin)
    return `foi para ${daqui ? '' : origin}${pathname}${search}`
  }
  const corpo = await resposta.text()
  /* O estado dos eventos tem mais um campo entre os dois, o do fim gravado. */
  const [, erros, aviso] =
    /"erros":(\{[^}]*\}),(?:"fimGravado":(?:null|\{[^}]*\}),)?"aviso":(null|"[^"]*")/.exec(corpo) ??
    []
  if (!erros) return `HTTP ${resposta.status()}`
  const comErro = Object.entries(JSON.parse(erros) as Record<string, string | null>)
    .filter(([, erro]) => erro !== null)
    .map(([nome]) => nome)
  return [JSON.parse(aviso ?? 'null'), ...comErro].join(' ')
}

/** O destino de uma ação, na lista inteira, com um aviso. */
export const naListaCom = (aviso: AvisoDaListaDeNoticias, lista: string = NOTICIAS) =>
  `foi para ${lista}?aviso=${aviso}`
/** O que se lê quando a ação aconteceu. */
export const FEZ = (nome: string, lista: string = listaDe(nome)) =>
  naListaCom(oQueFaz(nome).aviso, lista)

/** Um conteúdo novo, da seção da ação, com as marcas dadas. */
export const novoPara = (
  cenario: Cenario,
  conta: Conta,
  nome: string,
  marcas: typeof RASCUNHO
): Promise<Conteudo> =>
  DOS_EVENTOS.includes(nome)
    ? cenario.novoEvento(conta, marcas)
    : cenario.novaNoticia(conta, marcas)
/** O mesmo, na situação de que a ação parte. */
export const naPartida = (cenario: Cenario, conta: Conta, nome: string) =>
  novoPara(cenario, conta, nome, oQueFaz(nome).parte)
/** Tudo o que este teste tem no banco na seção da ação. */
export const conteudosDe = (cenario: Cenario, nome: string): Promise<Conteudo[]> =>
  DOS_EVENTOS.includes(nome) ? cenario.eventos() : cenario.noticias()

/** A linha de uma notícia, no banco. */
export async function linhaNoBanco(cenario: Cenario, { id }: Pick<NoticiaNoBanco, 'id'>) {
  const linha = (await cenario.noticias()).find((noticia) => noticia.id === id)
  if (!linha) throw new Error('a notícia não está no banco')
  return linha
}
/** A do conteúdo em que uma ação age. */
export async function linhaDaAcao(
  cenario: Cenario,
  nome: string,
  { id }: Pick<Conteudo, 'id'>
): Promise<Conteudo> {
  const linha = (await conteudosDe(cenario, nome)).find((conteudo) => conteudo.id === id)
  if (!linha) throw new Error('o conteúdo não está no banco')
  return linha
}

/** Outra pessoa muda o conteúdo, e a situação continua a mesma: só a versão passa a ser outra. */
export const mudarPorFora = (cenario: Cenario, nome: string, conteudo: Conteudo) =>
  'local' in conteudo
    ? cenario.mudarEvento(conteudo, { local: `Mudado por outra pessoa, antes de ${nome}` })
    : cenario.mudarNoticia(conteudo, { resumo: 'Mudado por outra pessoa.' })

/** Confere, no banco, que a ação da situação mudou só as duas marcas e a versão. */
export async function conferirQueAgiu(
  cenario: Cenario,
  nome: string,
  antes: Conteudo,
  onde: string
) {
  const depois = await linhaDaAcao(cenario, nome, antes)
  expect(depois, `${onde}: a linha no banco`).toEqual({
    ...antes,
    ...oQueFaz(nome).fica,
    alterado_em: depois.alterado_em,
  })
  expect(depois.alterado_em, `${onde}: a versão não mudou`).not.toBe(antes.alterado_em)
}

/**
 * O pedido certo, inteiro, e a prova de que agiu: a resposta e a linha no banco. É a testemunha de todo
 * teste em que nada devia acontecer.
 */
export async function agir(
  quem: Pedinte,
  cenario: Cenario,
  conta: Conta,
  acao: Acao,
  forma: FormaDeChamar,
  aMais: Campos = {}
) {
  const { nome } = acao
  const antes = await naPartida(cenario, conta, nome)
  const { tela, campos } = pedidoCerto(nome, antes, cenario.tituloNovo('Testemunha'))
  const url = NO_AR.origem + tela
  const resposta = await chamarAcao(quem, url, acao, forma, { ...aMais, ...campos })
  const onde = `a testemunha ${nome}, ${forma}`
  expect(await oQueAconteceu(resposta), onde).toBe(FEZ(nome))
  if (ehDaSituacao(nome)) return conferirQueAgiu(cenario, nome, antes, onde)
  const titulos = (await conteudosDe(cenario, nome)).map(({ titulo }) => titulo)
  expect(titulos, onde).toContain(campos.titulo)
}
