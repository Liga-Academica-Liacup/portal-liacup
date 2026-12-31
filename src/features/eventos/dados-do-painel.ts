/*
 * A LEITURA E A GRAVAÇÃO DOS EVENTOS NO PAINEL (changes painel-de-eventos, D3 a D6, e publicar-eventos, D3 a D5): com a
 * sessão de quem pede, inclusive rascunhos e arquivados. A leitura do site está em `dados.ts`, tem resposta guardada e não
 * passa por aqui: um rascunho que passasse por lá apareceria no site.
 *
 * Quem decide o que a conta vê e grava é o banco. Chame só depois da guarda. Nenhuma lança.
 */
import { cache } from 'react'
import {
  alterarComVersao,
  criar,
  mudarSituacaoDoConteudo,
  type ResultadoDaCriacao,
  type ResultadoDeEscrita,
} from '@/lib/supabase/ciclo-de-vida'
import { bancoParaGravar, lerComASessao, soOProcurado } from '@/lib/supabase/conteudo-do-painel'
import { avisarOSite } from '@/lib/supabase/resposta-guardada'
import type { AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import { TETO_DA_LISTA_DO_PAINEL } from '@/lib/utils/contagem-da-lista'
import { ehIdentificador } from '@/lib/utils/identificador'
import { situacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import { ehVersao } from '@/lib/utils/versao-do-conteudo'
import { COLUNAS_DO_CARTAO, comoOSiteMostra } from './dados'
import { fimForaDoFormulario, ladoDoEvento, quandoDoEvento, quandoParaOFormulario } from './regras'
import type { ConteudoDoEvento, LeituraDoEvento, LeituraDoQuando, ListaDoPainel } from './tipos'

const DOMINIO = 'eventos'

/**
 * Os eventos do painel, da data mais distante no futuro para a mais antiga e, na mesma data, do criado por último para o
 * primeiro. Vêm até 100, e `total` diz quantos existem. Com `filtro`, que vem de `filtroDaLista`, só os que batem com a
 * busca e a situação, e `total` conta só eles.
 *
 * `agora` separa "Próximos" de "Anteriores" e diz qual é o ano corrente. Os testes passam um instante fixo.
 */
export async function listarEventosDoPainel(
  filtro?: FiltroDaLista,
  agora: Date = new Date()
): Promise<ListaDoPainel> {
  const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
    soOProcurado(
      banco
        .from('eventos')
        .select('id, titulo, data_evento, local, publicado, arquivado, alterado_em', {
          count: 'exact',
        }),
      filtro
    )
      .order('data_evento', { ascending: false })
      .order('criado_em', { ascending: false })
      /* Só para a ordem ser sempre a mesma em empate total. */
      .order('id', { ascending: true })
      .limit(TETO_DA_LISTA_DO_PAINEL)
      .abortSignal(sinal)
  )
  /* Sem a contagem, a tela diria um total que ninguém conferiu. */
  if (!resposta?.data || resposta.count === null) return { situacao: 'indisponivel' }
  return {
    situacao: 'disponivel',
    total: resposta.count,
    itens: resposta.data.map((linha) => ({
      id: linha.id,
      titulo: linha.titulo,
      lado: ladoDoEvento(linha.data_evento, agora),
      quando: quandoDoEvento(linha.data_evento, agora),
      local: linha.local,
      situacao: situacaoDoConteudo(linha),
      versao: linha.alterado_em,
    })),
  }
}

/**
 * Um evento, para o formulário de edição, a tela do arquivado e a confirmação, com a versão que a pessoa está abrindo, o
 * cartão que o site mostraria e de que lado da agenda ele está `agora`. O identificador vem do endereço: malformado, a
 * resposta é `nao-encontrado`, sem perguntar ao banco.
 *
 * O `cache` do React vale só durante a montagem de uma página: a página e o título da aba leem o mesmo evento com um
 * pedido só, e a visita seguinte pergunta de novo.
 */
export const lerEventoDoPainel = cache(
  async (id: string, agora?: Date): Promise<LeituraDoEvento> => {
    if (!ehIdentificador(id)) return { situacao: 'nao-encontrado' }
    const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
      banco
        .from('eventos')
        .select(`${COLUNAS_DO_CARTAO}, publicado, arquivado, alterado_em`)
        .eq('id', id)
        .limit(1)
        .abortSignal(sinal)
    )
    if (!resposta?.data) return { situacao: 'indisponivel' }
    const [linha] = resposta.data
    if (!linha) return { situacao: 'nao-encontrado' }
    return {
      situacao: 'encontrado',
      evento: {
        id: linha.id,
        valores: {
          titulo: linha.titulo,
          tipo: linha.tipo ?? '',
          descricao: linha.descricao ?? '',
          local: linha.local ?? '',
          observacao: linha.observacao ?? '',
          inscricao_url: linha.inscricao_url ?? '',
          ...quandoParaOFormulario(linha),
        },
        fimFora: fimForaDoFormulario(linha),
        situacao: situacaoDoConteudo(linha),
        versao: linha.alterado_em,
      },
      cartao: comoOSiteMostra(linha),
      lado: ladoDoEvento(linha.data_evento, agora ?? new Date()),
    }
  }
)

