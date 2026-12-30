/*
 * Com `dados-da-foto.ts`, os únicos lugares desta feature que falam com o banco (Princípio IX, zona Z1 do lint).
 * Nenhum componente chama o banco direto.
 *
 * A leitura pública das notícias (change leitura-de-noticias-e-eventos, D2 e D3). A forma
 * do resultado, o limite, a espera e as regras do pedido são comuns às coleções, em
 * `lib/supabase/leitura.ts`.
 *
 * A FOTO, com o arquivo no armazenamento, está em `dados-da-foto.ts`, que usa as funções daqui.
 *
 * O PAINEL VEM DEPOIS, na segunda metade (change painel-de-noticias, D3 e D4), e não divide a
 * resposta guardada com ela. A pública guarda a resposta por 5 minutos e junta os pedidos de visitas
 * diferentes: um rascunho que passasse por ali apareceria no site.
 */
import { cache } from 'react'
import { abrirBancoDaSessao } from '@/lib/supabase/banco-da-sessao'
import {
  alterarComVersao,
  criar,
  mudarSituacaoDaNoticia,
  type AcaoSobreANoticia,
  type ResultadoDaCriacao,
  type ResultadoDeEscrita,
} from '@/lib/supabase/ciclo-de-vida'
import {
  lerDoBanco,
  limiteDaLeitura,
  TETO_DE_ITENS,
  type ResultadoDeLeitura,
} from '@/lib/supabase/leitura'
import { esperarNoMaximo, FalhaDeLeitura, registrar } from '@/lib/supabase/pedido-ao-banco'
import { expirarRespostas, renovarRespostasPorTras } from '@/lib/supabase/resposta-guardada'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { enderecoSeguro } from '@/lib/utils/endereco-seguro'
import { ehIdentificador } from '@/lib/utils/identificador'
import { ehCategoriaDaNoticia, padraoDaBusca, situacaoDaNoticia } from './regras'
import type {
  CategoriaDaNoticia,
  ConteudoDaNoticia,
  FiltroDaLista,
  FotoGuardada,
  LeituraDaNoticia,
  ListaDoPainel,
  NoticiaPublica,
  SituacaoDaNoticia,
} from './tipos'

/*
 * Só as colunas do cartão (Seção 4 dos padrões). Não vão `corpo`, que nenhuma página
 * mostra ainda, nem `autor_id`, que o público nem pode ler (migração 0016). A categoria e a
 * fonte entraram na change pagina-noticias (migração 0017, D4), e a foto e a descrição dela, na
 * imagem-das-noticias (migração 0023), no lugar de `imagem_url`, que ninguém mais lê.
 */
const COLUNAS =
  'id, titulo, resumo, foto_arquivo, foto_descricao, link_externo, data_noticia, categoria, fonte'

/** O domínio destas leituras: o nome no registro, e a etiqueta das respostas guardadas. */
const DOMINIO = 'noticias'

/*
 * O nome de cada lista: quem lê a mesma divide o pedido e a resposta guardada. Escritos um a
 * um, e não montados com o que veio do endereço da página. Mudaram junto com as colunas da foto: com o nome de
 * antes, a resposta guardada viria no formato velho.
 */
const LISTA_DE_TODAS = 'noticias-com-foto'
const LISTA_DA_CATEGORIA: Record<CategoriaDaNoticia, string> = {
  liga: 'noticias-com-foto-liga',
  paliativos: 'noticias-com-foto-paliativos',
}

/**
 * As notícias que quem visita pode ver, da mais recente para a mais antiga e, na mesma
 * data, pela ordem da diretoria (1 primeiro). No máximo `limite`, até o teto.
 *
 * Com `categoria`, só as notícias dela: o filtro vai na consulta ao banco, e o limite
 * vale dentro da categoria (D4). Sem ela, as das duas.
 *
 * O pedido ao banco vai sempre até o teto, e `limite` corta depois: a inicial (3) e /noticias
 * sem filtro (50) usam a mesma resposta guardada (change banco-sempre-acordado, D5).
 *
 * Nunca lança por causa do banco: falha vira `{ situacao: 'indisponivel' }`, diferente de
 * "nenhuma notícia". Lança só com limite inválido, antes de qualquer pedido.
 */
