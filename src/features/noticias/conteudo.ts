import { CONTATO_DA_LIGA } from '@/componentes/padroes/contato-da-liga'
import type { AvisoDaListaDeNoticias } from '@/lib/utils/painel-publicado'
import type { AvisoDoFormulario, SituacaoDaNoticia } from './tipos'

/*
 * Os textos da página de Notícias, do bloco das notícias na inicial e das telas de notícias do painel.
 *
 * GUARDA TAMBÉM OS DA MOLDURA DO PAINEL (TEXTOS_DA_MOLDURA), que aparecem em toda tela com sessão, e não só
 * nas de notícias: a change painel-de-noticias pôs num arquivo só tudo o que espera aprovação.
 *
 * PROVISÓRIOS, À ESPERA DA LIGA (Q4 (a) do Portão 1 da change pagina-noticias, aprovada
 * pelo gestor em 21/12/2026). O `docs/conteudo-institucional.md` ainda não tem a seção de
 * Notícias (§8: "Pendente"). O sobretítulo, o título e a abertura vêm do protótipo; os
 * textos dos estados foram propostos na Q4. O gestor leva todos à liga, junto com os
 * rótulos das categorias (regras.ts, Q3 (b)). Quando a liga responder, o texto aprovado
 * entra no conteudo-institucional.md e troca o daqui, sem reescrita.
 *
 * A abertura é também a descrição da página para o buscador, na lista única
 * (src/lib/utils/paginas-publicas.json): o conteudo.test.ts confere que as duas são iguais.
 */
export const CONTEUDO_DAS_NOTICIAS = {
  sobretitulo: 'Notícias',
  titulo: 'O que a Liga tem feito',
  abertura:
    'Notícias da liga e do campo dos cuidados paliativos no geral. Os cards com o ícone de link abrem a publicação original em uma nova aba.',
  /* O bloco das notícias da inicial (change inicio-com-agenda-e-noticias, D4). Rótulos do
     protótipo, PROVISÓRIOS, à espera da liga. */
  blocoDaInicial: {
    sobretitulo: 'Notícias',
    titulo: 'O que anda acontecendo',
    todas: 'Todas as notícias',
  },
  filtro: {
    /* Nome da navegação do filtro para o leitor de tela, que não aparece na tela. Rótulo de
       interface, provisório como os outros. */
    rotulo: 'Filtrar notícias por categoria',
    todas: 'Todas',
  },
  /*
   * Os estados da lista desenhados na rodada 5 (nota de design D3 a D5, no relatorio.md da
   * change). Os títulos são as frases da Q4, sem mudança; a do indisponível
   * ("Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.") se
   * divide no ponto, em título e apoio, as duas literais. Um lugar só para cada frase
   * (rodada 6): o conteudo.test.ts confere as da Q4 contra o texto escrito no teste.
   *
   * PROVISÓRIOS, À ESPERA DA LIGA, como os de cima: as frases de apoio do vazio e do sem
   * resultado são novas, propostas na rodada 5 no tom da frase da agenda
   * (conteudo-institucional.md, §2.0, que não muda), e não são texto da liga. Os três
   * rótulos das ações foram aprovados pelo Gabriel em 21/12/2026 (ponte das 16:15). O @ do
   * Instagram vem de contato-da-liga.ts.
   */
  estadosDaLista: {
    vazio: {
      titulo: 'Nenhuma notícia publicada ainda.',
      texto: `As notícias da Liga vão aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram ${CONTATO_DA_LIGA.instagram.valor}.`,
    },
    semResultado: {
      titulo: 'Nenhuma notícia nesta categoria ainda.',
      texto: 'Escolha outra categoria acima ou veja todas as notícias de uma vez.',
    },
    indisponivel: {
      titulo: 'Não conseguimos carregar as notícias agora.',
      texto: 'Tente de novo em alguns minutos.',
    },
    acoes: {
      instagram: 'Acompanhar no Instagram',
      verTodas: 'Ver todas as notícias',
      tentarDeNovo: 'Tentar de novo',
    },
  },
  /* O fim do nome acessível do título com link, como nos links do rodapé. */
  abreEmNovaAba: '(abre em nova aba)',
} as const

/*
 * AS FRASES DO FORMULÁRIO DO PAINEL quando algo não é salvo (change painel-de-noticias, D8). São de uma
 * ferramenta interna, e todas PROVISÓRIAS. "Campo obrigatório." e "Confira os campos destacados antes de
 * salvar." vêm do protótipo.
 */
export const ERROS_DOS_CAMPOS = {
  obrigatorio: 'Campo obrigatório.',
  /** O número vem do contrato de escrita, que é comparado com o do banco. */
  tamanho: (maximo: number) => `Use até ${maximo.toLocaleString('pt-BR')} caracteres.`,
  endereco: 'Informe um endereço completo, começando com https://.',
  categoria: 'Escolha uma categoria.',
  data: 'Informe uma data que existe.',
} as const

