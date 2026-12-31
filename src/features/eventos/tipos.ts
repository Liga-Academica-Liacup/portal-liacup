/** Tipos do domínio. Uma feature nunca importa os tipos de outra. */
import type { AvisoDeNaoSalvou } from '@/componentes/padroes/CartaoDeSalvar'
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import type { QuandoDoEvento } from './regras'

/**
 * O que um evento é para quem lê o site. NÃO é a linha do banco: a linha tem `publicado`,
 * `arquivado`, `autor_id`, `ordem` e as datas de criação e de alteração, que são de quem
 * edita, não de quem visita. O que não está aqui não chega à tela nem por acidente.
 */
export type EventoPublico = {
  id: string
  titulo: string
  /** "Roda de conversa", em texto livre. Este e os outros opcionais: sem texto, ou só com espaços, é nulo. */
  tipo: string | null
  descricao: string | null
  /** Instante do evento, como o banco devolve (`timestamptz`). */
  dataEvento: string
  /** Instante do fim, só quando ele é certo: a regra está em `horarioDoEvento`, que é quem o escreve. */
  dataFim: string | null
  local: string | null
  /** Uma linha curta: "Aberto ao público". */
  observacao: string | null
  inscricaoUrl: string | null
}

/**
 * As duas listas da agenda: os eventos de hoje em diante e os de antes de hoje, no dia de
 * Brasília. É também a aba escolhida no endereço (change pagina-eventos, D2).
 */
export const LADOS_DA_AGENDA = ['proximos', 'anteriores'] as const

export type LadoDaAgenda = (typeof LADOS_DA_AGENDA)[number]

/**
 * O que a agenda da inicial mostra, e de que lado são os itens. `anteriores` só com pelo
 * menos um item; sem itens e indisponível são sempre `proximos` (change
 * inicio-com-agenda-e-noticias, D3b).
 */
export type EventosDaInicial = ResultadoDeLeitura<EventoPublico> & {
  lado: LadoDaAgenda
  /** A leitura respondeu, e não há evento de nenhum dos dois lados: /eventos está vazia (D5b). */
  nenhumEvento: boolean
}

/* ---------- O PAINEL (change painel-de-eventos) ----------------------------------------- */

/** Uma linha da lista do painel. */
export type EventoDaLista = {
  readonly id: string
  readonly titulo: string
  /** Na coluna "Quando": "Próximos" ou "Anteriores", na mesma fronteira do site. */
  readonly lado: LadoDaAgenda
  /** Na coluna "Data". Nulo só se a data gravada não for um instante. */
  readonly quando: QuandoDoEvento | null
  readonly local: string | null
  readonly situacao: SituacaoDoConteudo
  /** A marca da versão que a lista mostrou, para "Restaurar". Só se devolve como veio. */
  readonly versao: string
}

/**
 * O que a lista do painel recebe. `total` é quantos existem no banco e batem com a busca e o filtro, e pode
 * passar do que veio: `total > itens.length` é "há mais do que aparece". `indisponivel` nunca é "nenhum evento".
 */
export type ListaDoPainel =
  | {
      readonly situacao: 'disponivel'
      readonly itens: readonly EventoDaLista[]
      readonly total: number
    }
  | { readonly situacao: 'indisponivel' }

/**
 * Os nove campos do formulário, na ordem da tela. É também o `name` de cada um. O nome é o da coluna, menos em
 * `data`, `inicio` e `fim`, que juntos viram `data_evento` e `data_fim`.
 */
export const CAMPOS_DO_FORMULARIO = [
  'titulo',
  'data',
  'tipo',
  'descricao',
  'local',
  'inicio',
  'fim',
  'observacao',
  'inscricao_url',
] as const

export type CampoDoFormulario = (typeof CAMPOS_DO_FORMULARIO)[number]

/** O texto de cada campo, como aparece na tela. Sem valor é o texto vazio, nunca nulo. */
export type ValoresDoFormulario = Readonly<Record<CampoDoFormulario, string>>

/** O dia ("2027-08-22") e as horas ("19:00") de Brasília, como os campos os trazem. Sem hora é o texto vazio. */
export type QuandoDigitado = Pick<ValoresDoFormulario, 'data' | 'inicio' | 'fim'>

/** A data e o fim como o banco os guarda. */
export type QuandoGravado = { readonly data_evento: string; readonly data_fim: string | null }

/**
 * Um fim gravado por fora do painel que o formulário não sabe mostrar (D4): em outro dia ou sem hora de início. Com
 * as duas coisas, é `sem-inicio`, porque a pessoa precisa informar as duas horas.
 */
export type FimForaDoFormulario = {
  readonly motivo: 'outro-dia' | 'sem-inicio'
  /**
   * "23 de agosto de 2027" e "12h00", para a frase. Nulo se o fim gravado não for um instante, ou não vier depois do
   * início no mesmo dia, o que o banco recusa.
   */
  readonly gravado: { readonly dia: string; readonly hora: string } | null
}

/**
 * Por que o dia ou a hora não servem.
 *
 * - `obrigatorio`: falta o dia. Só em `data`.
 * - `nao-existe`: o dia ou a hora não existe.
 * - `fim-sem-inicio`: há fim, e o início está vazio ou é 00h00. Só em `inicio`.
 * - `fim-antes`: o fim é igual ao início ou vem antes. Só em `fim`.
 * - `fim-gravado`: há um fim gravado que a tela não mostra, e a pessoa não disse o que fazer com ele. Só em `fim`.
 *   A frase sai de `fimForaDoFormulario`.
 */