export function listarNoticiasPublicadas({
  limite,
  categoria,
  esperaMaxima,
}: {
  limite: number
  categoria?: CategoriaDaNoticia
  /** Milissegundos até desistir de esperar, sem cancelar o pedido. Padrão: o tempo limite. */
  esperaMaxima?: number
}): Promise<ResultadoDeLeitura<NoticiaPublica>> {
  const quantas = limiteDaLeitura(limite)
  return lerNoticias(categoria, esperaMaxima).then((resultado) =>
    resultado.situacao === 'disponivel'
      ? { ...resultado, itens: resultado.itens.slice(0, quantas) }
      : resultado
  )
}

function lerNoticias(
  categoria: CategoriaDaNoticia | undefined,
  esperaMaxima: number | undefined
): Promise<ResultadoDeLeitura<NoticiaPublica>> {
  return lerDoBanco({
    dominio: DOMINIO,
    lista: categoria ? LISTA_DA_CATEGORIA[categoria] : LISTA_DE_TODAS,
    esperaMaxima,
    criarCliente: criarClienteDeLeituraPublica,
    consultar: (supabase, sinal) => {
      const publicadas = supabase
        .from('noticias')
        .select(COLUNAS)
        /* O filtro documenta a intenção; quem protege é a política (0009). */
        .eq('publicado', true)
        .eq('arquivado', false)
      /* Cada filtro é uma lista, com o pedido e a resposta guardada dela (D4). */
      return (
        (categoria ? publicadas.eq('categoria', categoria) : publicadas)
          .order('data_noticia', { ascending: false })
          .order('ordem', { ascending: true })
          /* Só para a ordem ser sempre a mesma em empate total. */
          .order('id', { ascending: true })
          .limit(TETO_DE_ITENS)
          .abortSignal(sinal)
      )
    },
    montar: comoOSiteMostra,
  })
}

type LinhaPublica = {
  id: string
  titulo: string
  resumo: string | null
  foto_arquivo: string | null
  foto_descricao: string | null
  link_externo: string | null
  data_noticia: string
  categoria: string
  fonte: string | null
}

/**
 * A notícia como o site a mostra. Campo a campo: coluna a mais que o banco mande não sai. A confirmação do
 * painel usa a mesma função, e por isso o cartão de lá é igual ao que vai ao ar.
 */
function comoOSiteMostra(linha: LinhaPublica): NoticiaPublica {
  return {
    id: linha.id,
    titulo: linha.titulo,
    resumo: linha.resumo,
    foto: fotoDaLinha(linha),
    linkExterno: enderecoSeguro(linha.link_externo),
    dataNoticia: linha.data_noticia,
    /* Código que esta versão do site não conhece sai nulo, sem etiqueta, e a notícia fica. */
    categoria: ehCategoriaDaNoticia(linha.categoria) ? linha.categoria : null,
    fonte: linha.fonte,
  }
}

/** O banco só aceita as duas juntas. Faltando uma, ou com o identificador malformado, não há foto. */
function fotoDaLinha({
  foto_arquivo: arquivo,
  foto_descricao: descricao,
}: Pick<LinhaPublica, 'foto_arquivo' | 'foto_descricao'>): FotoGuardada | null {
  return ehIdentificador(arquivo) && descricao ? { arquivo, descricao } : null
}

/* ---------- O PAINEL (change painel-de-noticias) ---------------------------------------- */

/** Quantas notícias a lista do painel mostra. As que passam disso só entram na contagem. */
export const TETO_DA_LISTA_DO_PAINEL = 100

type BancoDaSessao = Awaited<ReturnType<typeof abrirBancoDaSessao>>
type RespostaDaLeitura = { error: unknown; status: number }

