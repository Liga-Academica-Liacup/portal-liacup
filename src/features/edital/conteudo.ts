import type { RecusaDoPdf } from '@/lib/utils/conferir-pdf'
import { formatarDataBrasileira } from '@/lib/utils/formatar-data'
import {
  AVISO_DE_NAO_FEITO,
  ROTULO_COMUM_DA_ACAO,
  TEXTOS_COMUNS_DE_REVISAR,
  TEXTOS_COMUNS_DO_FORMULARIO,
  VOCE_VAI,
} from '@/lib/utils/textos-do-painel'
import type { AvisoDoEdital } from './regras'
import type { InscricoesAgora, MomentoDoEdital } from './tipos'

/*
 * OS TEXTOS DO EDITAL, no site, no download e no painel (change edital-como-arquivo, D9). Todos PROVISÓRIOS, à espera do
 * aval do Gabriel, menos "Baixar o edital (PDF)", que é do protótipo. Os iguais aos das outras seções vêm de
 * lib/utils/textos-do-painel.ts. O conteudo.test.ts compara todos com a tabela.
 *
 * Onde há um `numero`, é o do banco (`02/2026`); onde há um `peso`, é o que `pesoParaMostrar` devolve.
 */

const { cancelar } = TEXTOS_COMUNS_DO_FORMULARIO

/** O edital pelo nome: "Edital 02/2026". */
export const nomeDoEdital = (numero: string) => `Edital ${numero}`

/** Na página pública. A amostra da confirmação de publicar usa os mesmos. */
export const TEXTOS_NO_SITE = {
  botao: 'Baixar o edital (PDF)',
  linha: (numero: string, peso: string, momento: MomentoDoEdital) =>
    `${nomeDoEdital(numero)}${momento === 'para-consulta' ? ', para consulta' : ''} · ${peso}`,
  /** Contém o texto visível do botão (WCAG 2.5.3). */
  nomeAcessivel: (numero: string, peso: string) =>
    `Baixar o edital (PDF): ${nomeDoEdital(numero)}, ${peso}`,
  indisponivel: 'Não foi possível conferir agora se há um edital para baixar.',
} as const

/** O que a pessoa lê se o arquivo não pôde ser aberto, nas duas portas. */
export const FRASE_DO_DOWNLOAD_FORA =
  'Não foi possível baixar o edital agora. Tente de novo em alguns minutos.'

/**
 * O banco não respondeu ao painel. Não estão na tabela do D9: o título é o que o site diz no mesmo caso, e o resto, o das
 * outras seções.
 */
export const FORA_DO_AR = {
  titulo: TEXTOS_NO_SITE.indisponivel,
  texto: 'Tente de novo em alguns minutos.',
  tentarDeNovo: 'Tentar de novo',
} as const

const baixar = 'Baixar o PDF'
const tirarDoAr = ROTULO_COMUM_DA_ACAO['tirar-do-ar']
const descartar = 'Descartar'

export const TEXTOS_DA_TELA = {
  titulo: 'Processo seletivo',
  subtitulo: 'O edital, o cronograma e as inscrições que o site mostra.',
  baixar,
  enviar: {
    titulo: 'Enviar um edital',
    numero: 'Número do edital',
    ajudaDoNumero: 'Dois números, a barra e o ano, como 02/2026.',
    arquivo: 'Escolher o PDF',
    ajudaDoArquivo:
      'Até 3,5 MB, sem senha. O arquivo vai para o site como está: confira se ele não traz telefone, e-mail pessoal ou documento de alguém. O nome de quem fez o arquivo pode ir junto, nas propriedades dele.',
    botao: 'Enviar e revisar',
    nota: 'Nada vai ao site agora: a próxima tela mostra como fica.',
    /** Só com um edital à espera. */
    comUmAEspera: 'O arquivo novo entra no lugar do que está à espera.',
  },
  noSite: {
    titulo: 'No site',
    vazio: 'Nenhum edital no site.',
    dados: (peso: string) => `PDF, ${peso}`,
    tirarDoAr,
  },
  aEspera: {
    titulo: 'À espera',
    dados: (peso: string) => `PDF, ${peso}. Ainda não está no site.`,
    revisar: TEXTOS_COMUNS_DE_REVISAR.revisar,
    descartar,
  },
} as const

/** Na confirmação de publicar, como estão as inscrições agora. Publicar o edital nunca as muda. */
function inscricoes(agora: InscricoesAgora): string {
  switch (agora.estado) {
    case 'fechado':
      return 'A página continua dizendo que as inscrições estão fechadas. Este passo não abre inscrição.'
    case 'marcado':
      return `As inscrições abrem sozinhas em ${formatarDataBrasileira(agora.datas.inicio)}. Este passo não muda isso.`
    case 'aberto':
      return `A página está com as inscrições abertas até ${formatarDataBrasileira(agora.datas.fim)}. Este passo não muda isso.`
    case 'encerrado':
      return `As inscrições terminaram em ${formatarDataBrasileira(agora.datas.fim)}. Este passo não abre inscrição.`
    case 'indisponivel':
      return 'Não foi possível conferir agora como estão as inscrições. Este passo não muda isso.'
  }
}

