/*
 * OS TEXTOS DAS INSCRIÇÕES NO PAINEL (change estado-das-inscricoes, D9). Todos PROVISÓRIOS, à espera do aval do Gabriel,
 * menos os que já vêm de lib/utils/textos-do-painel.ts. Os da página do site estão no conteudo.ts.
 */
import {
  AVISO_DE_NAO_FEITO,
  AVISOS_COMUNS_DO_FORMULARIO,
  ERROS_COMUNS_DOS_CAMPOS,
  ROTULO_COMUM_DA_ACAO,
  TEXTOS_COMUNS_DE_REVISAR,
  TEXTOS_COMUNS_DO_FORMULARIO,
  VOCE_VAI,
} from '@/lib/utils/textos-do-painel'
import type { AvisoDasInscricoes, OQueOsCamposMostram } from './regras-do-painel'
import type { CampoDoCronograma } from './tipos'

export const ROTULOS_DOS_CAMPOS: Readonly<Record<CampoDoCronograma, string>> = {
  inicio: 'Início das inscrições',
  fim: 'Fim das inscrições',
  fim_hora: 'Hora do fim',
  entrevistas_inicio: 'Início das entrevistas',
  entrevistas_fim: 'Fim das entrevistas',
  resultado: 'Resultado definitivo',
  formulario: 'Link do formulário',
}

/** Como o campo de hora a escreve. */
export const HORA_SUGERIDA = '23:59'

const TITULO = 'Cronograma e inscrições'

/** A seção na tela "Processo seletivo", embaixo do edital. */
export const TEXTOS_DA_SECAO = {
  titulo: TITULO,
  /** Acima dos campos, o que eles mostram ao abrir. */
  osCamposMostram: {
    rascunho: 'Você está vendo o rascunho salvo. Ele ainda não está no site.',
    'no-site': 'Você está vendo o que já está no site. Nada novo foi salvo.',
    terminado: 'Você está vendo as datas do processo que terminou. O site não as mostra mais.',
    nada: 'Ainda não há nada salvo nem no site.',
  } satisfies Record<OQueOsCamposMostram, string>,
  ajudaDaHora: 'No horário de Brasília. Até 23h59 vale até o fim desse minuto.',
  ajudaDoLink:
    'No Google Formulários, toque em Enviar, escolha o link e copie. Ele começa com https://docs.google.com/forms/d/e/ ou https://forms.gle/.',
  botao: 'Salvar e revisar',
  salvando: TEXTOS_COMUNS_DO_FORMULARIO.salvando,
  nota: 'Nada vai ao site agora: a próxima tela mostra como fica.',
  /** O cartão do que está no site. Cada dia e cada hora chegam já escritos como se leem. */
  noSite: {
    titulo: 'No site',
    vazio: 'Nenhum cronograma no site.',
    marcado: (inicio: string) => `Inscrições marcadas: abrem em ${inicio}.`,
    aberto: (fim: string, hora: string) => `Inscrições abertas até ${fim}, ${hora}.`,
    encerrado: (fim: string, resultado: string) =>
      `Inscrições encerradas em ${fim}. O cronograma fica até ${resultado}.`,
    terminado: 'Processo terminado: o site não mostra mais o cronograma.',
    tirarDoAr: ROTULO_COMUM_DA_ACAO['tirar-do-ar'],
  },
  /** Só quando há um. */
  rascunho: { titulo: 'Rascunho', revisar: TEXTOS_COMUNS_DE_REVISAR.revisar },
} as const

/** O banco não respondeu. */
export const FORA_DO_AR = {
  titulo: 'Não foi possível conferir agora como estão as inscrições.',
  texto: 'Tente de novo em alguns minutos.',
  tentarDeNovo: 'Tentar de novo',
} as const

const { cancelar } = TEXTOS_COMUNS_DO_FORMULARIO

