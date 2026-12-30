/** Tipos do dominio. Uma feature nunca importa os tipos de outra. */

/**
 * Os dois codigos de categoria que o banco aceita (migracao 0017, change pagina-noticias,
 * D3). O rotulo que a pagina mostra fica em `regras.ts`: trocar o rotulo nao pede migracao.
 */
export const CATEGORIAS_DA_NOTICIA = ['liga', 'paliativos'] as const

export type CategoriaDaNoticia = (typeof CATEGORIAS_DA_NOTICIA)[number]

/**
 * O que uma noticia e para quem le o site. NAO e a linha do banco: a linha tem
 * `arquivado`, `autor_id` e `ordem`, que sao de quem edita, nao de quem visita.
 * O tipo do dominio e menor de proposito — o que nao esta aqui nao chega a tela
 * nem por acidente.
 */
export type NoticiaPublica = {
  id: string
  titulo: string
  resumo: string | null
  imagemUrl: string | null
  linkExterno: string | null
  dataNoticia: string
  /** Nulo so se o banco tiver um codigo que esta versao do site ainda nao conhece. */
  categoria: CategoriaDaNoticia | null
  /** Quem assina ou de onde veio, opcional (Q5 (b)). */
  fonte: string | null
}

/* ---------- O PAINEL (change painel-de-noticias) ---------------------------------------- */

/** Onde a noticia esta. So `publicada` aparece no site. */
export type SituacaoDaNoticia = 'rascunho' | 'publicada' | 'arquivada'

/** Uma linha da lista do painel. */
export type NoticiaDaLista = {
  readonly id: string
  readonly titulo: string
  /** Nulo so se o banco tiver um codigo que esta versao do site ainda nao conhece. */
  readonly categoria: CategoriaDaNoticia | null
  readonly fonte: string | null
  readonly temLink: boolean
  readonly situacao: SituacaoDaNoticia
}

/**
 * O que a lista do painel recebe. `total` e quantas existem no banco, e pode passar do que veio:
 * `total > itens.length` e "ha mais do que aparece". `indisponivel` nunca e "nenhuma noticia".
 */
export type ListaDoPainel =
  | {
      readonly situacao: 'disponivel'
      readonly itens: readonly NoticiaDaLista[]
      readonly total: number
    }
  | { readonly situacao: 'indisponivel' }

/** Os seis campos do formulario, na ordem da tela. O nome e o da coluna, e tambem o `name` na tela. */
export const CAMPOS_DO_FORMULARIO = [
  'titulo',
  'categoria',
  'resumo',
  'fonte',
  'data_noticia',
  'link_externo',
] as const

export type CampoDoFormulario = (typeof CAMPOS_DO_FORMULARIO)[number]

/** O texto de cada campo, como aparece na tela. Sem valor e o texto vazio, nunca nulo. */
export type ValoresDoFormulario = Readonly<Record<CampoDoFormulario, string>>

/** O que a tela de edicao recebe. */
export type NoticiaParaEditar = {
  readonly id: string
  readonly valores: ValoresDoFormulario
  readonly situacao: SituacaoDaNoticia
  /** A marca da versao aberta. So se devolve como veio: nao e para mostrar nem para calcular. */
  readonly versao: string
}

/** `nao-encontrada` vale para o identificador malformado e para o que nao existe. */
export type LeituraDaNoticia =
  | { readonly situacao: 'encontrada'; readonly noticia: NoticiaParaEditar }
  | { readonly situacao: 'nao-encontrada' }
  | { readonly situacao: 'indisponivel' }

/** O que vai ao banco, ja conferido. Nada alem destes seis campos sai do pedido. */
export type ConteudoDaNoticia = {
  readonly titulo: string
  readonly categoria: string
  readonly resumo: string | null
  readonly data_noticia: string
  readonly fonte: string | null
  readonly link_externo: string | null
}

/**
 * Por que nao salvou. A frase de cada um esta em `AVISOS_DO_FORMULARIO` (conteudo.ts).
 *
 * - `invalida`: ha erro em algum campo, e `erros` diz qual. E o unico com erro de campo.
 * - `conflito`: outra pessoa salvou antes, e nada foi gravado. A tela oferece o link para a mesma
 *   edicao, que abre a versao salva. So em `salvarNoticia`.
 * - `sem-origem`: o pedido nao diz de onde veio. Nada foi gravado.
 * - `indisponivel`: o banco nao respondeu ou falhou ao salvar. So em `salvarNoticia`.
 * - `sem-confirmacao`: o mesmo, ao criar. A noticia PODE ter sido gravada. So em `criarNoticia`.
 * - `recusada`: o banco negou, a sessao acabou no meio, ou o pedido nao veio desta tela.
 */
export type AvisoDoFormulario =
  'invalida' | 'conflito' | 'sem-origem' | 'indisponivel' | 'sem-confirmacao' | 'recusada'

/**
 * O estado do formulario, para `useActionState`. As duas acoes so o devolvem quando NAO salvaram: no
 * sucesso, elas levam a lista. O primeiro vem de `estadoDaNoticiaNova` ou `estadoDaEdicao`, em
 * regras.ts.
 *
 * O FORMULARIO LE TUDO DAQUI, inclusive a versao, e nunca da noticia que a pagina acabou de ler. Sem
 * JavaScript, a pagina roda de novo depois do envio e le a versao NOVA: com ela no campo escondido, o
 * segundo "Salvar" apagaria, calado, o que a outra pessoa escreveu.
 */
export type EstadoDoFormulario = {
  /** O que a pessoa digitou, sem mudar nada, para continuar nos campos. */
  readonly valores: ValoresDoFormulario
  /** Vai no campo escondido `versao`. Vazia na noticia nova. */
  readonly versao: string
  /** O erro de cada campo, ja em frase, ou `null`. Mais de um pode ter erro de uma vez. */
  readonly erros: Readonly<Record<CampoDoFormulario, string | null>>
  /** `null` antes do primeiro envio. */
  readonly aviso: AvisoDoFormulario | null
}