const NAO_SALVOU = 'Não foi possível salvar agora. Tente de novo em alguns minutos.'

/** Uma frase para cada aviso. Três dizem o mesmo: a causa não ajuda quem está escrevendo. */
export const AVISOS_DO_FORMULARIO: Readonly<Record<AvisoDoFormulario, string>> = {
  invalida: 'Confira os campos destacados antes de salvar.',
  conflito:
    'Outra pessoa salvou esta notícia antes de você. Nada do que você escreveu foi gravado.',
  'sem-confirmacao':
    'Não recebemos a confirmação. Olhe a lista antes de tentar de novo: a notícia pode ter sido salva.',
  indisponivel: NAO_SALVOU,
  recusada: NAO_SALVOU,
  'sem-origem': NAO_SALVOU,
}

/*
 * OS OUTROS TEXTOS DAS TELAS DO PAINEL (change painel-de-noticias, D8), todos PROVISÓRIOS. Os marcados
 * com "protótipo" são os dele, sem mudança. "Sair", "Voltar ao site" e "Você entrou como" já existiam, em
 * features/entrada/conteudo.ts, e as duas categorias, em regras.ts. O
 * src/app/(painel)/textos-do-painel.test.ts compara todos com a tabela do D8.
 */
export const TEXTOS_DA_MOLDURA = {
  /* Protótipo: o alto do menu. */
  marca: 'LIACUP',
  lugar: 'Painel',
  inicio: 'Início',
  noticias: 'Notícias',
  abrirMenu: 'Abrir menu',
  fecharMenu: 'Fechar menu',
} as const

export const TEXTOS_DA_LISTA = {
  /* Protótipo. */
  titulo: 'Notícias',
  nova: 'Nova notícia',
  /** O protótipo só escreve o plural. */
  quantas: (total: number) =>
    `${total.toLocaleString('pt-BR')} ${total === 1 ? 'item' : 'itens'} nesta seção`,
  colunas: {
    titulo: 'Título',
    categoria: 'Categoria',
    fonte: 'Fonte',
    link: 'Link',
    situacao: 'Situação',
  },
  comLink: 'Com link',
  semLink: 'Sem link · card não clicável',
  editar: 'Editar',
  /* Novos. */
  abrir: 'Abrir',
  vazia: 'Nenhuma notícia ainda.',
  soAsMaisNovas: 'Mostrando as 100 mais novas.',
} as const

export const ROTULO_DA_SITUACAO: Readonly<Record<SituacaoDaNoticia, string>> = {
  rascunho: 'Rascunho',
  publicada: 'Publicada',
  arquivada: 'Arquivada',
}

/** O aviso de depois de salvar. O endereço só traz o nome dele. */
export const AVISOS_DA_LISTA: Readonly<Record<AvisoDaListaDeNoticias, string>> = {
  'rascunho-salvo': 'Rascunho salvo.',
  'alteracoes-salvas': 'Alterações salvas.',
}

export const TEXTOS_DO_FORMULARIO = {
  /* Protótipo. */
  tituloDaNova: 'Novo item · Notícias',
  tituloDaEdicao: 'Editar Notícias',
  subtitulo: 'Um formulário por seção: os campos carregam o item selecionado.',
  criando: 'Criando um novo item',
  editando: 'Editando um item existente',
  campos: {
    titulo: 'Título',
    categoria: 'Categoria',
    resumo: 'Resumo',
    data_noticia: 'Data',
    fonte: 'Fonte',
    link_externo: 'Link de redirecionamento (URL)',
  },
  ajudaDoLink: 'Se preenchido, o card leva direto para este endereço.',
  exemploDoLink: 'https://…',
  salvar: 'Salvar',
  cancelar: 'Cancelar',
  /* Novos. */
  ajudaDaFonte: 'Setor ou veículo, como Comunicação da UnB. Nunca o nome de uma pessoa.',
  salvando: 'Salvando',
  abrirVersaoSalva: 'Abrir a versão salva',
  /* Propostos com os prints, à espera do aval do Gabriel. */
  semCategoria: 'Escolha',
  opcional: '(opcional)',
  tituloDaArquivada: 'Notícia arquivada',
  voltarALista: 'Voltar à lista',
} as const

/** O que o cartão ao lado dos campos diz de cada situação. Novos. */
export const EXPLICACAO_DA_SITUACAO: Readonly<Record<SituacaoDaNoticia, string>> = {
  rascunho: 'Ao salvar, a notícia fica como rascunho. Quem visita o site não vê.',
  publicada: 'Esta notícia está no site. O que você salvar aparece lá em alguns minutos.',
  arquivada: 'Esta notícia está arquivada. Aqui, ela só pode ser lida.',
}