/** As duas confirmações. `voceVai` vem antes do nome do que muda, em destaque. */
export const TEXTOS_DA_CONFIRMACAO = {
  nome: 'o cronograma e as inscrições',
  publicar: {
    pergunta: 'Publicar este cronograma?',
    voceVai: VOCE_VAI.publicar,
    /** O que acontece na hora em que a tela se abre. */
    efeito: {
      aberto: (_inicio: string, fim: string, hora: string) =>
        `As inscrições ficam abertas e fecham sozinhas em ${fim}, às ${hora}.`,
      marcado: (inicio: string, fim: string, hora: string) =>
        `As inscrições abrem sozinhas em ${inicio} e fecham em ${fim}, às ${hora}.`,
      encerrado: () =>
        'O prazo já passou: a página mostra só o cronograma, com as inscrições fechadas.',
    },
    amostra: 'As datas aparecem assim:',
    /** Com as inscrições abertas: o botão da amostra é o de verdade. */
    comoTestarNaAmostra:
      'Toque em "Fazer inscrição" para conferir se é o formulário certo e se ele aceita respostas.',
    /** Nos outros estados, a amostra não tem o botão. */
    testar: 'Testar o formulário (abre em nova aba)',
    comoTestar: 'Abra e confira se é o formulário certo e se ele aceita respostas.',
    edital: {
      'com-edital': (numero: string) =>
        `O edital que está no site é o ${numero}. Confira se é o deste processo.`,
      'sem-edital':
        'Não há edital no site. Você pode publicar assim, mas quem visita não terá o que ler antes de se inscrever.',
      indisponivel: 'Não foi possível conferir agora se há um edital no site.',
    },
    lembrete:
      'No fim do prazo, feche também o formulário no Google: quem já estava com a página ou o formulário aberto ainda pode enviar.',
    cancelar,
    botao: ROTULO_COMUM_DA_ACAO.publicar,
  },
  'tirar-do-ar': {
    pergunta: 'Tirar o cronograma do ar?',
    voceVai: VOCE_VAI['tirar-do-ar'],
    efeito:
      'As inscrições ficam fechadas, e as datas e o link saem do portal. Para usá-los de novo, será preciso preencher outra vez.',
    outraSaida: 'Para encerrar antes e manter o cronograma, cancele e mude o fim das inscrições.',
    cancelar,
    botao: ROTULO_COMUM_DA_ACAO['tirar-do-ar'],
  },
} as const

export const ERROS_DOS_CAMPOS = {
  obrigatorio: ERROS_COMUNS_DOS_CAMPOS.obrigatorio,
  data: ERROS_COMUNS_DOS_CAMPOS.data,
  hora: 'Informe a hora assim: 23:59.',
  ordem: (anterior: string) => `Esta data não pode ser antes de: ${anterior}.`,
  link: 'Use o link de um formulário do Google, que começa com https://docs.google.com/forms/d/e/ ou https://forms.gle/.',
  linkDeEditar:
    'Este é o endereço de editar o formulário. No Google Formulários, toque em Enviar e copie o link dali.',
} as const

/** O aviso de depois de uma ação. O endereço só traz o nome dele. */
export const AVISOS_DAS_INSCRICOES: Readonly<Record<AvisoDasInscricoes, string>> = {
  'inscricoes-publicado': 'Cronograma publicado.',
  'inscricoes-fora-do-ar': 'Cronograma fora do ar. As inscrições estão fechadas.',
  'inscricoes-nao-feito': AVISO_DE_NAO_FEITO,
  'inscricoes-sem-confirmacao':
    'Não recebemos a confirmação. Confira como está o cronograma antes de tentar de novo.',
  'inscricoes-mudou-antes':
    'O cronograma mudou depois que você abriu a tela, e este pedido não fez nada. Confira como está agora.',
  'inscricoes-nao-vale': 'Este passo não vale agora. Confira como está o cronograma.',
  'inscricoes-resultado-passado':
    'O dia do resultado já passou. Confira as datas antes de publicar.',
}

/** Por que não salvou, no quadro do formulário. */
export const AVISOS_AO_SALVAR = {
  invalida: AVISOS_COMUNS_DO_FORMULARIO.invalida,
  recusada: AVISO_DE_NAO_FEITO,
  'sem-confirmacao': AVISOS_DAS_INSCRICOES['inscricoes-sem-confirmacao'],
} as const
