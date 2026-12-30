/*
 * Regra pura das notícias, sem banco e sem React (Seção 4 dos padrões).
 *
 * Os rótulos das categorias são PROVISÓRIOS (Q3 (b) do Portão 1 da change pagina-noticias,
 * 21/12/2026): vêm do protótipo e esperam a aprovação da liga, que o gestor leva pelo
 * documento de solicitação de insumos. Trocar um rótulo é trocar uma linha aqui; o banco
 * guarda só o código.
 */
import { conferirCriacao, tamanhoMaximo } from '@/lib/supabase/contrato-de-escrita'
import {
  AVISOS_DA_LISTA_DE_NOTICIAS,
  type AvisoDaListaDeNoticias,
} from '@/lib/utils/painel-publicado'
import { ERROS_DOS_CAMPOS, TEXTOS_DA_LISTA } from './conteudo'
import {
  CAMPOS_DO_FORMULARIO,
  CATEGORIAS_DA_NOTICIA,
  type CampoDoFormulario,
  type CategoriaDaNoticia,
  type ConteudoDaNoticia,
  type EstadoDoFormulario,
  type ListaDoPainel,
  type NoticiaParaEditar,
  type SituacaoDaNoticia,
  type ValoresDoFormulario,
} from './tipos'

/** O rótulo de cada categoria, na etiqueta do cartão e no filtro. Provisórios (Q3 (b)). */
export const ROTULO_DA_CATEGORIA: Readonly<Record<CategoriaDaNoticia, string>> = {
  liga: 'Notícias da liga',
  paliativos: 'Paliativos no geral',
}

/** Diz se o valor é um dos dois códigos de categoria. Comparação exata. */
export function ehCategoriaDaNoticia(valor: unknown): valor is CategoriaDaNoticia {
  return (CATEGORIAS_DA_NOTICIA as readonly unknown[]).includes(valor)
}

/**
 * A categoria pedida no endereço (`?categoria=liga`). Valor desconhecido, repetido ou
 * ausente é "Todas", sem erro (design.md, D5): devolve `undefined`.
 */
export function categoriaDaBusca(
  valor: string | readonly string[] | undefined
): CategoriaDaNoticia | undefined {
  return typeof valor === 'string' && ehCategoriaDaNoticia(valor) ? valor : undefined
}

const ENDERECO_DA_PAGINA = '/noticias'

/**
 * O endereço de uma opção do filtro: `/noticias` para "Todas", e
 * `/noticias?categoria=<código>` para uma categoria (design.md, D5). O "Tentar de novo" do
 * estado indisponível leva ao mesmo endereço em que a pessoa está (rodada 5, D5).
 */
export function enderecoDaCategoria(categoria: CategoriaDaNoticia | undefined): string {
  return categoria ? `${ENDERECO_DA_PAGINA}?categoria=${categoria}` : ENDERECO_DA_PAGINA
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/**
 * A data do cartão no formato do protótipo: "2026-08-10" vira "10 ago 2026".
 *
 * A data é de calendário, sem hora: lida pelo texto, e nunca por `new Date`, que a leria
 * como meia-noite em UTC e, em Brasília, mostraria o dia anterior (design.md, D6). Texto
 * fora do formato volta como veio, para a notícia não sumir por causa da data.
 */
export function formatarDataDaNoticia(data: string): string {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data)
  if (!partes) return data
  const [, ano, mes, dia] = partes
  const nomeDoMes = MESES[Number(mes) - 1]
  if (nomeDoMes === undefined) return data
  return `${dia} ${nomeDoMes} ${ano}`
}

/** A linha de baixo do cartão: "10 ago 2026 · <fonte>", ou só a data (Q5 (b)). */
export function linhaDaDataEFonte(data: string, fonte: string | null): string {
  const dataFormatada = formatarDataDaNoticia(data)
  return fonte ? `${dataFormatada} · ${fonte}` : dataFormatada
}

/* ---------- O PAINEL (change painel-de-noticias, D3) ------------------------------------ */

/** A arquivada não aparece no site, mesmo que continue marcada como publicada. */
export function situacaoDaNoticia(linha: {
  publicado: boolean
  arquivado: boolean
}): SituacaoDaNoticia {
  if (linha.arquivado) return 'arquivada'
  return linha.publicado ? 'publicada' : 'rascunho'
}

/** O aviso da lista que o endereço pede (`?aviso=`), se for um dos nossos; senão, nenhum. */
export function avisoDaLista(valor: unknown): AvisoDaListaDeNoticias | null {
  return AVISOS_DA_LISTA_DE_NOTICIAS.find((aviso) => aviso === valor) ?? null
}

