/*
 * O EDITAL NO PAINEL (change edital-como-arquivo, D1 e D3): a leitura da linha, com o que está à espera, com a sessão da
 * pessoa. Quem decide o que a conta lê é o banco. Só depois da guarda. A gravação é a de lib/supabase/linha-unica.ts.
 */
import { cache } from 'react'
import { lerComASessao } from '@/lib/supabase/conteudo-do-painel'
import type { Database } from '@/lib/supabase/tipos'
import { DOMINIO, editalDoLugar } from './dados'
import type { EditalNoPainel, LeituraDoPainel } from './tipos'

type TabelaDoEdital = Database['public']['Tables']['edital']

const COLUNAS =
  'numero, arquivo, tamanho, espera_numero, espera_arquivo, espera_tamanho, alterado_em'

/** Os dois lugares e a versão, como a tela os usa. */
const montar = (linha: Omit<TabelaDoEdital['Row'], 'id'>): EditalNoPainel => ({
  noSite: editalDoLugar(linha.numero, linha.arquivo, linha.tamanho),
  aEspera: editalDoLugar(linha.espera_numero, linha.espera_arquivo, linha.espera_tamanho),
  versao: linha.alterado_em,
})

/** O que há no site e à espera, perguntado agora. É a da porta do painel e a da limpeza. Nunca lança. */
export async function lerOEditalAgora(): Promise<LeituraDoPainel> {
  const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
    banco.from('edital').select(COLUNAS).limit(1).abortSignal(sinal)
  )
  /* A linha existe sempre: sem ela, o banco recusou, e não é "sem edital". */
  const linha = resposta?.data?.[0]
  return linha ? { situacao: 'disponivel', ...montar(linha) } : { situacao: 'indisponivel' }
}

/** A mesma, para a tela e as confirmações: uma pergunta só durante a montagem de uma página. */
export const lerEditalDoPainel = cache(lerOEditalAgora)

/**
 * A linha, se ela ainda está na versão que a pessoa viu, ou `mudou`. `null`: não deu para ler. Quem compara é o banco, e
 * isto não substitui a condição da gravação: a linha ainda pode mudar entre as duas.
 */
export async function lerNaVersao(versao: string): Promise<EditalNoPainel | 'mudou' | null> {
  const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
    banco.from('edital').select(COLUNAS).eq('alterado_em', versao).limit(1).abortSignal(sinal)
  )
  if (!resposta?.data) return null
  const [linha] = resposta.data
  return linha ? montar(linha) : 'mudou'
}