/** As três confirmações. `voceVai` vem antes do nome do edital, em destaque. */
export const TEXTOS_DA_CONFIRMACAO = {
  publicar: {
    pergunta: 'Publicar este edital?',
    voceVai: VOCE_VAI.publicar,
    efeito:
      'Ele passa a aparecer na página do processo seletivo, para qualquer pessoa, assim. Toque no botão para conferir o arquivo:',
    /** Só com outro no site. O número é o do que sai. */
    noLugarDe: (numero: string) =>
      `Ele entra no lugar do ${nomeDoEdital(numero)}, que é apagado do portal. Guarde uma cópia, se precisar dele.`,
    baixarOQueSai: (numero: string) => `Baixar o ${nomeDoEdital(numero)}`,
    inscricoes,
    cancelar,
    botao: ROTULO_COMUM_DA_ACAO.publicar,
  },
  'tirar-do-ar': {
    pergunta: 'Tirar este edital do ar?',
    voceVai: VOCE_VAI['tirar-do-ar'],
    efeito:
      'Ele sai da página do processo seletivo, e o arquivo é apagado do portal. Não há volta: guarde uma cópia, se precisar dele.',
    limite:
      'Pelo endereço antigo, o arquivo ainda pode abrir por cerca de 2 minutos. Quem já baixou continua com a cópia.',
    baixar,
    cancelar,
    botao: tirarDoAr,
  },
  descartar: {
    pergunta: 'Descartar este edital?',
    voceVai: 'Você vai descartar',
    efeito:
      'O arquivo é apagado do portal, e não há volta. Ele não chegou ao site, e o site não muda.',
    cancelar,
    botao: descartar,
  },
} as const

/* A partir de amanhã, porque a limpeza só leva o que tem mais de 24 horas. */
const O_QUE_SOBROU =
  'o portal tenta de novo na próxima mudança do edital, a partir de amanhã. Se ele traz dado de alguém, avise quem cuida do portal.'

/** O aviso de depois de uma ação. O endereço só traz o nome dele. */
export const AVISOS_DO_EDITAL: Readonly<Record<AvisoDoEdital, string>> = {
  publicado: 'Edital publicado.',
  'publicado-sem-apagar': `Edital publicado. O arquivo do anterior ainda não foi apagado. O site não o oferece mais, e ${O_QUE_SOBROU}`,
  'fora-do-ar': 'Edital fora do ar. O arquivo foi apagado.',
  'fora-do-ar-sem-apagar': `Edital fora do ar. O arquivo ainda não foi apagado. O site não o oferece mais, e ${O_QUE_SOBROU}`,
  descartado: 'Edital descartado.',
  'descartado-sem-apagar': `Edital descartado. O arquivo ainda não foi apagado. Ele não chegou ao site, e ${O_QUE_SOBROU}`,
  'nao-feito': AVISO_DE_NAO_FEITO,
  'sem-confirmacao':
    'Não recebemos a confirmação. Confira a situação do edital antes de tentar de novo.',
  'mudou-antes':
    'O edital mudou depois que você abriu a tela, e este pedido não fez nada. Confira como está agora.',
  'nao-vale': 'Este passo não vale agora. Confira como está o edital.',
}

export const ERRO_DO_NUMERO = 'Informe o número assim: 02/2026.'

/** Uma frase para cada recusa de `conferirPdf`, e a de quem não escolheu arquivo. */
export const ERROS_DO_ARQUIVO: Readonly<Record<RecusaDoPdf | 'sem-arquivo', string>> = {
  'sem-arquivo': 'Escolha o PDF do edital.',
  vazio: 'Este arquivo está vazio. Escolha outro.',
  'grande-demais':
    'Este arquivo passa de 3,5 MB. Salve o PDF de novo com qualidade menor, ou a partir do texto em vez do documento escaneado.',
  'nao-e-pdf': 'Este arquivo não é um PDF, mesmo que o nome termine em .pdf.',
  cortado: 'Este PDF está incompleto. Baixe ou salve o arquivo de novo e envie outra vez.',
  'com-protecao': 'Este PDF tem senha ou proteção. Salve uma cópia sem ela e envie outra vez.',
  'com-programa':
    'Este PDF tem um programa, um formulário ou um arquivo dentro. Salve uma cópia simples, só com as páginas, e envie outra vez.',
}

/** O que o envio diz. Menos `invalida`, que é só desta tela, são frases que o painel já tem. */
export const TEXTOS_DO_ENVIO = {
  enviando: TEXTOS_COMUNS_DO_FORMULARIO.salvando,
  /** Sem JavaScript, o navegador esvazia o campo depois de um erro. */
  escolherDeNovo: ERROS_DO_ARQUIVO['sem-arquivo'],
  avisos: {
    /** O botão daqui é "Enviar e revisar", e não "Salvar" (gestor, 31/12/2026). */
    invalida: 'Confira os campos destacados antes de enviar.',
    recusada: AVISO_DE_NAO_FEITO,
    'sem-confirmacao': AVISOS_DO_EDITAL['sem-confirmacao'],
  },
} as const