/** A linha embaixo do título: quantas existem e, se não vieram todas, que há mais. */
export function contagemDaLista(lista: ListaDoPainel): string | undefined {
  if (lista.situacao === 'indisponivel') return undefined
  const quantas = TEXTOS_DA_LISTA.quantas(lista.total)
  return lista.total > lista.itens.length
    ? `${quantas} · ${TEXTOS_DA_LISTA.soAsMaisNovas}`
    : quantas
}

const calendarioDeBrasilia = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/**
 * O dia de hoje em Brasília, "2026-12-31", para preencher a data da notícia nova. Chame no servidor. O
 * dia do servidor é o de UTC, que às 21h00 de Brasília já é o seguinte.
 */
export function hojeEmBrasilia(agora: Date = new Date()): string {
  const partes = new Map(
    calendarioDeBrasilia.formatToParts(agora).map(({ type, value }) => [type, value])
  )
  return `${partes.get('year')}-${partes.get('month')}-${partes.get('day')}`
}

const paraCadaCampo = <T>(valor: (campo: CampoDoFormulario) => T) =>
  Object.fromEntries(CAMPOS_DO_FORMULARIO.map((campo) => [campo, valor(campo)])) as Record<
    CampoDoFormulario,
    T
  >

const SEM_ERROS = paraCadaCampo(() => null)

/** O formulário vazio, com a data de hoje. `hoje` vem de `hojeEmBrasilia`, no servidor. */
export function estadoDaNoticiaNova(hoje: string): EstadoDoFormulario {
  const valores = { ...paraCadaCampo(() => ''), data_noticia: hoje }
  return { valores, versao: '', erros: SEM_ERROS, aviso: null }
}

/** O formulário com a notícia que a pessoa abriu. */
export function estadoDaEdicao({ valores, versao }: NoticiaParaEditar): EstadoDoFormulario {
  return { valores, versao, erros: SEM_ERROS, aviso: null }
}

/** O que a pessoa digitou nos seis campos, sem mudar nada. Um arquivo no lugar do texto é vazio. */
export function valoresDigitados(formulario: FormData): ValoresDoFormulario {
  return paraCadaCampo((campo) => {
    const valor = formulario.get(campo)
    return typeof valor === 'string' ? valor : ''
  })
}

/* O banco deixa o resumo e a data faltarem; a tela, não. O título e a categoria já são do contrato. */
const TAMBEM_OBRIGATORIOS = ['resumo', 'data_noticia'] as const

export type ConferenciaDoFormulario =
  | { readonly aceito: true; readonly conteudo: ConteudoDaNoticia }
  | { readonly aceito: false; readonly erros: EstadoDoFormulario['erros'] }

/**
 * Confere o que foi digitado e monta o que vai ao banco, só com os seis campos. O que mais vier no
 * pedido, como `publicado`, nem é lido. Quem diz os tipos e os tamanhos é o contrato de escrita.
 *
 * Os espaços das pontas saem, e a fonte e o link vazios viram nulo, que é "sem valor".
 */
export function conferirFormulario(digitados: ValoresDoFormulario): ConferenciaDoFormulario {
  /* O navegador envia cada quebra de linha do resumo como dois caracteres, e a tela conta um. */
  const limpos = paraCadaCampo((campo) => digitados[campo].replaceAll('\r\n', '\n').trim())
  const conteudo = {
    ...limpos,
    fonte: limpos.fonte || null,
    link_externo: limpos.link_externo || null,
  }
  const conferencia = conferirCriacao('noticias', conteudo)
  const recusados = new Set<string>(conferencia.aceito ? [] : conferencia.recusados)
  for (const campo of TAMBEM_OBRIGATORIOS) if (limpos[campo] === '') recusados.add(campo)

  if (recusados.size === 0) return { aceito: true, conteudo }
  const erros = paraCadaCampo((campo) =>
    recusados.has(campo) ? erroDoCampo(campo, limpos[campo]) : null
  )
  return { aceito: false, erros }
}

/** A frase do campo recusado. */
function erroDoCampo(campo: CampoDoFormulario, valor: string): string {
  if (campo === 'categoria') return ERROS_DOS_CAMPOS.categoria
  if (valor === '') return ERROS_DOS_CAMPOS.obrigatorio
  if (campo === 'data_noticia') return ERROS_DOS_CAMPOS.data
  if (campo === 'link_externo' && !valor.startsWith('https://')) return ERROS_DOS_CAMPOS.endereco
  return ERROS_DOS_CAMPOS.tamanho(tamanhoMaximo('noticias', campo) ?? 0)
}

/* Como o banco escreve a data da última alteração: "2026-12-29T12:00:00.123456+00:00". */
const FORMA_DA_VERSAO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/

/** Diz se o valor tem a forma da marca de versão que a tela recebeu. */
export function ehVersao(valor: unknown): valor is string {
  return typeof valor === 'string' && FORMA_DA_VERSAO.test(valor)
}
