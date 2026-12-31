/*
 * O BANCO, COM A SESSÃO DE QUEM PEDE (change painel-de-noticias, D4). É o cliente do painel: o banco
 * recebe o token da pessoa, e quem decide o que ela lê e grava são as políticas de acesso. A chave
 * secreta, que ignora as políticas, nunca entra aqui. Só no servidor.
 *
 * NUNCA RENOVA O TOKEN. Uma página não grava cookie, e o token renovado nela se perderia, com o antigo já
 * gasto: a pessoa cairia. Quem renova é o src/proxy.ts, antes da página e antes da ação, e por isso o
 * mesmo cliente serve às duas.
 *
 * NÃO É GUARDA. O token vem do cookie, e aqui ninguém pergunta se ele ainda vale: isso é da guarda, na
 * primeira linha de cada página e ação. Um token inventado o banco recusa.
 *
 * O token fica só na memória deste pedido. Não vai a registro, a erro nem à resposta.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { abrirPote, comOServicoDeContas, cookiesDaSessao } from './cookie-da-sessao'
import { FalhaDeLeitura } from './pedido-ao-banco'
import type { Database } from './tipos'

/**
 * O cliente do banco com a sessão deste pedido. Rejeita com `FalhaDeLeitura`, antes de qualquer pedido
 * ao banco, se falta a configuração ou a sessão: sem ela, o pedido sairia como o de um visitante, e a
 * lista viria só com o que é público, sem dizer que faltava algo.
 *
 * `sinal` cancela todo pedido deste cliente. É para o armazenamento, porque a biblioteca não aceita um sinal
 * ao enviar nem ao apagar arquivo. Nas tabelas, cada consulta leva o dela, com `abortSignal`.
 */
export async function abrirBancoDaSessao(sinal?: AbortSignal): Promise<SupabaseClient<Database>> {
  const token = await tokenDaSessao()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const chavePublica = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !chavePublica) throw new FalhaDeLeitura('configuração ausente')

  return createClient<Database>(url, chavePublica, {
    /* Com `accessToken`, a biblioteca não guarda nem renova sessão nenhuma. */
    accessToken: async () => token,
    /* Sem repetir sozinha: quem espera, no máximo 5 segundos, é quem chama. */
    db: { retry: false },
    global: {
      fetch: (endereco, opcoes) =>
        fetch(endereco, { ...opcoes, cache: 'no-store', signal: opcoes?.signal ?? sinal }),
    },
  })
}

async function tokenDaSessao(): Promise<string> {
  const daSessao = cookiesDaSessao((await cookies()).getAll())
  if (daSessao.length === 0) throw new FalhaDeLeitura('sem sessão')
  const { data } = await comOServicoDeContas(
    abrirPote(daSessao),
    { podeRenovar: false },
    (contas) => contas.getSession()
  )
  const token = data.session?.access_token
  if (!token) throw new FalhaDeLeitura('sem sessão')
  return token
}
