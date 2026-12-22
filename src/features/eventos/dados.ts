/*
 * Único lugar desta feature que fala com o banco (Princípio IX, zona Z1 do lint).
 * Nenhum componente chama o banco direto.
 *
 * A leitura pública dos eventos (change leitura-de-noticias-e-eventos, D3 e D4): duas
 * funções, uma consulta cada. A página de eventos lê uma por visita, a da aba aberta; a
 * inicial lê os próximos e, só se não houver nenhum, os anteriores. A forma do resultado, o
 * limite, a espera e o tempo limite são comuns às coleções, em `lib/supabase/leitura.ts`.
 */
import { lerDoBanco, limiteDaLeitura, type ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { enderecoSeguro } from '@/lib/utils/endereco-seguro'
import { inicioDoDiaEmBrasilia } from './regras'
import type { EventoPublico, EventosDaInicial } from './tipos'

/* Só as colunas públicas (Seção 4 dos padrões). `autor_id` o público nem pode ler (0016). */
const COLUNAS = 'id, titulo, descricao, data_evento, local, inscricao_url'

type Opcoes = {
  limite: number
  /** O instante da leitura. Padrão: o relógio. Os testes passam um instante fixo. */
  agora?: Date
  /** Milissegundos até desistir de esperar, sem cancelar o pedido. Padrão: o tempo limite. */
  esperaMaxima?: number
}

function lerEventos(
  lado: 'proximos' | 'anteriores',
  { limite, agora = new Date(), esperaMaxima }: Opcoes
): Promise<ResultadoDeLeitura<EventoPublico>> {
  const quantos = limiteDaLeitura(limite)
  /* Calculada a cada chamada, fora do cache: só a resposta do banco fica guardada, e por
     isso o evento muda de lista no dia certo (D3). */
  const fronteira = inicioDoDiaEmBrasilia(agora).toISOString()
  const proximos = lado === 'proximos'

  return lerDoBanco({
    dominio: 'eventos',
    esperaMaxima,
    /* Chave publicável, com o cache de dados de 5 minutos (Q1 (a)). */
    criarCliente: criarClienteDeLeituraPublica,
    consultar: (supabase, sinal) => {
      const base = supabase
        .from('eventos')
        .select(COLUNAS)
        /* O filtro documenta a intenção; quem protege é a política (0009). */
        .eq('publicado', true)
        .eq('arquivado', false)
      const doLado = proximos
        ? base.gte('data_evento', fronteira)
        : base.lt('data_evento', fronteira)
      return (
        doLado
          .order('data_evento', { ascending: proximos })
          .order('ordem', { ascending: true })
          /* Só para a ordem ser sempre a mesma em empate total. */
          .order('id', { ascending: true })
          .limit(quantos)
          .abortSignal(sinal)
      )
    },
    /* Campo a campo: coluna a mais que o banco mande não sai. */
    montar: (linha) => ({
      id: linha.id,
      titulo: linha.titulo,
      descricao: linha.descricao,
      dataEvento: linha.data_evento,
      local: linha.local,
      inscricaoUrl: enderecoSeguro(linha.inscricao_url),
    }),
  })
}

/**
 * Os eventos de hoje em diante, do mais perto ao mais longe. O evento do dia fica aqui até
 * a meia-noite de Brasília (Q2 (a)). Nunca lança por causa do banco; lança só com limite
 * inválido, antes de qualquer pedido.
 */
export function listarProximosEventos(opcoes: Opcoes): Promise<ResultadoDeLeitura<EventoPublico>> {
  return lerEventos('proximos', opcoes)
}

/**
 * Os eventos de antes de hoje em Brasília, do mais recente ao mais antigo. Nunca lança por
 * causa do banco; lança só com limite inválido, antes de qualquer pedido.
 */
export function listarEventosAnteriores(
  opcoes: Opcoes
): Promise<ResultadoDeLeitura<EventoPublico>> {
  return lerEventos('anteriores', opcoes)
}

/**
 * Os eventos da inicial (change inicio-com-agenda-e-noticias, D3b): os próximos e, só se o
 * banco responder que não há nenhum, os anteriores, com o mesmo `agora`.
 *
 * As duas leituras dividem a `esperaMaxima`: a segunda espera o que sobrou da primeira. Sem
 * sobra, ela começa assim mesmo e termina depois da resposta (`lerDoBanco`), para a visita
 * seguinte achar os dados no cache. Se ela falhar ou não couber, o resultado é nenhum
 * item, que já se sabe verdadeiro para os próximos; `nenhumEvento` só é verdadeiro com as duas
 * respondidas e vazias.
 */
export async function listarEventosDaInicial(opcoes: Opcoes): Promise<EventosDaInicial> {
  const { agora = new Date(), esperaMaxima } = opcoes
  const comeco = performance.now()
  const proximos = await listarProximosEventos({ ...opcoes, agora })
  if (proximos.situacao === 'indisponivel' || proximos.itens.length > 0) {
    return { ...proximos, lado: 'proximos', nenhumEvento: false }
  }

  const sobra =
    esperaMaxima === undefined
      ? undefined
      : Math.max(0, esperaMaxima - (performance.now() - comeco))
  const anteriores = await listarEventosAnteriores({ ...opcoes, agora, esperaMaxima: sobra })
  if (anteriores.situacao === 'indisponivel' || anteriores.itens.length === 0) {
    return {
      ...proximos,
      lado: 'proximos',
      nenhumEvento: anteriores.situacao === 'disponivel',
    }
  }
  return { ...anteriores, lado: 'anteriores', nenhumEvento: false }
}
