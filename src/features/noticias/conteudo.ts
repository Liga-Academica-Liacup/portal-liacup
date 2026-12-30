import { CONTATO_DA_LIGA } from '@/componentes/padroes/contato-da-liga'
import type { AcaoSobreANoticia } from '@/lib/supabase/ciclo-de-vida'
import type { AvisoDaListaDeNoticias, PassoComConfirmacao } from '@/lib/utils/painel-publicado'
import type { RecusaDaFoto } from '@/lib/utils/tratar-foto'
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
  /* O botão embaixo dos cartões e o que o leitor de tela ouve depois dele (Emenda 1 da imagem-das-noticias).
     PROVISÓRIOS, como os outros. `{quantas}` é o número de notícias na tela. */
  mostrarMais: { rotulo: 'Mostrar mais', aviso: 'Mostrando {quantas} notícias.' },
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

/** Uma frase para cada aviso. Duas são iguais: nada foi gravado, e a causa não ajuda quem está escrevendo. */
export const AVISOS_DO_FORMULARIO: Readonly<Record<AvisoDoFormulario, string>> = {
  invalida: 'Confira os campos destacados antes de salvar.',
  /* As duas da Q5 (a) da publicar-noticias. A tela não sabe quem mudou, e não diz que foi outra pessoa. */
  conflito:
    'Esta notícia mudou depois que você a abriu, e este envio não foi gravado. Se você já tinha tentado salvar, a mudança pode ser a sua.',
  'sem-confirmacao':
    'Não recebemos a confirmação. Olhe a lista antes de tentar de novo: a notícia pode ter sido salva.',
  indisponivel:
    'Não recebemos a confirmação. A mudança pode ter sido salva: abra a versão salva antes de tentar de novo.',
  recusada: NAO_SALVOU,
  'sem-origem': NAO_SALVOU,
}

/*
 * OS OUTROS TEXTOS DAS TELAS DO PAINEL (change painel-de-noticias, D8), todos PROVISÓRIOS. Os marcados
 * com "protótipo" são os dele, sem mudança. "Sair", "Voltar ao site" e "Você entrou como" já existiam, em
 * features/entrada/conteudo.ts, e as duas categorias, em regras.ts. Os de publicar, tirar do ar, arquivar,
 * restaurar e buscar são da publicar-noticias, D9. O src/app/(painel)/textos-do-painel.test.ts compara
 * todos com as duas tabelas.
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
  /** No lugar de `quantas`, com busca ou filtro. */
  encontradas: (total: number) =>
    `${total.toLocaleString('pt-BR')} ${total === 1 ? 'item encontrado' : 'itens encontrados'}`,
  escrevaMais: 'Escreva mais do título para achar as outras.',
} as const

/** O nome de cada ação, na dica, no nome falado do ícone e no botão da confirmação. Novos. */
export const ROTULO_DA_ACAO: Readonly<Record<AcaoSobreANoticia, string>> = {
  publicar: 'Publicar',
  'tirar-do-ar': 'Tirar do ar',
  arquivar: 'Arquivar',
  restaurar: 'Restaurar',
}

/** A busca e o filtro da lista. "Situação", "Todas" e "Ver todas as notícias" já existiam, acima. */
export const TEXTOS_DA_BUSCA = {
  /* Protótipo. */
  exemplo: 'Buscar…',
  /* Novos. */
  rotulo: 'Buscar pelo título',
  buscar: 'Buscar',
  semResultado: {
    titulo: 'Nenhuma notícia encontrada.',
    texto: 'Mude o texto ou a situação, ou veja todas.',
  },
} as const

/** A pergunta, que é o título da tela e o da aba, e o que vem antes do título da notícia. Novos. */
export const TEXTOS_DA_CONFIRMACAO: Readonly<
  Record<PassoComConfirmacao, { readonly pergunta: string; readonly voceVai: string }>
> = {
  publicar: { pergunta: 'Publicar esta notícia?', voceVai: 'Você vai publicar' },
  'tirar-do-ar': { pergunta: 'Tirar esta notícia do ar?', voceVai: 'Você vai tirar do ar' },
  arquivar: { pergunta: 'Arquivar esta notícia?', voceVai: 'Você vai arquivar' },
}

/**
 * O que acontece em cada passo, por situação de partida. ONDE NÃO HÁ FRASE, O PASSO NÃO VALE, e a
 * confirmação não oferece o botão. Quem decide de verdade é o banco, com a condição do ciclo-de-vida.ts.
 */
export const EFEITO_DO_PASSO: Readonly<
  Record<PassoComConfirmacao, Readonly<Partial<Record<SituacaoDaNoticia, string>>>>
> = {
  publicar: {
    rascunho:
      'Ela passa a aparecer no site, para qualquer pessoa, como neste cartão. Depois, dá para tirar do ar.',
  },
  'tirar-do-ar': {
    publicada:
      'Ela sai do site e volta a ser rascunho. Quem está com a página aberta ainda a vê até recarregar, e cópias já feitas, como as de buscadores, não mudam.',
  },
  arquivar: {
    publicada:
      'Ela sai do site e fica guardada nas arquivadas. Quem está com a página aberta ainda a vê até recarregar. Dá para restaurar, e ela volta como rascunho.',
    rascunho: 'Ela fica guardada nas arquivadas. Dá para restaurar, e ela volta como rascunho.',
  },
}

