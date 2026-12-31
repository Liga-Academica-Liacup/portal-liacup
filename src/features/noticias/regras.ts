/*
 * Regra pura das notícias, sem banco e sem React (Seção 4 dos padrões).
 *
 * Os rótulos das categorias são PROVISÓRIOS (Q3 (b) do Portão 1 da change pagina-noticias,
 * 21/12/2026): vêm do protótipo e esperam a aprovação da liga, que o gestor leva pelo
 * documento de solicitação de insumos. Trocar um rótulo é trocar uma linha aqui; o banco
 * guarda só o código.
 */
import type { AcaoSobreANoticia, FalhaDeEscrita } from '@/lib/supabase/ciclo-de-vida'
import { conferirCriacao, tamanhoMaximo } from '@/lib/supabase/contrato-de-escrita'
import { enderecoSeguro } from '@/lib/utils/endereco-seguro'
import {
  AVISOS_DA_LISTA_DE_NOTICIAS,
  type AvisoDaListaDeNoticias,
} from '@/lib/utils/painel-publicado'
import { ERROS_DOS_CAMPOS, TEXTOS_DA_LISTA } from './conteudo'
import { FOTO_VAZIA } from './regras-da-foto'
import {
  CAMPOS_DO_FORMULARIO,
  CATEGORIAS_DA_NOTICIA,
  type CampoDoFormulario,
  type CategoriaDaNoticia,
  type ConteudoDaNoticia,
  type EstadoDoFormulario,
  type FiltroDaLista,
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

const AVISO_DE_FEITO: Readonly<Record<AcaoSobreANoticia, AvisoDaListaDeNoticias>> = {
  publicar: 'publicada',
  'tirar-do-ar': 'fora-do-ar',
  arquivar: 'arquivada',
  restaurar: 'restaurada',
}

/**
 * O aviso de depois de uma das quatro ações (change publicar-noticias, D2 e D6). Sem resposta do banco, a
 * mudança pode ter acontecido, e o aviso não diz que não aconteceu.
 */
export function avisoDaMudanca(
  acao: AcaoSobreANoticia,
  resultado: { readonly ok: true } | Pick<FalhaDeEscrita<unknown>, 'ok' | 'motivo'>
): AvisoDaListaDeNoticias {
  if (resultado.ok) return AVISO_DE_FEITO[acao]
  if (resultado.motivo === 'indisponivel') return 'sem-confirmacao'
  return resultado.motivo === 'conflito' ? 'mudou-antes' : 'nao-feito'
}

/** O aviso da lista que o endereço pede (`?aviso=`), se for um dos nossos; senão, nenhum. */
export function avisoDaLista(valor: unknown): AvisoDaListaDeNoticias | null {
  return AVISOS_DA_LISTA_DE_NOTICIAS.find((aviso) => aviso === valor) ?? null
}

/**
 * A linha embaixo do título: quantas existem e, se não vieram todas, que há mais. Com busca ou filtro, ela
 * diz quantas foram encontradas e, se não couberam, manda escrever mais do título.
 */
export function contagemDaLista(lista: ListaDoPainel, filtro?: FiltroDaLista): string | undefined {
  if (lista.situacao === 'indisponivel') return undefined
  const filtrando = filtro !== undefined && estaFiltrando(filtro)
  const { quantas, encontradas, soAsMaisNovas, escrevaMais } = TEXTOS_DA_LISTA
  const total = filtrando ? encontradas(lista.total) : quantas(lista.total)
  if (lista.total <= lista.itens.length) return total
  return `${total} · ${soAsMaisNovas}${filtrando ? ` ${escrevaMais}` : ''}`
}

/* ---------- A BUSCA E O FILTRO DA LISTA (change publicar-noticias, D7) -------------------- */

/** Quantos caracteres da busca valem. Cada vogal cresce muito no endereço do pedido ao banco. */
export const TAMANHO_DA_BUSCA = 60

const SITUACOES: readonly SituacaoDaNoticia[] = ['rascunho', 'publicada', 'arquivada']

/**
 * O que o endereço da lista pede (`?busca=` e `?situacao=`). Situação desconhecida é "Todas". O que vier
 * repetido é ignorado, e também a busca com o caractere nulo, que o banco não aceita.
 *
 * O texto sai com cada letra junta do acento dela (`normalize`): alguns aparelhos os colam separados.
 */
export function filtroDaLista(pedido: {
  readonly busca?: unknown
  readonly situacao?: unknown
}): FiltroDaLista {
  const digitado = typeof pedido.busca === 'string' ? pedido.busca : ''
  const limpo = digitado.includes('\0') ? '' : digitado.normalize('NFC').trim()
  return {
    /* Por caractere inteiro: cortar um emoji no meio deixaria um texto que não se grava nem se acha. */
    busca: [...limpo].slice(0, TAMANHO_DA_BUSCA).join('').trim(),
    situacao: SITUACOES.find((situacao) => situacao === pedido.situacao) ?? null,
  }
}

/** Diz se há busca ou filtro: "nenhuma encontrada" é diferente de "nenhuma notícia ainda". */
export function estaFiltrando({ busca, situacao }: FiltroDaLista): boolean {
  return busca !== '' || situacao !== null
}

/* As letras que têm acento em português, com as formas de cada uma. */
const FORMAS = ['aáàâã', 'eéê', 'ií', 'oóôõ', 'uúü', 'cç'].map(
  (formas) => formas + formas.toUpperCase()
)

/** As marcas de acento que um título colado pode trazer separadas, logo depois da letra. */
const MARCA_SEPARADA = '[\u0300-\u036f]?'

/**
 * O texto da busca como padrão para o operador `imatch` do banco, que procura em qualquer parte do título
 * sem diferenciar maiúscula.
 *
 * Cada letra que tem acento vira o conjunto das formas dela, e "noticia" acha "Notícia". Todo sinal leva
 * uma barra invertida na frente, e deixa de ser comando: `.*` só acha quem tem `.*`. Letra e número nunca
 * levam, porque `\d` teria sentido próprio.
 */
export function padraoDaBusca(busca: string): string {
  return [...busca]
    .map((letra) => {
      const formas = FORMAS.find((conjunto) => conjunto.includes(letra))
      if (formas) return `[${formas}]${MARCA_SEPARADA}`
      return /[!-/:-@[-`{-~]/.test(letra) ? `\\${letra}` : letra
    })
    .join('')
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
export function estadoDaEdicao({ valores, versao, foto }: NoticiaParaEditar): EstadoDoFormulario {
  const doBanco = { valores, versao, erros: SEM_ERROS, aviso: null }
  return foto ? { ...doBanco, foto: { ...FOTO_VAZIA, descricao: foto.descricao } } : doBanco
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
  if (campo === 'link_externo' && enderecoSeguro(valor) === null) return ERROS_DOS_CAMPOS.endereco
  return ERROS_DOS_CAMPOS.tamanho(tamanhoMaximo('noticias', campo) ?? 0)
}

/* Como o banco escreve a data da última alteração: "2026-12-29T12:00:00.123456+00:00". */
const FORMA_DA_VERSAO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/

/** Diz se o valor tem a forma da marca de versão que a tela recebeu. */
export function ehVersao(valor: unknown): valor is string {
  return typeof valor === 'string' && FORMA_DA_VERSAO.test(valor)
}