/**
 * Lê com a sessão de quem pede, em no máximo 5 segundos, e devolve a resposta sem erro. Falha vira
 * `null`, com uma linha fixa no registro. Cada chamada é um pedido próprio, sem resposta guardada.
 */
export async function lerComASessao<Resposta extends RespostaDaLeitura>(
  consultar: (banco: BancoDaSessao, sinal: AbortSignal) => PromiseLike<Resposta>
): Promise<Resposta | null> {
  try {
    const banco = await abrirBancoDaSessao()
    const cancelar = new AbortController()
    const resposta = await esperarNoMaximo(consultar(banco, cancelar.signal), cancelar)
    if (!resposta.error) return resposta
    throw resposta.status > 0
      ? new FalhaDeLeitura('resposta do banco', resposta.status)
      : new FalhaDeLeitura('rede')
  } catch (motivo) {
    registrar('noticias', motivo instanceof FalhaDeLeitura ? motivo : new FalhaDeLeitura('rede'))
    return null
  }
}

/** As marcas de cada situação no banco. A arquivada pode estar com qualquer valor em `publicado`. */
const MARCAS: Readonly<Record<SituacaoDaNoticia, { arquivado: boolean; publicado?: boolean }>> = {
  rascunho: { arquivado: false, publicado: false },
  publicada: { arquivado: false, publicado: true },
  arquivada: { arquivado: true },
}

/**
 * As notícias do painel, inclusive rascunhos e arquivadas, da data mais nova para a mais antiga e, na
 * mesma data, da criada por último para a primeira. Vêm até 100, e `total` diz quantas existem.
 *
 * Com `filtro`, que vem de `filtroDaLista`, só as que batem com a busca e a situação, e `total` conta só
 * elas. Quem procura é o banco, em todas as notícias, e não só nas 100. A busca vai numa coluna só, e o
 * texto digitado não vira outro filtro (change publicar-noticias, D7).
 *
 * Quem decide o que a conta vê é o banco. Chame só depois da guarda. Nunca lança.
 */
export async function listarNoticiasDoPainel(filtro?: FiltroDaLista): Promise<ListaDoPainel> {
  const resposta = await lerComASessao((banco, sinal) => {
    const todas = banco
      .from('noticias')
      .select('id, titulo, categoria, fonte, link_externo, publicado, arquivado, alterado_em', {
        count: 'exact',
      })
    const daSituacao = filtro?.situacao ? todas.match(MARCAS[filtro.situacao]) : todas
    const achadas = filtro?.busca
      ? daSituacao.regexIMatch('titulo', padraoDaBusca(filtro.busca))
      : daSituacao
    return (
      achadas
        .order('data_noticia', { ascending: false })
        .order('criado_em', { ascending: false })
        /* Só para a ordem ser sempre a mesma em empate total. */
        .order('id', { ascending: true })
        .limit(TETO_DA_LISTA_DO_PAINEL)
        .abortSignal(sinal)
    )
  })
  /* Sem a contagem, a tela diria um total que ninguém conferiu. */
  if (!resposta?.data || resposta.count === null) return { situacao: 'indisponivel' }
  return {
    situacao: 'disponivel',
    total: resposta.count,
    itens: resposta.data.map((linha) => ({
      id: linha.id,
      titulo: linha.titulo,
      categoria: ehCategoriaDaNoticia(linha.categoria) ? linha.categoria : null,
      fonte: linha.fonte,
      /* A mesma regra do cartão do site: sem domínio, por exemplo, não há link. */
      temLink: enderecoSeguro(linha.link_externo) !== null,
      situacao: situacaoDaNoticia(linha),
      versao: linha.alterado_em,
    })),
  }
}

/**
 * Uma notícia, para o formulário de edição e para a confirmação, com a versão que a pessoa está abrindo e
 * o cartão que o site mostraria. O identificador vem do endereço: malformado, a resposta é
 * `nao-encontrada`, sem perguntar ao banco. Nunca lança.
 *
 * O `cache` do React vale só durante a montagem de uma página: a página e o título da aba leem a mesma
 * notícia com um pedido só, e a visita seguinte pergunta de novo.
 */
