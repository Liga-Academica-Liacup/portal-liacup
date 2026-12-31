/*
 * O FORMULÁRIO DO EVENTO, sem banco e sem React (change painel-de-eventos, D4 e D6): o estado que a tela recebe e a
 * conferência de tudo o que veio nela, com todos os erros de uma vez. O dia e as horas estão em regras.ts.
 */
import { conferirCriacao, tamanhoMaximo } from '@/lib/supabase/contrato-de-escrita'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import { contarALista } from '@/lib/utils/contagem-da-lista'
import { enderecoSeguro } from '@/lib/utils/endereco-seguro'
import {
  avisoDoEndereco,
  DESTINO_DO_FORMULARIO,
  type AvisoDaSecao,
} from '@/lib/utils/painel-publicado'
import { ERROS_DOS_CAMPOS, fraseDoFimGravado, TEXTOS_DA_LISTA } from './conteudo'
import { fimForaDoFormulario, quandoParaGravar, quandoParaSalvar } from './regras'
import {
  CAMPOS_DO_FIM_GRAVADO,
  CAMPOS_DO_FORMULARIO,
  type CampoDoFormulario,
  type ConteudoDoEvento,
  type ErroDoQuando,
  type EstadoDoFormulario,
  type EventoParaEditar,
  type FimForaDoFormulario,
  type ListaDoPainel,
  type QuandoGravado,
  type ValoresDoFormulario,
} from './tipos'

/** O aviso da lista que o endereço pede (`?aviso=`), se for um dos nossos; senão, nenhum. */
export function avisoDaLista(valor: unknown): AvisoDaSecao<'eventos'> | null {
  return avisoDoEndereco('eventos', valor)
}

/** A linha embaixo do título da lista, com as frases dos eventos. */
export function contagemDaLista(lista: ListaDoPainel, filtro?: FiltroDaLista): string | undefined {
  return contarALista(TEXTOS_DA_LISTA, lista, filtro)
}

const paraCadaCampo = <T>(valor: (campo: CampoDoFormulario) => T) =>
  Object.fromEntries(CAMPOS_DO_FORMULARIO.map((campo) => [campo, valor(campo)])) as Record<
    CampoDoFormulario,
    T
  >

const SEM_ERROS = paraCadaCampo(() => null)

/** O formulário vazio, também na data: a de hoje, já escrita, seria gravada por engano num evento que ainda vem. */
export function estadoDoEventoNovo(): EstadoDoFormulario {
  const valores = paraCadaCampo(() => '')
  return { valores, versao: '', erros: SEM_ERROS, aviso: null, fimGravado: null }
}

/** O formulário com o evento que a pessoa abriu. O fim que ele não sabe mostrar já vem dito, no erro do campo. */
export function estadoDaEdicao({ valores, versao, fimFora }: EventoParaEditar): EstadoDoFormulario {
  return {
    valores,
    versao,
    erros: fimFora ? { ...SEM_ERROS, fim: fraseDoFimGravado(fimFora) } : SEM_ERROS,
    aviso: null,
    fimGravado: fimFora && { apagar: false },
  }
}

/** O que a pessoa digitou nos nove campos, sem mudar nada. Um arquivo no lugar do texto é vazio. */
export function valoresDigitados(formulario: FormData): ValoresDoFormulario {
  return paraCadaCampo((campo) => {
    const valor = formulario.get(campo)
    return typeof valor === 'string' ? valor : ''
  })
}

const { ha, apagar, sim } = CAMPOS_DO_FIM_GRAVADO

/** A caixa "Apagar o fim gravado" veio marcada. */
export const pedeParaApagarOFim = (formulario: FormData) => formulario.get(apagar) === sim

const CONHECIDOS = new Set<string>([...CAMPOS_DO_FORMULARIO, ha, apagar, 'id', 'versao'])

const { campo: DESTINO, revisar: REVISAR } = DESTINO_DO_FORMULARIO

/** O botão usado foi "Revisar e publicar". Outro valor nem chega aqui: `temCampoAMais` recusa o pedido. */
export const pedeParaRevisar = (formulario: FormData) => formulario.get(DESTINO) === REVISAR

/**
 * O pedido traz um campo que o formulário não tem, como `publicado` ou `arquivado`: não veio da nossa tela, e nada dele se
 * grava. O destino só é conhecido com o valor exato do botão "Revisar e publicar". Os que o Next põe para chamar a ação sem
 * JavaScript não contam.
 */
export function temCampoAMais(formulario: FormData): boolean {
  return [...formulario].some(([nome, valor]) =>
    nome === DESTINO ? valor !== REVISAR : !CONHECIDOS.has(nome) && !nome.startsWith('$ACTION_')
  )
}

