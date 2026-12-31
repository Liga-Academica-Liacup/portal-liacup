import { CONTATO_DA_LIGA } from '@/componentes/padroes/contato-da-liga'
import type { AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'
import type { AvisoDaSecao, PassoComConfirmacao } from '@/lib/utils/painel-publicado'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import {
  ACOES_COMUNS_DA_LISTA,
  AVISOS_COMUNS_DO_FORMULARIO,
  AVISO_DE_NAO_FEITO,
  AVISOS_DE_SALVO,
  CONTAGEM_COMUM_DA_LISTA,
  ERROS_COMUNS_DOS_CAMPOS,
  ROTULO_COMUM_DA_ACAO,
  ROTULO_DE_SITUACAO,
  TEXTOS_COMUNS_DA_BUSCA,
  TEXTOS_COMUNS_DE_REVISAR,
  TEXTOS_COMUNS_DO_FORMULARIO,
  VOCE_VAI,
} from '@/lib/utils/textos-do-painel'
import type { AvisoDoFormulario, CampoDoFormulario, FimForaDoFormulario } from './tipos'

/*
 * Os textos da página de Eventos, do bloco da agenda na inicial e, na segunda metade, das telas de eventos do painel.
 *
 * PROVISÓRIOS, À ESPERA DA LIGA (Q3 (a) e Q5 (a) do Portão 1 da change pagina-eventos,
 * aprovadas pelo gestor em 21/12/2026). "Eventos", "Agenda da Liga", os nomes das abas e
 * "Inscrição prévia" vêm do protótipo; o resto foi proposto na Q3. O gestor leva todos à
 * liga, com os das notícias. Quando ela responder, o texto aprovado entra no
 * docs/conteudo-institucional.md e troca o daqui, sem reescrita.
 *
 * As exceções são texto do conteudo-institucional.md (§2.0), sem mudar palavra, e o
 * conteudo.test.ts confere contra o documento: o apoio do bloco da inicial, e o estado sem
 * próximos, que é a frase da agenda dividida no ponto em título e apoio. O @ do Instagram vem de
 * contato-da-liga.ts.
 *
 * A descrição para o buscador não mora aqui: é a frase do §2.0, na lista única
 * (src/lib/utils/paginas-publicas.json), Q2 (a).
 */
export const CONTEUDO_DOS_EVENTOS = {
  sobretitulo: 'Eventos',
  titulo: 'Agenda da Liga',
  abas: {
    /* Nome da navegação para o leitor de tela, que não aparece na tela. */
    rotulo: 'Escolher entre próximos e anteriores',
    proximos: 'Próximos',
    anteriores: 'Anteriores',
  },
  /* O bloco "Próximos eventos" da inicial (change inicio-com-agenda-e-noticias, D3). Os três
     rótulos são do protótipo, PROVISÓRIOS, à espera da liga; o apoio é o do §2.0.
     "Últimos eventos", sem evento futuro, também é PROVISÓRIO (D3b; gestor, 22/12/2026). */
  blocoDaInicial: {
    sobretitulo: 'Agenda',
    titulo: 'Próximos eventos',
    tituloSemProximos: 'Últimos eventos',
    apoio:
      'Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de artigos.',
    verAgenda: 'Ver agenda completa',
  },
  /* A linha do cartão com link de inscrição. A observação, quando há, tem a linha dela. */
  inscricao: 'Inscrição prévia',
  /* O fim do nome acessível do título com link. */
  abreEmNovaAba: '(abre em nova aba)',
  estadosDaLista: {
    semProximos: {
      titulo: 'Nosso próximo encontro está sendo preparado.',
      texto: `Enquanto isso, acompanhe a Liga no Instagram ${CONTATO_DA_LIGA.instagram.valor}.`,
    },
    semAnteriores: {
      titulo: 'Nenhum evento anterior por aqui ainda.',
      texto: 'Os encontros da Liga que já aconteceram vão aparecer aqui.',
    },
    indisponivel: {
      titulo: 'Não conseguimos carregar os eventos agora.',
      texto: 'Tente de novo em alguns minutos.',
    },
    acoes: {
      instagram: 'Acompanhar no Instagram',
      verProximos: 'Ver os próximos eventos',
      tentarDeNovo: 'Tentar de novo',
    },
  },
} as const

/*
 * O PAINEL (change painel-de-eventos, D9). Todos PROVISÓRIOS, à espera do aval do Gabriel. Os iguais aos das notícias
 * estão em lib/utils/textos-do-painel.ts, e o aviso do serviço de contas fora, em lib/utils/aviso-sem-conta.ts.
 */
export const ERROS_DOS_CAMPOS = {
  ...ERROS_COMUNS_DOS_CAMPOS,
  hora: 'Informe uma hora que existe.',
  fimAntes:
    'O fim precisa ser depois do início, no mesmo dia. Mude a hora ou deixe o fim em branco.',
  fimSemInicio: 'Informe a hora de início ou apague a de fim.',
} as const

/** O fim gravado que não é um instante, posto por fora do painel. No arquivado, aparece sozinha. */
export const FIM_QUE_NAO_SE_MOSTRA = 'Há um fim gravado que esta tela não consegue mostrar.'

/** O erro do campo do fim quando há um gravado que o formulário não sabe mostrar (D4). */
export function fraseDoFimGravado({ motivo, gravado }: FimForaDoFormulario): string {
  if (!gravado)
    return `${FIM_QUE_NAO_SE_MOSTRA} Informe a hora de fim ou marque a caixa para apagar.`
  const quando = `${gravado.dia}, às ${gravado.hora}`
  return motivo === 'outro-dia'
    ? `O fim gravado é ${quando}, e este formulário só guarda o fim no mesmo dia do início. Informe outra hora de fim ou marque a caixa para apagar.`
    : `Há um fim gravado, ${quando}, e nenhuma hora de início. Informe as duas horas ou marque a caixa para apagar o fim.`
}

/** Uma frase para cada aviso de quando não salvou. A de `sem-conta` é a das duas seções. */
export const AVISOS_DO_FORMULARIO: Readonly<
  Record<Exclude<AvisoDoFormulario, 'sem-conta'>, string>
> = {
  ...AVISOS_COMUNS_DO_FORMULARIO,
  /* A tela não sabe quem mudou, e não diz que foi outra pessoa. */
  conflito:
    'Este evento mudou depois que você o abriu, e este envio não foi gravado. Se você já tinha tentado salvar, a mudança pode ser a sua.',
  'sem-confirmacao':
    'Não recebemos a confirmação. Olhe a lista antes de tentar de novo: o evento pode ter sido salvo.',
}

/** O aviso de depois de salvar ou de mudar a situação (change publicar-eventos, D9). O endereço só traz o nome dele. */
export const AVISOS_DA_LISTA: Readonly<Record<AvisoDaSecao<'eventos'>, string>> = {
  ...AVISOS_DE_SALVO,
  publicada: 'Evento publicado. Confira no site, recarregando a página.',
  'fora-do-ar':
    'Evento fora do ar: ele voltou a ser rascunho. Confira no site, recarregando a página.',
  arquivada: 'Evento arquivado. Ele não aparece no site.',
  restaurada: 'Evento restaurado como rascunho.',
  'sem-confirmacao':
    'Não recebemos a confirmação. Confira a situação do evento antes de tentar de novo.',
  'mudou-antes':
    'Este evento mudou depois que você o abriu, e este pedido não fez nada. Confira a situação dele antes de tentar de novo.',
  'nao-feito': AVISO_DE_NAO_FEITO,
}

/** O banco não respondeu, nas telas de eventos do painel: as frases do site. */
export const FORA_DO_AR = {
  ...CONTEUDO_DOS_EVENTOS.estadosDaLista.indisponivel,
  tentarDeNovo: CONTEUDO_DOS_EVENTOS.estadosDaLista.acoes.tentarDeNovo,
} as const

/** A busca e o filtro da lista. "Todas" são as situações, como nas notícias. */
export const TEXTOS_DA_BUSCA = {
  ...TEXTOS_COMUNS_DA_BUSCA,
  situacao: ROTULO_DE_SITUACAO,
  todas: 'Todas',
} as const

export const TEXTOS_DA_LISTA = {
  ...CONTAGEM_COMUM_DA_LISTA,
  /* No gênero dos eventos. */
  escrevaMais: 'Escreva mais do título para achar os outros.',
  ...ACOES_COMUNS_DA_LISTA,
  /* Protótipo. */
  titulo: 'Eventos',
  novo: 'Novo evento',
  colunas: {
    titulo: 'Evento',
    quando: 'Quando',
    data: 'Data',
    local: 'Local',
    situacao: ROTULO_DE_SITUACAO,
  },
  lados: { proximos: 'Próximos', anteriores: 'Anteriores' },
  /* Novos. */
  vazia: 'Nenhum evento ainda.',
  quaisVieram: 'Mostrando os 100 de data mais distante no futuro.',
  semResultado: {
    titulo: 'Nenhum evento encontrado.',
    texto: 'Mude o texto ou a situação, ou veja todos.',
  },
  verTodos: 'Ver todos os eventos',
} as const

export const ROTULO_DA_SITUACAO: Readonly<Record<SituacaoDoConteudo, string>> = {
  rascunho: 'Rascunho',
  publicada: 'Publicado',
  arquivada: 'Arquivado',
}

/** O nome de cada ação, na dica, no nome falado do ícone e no botão da confirmação. */
export const ROTULO_DA_ACAO: Readonly<Record<AcaoDaSituacao, string>> = ROTULO_COMUM_DA_ACAO

/** Na confirmação: a pergunta, que é o título da tela e o da aba, e o que vem antes do título do evento. */
export const TEXTOS_DA_CONFIRMACAO: Readonly<
  Record<PassoComConfirmacao, { readonly pergunta: string; readonly voceVai: string }>
> = {
  publicar: { pergunta: 'Publicar este evento?', voceVai: VOCE_VAI.publicar },
  'tirar-do-ar': { pergunta: 'Tirar este evento do ar?', voceVai: VOCE_VAI['tirar-do-ar'] },
  arquivar: { pergunta: 'Arquivar este evento?', voceVai: VOCE_VAI.arquivar },
}

/**
 * O que acontece em cada passo, por situação de partida. ONDE NÃO HÁ FRASE, O PASSO NÃO VALE, e a confirmação não oferece
 * o botão. Quem decide de verdade é o banco, com a condição do ciclo-de-vida.ts.
 */
export const EFEITO_DO_PASSO: Readonly<
  Record<PassoComConfirmacao, Readonly<Partial<Record<SituacaoDoConteudo, string>>>>
> = {
  publicar: {
    rascunho:
      'Ele passa a aparecer no site, para qualquer pessoa, como neste cartão. Depois, dá para tirar do ar.',
  },
  'tirar-do-ar': {
    publicada:
      'Ele sai do site e volta a ser rascunho. Quem está com a página aberta ainda o vê até recarregar, e cópias já feitas, como as de buscadores, não mudam.',
  },
  arquivar: {
    publicada:
      'Ele sai do site e fica guardado nos arquivados. Quem está com a página aberta ainda o vê até recarregar. Dá para restaurar, e ele volta como rascunho.',
    rascunho: 'Ele fica guardado nos arquivados. Dá para restaurar, e ele volta como rascunho.',
  },
}

/** Depois do efeito de publicar, se o dia do evento já passou. A segunda, só se há link de inscrição gravado. */
export const PUBLICAR_O_QUE_JA_PASSOU = {
  ondeAparece: 'O dia deste evento já passou. No site, ele aparece em “Anteriores”.',
  semInscricao: 'O link de inscrição não aparece lá.',
} as const

/** Fora da situação de partida, antes da situação de agora. */
export const PASSO_QUE_NAO_VALE = 'Este passo não vale para ele agora. A situação deste evento é:'

/** O que o cartão ao lado dos campos diz de cada situação. */
export const EXPLICACAO_DA_SITUACAO: Readonly<Record<SituacaoDoConteudo, string>> = {
  rascunho: 'Ao salvar, o evento fica como rascunho. Quem visita o site não vê.',
  publicada:
    'Este evento está no site. Ao salvar, a mudança vai para lá. Quem está com a página aberta só a vê depois de recarregar.',
  arquivada: 'Este evento está arquivado. Aqui, ele só pode ser lido.',
}

const ROTULO_DO_CAMPO: Readonly<Record<CampoDoFormulario, string>> = {
  /* Protótipo. */
  titulo: 'Título',
  data: 'Data',
  tipo: 'Tipo',
  descricao: 'Descrição',
  local: 'Local',
  observacao: 'Observação',
  /* Novos. */
  inicio: 'Hora de início',
  fim: 'Hora de fim',
  inscricao_url: 'Link de inscrição (URL)',
}

export const TEXTOS_DO_FORMULARIO = {
  ...TEXTOS_COMUNS_DO_FORMULARIO,
  ...TEXTOS_COMUNS_DE_REVISAR,
  tituloDoNovo: 'Novo item · Eventos',
  tituloDaEdicao: 'Editar Eventos',
  tituloDoArquivado: 'Evento arquivado',
  campos: ROTULO_DO_CAMPO,
  ajudas: {
    tipo: 'Por exemplo, Roda de conversa ou Cine Paliativo.',
    inicio: 'Sem hora, o site mostra só o dia. 00h00 vale como sem hora informada.',
    fim: 'No mesmo dia do início. Se o evento dura mais de um dia, crie um evento para cada dia.',
    descricao: 'Pode ter o nome de quem vai falar no evento. Nunca telefone nem dado de paciente.',
    observacao: 'Uma linha curta, como Aberto ao público.',
    inscricao_url: 'Se preenchido, o site mostra o link de inscrição enquanto o evento não passa.',
  },
  apagarOFim: 'Apagar o fim gravado',
  /** No arquivado, no lugar da hora. */
  semHora: 'Sem hora informada',
} as const
