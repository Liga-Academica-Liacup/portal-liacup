/*
 * Quem busca os eventos da página (change pagina-eventos, D1): uma consulta por visita, a
 * da aba escolhida, até o teto da camada (50), e entrega o resultado ao
 * ResultadoDosEventos, que desenha. Server Component assíncrono: a página o espera no
 * servidor e chega pronta, sem <Suspense>, para funcionar também sem JavaScript.
 *
 * Nenhum banco aqui: quem fala com o banco é só o dados.ts (PADROES-DE-CODIGO.md, 4).
 */
import { TETO_DE_ITENS } from '@/lib/supabase/leitura'
import { listarEventosAnteriores, listarProximosEventos } from '../dados'
import type { LadoDaAgenda } from '../tipos'
import { ResultadoDosEventos } from './ResultadoDosEventos'

type PropsDaLeitura = {
  /** A aba do endereço. */
  lado: LadoDaAgenda
}

export async function LeituraDosEventos({ lado }: PropsDaLeitura) {
  const listar = lado === 'anteriores' ? listarEventosAnteriores : listarProximosEventos
  const resultado = await listar({ limite: TETO_DE_ITENS })
  return <ResultadoDosEventos resultado={resultado} lado={lado} />
}