export const lerNoticiaDoPainel = cache(async (id: string): Promise<LeituraDaNoticia> => {
  if (!ehIdentificador(id)) return { situacao: 'nao-encontrada' }
  const resposta = await lerComASessao((banco, sinal) =>
    banco
      .from('noticias')
      .select(`${COLUNAS}, publicado, arquivado, alterado_em`)
      .eq('id', id)
      .limit(1)
      .abortSignal(sinal)
  )
  if (!resposta?.data) return { situacao: 'indisponivel' }
  const [linha] = resposta.data
  if (!linha) return { situacao: 'nao-encontrada' }
  const foto = fotoDaLinha(linha)
  return {
    situacao: 'encontrada',
    noticia: {
      ...(foto ? { foto } : {}),
      id: linha.id,
      valores: {
        titulo: linha.titulo,
        categoria: linha.categoria,
        resumo: linha.resumo ?? '',
        data_noticia: linha.data_noticia,
        fonte: linha.fonte ?? '',
        link_externo: linha.link_externo ?? '',
      },
      situacao: situacaoDaNoticia(linha),
      versao: linha.alterado_em,
    },
    cartao: comoOSiteMostra(linha),
  }
})

/**
 * O site não espera os 5 minutos da resposta guardada (change publicar-noticias, D5). Vale para toda
 * gravação numa notícia que já existia, esteja ela no site ou não. Criar não entra: ela nasce rascunho.
 */
function avisarOSite(resultado: ResultadoDeEscrita<unknown>): void {
  if (resultado.ok) return expirarRespostas(DOMINIO)
  /* Sem resposta, a mudança pode ter acontecido. Nos outros motivos, nada mudou. */
  if (resultado.motivo === 'indisponivel') renovarRespostasPorTras(DOMINIO)
}

/** O banco da sessão para gravar, ou `null`, com a falha no registro. Nada foi pedido ainda. */
async function bancoParaGravar(): Promise<BancoDaSessao | null> {
  try {
    return await abrirBancoDaSessao()
  } catch (motivo) {
    registrar('noticias', motivo instanceof FalhaDeLeitura ? motivo : new FalhaDeLeitura('rede'))
    return null
  }
}

/**
 * Guarda uma notícia nova, como rascunho: a situação, a autoria e o identificador são do banco. Só numa
 * ação, depois da guarda. `recusada` garante que nada foi gravado; `indisponivel`, não. Nunca lança.
 */
export async function guardarNoticiaNova(conteudo: ConteudoDaNoticia): Promise<ResultadoDaCriacao> {
  const banco = await bancoParaGravar()
  return banco ? criar(banco, 'noticias', conteudo) : { ok: false, motivo: 'recusada' }
}

/**
 * Guarda a mudança de uma notícia, se ela ainda está na versão que a pessoa abriu. A situação não muda.
 * Só numa ação, depois da guarda. Nunca lança.
 */
export async function guardarAlteracoes(
  id: string,
  versao: string,
  conteudo: ConteudoDaNoticia
): Promise<ResultadoDeEscrita<ConteudoDaNoticia>> {
  const banco = await bancoParaGravar()
  if (!banco) return { ok: false, motivo: 'recusada' }
  const resultado = await alterarComVersao(banco, 'noticias', id, versao, conteudo)
  avisarOSite(resultado)
  return resultado
}

/**
 * Publica, tira do ar, arquiva ou restaura, se a notícia ainda está na versão que a pessoa viu e na
 * situação de partida da ação. Só numa ação, depois da guarda. `recusada` garante que nada mudou;
 * `indisponivel`, não. Nunca lança.
 */
export async function mudarSituacao(
  acao: AcaoSobreANoticia,
  id: string,
  versao: string
): Promise<ResultadoDeEscrita<unknown>> {
  const banco = await bancoParaGravar()
  if (!banco) return { ok: false, motivo: 'recusada' }
  const resultado = await mudarSituacaoDaNoticia(banco, acao, id, versao)
  avisarOSite(resultado)
  return resultado
}
