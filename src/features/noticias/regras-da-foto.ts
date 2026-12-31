/*
 * A regra da foto no formulário (change imagem-das-noticias, D5), sem banco e sem React. O que torna um
 * arquivo uma foto aceita está em `lib/utils/tratar-foto.ts`; aqui se decide o que o pedido quer fazer com
 * ela, e o erro de cada campo.
 */
import { conferirAlteracao, tamanhoMaximo } from '@/lib/supabase/contrato-de-escrita'
import type { FotoTratada } from '@/lib/utils/tratar-foto'
import { ERROS_DA_FOTO, ERROS_DOS_CAMPOS } from './conteudo'
import { CAMPOS_DA_FOTO, type ErrosDaFoto, type EstadoDaFoto, type MudancaDaFoto } from './tipos'

/** Os campos da foto sem nada: a notícia nova, e a edição de uma notícia sem foto. */
export const FOTO_VAZIA: EstadoDaFoto = {
  descricao: '',
  tirar: false,
  erros: { foto: null, foto_descricao: null },
  escolherDeNovo: false,
  naoGuardada: false,
}

export type PedidoDaFoto = {
  /** A foto escolhida agora, ainda sem conferir. */
  readonly arquivo: Blob | null
  readonly descricao: string
  readonly tirar: boolean
}

/**
 * O que o pedido diz da foto, ou `null` se não traz nenhum dos três campos: aí ela fica como está. Um
 * identificador de foto que venha no pedido não é lido.
 */
export function pedidoDaFoto(formulario: FormData): PedidoDaFoto | null {
  const escolhida = formulario.get(CAMPOS_DA_FOTO.arquivo)
  const descricao = formulario.get(CAMPOS_DA_FOTO.descricao)
  const tirar = formulario.get(CAMPOS_DA_FOTO.tirar) === CAMPOS_DA_FOTO.sim
  const veioArquivo =
    escolhida !== null && typeof escolhida !== 'string' && !nenhumaEscolhida(escolhida)
  if (!veioArquivo && !tirar && typeof descricao !== 'string') return null
  return {
    arquivo: veioArquivo ? escolhida : null,
    descricao: typeof descricao === 'string' ? descricao : '',
    tirar,
  }
}

/**
 * Sem foto escolhida, o navegador envia um arquivo vazio e sem nome. Com JavaScript, o Next o entrega com o
 * nome "undefined"; sem JavaScript, com o nome vazio. Um arquivo vazio com outro nome foi escolhido, e é erro.
 */
const nenhumaEscolhida = ({ size, name }: File) =>
  size === 0 && (name === '' || name === 'undefined')

/** O que a pessoa mandou, de volta à tela. */
export function estadoDoPedido({ arquivo, descricao, tirar }: PedidoDaFoto): EstadoDaFoto {
  return { ...FOTO_VAZIA, descricao, tirar, escolherDeNovo: arquivo !== null }
}

/** Só com a descrição, o que ela quer dizer depende de a notícia já ter uma foto. */
export const dependeDaGuardada = ({ arquivo, tirar }: PedidoDaFoto) => arquivo === null && !tirar

export type ConferenciaDaFoto =
  | { readonly aceito: true; readonly mudanca: MudancaDaFoto }
  | {
      readonly aceito: false
      readonly erros: ErrosDaFoto
      /** Nada de errado no que a pessoa mandou: o servidor não chegou a tratar a foto. Sem erro de campo. */
      readonly naoGuardada: boolean
    }

/**
 * Confere a foto e a descrição juntas: uma não vale sem a outra. A foto nova vence "Tirar a foto". `tratada`
 * é o resultado do arquivo do pedido, se veio um; `temGuardada` só conta quando `dependeDaGuardada`.
 */
export function conferirFoto(
  pedido: PedidoDaFoto,
  tratada: FotoTratada | null,
  temGuardada: boolean
): ConferenciaDaFoto {
  if (!tratada && pedido.tirar) return { aceito: true, mudanca: { fazer: 'tirar' } }

  /* Como no resumo: o navegador envia cada quebra de linha como dois caracteres, e a tela conta um. */
  const descricao = pedido.descricao.replaceAll('\r\n', '\n').trim()
  if (!tratada && !temGuardada && descricao === '')
    return { aceito: true, mudanca: { fazer: 'nada' } }

  const erros: ErrosDaFoto = { foto: erroDoArquivo(), foto_descricao: erroDaDescricao(descricao) }
  if (erros.foto !== null || erros.foto_descricao !== null)
    return { aceito: false, erros, naoGuardada: false }
  if (tratada?.ok === false) return { aceito: false, erros, naoGuardada: true }
  return {
    aceito: true,
    mudanca: tratada?.ok
      ? { fazer: 'por', webp: tratada.webp, descricao }
      : { fazer: 'descrever', descricao },
  }

  function erroDoArquivo(): string | null {
    if (tratada?.ok === false)
      return tratada.motivo === 'sem-vez' ? null : ERROS_DA_FOTO[tratada.motivo]
    if (tratada) return null
    return temGuardada ? null : ERROS_DA_FOTO.semFoto
  }
}

function erroDaDescricao(descricao: string): string | null {
  if (descricao === '') return ERROS_DA_FOTO.semDescricao
  if (conferirAlteracao('noticias', { foto_descricao: descricao }).aceito) return null
  return ERROS_DOS_CAMPOS.tamanho(tamanhoMaximo('noticias', 'foto_descricao') ?? 0)
}
