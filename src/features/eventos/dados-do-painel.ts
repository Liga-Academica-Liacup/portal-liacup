/*
 * A LEITURA E A GRAVAÇÃO DOS EVENTOS NO PAINEL (change painel-de-eventos, D3 a D6): com a sessão de quem pede, inclusive
 * rascunhos e arquivados. A leitura do site está em `dados.ts`, tem resposta guardada e não passa por aqui: um rascunho que
 * passasse por lá apareceria no site.
 *
 * Quem decide o que a conta vê e grava é o banco. Chame só depois da guarda. Nenhuma lança.
 */
import { cache } from 'react'
import {
  alterarComVersao,
  criar,
  type ResultadoDaCriacao,
  type ResultadoDeEscrita,
} from '@/lib/supabase/ciclo-de-vida'
import { bancoParaGravar, lerComASessao, soOProcurado } from '@/lib/supabase/conteudo-do-painel'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import { TETO_DA_LISTA_DO_PAINEL } from '@/lib/utils/contagem-da-lista'
import { ehIdentificador } from '@/lib/utils/identificador'
import { situacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import { ehVersao } from '@/lib/utils/versao-do-conteudo'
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
        .select('id, titulo, data_evento, local, publicado, arquivado', { count: 'exact' }),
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
    })),
  }
}

/**
 * Um evento, para o formulário de edição e para a tela do arquivado, com a versão que a pessoa está abrindo. O
 * identificador vem do endereço: malformado, a resposta é `nao-encontrado`, sem perguntar ao banco.
 *
 * O `cache` do React vale só durante a montagem de uma página: a página e o título da aba leem o mesmo evento com um
 * pedido só, e a visita seguinte pergunta de novo.
 */
export const lerEventoDoPainel = cache(async (id: string): Promise<LeituraDoEvento> => {
  if (!ehIdentificador(id)) return { situacao: 'nao-encontrado' }
  const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
    banco
      .from('eventos')
      .select(
        'id, titulo, tipo, descricao, data_evento, data_fim, local, observacao, inscricao_url, publicado, arquivado, alterado_em'
      )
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
  }
})

/**
 * O início e o fim que o banco tem na versão que a pessoa abriu, para `quandoParaSalvar`. A versão vai no próprio pedido:
 * se o evento mudou ou foi arquivado depois, a resposta é `mudou`. Os dois valores vêm do pedido, e malformados também são
 * `mudou`, sem perguntar ao banco.
 */
export async function lerQuandoDaVersao(id: string, versao: string): Promise<LeituraDoQuando> {
  if (!ehIdentificador(id) || !ehVersao(versao)) return { situacao: 'mudou' }
  const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
    banco
      .from('eventos')
      .select('data_evento, data_fim')
      .eq('id', id)
      .eq('alterado_em', versao)
      .eq('arquivado', false)
      .limit(1)
      .abortSignal(sinal)
  )
  if (!resposta?.data) return { situacao: 'indisponivel' }
  const [quando] = resposta.data
  return quando ? { situacao: 'encontrado', quando } : { situacao: 'mudou' }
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
 * NÃO EXPIRA a resposta guardada do site (D6): num evento publicado, a mudança pode demorar a aparecer, e a tela o diz.
 * Quem muda isso é a change publicar-eventos.
 */
export async function guardarAlteracoes(
  id: string,
  versao: string,
  conteudo: ConteudoDoEvento
): Promise<ResultadoDeEscrita<ConteudoDoEvento>> {
  const banco = await bancoParaGravar(DOMINIO)
  if (!banco) return { ok: false, motivo: 'recusada' }
  return alterarComVersao(banco, 'eventos', id, versao, conteudo)
}