export type ErroDoQuando =
  'obrigatorio' | 'nao-existe' | 'fim-sem-inicio' | 'fim-antes' | 'fim-gravado'

export type ConferenciaDoQuando =
  | { readonly aceito: true; readonly quando: QuandoGravado }
  | {
      readonly aceito: false
      readonly erros: Readonly<Partial<Record<keyof QuandoDigitado, ErroDoQuando>>>
    }

/** O que a tela de edição recebe. */
export type EventoParaEditar = {
  readonly id: string
  /** `fim` vem vazio quando há `fimFora`. */
  readonly valores: ValoresDoFormulario
  /** Nulo no evento comum: a caixa "Apagar o fim gravado" não aparece. */
  readonly fimFora: FimForaDoFormulario | null
  readonly situacao: SituacaoDoConteudo
  /** A marca da versão aberta. Só se devolve como veio: não é para mostrar nem para calcular. */
  readonly versao: string
}

/**
 * `nao-encontrado` vale para o identificador malformado e para o que não existe. `cartao` e `lado` são para a confirmação:
 * o evento como o site o mostra, ou mostraria, e em que aba.
 */
export type LeituraDoEvento =
  | {
      readonly situacao: 'encontrado'
      readonly evento: EventoParaEditar
      readonly cartao: EventoPublico
      readonly lado: LadoDaAgenda
    }
  | { readonly situacao: 'nao-encontrado' }
  | { readonly situacao: 'indisponivel' }

/**
 * `mudou`: nenhum evento com aquele identificador, naquela versão e fora do arquivo. É o `conflito` da gravação, visto
 * antes dela.
 */
export type LeituraDoQuando =
  | {
      readonly situacao: 'encontrado'
      readonly quando: QuandoGravado
      /** Se ele está no site: dali não se vai à confirmação de publicar. */
      readonly publicado: boolean
    }
  | { readonly situacao: 'mudou' }
  | { readonly situacao: 'indisponivel' }

/** O que vai ao banco, já conferido. A situação, a ordem e a autoria não estão aqui: nenhum pedido as muda. */
export type ConteudoDoEvento = QuandoGravado & {
  readonly titulo: string
  readonly tipo: string | null
  readonly descricao: string | null
  readonly local: string | null
  readonly observacao: string | null
  readonly inscricao_url: string | null
}

/**
 * Os dois campos que o formulário só tem quando `estado.fimGravado` não é nulo: `ha`, escondido, e `apagar`, a caixa
 * "Apagar o fim gravado". Os dois vão com o `value` de `sim`.
 *
 * `ha` só serve para a tela não perder a caixa quando o servidor responde sem ter lido o evento. Quem decide se há um fim
 * a conferir é o banco.
 */
export const CAMPOS_DO_FIM_GRAVADO = {
  ha: 'ha_fim_gravado',
  apagar: 'apagar_fim_gravado',
  sim: 'sim',
} as const

/**
 * Por que não salvou. A frase de cada um está em `AVISOS_DO_FORMULARIO` (conteudo.ts), menos a de `sem-conta`.
 *
 * - `invalida`: há erro em algum campo, e `erros` diz qual.
 * - `conflito`: o evento mudou ou foi arquivado depois de aberto. Nada foi gravado. Só em `salvarEvento`.
 * - `sem-origem`: o pedido não diz de onde veio. Nada foi gravado.
 * - `sem-conta`: o serviço de contas não respondeu, e a sessão continua. Nada foi lido nem gravado.
 * - `indisponivel`: o banco não confirmou, e a mudança PODE ter sido gravada; ou não respondeu à leitura do fim gravado,
 *   e nada foi. Só em `salvarEvento`.
 * - `sem-confirmacao`: o banco não confirmou, e o evento PODE ter sido criado. Só em `criarEvento`.
 * - `recusada`: o banco negou, a sessão acabou no meio, ou o pedido não veio desta tela. Nada foi gravado.
 */
export type AvisoDoFormulario = AvisoDeNaoSalvou

/**
 * O estado do formulário, para `useActionState`. As duas ações só o devolvem quando NÃO salvaram: no sucesso, elas levam à
 * lista. O primeiro vem de `estadoDoEventoNovo` ou `estadoDaEdicao`, em regras-do-formulario.ts.
 *
 * O FORMULÁRIO LÊ TUDO DAQUI, inclusive a versão, e nunca do evento que a página acabou de ler: sem JavaScript, ela já leu
 * a versão nova, e o segundo "Salvar" apagaria, calado, o que a outra pessoa escreveu.
 */
export type EstadoDoFormulario = {
  /** O que a pessoa digitou, sem mudar nada. */
  readonly valores: ValoresDoFormulario
  /** Vai no campo escondido `versao`. Vazia no evento novo. */
  readonly versao: string
  /**
   * O erro de cada campo, já em frase, ou `null`. O do fim gravado vem também ao abrir, com `aviso` nulo, e com qualquer
   * aviso, junto dos outros erros, enquanto a pessoa não informar a hora de fim nem marcar a caixa.
   */
  readonly erros: Readonly<Record<CampoDoFormulario, string | null>>
  /** `null` antes do primeiro envio. */
  readonly aviso: AvisoDoFormulario | null
  /** Nulo no evento comum: nem a caixa nem o campo escondido aparecem. `apagar` diz se a caixa está marcada. */
  readonly fimGravado: { readonly apagar: boolean } | null
}
