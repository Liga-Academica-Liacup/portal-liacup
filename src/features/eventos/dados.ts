/*
 * Com `dados-do-painel.ts`, os únicos lugares desta feature que falam com o banco (Princípio IX, zona Z1 do lint).
 * Nenhum componente chama o banco direto.
 *
 * A leitura pública dos eventos: UMA consulta, sem o dia de hoje no pedido. As duas abas de
 * /eventos e a inicial usam a mesma resposta guardada, e a divisão entre próximos e anteriores é
 * feita aqui, a cada visita (change banco-sempre-acordado, D4). Com o dia no pedido, a resposta
 * guardada deixava de servir à meia-noite, e com o banco fora os eventos sumiam. A forma do
 * resultado, o limite, a espera e as regras do pedido são comuns às coleções, em
 * `lib/supabase/leitura.ts`.
 */
import { lerDoBanco, limiteDaLeitura, type ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { enderecoSeguro } from '@/lib/utils/endereco-seguro'
import { fimParaMostrar, separarPeloDia } from './regras'
import type { EventoPublico, EventosDaInicial, LadoDaAgenda } from './tipos'

/* Só as colunas públicas (Seção 4 dos padrões). `autor_id` o público nem pode ler (0016). */
export const COLUNAS_DO_CARTAO =
  'id, titulo, tipo, descricao, data_evento, data_fim, local, observacao, inscricao_url'

/*
 * O nome da lista guardada. Muda junto com as colunas: com o de antes, `eventos`, a resposta que o código anterior guardou
 * viria sem o tipo, o fim e a observação.
 */
const LISTA = 'eventos-com-tipo-fim-e-observacao'

/**
 * Quantos eventos a leitura traz: os publicados de data mais recente, do futuro para o passado.
 * Consequência: com mais de 100 eventos futuros publicados, os MAIS PRÓXIMOS somem do site; com
 * mais de 50, "Anteriores" pode mostrar menos que o teto de cada lista (`TETO_DE_ITENS`).
 */
const EVENTOS_POR_LEITURA = 100

type Opcoes = {
  limite: number
  /** O instante da leitura. Padrão: o relógio. Os testes passam um instante fixo. */
  agora?: Date
  /** Milissegundos até desistir de esperar, sem cancelar o pedido. Padrão: o tempo limite. */
  esperaMaxima?: number
}

function lerEventos(esperaMaxima?: number): Promise<ResultadoDeLeitura<EventoPublico>> {
  return lerDoBanco({
    dominio: 'eventos',
    lista: LISTA,
    esperaMaxima,
    criarCliente: criarClienteDeLeituraPublica,
    consultar: (supabase, sinal) =>
      supabase
        .from('eventos')
        .select(COLUNAS_DO_CARTAO)
        /* O filtro documenta a intenção; quem protege é a política (0009). */
        .eq('publicado', true)
        .eq('arquivado', false)
        .order('data_evento', { ascending: false })
        .order('ordem', { ascending: true })
        /* Só para a ordem ser sempre a mesma em empate total. */
        .order('id', { ascending: true })
        .limit(EVENTOS_POR_LEITURA)
        .abortSignal(sinal),
    montar: comoOSiteMostra,
  })
}

type LinhaPublica = {
  id: string
  titulo: string
  tipo: string | null
  descricao: string | null
  data_evento: string
  data_fim: string | null
  local: string | null
  observacao: string | null
  inscricao_url: string | null
}

/** O texto opcional, ou nulo se ele não tem nada para ler: o cartão não pode ter linha nem etiqueta vazia. */
const comTexto = (texto: string | null) => (texto?.trim() ? texto : null)

/**
 * O evento como o site o mostra. Campo a campo: coluna a mais que o banco mande não sai. A confirmação do painel usa a
 * mesma função, e por isso o cartão de lá é igual ao que vai ao ar.
 */
export function comoOSiteMostra(linha: LinhaPublica): EventoPublico {
  return {
    id: linha.id,
    titulo: linha.titulo,
    tipo: comTexto(linha.tipo),
    descricao: comTexto(linha.descricao),
    dataEvento: linha.data_evento,
    dataFim: fimParaMostrar(linha),
    local: comTexto(linha.local),
    observacao: comTexto(linha.observacao),
    inscricaoUrl: enderecoSeguro(linha.inscricao_url),
  }
}

async function listarLado(
  lado: LadoDaAgenda,
  quantos: number,
  { agora = new Date(), esperaMaxima }: Opcoes
): Promise<ResultadoDeLeitura<EventoPublico>> {
  const resultado = await lerEventos(esperaMaxima)
  if (resultado.situacao === 'indisponivel') return resultado
  return { ...resultado, itens: separarPeloDia(resultado.itens, agora)[lado].slice(0, quantos) }
}

/**
 * Os eventos de hoje em diante, do mais perto ao mais longe. O evento do dia fica aqui até
 * a meia-noite de Brasília (Q2 (a)). Nunca lança por causa do banco; lança só com limite
 * inválido, antes de qualquer pedido.
 */
export function listarProximosEventos(opcoes: Opcoes): Promise<ResultadoDeLeitura<EventoPublico>> {
  return listarLado('proximos', limiteDaLeitura(opcoes.limite), opcoes)
}

/**
 * Os eventos de antes de hoje em Brasília, do mais recente ao mais antigo. Nunca lança por
 * causa do banco; lança só com limite inválido, antes de qualquer pedido.
 */
export function listarEventosAnteriores(
  opcoes: Opcoes
): Promise<ResultadoDeLeitura<EventoPublico>> {
  return listarLado('anteriores', limiteDaLeitura(opcoes.limite), opcoes)
}

/**
 * Os eventos da inicial (change inicio-com-agenda-e-noticias, D3b): os próximos e, só se não
 * houver nenhum, os anteriores. Os dois lados vêm da mesma leitura: ou ela responde por
 * inteiro, ou é `indisponivel`. `nenhumEvento` só é verdadeiro com ela respondida e vazia.
 */
export async function listarEventosDaInicial({
  limite,
  agora = new Date(),
  esperaMaxima,
}: Opcoes): Promise<EventosDaInicial> {
  const quantos = limiteDaLeitura(limite)
  const resultado = await lerEventos(esperaMaxima)
  if (resultado.situacao === 'indisponivel') {
    return { ...resultado, lado: 'proximos', nenhumEvento: false }
  }
  const { proximos, anteriores } = separarPeloDia(resultado.itens, agora)
  if (proximos.length === 0 && anteriores.length > 0) {
    return {
      ...resultado,
      itens: anteriores.slice(0, quantos),
      lado: 'anteriores',
      nenhumEvento: false,
    }
  }
  return {
    ...resultado,
    itens: proximos.slice(0, quantos),
    lado: 'proximos',
    nenhumEvento: proximos.length === 0,
  }
}
