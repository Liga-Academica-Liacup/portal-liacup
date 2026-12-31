/*
 * Os arquivos `dados….ts` desta pasta são os únicos desta feature que falam com o banco (Princípio IX, zona Z1 do lint).
 * Nenhum componente chama o banco direto. Aqui, a leitura PÚBLICA, para a página do processo seletivo (change
 * edital-como-arquivo, D7). A do painel está em dados-do-painel.ts, e a do arquivo, em dados-do-arquivo.ts.
 *
 * SÓ COM O PAINEL NO AR se pergunta ao banco. Desligado, a página é a de antes do edital.
 */
import { ESPERA_MAXIMA_DA_INICIAL, lerDoBanco } from '@/lib/supabase/leitura'
import { pedirAoBanco } from '@/lib/supabase/pedido-ao-banco'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { ehIdentificador } from '@/lib/utils/identificador'
import { painelNoAr } from '@/lib/utils/painel-publicado'
import { ehNumeroDeEdital } from './regras'
import type { Edital, EditalDoSite } from './tipos'

/** O nome no registro, e a etiqueta da resposta guardada. */
export const DOMINIO = 'edital'

/** Um dos dois lugares da linha, ou `null` se está vazio. O banco só aceita os três juntos, ou nenhum. */
export function editalDoLugar(
  numero: string | null,
  arquivo: string | null,
  tamanho: number | null
): Edital | null {
  if (!ehNumeroDeEdital(numero) || !ehIdentificador(arquivo) || tamanho === null) return null
  return { numero, arquivo, tamanho }
}

type ClientePublico = ReturnType<typeof criarClienteDeLeituraPublica>

/* A linha é uma só, e quem visita sempre a lê, também vazia (migração 0026). Só as colunas do lugar do site. */
const consultar = (supabase: ClientePublico, sinal: AbortSignal) =>
  supabase.from('edital').select('numero, arquivo, tamanho').limit(1).abortSignal(sinal)

const PEDIDO = { dominio: DOMINIO, criarCliente: criarClienteDeLeituraPublica, consultar }

/**
 * O edital que a página oferece. A resposta é guardada como a das notícias, e a página espera no máximo 1,5 segundo.
 * Publicar e tirar do ar avisam o site. Nunca lança.
 */
export async function lerEditalDoSite(): Promise<EditalDoSite> {
  if (!painelNoAr()) return { situacao: 'sem-edital' }
  const leitura = await lerDoBanco({
    ...PEDIDO,
    lista: 'edital-do-site',
    esperaMaxima: ESPERA_MAXIMA_DA_INICIAL,
    montar: ({ numero, arquivo, tamanho }) => editalDoLugar(numero, arquivo, tamanho),
  })
  /* Sem linha nenhuma, o banco recusou: não é "sem edital". */
  if (leitura.situacao === 'indisponivel' || leitura.itens.length === 0)
    return { situacao: 'indisponivel' }
  const [edital] = leitura.itens
  return edital ? { situacao: 'com-edital', edital } : { situacao: 'sem-edital' }
}

/**
 * O mesmo, perguntado agora, para a porta do download: a resposta guardada da página pode ter 5 minutos. Tem nome próprio,
 * e a pausa depois de uma falha não passa de uma para a outra. Só a memória-do-edital.ts chama. Nunca lança.
 */
export async function perguntarOEditalDoSite(): Promise<Edital | null | 'indisponivel'> {
  try {
    const { linhas } = await pedirAoBanco({ ...PEDIDO, lista: 'edital-da-porta' })
    const [linha] = linhas
    return linha ? editalDoLugar(linha.numero, linha.arquivo, linha.tamanho) : 'indisponivel'
  } catch {
    /* O pedido já deixou a linha dele no registro. */
    return 'indisponivel'
  }
}
