/*
 * LER E GRAVAR CONTEÚDO COM A SESSÃO DA PESSOA (changes painel-de-noticias, D3 e D4, e painel-de-eventos, D2), igual
 * em todas as seções do painel. Quem decide o que a conta lê e grava é o banco. Só no servidor, e depois da guarda.
 *
 * `dominio` é o nome da seção na linha do registro, como em `pedido-ao-banco.ts`.
 */
import { padraoDaBusca, type FiltroDaLista } from '@/lib/utils/busca-da-lista'
import { MARCAS_DA_SITUACAO } from '@/lib/utils/situacao-do-conteudo'
import { abrirBancoDaSessao } from './banco-da-sessao'
import { esperarNoMaximo, FalhaDeLeitura, registrar } from './pedido-ao-banco'

type BancoDaSessao = Awaited<ReturnType<typeof abrirBancoDaSessao>>
type RespostaDaLeitura = { error: unknown; status: number }

/**
 * Lê com a sessão de quem pede, em no máximo 5 segundos, e devolve a resposta sem erro. Falha vira
 * `null`, com uma linha fixa no registro. Cada chamada é um pedido próprio, sem resposta guardada.
 */
export async function lerComASessao<Resposta extends RespostaDaLeitura>(
  dominio: string,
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
    registrar(dominio, motivo instanceof FalhaDeLeitura ? motivo : new FalhaDeLeitura('rede'))
    return null
  }
}

type ConsultaDaLista = {
  match(marcas: Record<string, unknown>): unknown
  regexIMatch(coluna: 'titulo', padrao: string): unknown
}

/**
 * A consulta de uma lista só com o que bate com a busca e a situação de `filtroDaLista`. Quem procura é o banco,
 * em todos os itens, e não só nos que couberam. A busca vai só no título, e o texto digitado não vira outro
 * filtro (change publicar-noticias, D7).
 */
export function soOProcurado<Consulta extends ConsultaDaLista>(
  todos: Consulta,
  filtro: FiltroDaLista | undefined
): Consulta {
  /* Os filtros da biblioteca devolvem a própria consulta, e o tipo dela não diz isso a quem recebe uma qualquer. */
  const daSituacao = filtro?.situacao
    ? (todos.match(MARCAS_DA_SITUACAO[filtro.situacao]) as Consulta)
    : todos
  return filtro?.busca
    ? (daSituacao.regexIMatch('titulo', padraoDaBusca(filtro.busca)) as Consulta)
    : daSituacao
}

/** O banco da sessão para gravar, ou `null`, com a falha no registro. Nada foi pedido ainda. */
export async function bancoParaGravar(dominio: string): Promise<BancoDaSessao | null> {
  try {
    return await abrirBancoDaSessao()
  } catch (motivo) {
    registrar(dominio, motivo instanceof FalhaDeLeitura ? motivo : new FalhaDeLeitura('rede'))
    return null
  }
}