/** Fora da situação de partida, antes da situação de agora. Novo. */
export const PASSO_QUE_NAO_VALE = 'Este passo não vale para ela agora. A situação desta notícia é:'

export const ROTULO_DA_SITUACAO: Readonly<Record<SituacaoDaNoticia, string>> = {
  rascunho: 'Rascunho',
  publicada: 'Publicada',
  arquivada: 'Arquivada',
}

/** O aviso de depois de salvar ou de mudar a situação. O endereço só traz o nome dele. */
export const AVISOS_DA_LISTA: Readonly<Record<AvisoDaListaDeNoticias, string>> = {
  'rascunho-salvo': 'Rascunho salvo.',
  'alteracoes-salvas': 'Alterações salvas.',
  /* Change publicar-noticias, D9. Novos. */
  publicada: 'Notícia publicada. Confira no site, recarregando a página.',
  'fora-do-ar':
    'Notícia fora do ar: ela voltou a ser rascunho. Confira no site, recarregando a página.',
  arquivada: 'Notícia arquivada. Ela não aparece no site.',
  restaurada: 'Notícia restaurada como rascunho.',
  'sem-confirmacao':
    'Não recebemos a confirmação. Confira a situação da notícia antes de tentar de novo.',
  'mudou-antes':
    'Esta notícia mudou depois que você a abriu, e este pedido não fez nada. Confira a situação dela antes de tentar de novo.',
  'nao-feito': 'Não foi possível fazer isso agora. Tente de novo em alguns minutos.',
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
  revisar: 'Revisar e publicar',
  explicacaoDeRevisar:
    '“Revisar e publicar” salva o rascunho e mostra como ele fica no site, antes de ir ao ar.',
  /* Propostos com os prints, à espera do aval do Gabriel. */
  semCategoria: 'Escolha',
  opcional: '(opcional)',
  tituloDaArquivada: 'Notícia arquivada',
  voltarALista: 'Voltar à lista',
} as const

/** O que o cartão ao lado dos campos diz de cada situação. Novos. */
export const EXPLICACAO_DA_SITUACAO: Readonly<Record<SituacaoDaNoticia, string>> = {
  rascunho: 'Ao salvar, a notícia fica como rascunho. Quem visita o site não vê.',
  publicada:
    'Esta notícia está no site. Ao salvar, a mudança vai para lá. Quem está com a página aberta só a vê depois de recarregar.',
  arquivada: 'Esta notícia está arquivada. Aqui, ela só pode ser lida.',
}

/*
 * A FOTO NO FORMULÁRIO (change imagem-das-noticias, D9). Todos PROVISÓRIOS, à espera do aval do Gabriel.
 * Os dois primeiros são do protótipo, sem mudança.
 */
export const TEXTOS_DA_FOTO = {
  /* Protótipo. */
  titulo: 'Imagem',
  descricao: 'Descrição da imagem',
  /* Novos. */
  escolher: 'Escolher foto',
  trocar: 'Trocar a foto',
  ajuda: 'JPG, PNG ou WebP. Se houver foto, a descrição é obrigatória.',
  /** Só sem JavaScript: com ele, a foto grande é reduzida antes do envio. */
  limiteSemJavaScript:
    'A foto pode ter até 3,5 MB. Com um arquivo maior que isso, a página pode perder o que você escreveu.',
  ajudaDaDescricao:
    'Conte o que se vê, para quem não vê a foto: as pessoas, o lugar e o que acontece. Não escreva nomes. Exemplo: Estudantes conversam em roda numa sala de aula.',
  tirar: 'Tirar a foto',
  ajudaDeTirar: 'Ao salvar, ela é apagada e não dá para recuperar.',
  previa: 'Prévia da foto escolhida',
  /** Só depois de uma recusa sem JavaScript. */
  escolherDeNovo: 'Escolha a foto de novo: o navegador não a guardou.',
  naoGuardada:
    'Não foi possível guardar a foto agora, e nada foi salvo. Tente de novo em alguns minutos.',
} as const

/** As recusas da foto e da descrição. A do tamanho da descrição é `ERROS_DOS_CAMPOS.tamanho`. */
export const ERROS_DA_FOTO: Readonly<Record<RecusaDaFoto | 'semDescricao' | 'semFoto', string>> = {
  'nao-e-foto': 'Este arquivo não é uma foto JPG, PNG ou WebP.',
  'nao-abre': 'Não conseguimos abrir esta foto. Escolha outra.',
  'grande-demais': 'Esta foto é grande demais. Escolha uma menor.',
  'com-movimento': 'Esta imagem tem movimento. Escolha uma foto parada.',
  semDescricao: 'Descreva a foto.',
  semFoto: 'Escolha a foto ou apague a descrição.',
}