/**
 * O início e o fim que o banco tem na versão que a pessoa abriu, para `quandoParaSalvar`, e se o evento está no site. A
 * versão vai no próprio pedido: se o evento mudou ou foi arquivado depois, a resposta é `mudou`. Os dois valores vêm do
 * pedido, e malformados também são `mudou`, sem perguntar ao banco.
 */
export async function lerQuandoDaVersao(id: string, versao: string): Promise<LeituraDoQuando> {
  if (!ehIdentificador(id) || !ehVersao(versao)) return { situacao: 'mudou' }
  const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
    banco
      .from('eventos')
      .select('data_evento, data_fim, publicado')
      .eq('id', id)
      .eq('alterado_em', versao)
      .eq('arquivado', false)
      .limit(1)
      .abortSignal(sinal)
  )
  if (!resposta?.data) return { situacao: 'indisponivel' }
  const [linha] = resposta.data
  if (!linha) return { situacao: 'mudou' }
  const { publicado, ...quando } = linha
  return { situacao: 'encontrado', quando, publicado }
}

/**
 * Guarda um evento novo, como rascunho: a situação, a autoria e o identificador são do banco. Só numa ação, depois da
 * guarda. `recusada` garante que nada foi gravado; `indisponivel`, não.
 */
export async function guardarEventoNovo(conteudo: ConteudoDoEvento): Promise<ResultadoDaCriacao> {
  const banco = await bancoParaGravar(DOMINIO)
  return banco ? criar(banco, 'eventos', conteudo) : { ok: false, motivo: 'recusada' }
}

/**
 * Guarda a mudança de um evento, se ele ainda está na versão que a pessoa abriu e fora do arquivo. A situação não muda. Só
 * numa ação, depois da guarda.
 *
 * O site é avisado, esteja o evento nele ou não: a visita seguinte já vê a mudança. Criar não avisa, porque o evento novo
 * nasce rascunho.
 */
export async function guardarAlteracoes(
  id: string,
  versao: string,
  conteudo: ConteudoDoEvento
): Promise<ResultadoDeEscrita<ConteudoDoEvento>> {
  const banco = await bancoParaGravar(DOMINIO)
  if (!banco) return { ok: false, motivo: 'recusada' }
  const resultado = await alterarComVersao(banco, 'eventos', id, versao, conteudo)
  avisarOSite(DOMINIO, resultado)
  return resultado
}

/**
 * Publica, tira do ar, arquiva ou restaura, se o evento ainda está na versão que a pessoa viu e na situação de partida da
 * ação, e avisa o site. Só numa ação, depois da guarda. `recusada` garante que nada mudou; `indisponivel`, não.
 */
export async function mudarSituacao(
  acao: AcaoDaSituacao,
  id: string,
  versao: string
): Promise<ResultadoDeEscrita<unknown>> {
  const banco = await bancoParaGravar(DOMINIO)
  if (!banco) return { ok: false, motivo: 'recusada' }
  const resultado = await mudarSituacaoDoConteudo(banco, 'eventos', acao, id, versao)
  avisarOSite(DOMINIO, resultado)
  return resultado
}
