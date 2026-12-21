/*
 * Quem busca as notícias da página (change pagina-noticias, D4 e D8): pede à camada até o
 * teto (50), com a categoria escolhida, e entrega o resultado ao ResultadoDasNoticias, que
 * desenha. Server Component assíncrono: a página o espera no servidor e chega pronta, sem
 * <Suspense> (rodada 6, Q13 (a)), para funcionar também sem JavaScript.
 *
 * Nenhum banco aqui: quem fala com o banco é só o dados.ts (PADROES-DE-CODIGO.md, 4).
 */
import { TETO_DE_ITENS } from '@/lib/supabase/leitura'
import { listarNoticiasPublicadas } from '../dados'
import type { CategoriaDaNoticia } from '../tipos'
import { ResultadoDasNoticias } from './ResultadoDasNoticias'

type PropsDaLeitura = {
  /** A categoria escolhida no endereço, ou `undefined` para "Todas". */
  categoria: CategoriaDaNoticia | undefined
}

export async function LeituraDasNoticias({ categoria }: PropsDaLeitura) {
  const resultado = await listarNoticiasPublicadas({ limite: TETO_DE_ITENS, categoria })
  return <ResultadoDasNoticias resultado={resultado} categoria={categoria} />
}
