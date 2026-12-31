/*
 * OS TEXTOS DO PAINEL IGUAIS NAS NOTÍCIAS E NOS EVENTOS (changes painel-de-eventos, D2 e D9, e publicar-eventos, D9). O `conteudo.ts` de cada
 * seção os junta aos dela, e a tela os lê de lá. O que muda de gênero ou de sentido, como "a notícia pode ter sido
 * salva", é de cada seção. O aviso do serviço de contas fora está em aviso-sem-conta.ts.
 *
 * PROVISÓRIOS, à espera do aval do Gabriel. "Campo obrigatório." e "Confira os campos destacados antes de salvar." vêm
 * do protótipo.
 */
import type { AcaoDaSituacao } from './acoes-da-situacao'
import type { PassoComConfirmacao } from './painel-publicado'

/** Os erros de campo. */
export const ERROS_COMUNS_DOS_CAMPOS = {
  obrigatorio: 'Campo obrigatório.',
  /** O número vem do contrato de escrita, que é comparado com o do banco. */
  tamanho: (maximo: number) => `Use até ${maximo.toLocaleString('pt-BR')} caracteres.`,
  endereco: 'Informe um endereço completo, começando com https://.',
  data: 'Informe uma data que existe.',
} as const

const NAO_SALVOU = 'Não foi possível salvar agora. Tente de novo em alguns minutos.'

/** Os avisos de quando não salvou. Dois são iguais: nada foi gravado, e a causa não ajuda quem está escrevendo. */
export const AVISOS_COMUNS_DO_FORMULARIO = {
  invalida: 'Confira os campos destacados antes de salvar.',
  indisponivel:
    'Não recebemos a confirmação. A mudança pode ter sido salva: abra a versão salva antes de tentar de novo.',
  recusada: NAO_SALVOU,
  'sem-origem': NAO_SALVOU,
} as const

/** A linha embaixo do título da lista, para `contarALista`. Faltam `quaisVieram` e `escrevaMais`, no gênero de cada seção. */
export const CONTAGEM_COMUM_DA_LISTA = {
  /** O protótipo só escreve o plural. */
  quantas: (total: number) =>
    `${total.toLocaleString('pt-BR')} ${total === 1 ? 'item' : 'itens'} nesta seção`,
  /** No lugar de `quantas`, com busca ou filtro. */
  encontradas: (total: number) =>
    `${total.toLocaleString('pt-BR')} ${total === 1 ? 'item encontrado' : 'itens encontrados'}`,
} as const

/** O aviso na lista, depois de salvar. */
export const AVISOS_DE_SALVO = {
  'rascunho-salvo': 'Rascunho salvo.',
  'alteracoes-salvas': 'Alterações salvas.',
} as const

/** O aviso na lista, quando a mudança de situação não aconteceu, com certeza. */
export const AVISO_DE_NAO_FEITO =
  'Não foi possível fazer isso agora. Tente de novo em alguns minutos.'

/** As ações de uma linha da lista, na dica e no começo do nome falado. "Editar" é do protótipo. */
export const ACOES_COMUNS_DA_LISTA = { editar: 'Editar', abrir: 'Abrir' } as const

/** O nome da coluna e do filtro. */
export const ROTULO_DE_SITUACAO = 'Situação'

/** A busca da lista. O exemplo é do protótipo. */
export const TEXTOS_COMUNS_DA_BUSCA = {
  exemplo: 'Buscar…',
  rotulo: 'Buscar pelo título',
  buscar: 'Buscar',
} as const

/** O que não muda no formulário e na leitura do arquivado. */
export const TEXTOS_COMUNS_DO_FORMULARIO = {
  /* Protótipo. */
  subtitulo: 'Um formulário por seção: os campos carregam o item selecionado.',
  criando: 'Criando um novo item',
  editando: 'Editando um item existente',
  exemploDoLink: 'https://…',
  salvar: 'Salvar',
  cancelar: 'Cancelar',
  /* Novos. */
  salvando: 'Salvando',
  abrirVersaoSalva: 'Abrir a versão salva',
  opcional: '(opcional)',
  voltarALista: 'Voltar à lista',
} as const

/** O nome de cada ação, na dica, no nome falado do ícone e no botão da confirmação. */
export const ROTULO_COMUM_DA_ACAO: Readonly<Record<AcaoDaSituacao, string>> = {
  publicar: 'Publicar',
  'tirar-do-ar': 'Tirar do ar',
  arquivar: 'Arquivar',
  restaurar: 'Restaurar',
}

/** Na confirmação, o que vem antes do título do item. A pergunta, no gênero dela, é de cada seção. */
export const VOCE_VAI = {
  publicar: 'Você vai publicar',
  'tirar-do-ar': 'Você vai tirar do ar',
  arquivar: 'Você vai arquivar',
} as const satisfies Record<PassoComConfirmacao, string>

/** O segundo botão do formulário, e a frase que o explica. */
export const TEXTOS_COMUNS_DE_REVISAR = {
  revisar: 'Revisar e publicar',
  explicacaoDeRevisar:
    '“Revisar e publicar” salva o rascunho e mostra como ele fica no site, antes de ir ao ar.',
} as const
