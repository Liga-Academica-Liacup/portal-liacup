/*
 * Os tipos do conteúdo da página do processo seletivo.
 *
 * O conteúdo mora em `conteudo.ts`, separado da composição, para que trocar uma
 * pergunta, um item de quem pode se inscrever ou o aviso não mexa em nenhum
 * componente. As perguntas e os outros textos passam ao painel na R5.
 *
 * O estado das inscrições é uma união de cinco valores (change estado-das-inscricoes, D2). Ele sai das datas publicadas,
 * em regras-das-inscricoes.ts, e o TypeScript aponta todo lugar que precisa tratar um estado novo.
 */
import type { TextoDoTituloDeSecao } from '@/componentes/padroes/TituloDeSecao'

/** Um texto com um link no meio: o que vem antes, o link e o que vem depois. */
export type TextoComLink = {
  readonly antesDoLink: string
  readonly textoDoLink: string
  readonly depoisDoLink: string
  /** Endereço externo, aberto em nova aba. */
  readonly endereco: string
  /** Diz o destino e contém o texto visível do link (WCAG 2.5.3). */
  readonly nomeAcessivelDoLink: string
}

/** Os sete campos, na ordem da tela. Cada nome é o da coluna do banco e o `name` do campo no formulário. */
export const CAMPOS_DO_CRONOGRAMA = [
  'inicio',
  'fim',
  'fim_hora',
  'entrevistas_inicio',
  'entrevistas_fim',
  'resultado',
  'formulario',
] as const
export type CampoDoCronograma = (typeof CAMPOS_DO_CRONOGRAMA)[number]

/** As datas como `2026-08-14`, a hora como `23:59` e o link do formulário. */
export type Cronograma = Readonly<Record<CampoDoCronograma, string>>

/** O que se mostra antes e depois das inscrições: sem o link. */
export type DatasDoCronograma = Omit<Cronograma, 'formulario'>

/** As três etapas que levam data. */
export type MarcoDoCronograma = 'inscricoes' | 'entrevistas' | 'resultado'

/** Nada publicado, ou o dia do resultado já passou: o selo e o aviso que convida a acompanhar a liga. */
export type InscricoesFechadas = {
  readonly estado: 'fechado'
  readonly selo: string
  readonly aviso: TextoComLink
}

/**
 * Os estados das inscrições para quem visita.
 *
 * - `marcado`: o início ainda não chegou. Para quem visita, fechadas, com as datas;
 * - `aberto`: o único que traz o endereço do formulário;
 * - `encerrado`: depois do fim, até o dia do resultado. Fechadas, com as datas;
 * - `indisponivel`: não se sabe, e a página não diz abertas nem fechadas.
 */
export type SituacaoDasInscricoes =
  | InscricoesFechadas
  | { readonly estado: 'marcado'; readonly datas: DatasDoCronograma }
  | { readonly estado: 'aberto'; readonly datas: DatasDoCronograma; readonly formulario: string }
  | { readonly estado: 'encerrado'; readonly datas: DatasDoCronograma }
  | { readonly estado: 'indisponivel' }

export type EstadoDasInscricoes = SituacaoDasInscricoes['estado']

/** O que a tela do painel e as confirmações leem. `versao` vai no campo escondido de cada formulário. */
export type InscricoesNoPainel = {
  readonly noSite: Cronograma | null
  readonly rascunho: Cronograma | null
  readonly versao: string
}

export type LeituraDasInscricoes =
  ({ readonly situacao: 'disponivel' } & InscricoesNoPainel) | { readonly situacao: 'indisponivel' }

/** O edital que está no site, para a confirmação de publicar. Vem da rota: uma feature não importa da outra. */
export type EditalNoSite =
  | { readonly situacao: 'com-edital'; readonly numero: string }
  | { readonly situacao: 'sem-edital' | 'indisponivel' }

/** O estado do formulário do cronograma, para `useActionState`. */
export type EstadoDoCronograma = {
  /** O que foi digitado, como veio. */
  readonly valores: Cronograma
  /** A versão que a pessoa viu, para o campo escondido. É a do estado, e não a que a página acabou de ler. */
  readonly versao: string
  readonly erros: Readonly<Record<CampoDoCronograma, string | null>>
  /**
   * `invalida`: há erro nos campos, e nada foi guardado. `recusada`: nada foi guardado, com certeza.
   * `sem-confirmacao` só nasce no navegador, quando a resposta não chega: o servidor, nesse caso, leva à tela.
   */
  readonly aviso: 'invalida' | 'recusada' | 'sem-confirmacao' | null
}

/** Uma etapa da seleção: o nome e o caráter dela (eliminatória, classificatória). */
export type Etapa = {
  readonly nome: string
  readonly carater: string
  /** Qual data do cronograma vai antes do nome. Sem isso, a etapa nunca tem data. */
  readonly marco?: MarcoDoCronograma
}

/** A etapa como a tela a mostra, com a data já escrita, quando há uma. */
export type EtapaNaTela = Etapa & { readonly data?: string }

/** Uma pergunta frequente, com a resposta sem a nota de fonte (Q4 (a)). */
export type PerguntaFrequente = {
  readonly pergunta: string
  readonly resposta: string
}

/** A faixa do processo seletivo na página inicial: o rótulo do botão que leva a esta página. */
export type ChamadaDaInicial = {
  readonly rotuloDoBotao: string
}

export type ConteudoDoProcessoSeletivo = {
  readonly titulo: string
  readonly apresentacao: string
  /** O que se mostra com as inscrições fechadas. Os outros estados saem das datas. */
  readonly inscricoes: InscricoesFechadas
  readonly secoes: {
    readonly etapas: TextoDoTituloDeSecao
    /** O mesmo título, quando as etapas levam datas. */
    readonly etapasComDatas: TextoDoTituloDeSecao
    readonly requisitos: TextoDoTituloDeSecao
    readonly perguntas: TextoDoTituloDeSecao
  }
  readonly etapas: readonly Etapa[]
  /** Os itens do quadro "Quem pode se inscrever", sem a nota de fonte (Q4 (a)). */
  readonly quemPodeSeInscrever: readonly string[]
  readonly perguntas: readonly PerguntaFrequente[]
  /** O que a faixa da página inicial usa além do título e das inscrições (inicio-completo, D4). */
  readonly chamadaDaInicial: ChamadaDaInicial
}
