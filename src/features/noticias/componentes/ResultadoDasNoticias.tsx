/*
 * O que a página mostra depois que a leitura volta (change pagina-noticias, D7 e D8), a
 * partir do resultado da camada (`ResultadoDeLeitura`). Só desenha: quem busca é o
 * LeituraDasNoticias.
 *
 *   resultado                         mostra
 *   disponível, com notícias          o filtro e um cartão por notícia, na ordem recebida
 *   disponível, vazio, sem categoria  o estado vazio, sem o filtro
 *   disponível, vazio, com categoria  o estado sem resultado, com o filtro
 *   indisponível                      o estado indisponível, sem o filtro; nada do banco
 *
 * Os estados são o EstadoDasNoticias (rodada 5, nota de design). A página chega pronta do
 * servidor (rodada 6, Q13 (a)): /noticias não mostra carregando.
 */
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { enderecoDaFoto } from '../endereco-da-foto'
import type { CategoriaDaNoticia, NoticiaPublica } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import { EstadoDasNoticias } from './EstadoDasNoticias'
import { FiltroDeCategorias } from './FiltroDeCategorias'
import estilos from './ResultadoDasNoticias.module.css'
import { SecaoDasNoticias } from './SecaoDasNoticias'

type PropsDoResultado = {
  resultado: ResultadoDeLeitura<NoticiaPublica>
  /** A categoria escolhida no endereço, ou `undefined` para "Todas". */
  categoria: CategoriaDaNoticia | undefined
}

export function ResultadoDasNoticias({ resultado, categoria }: PropsDoResultado) {
  if (resultado.situacao === 'indisponivel') {
    return (
      <SecaoDasNoticias>
        <EstadoDasNoticias variante="indisponivel" categoria={categoria} />
      </SecaoDasNoticias>
    )
  }

  if (resultado.itens.length === 0 && categoria === undefined) {
    return (
      <SecaoDasNoticias>
        <EstadoDasNoticias variante="vazio" />
      </SecaoDasNoticias>
    )
  }

  return (
    <SecaoDasNoticias>
      <FiltroDeCategorias escolhida={categoria} />
      {resultado.itens.length === 0 ? (
        <EstadoDasNoticias variante="sem-resultado" />
      ) : (
        /* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit tira o papel da lista sem marcador */
        <ul role="list" className={estilos.grade}>
          {resultado.itens.map((noticia, posicao) => (
            <li key={noticia.id} className={estilos.item}>
              {/* 'site' escrito, e não o lado do pedido: ver o endereco-da-foto.ts. */}
              <CartaoDaNoticia
                noticia={noticia}
                enderecoDaFoto={noticia.foto && enderecoDaFoto('site', noticia.foto.arquivo)}
                carregarFoto={posicao === 0 ? 'ja' : 'ao-chegar-perto'}
              />
            </li>
          ))}
        </ul>
      )}
    </SecaoDasNoticias>
  )
}
