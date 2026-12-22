/*
 * O estado carregando das notícias (change pagina-noticias, D7; rodada 5, nota de design D7
 * e D8).
 *
 * NÃO APARECE EM /noticias desde a rodada 6 (Q13 (a) do gestor): a página espera a leitura
 * no servidor e chega pronta, com ou sem JavaScript. Fica no código, com os testes de
 * componente, só até a change inicio-com-agenda-e-noticias, que o usa, num bloco que carregue
 * depois da página e onde a falta de JavaScript não esconda o conteúdo principal, ou o
 * remove (change pagina-eventos, D9).
 *
 * O filtro fica na tela, no mesmo lugar em que a lista o mostra, porque não depende do
 * banco. No lugar da lista, três cartões fantasma na grade real (três colunas no
 * computador, duas no tablet, uma no celular), escondidos do leitor de tela, que ouve só
 * "Carregando as notícias." (texto provisório da Q4 (a)), pela região de status do
 * EstadoDaLista.
 */
import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import type { CategoriaDaNoticia } from '../tipos'
import { CartaoFantasmaDaNoticia } from './CartaoFantasmaDaNoticia'
import { FiltroDeCategorias } from './FiltroDeCategorias'
import estilosDaGrade from './ResultadoDasNoticias.module.css'
import { SecaoDasNoticias } from './SecaoDasNoticias'

const QUANTOS_FANTASMAS = 3

type PropsDoCarregando = {
  /** A categoria do endereço, para o filtro marcar a atual. */
  categoria: CategoriaDaNoticia | undefined
}

export function CarregandoNoticias({ categoria }: PropsDoCarregando) {
  return (
    <SecaoDasNoticias>
      <FiltroDeCategorias escolhida={categoria} />
      <EstadoDaLista variante="carregando" aviso={CONTEUDO_DAS_NOTICIAS.estadosDaLista.carregando}>
        <div className={estilosDaGrade.grade}>
          {Array.from({ length: QUANTOS_FANTASMAS }, (_, posicao) => (
            <div key={posicao} className={estilosDaGrade.item}>
              <CartaoFantasmaDaNoticia />
            </div>
          ))}
        </div>
      </EstadoDaLista>
    </SecaoDasNoticias>
  )
}
