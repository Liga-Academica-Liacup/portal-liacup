/*
 * MUDAR A DATA DO EVENTO QUE O SITE LÊ NA SUÍTE INTEIRA (change publicar-eventos, D8). Não é teste: usa-o
 * publicacao-dos-eventos.sozinho.painel.ts.
 *
 * A inicial só mostra os últimos eventos quando não há nenhum de hoje em diante, e a suíte tem um fixo, de amanhã
 * (apoio.ts). Para provar os últimos, a data dele vai para o passado e volta.
 *
 * A TRAVA (gestor, 31/12/2026): antes de tocar em qualquer linha, o banco tem de ser o desta máquina. O projeto de teste
 * serve às prévias, e um evento mudado nele apareceria lá. Se o teste for interrompido no meio, a data não precisa voltar
 * sozinha: scripts/banco-local/funcoes.mjs apaga o banco que sobrou e refaz tudo antes de cada execução.
 */
import { NO_SITE_DOS_EVENTOS, servico } from './apoio'

const DESTA_MAQUINA = ['127.0.0.1', 'localhost', '[::1]']

/** O pedaço do cliente do banco que se usa aqui. O teste da trava passa um que só conta. */
export type BancoDoFixo = {
  mudarAData: (id: string, data_evento: string) => PromiseLike<{ error: unknown }>
}
const NO_BANCO: BancoDoFixo = {
  mudarAData: (id, data_evento) =>
    servico.from('eventos').update({ data_evento }).eq('id', id).select('id').single(),
}

/** Recusa, sem pedir nada a ninguém, um banco que não seja o da própria máquina. */
export function exigirOBancoDaMaquina(endereco: string) {
  const { protocol, hostname } = new URL(endereco)
  if (protocol !== 'http:' || !DESTA_MAQUINA.includes(hostname))
    throw new Error('o evento fixo só se muda no banco desta máquina: nada foi tocado')
}

/** Muda a data do evento fixo publicado, faz o que se pede, e a devolve, também se algo falhar. */
export async function comOFixoNoPassado(
  data: string,
  fazer: () => Promise<void>,
  { endereco = process.env.SUPABASE_TESTE_URL ?? '', banco = NO_BANCO } = {}
) {
  exigirOBancoDaMaquina(endereco)
  const { id, data_evento } = NO_SITE_DOS_EVENTOS.publicado
  const mudar = async (para: string) => {
    const { error } = await banco.mudarAData(id, para)
    if (error) throw new Error('a data do evento fixo não mudou')
  }
  try {
    await mudar(data)
    await fazer()
  } finally {
    await mudar(data_evento)
  }
}
