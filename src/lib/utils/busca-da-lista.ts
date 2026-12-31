/*
 * A BUSCA E O FILTRO das listas do painel (changes publicar-noticias, D7, e painel-de-eventos, D2): o que o
 * endereço pede, o padrão que vai ao banco e o endereço de volta. Serve ao servidor e ao navegador.
 */
import type { SituacaoDoConteudo } from './situacao-do-conteudo'

/** O que a pessoa procura na lista, já conferido por `filtroDaLista`. */
export type FiltroDaLista = {
  /** O texto procurado no título, para continuar no campo. Vazio é "sem busca". */
  readonly busca: string
  /** `null` é "Todas". */
  readonly situacao: SituacaoDoConteudo | null
}

/** Quantos caracteres da busca valem. Cada vogal cresce muito no endereço do pedido ao banco. */
export const TAMANHO_DA_BUSCA = 60

const SITUACOES: readonly SituacaoDoConteudo[] = ['rascunho', 'publicada', 'arquivada']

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

/** Diz se há busca ou filtro: "nada encontrado" é diferente de "nada ainda". */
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

/**
 * O endereço da lista com a busca e o filtro, para "Tentar de novo" voltar ao mesmo lugar. O filtro já passou por
 * `filtroDaLista`, e o texto entra codificado.
 *
 * `lista` é o endereço dela, sem busca. Sem filtro nenhum, é ele que volta.
 */
export function enderecoDaBusca(lista: string, { busca, situacao }: FiltroDaLista): string {
  const campos = new URLSearchParams()
  if (busca !== '') campos.set('busca', busca)
  if (situacao) campos.set('situacao', situacao)
  return campos.size > 0 ? `${lista}?${campos}` : lista
}
