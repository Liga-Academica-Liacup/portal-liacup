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
  /** Nula sem foto. Para o endereco dela, `enderecoDaFoto` (endereco-da-foto.ts). */
  foto: FotoGuardada | null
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
  /** A marca da versao mostrada, para o campo escondido `versao` de "Restaurar". */
  readonly versao: string
}

/** O que a pessoa procura na lista, ja conferido por `filtroDaLista` (change publicar-noticias, D7). */
export type FiltroDaLista = {
  /** O texto procurado no titulo, para continuar no campo. Vazio e "sem busca". */
  readonly busca: string
  /** `null` e "Todas". */
  readonly situacao: SituacaoDaNoticia | null
}

/**
 * O que a lista do painel recebe. `total` e quantas existem no banco e batem com a busca e o filtro, e
 * pode passar do que veio:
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
  /** Ausente: a noticia nao tem foto. */
  readonly foto?: FotoGuardada
}

/* ---------- A FOTO (change imagem-das-noticias, D5) -------------------------------------- */

/** A foto que a noticia tem. `arquivo` e o identificador dela, sorteado pelo servidor. */
export type FotoGuardada = { readonly arquivo: string; readonly descricao: string }

/**
 * O que uma das portas da foto achou. `nao-encontrada` vale para a que nao existe, a que quem pede nao pode ver e
 * o identificador malformado: nao se distingue.
 */
export type LeituraDaFoto =
  | { readonly situacao: 'aberta'; readonly foto: Blob }
  | { readonly situacao: 'nao-encontrada' }
  | { readonly situacao: 'indisponivel' }

/**
 * O `name` de cada campo da foto no formulario: o arquivo, a descricao, e a caixa "Tirar a foto", que vai com o
 * `value` de `sim`. Um pedido sem nenhum dos tres nao mexe na foto.
 */
export const CAMPOS_DA_FOTO = {
  arquivo: 'foto',
  descricao: 'foto_descricao',
  tirar: 'tirar_foto',
  sim: 'sim',
} as const

/** A frase de cada campo recusado, ou `null`. A caixa "Tirar a foto" nunca tem erro. */
export type ErrosDaFoto = Readonly<Record<'foto' | 'foto_descricao', string | null>>

/** A parte da foto no estado do formulario. */
export type EstadoDaFoto = {
  /** O que a pessoa digitou, sem mudar nada. */
  readonly descricao: string
  /** A caixa "Tirar a foto" estava marcada. */
  readonly tirar: boolean
  readonly erros: ErrosDaFoto
  /**
   * O envio trouxe uma foto. Sem JavaScript, o navegador nao a devolve, e a tela pede para escolher de novo.
   * Com ele, a escolha continua no campo, e a tela nao diz nada.
   */
  readonly escolherDeNovo: boolean
  /**
   * O armazenamento nao guardou a foto, ou ela nao saiu da fila do tratamento, e nada foi salvo. Vem sempre com o
   * aviso `recusada`: a tela pode mostrar `TEXTOS_DA_FOTO.naoGuardada` no lugar da frase dele.
   */
  readonly naoGuardada: boolean
}

/** O que a gravacao faz com a foto, ja conferido. */
export type MudancaDaFoto =
  | { readonly fazer: 'nada' }
  | { readonly fazer: 'por'; readonly webp: Buffer; readonly descricao: string }
  | { readonly fazer: 'descrever'; readonly descricao: string }
  | { readonly fazer: 'tirar' }

/**
 * `nao-encontrada` vale para o identificador malformado e para o que nao existe. `cartao` e a noticia como
 * o site a mostraria, montada pela regra da leitura publica: a confirmacao o desenha com `CartaoDaNoticia`.
 */
export type LeituraDaNoticia =
  | {
      readonly situacao: 'encontrada'
      readonly noticia: NoticiaParaEditar
      readonly cartao: NoticiaPublica
    }
  | { readonly situacao: 'nao-encontrada' }
  | { readonly situacao: 'indisponivel' }

/**
 * O que vai ao banco, ja conferido. Do pedido saem os seis primeiros e a descricao da foto. `foto_arquivo` e
 * sorteado pelo servidor. Sem os dois da foto, ela fica como esta.
 */
export type ConteudoDaNoticia = {
  readonly titulo: string
  readonly categoria: string
  readonly resumo: string | null
  readonly data_noticia: string
  readonly fonte: string | null
  readonly link_externo: string | null
  readonly foto_arquivo?: string | null
  readonly foto_descricao?: string | null
}

/**
 * Por que nao salvou. A frase de cada um esta em `AVISOS_DO_FORMULARIO` (conteudo.ts).
 *
 * - `invalida`: ha erro em algum campo, e `erros` diz qual. E o unico com erro de campo.
 * - `conflito`: a noticia mudou depois de aberta, e este envio nao foi gravado. Pode ter sido a propria
 *   pessoa, numa tentativa que ficou sem resposta. A tela oferece a versao salva. So em `salvarNoticia`.
 * - `sem-origem`: o pedido nao diz de onde veio. Nada foi gravado.
 * - `indisponivel`: ao editar, o banco nao confirmou, ou a foto guardada nao pode ser lida antes de gravar. A
 *   mudanca PODE ter sido gravada, e a tela oferece a versao salva (change publicar-noticias, D6). So em
 *   `salvarNoticia`.
 * - `sem-confirmacao`: o mesmo, ao criar. A tela manda olhar a lista. So em `criarNoticia`.
 * - `recusada`: o banco negou, a sessao acabou no meio, ou o pedido nao veio desta tela. Nada foi gravado.
 */
export type AvisoDoFormulario =
  'invalida' | 'conflito' | 'sem-origem' | 'indisponivel' | 'sem-confirmacao' | 'recusada'

/**
 * O campo que leva o formulario a confirmacao de publicar, em vez da lista (change publicar-noticias,
 * D4): o `name` e o `value` do botao "Revisar e publicar". Outro valor, ou nenhum, leva a lista.
 */
export const DESTINO_DO_FORMULARIO = { campo: 'destino', revisar: 'revisar-e-publicar' } as const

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
  /**
   * A foto (change imagem-das-noticias). Ausente: a noticia nao tem foto, e o envio nao trouxe os campos dela;
   * leia com `estado.foto ?? FOTO_VAZIA`, de regras-da-foto.ts. A foto guardada nao vem aqui: quem a mostra le
   * `NoticiaParaEditar.foto`, porque o identificador nunca sai do pedido.
   */
  readonly foto?: EstadoDaFoto
}