/**
 * O que foi enviado, de volta à tela. `fimFora` é o que o banco disse do fim gravado. Sem ele, porque nada se leu, vale o
 * que o pedido diz que a tela mostrava, só para a caixa e o erro do fim não sumirem: a frase, então, não tem o dia.
 * Ela se junta aos erros da conferência, e o que a conferência achou no campo do fim vence.
 */
export function estadoDevolvido(
  formulario: FormData,
  {
    erros,
    ...resto
  }: Pick<EstadoDoFormulario, 'aviso'> & Partial<Pick<EstadoDoFormulario, 'erros' | 'versao'>>,
  fimFora?: FimForaDoFormulario | null
): EstadoDoFormulario {
  const valores = valoresDigitados(formulario)
  const marcada = pedeParaApagarOFim(formulario)
  const naTela = fimFora === undefined ? formulario.get(ha) === sim || marcada : fimFora !== null
  const semResposta = naTela && !marcada && valores.fim.trim() === ''
  const frase = fraseDoFimGravado(fimFora ?? { motivo: 'outro-dia', gravado: null })
  return {
    valores,
    versao: '',
    erros: { ...SEM_ERROS, ...erros, fim: erros?.fim ?? (semResposta ? frase : null) },
    fimGravado: naTela ? { apagar: marcada } : null,
    ...resto,
  }
}

export type ConferenciaDoFormulario =
  | { readonly aceito: true; readonly conteudo: ConteudoDoEvento }
  | { readonly aceito: false; readonly erros: EstadoDoFormulario['erros'] }

/**
 * Confere o que foi digitado e monta o que vai ao banco, só com os campos do evento. Quem diz os tipos e os tamanhos é o
 * contrato de escrita. Os espaços das pontas saem, e o campo opcional vazio vira nulo, que é "sem valor".
 *
 * `aoSalvar` é de um evento que já existe: o que o banco tem na versão aberta, e a caixa de apagar o fim (D4).
 */
export function conferirFormulario(
  digitados: ValoresDoFormulario,
  aoSalvar?: { readonly gravado: QuandoGravado; readonly apagarOFim: boolean }
): ConferenciaDoFormulario {
  /* O navegador envia cada quebra de linha da descrição como dois caracteres, e a tela conta um. */
  const limpos = paraCadaCampo((campo) => digitados[campo].replaceAll('\r\n', '\n').trim())
  const conferido = aoSalvar
    ? quandoParaSalvar(limpos, aoSalvar.apagarOFim, aoSalvar.gravado)
    : quandoParaGravar(limpos)
  const textos = {
    titulo: limpos.titulo,
    tipo: limpos.tipo || null,
    descricao: limpos.descricao || null,
    local: limpos.local || null,
    observacao: limpos.observacao || null,
    inscricao_url: limpos.inscricao_url || null,
  }
  const contrato = conferirCriacao('eventos', {
    ...textos,
    ...(conferido.aceito ? conferido.quando : {}),
  })
  if (conferido.aceito && contrato.aceito)
    return { aceito: true, conteudo: { ...textos, ...conferido.quando } }

  const recusados = new Set<string>(contrato.aceito ? [] : contrato.recusados)
  const doQuando: Partial<Record<CampoDoFormulario, ErroDoQuando>> = conferido.aceito
    ? /* Um dia que existe e que o contrato não aceita: a noite do último dia do ano 9999, já em 10000 em UTC. */
      recusados.has('data_evento') || recusados.has('data_fim')
      ? { data: 'nao-existe' }
      : {}
    : conferido.erros
  const fora = aoSalvar ? fimForaDoFormulario(aoSalvar.gravado) : null
  const erros = paraCadaCampo((campo) => {
    const erro = doQuando[campo]
    if (erro === 'fim-gravado') return fora && fraseDoFimGravado(fora)
    if (erro) return fraseDoQuando(campo, erro)
    return recusados.has(campo) ? erroDoTexto(campo, limpos[campo]) : null
  })
  return { aceito: false, erros }
}

function fraseDoQuando(campo: CampoDoFormulario, erro: Exclude<ErroDoQuando, 'fim-gravado'>) {
  if (erro === 'obrigatorio') return ERROS_DOS_CAMPOS.obrigatorio
  if (erro === 'fim-antes') return ERROS_DOS_CAMPOS.fimAntes
  if (erro === 'fim-sem-inicio') return ERROS_DOS_CAMPOS.fimSemInicio
  return campo === 'data' ? ERROS_DOS_CAMPOS.data : ERROS_DOS_CAMPOS.hora
}

function erroDoTexto(campo: CampoDoFormulario, valor: string): string {
  if (valor === '') return ERROS_DOS_CAMPOS.obrigatorio
  if (campo === 'inscricao_url' && enderecoSeguro(valor) === null) return ERROS_DOS_CAMPOS.endereco
  return ERROS_DOS_CAMPOS.tamanho(tamanhoMaximo('eventos', campo) ?? 0)
}
