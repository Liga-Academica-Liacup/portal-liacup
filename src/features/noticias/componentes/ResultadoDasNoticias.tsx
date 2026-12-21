/*
 * O que a página mostra depois que a leitura volta (change pagina-noticias, D7 e D8), a
 * partir do resultado da camada (`ResultadoDeLeitura`). Só desenha: quem busca é o
 * LeituraDasNoticias.
 *
 *   resultado                         mostra
 *   disponível, com notícias          o filtro e um cartão por notícia, na ordem recebida
 *   disponível, vazio, sem categoria  "Nenhuma notícia publicada ainda.", sem o filtro
 *   disponível, vazio, com categoria  "Nenhuma notícia nesta categoria ainda.", com o filtro
 *   indisponível                      a frase neutra, sem o filtro; nada do banco na tela
 *
 * O carregando é o CarregandoNoticias, no lugar deste enquanto a leitura não volta.
 */
import { EstadoVazio } from '@/componentes/padroes/EstadoVazio'
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import type { CategoriaDaNoticia, NoticiaPublica } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import { FiltroDeCategorias } from './FiltroDeCategorias'
import estilos from './ResultadoDasNoticias.module.css'
import { SecaoDasNoticias } from './SecaoDasNoticias'

type PropsDoResultado = {
  resultado: ResultadoDeLeitura<NoticiaPublica>
  /** A categoria escolhida no endereço, ou `undefined` para "Todas". */
  categoria: CategoriaDaNoticia | undefined
}

export function ResultadoDasNoticias({ resultado, categoria }: PropsDoResultado) {
  const { estados } = CONTEUDO_DAS_NOTICIAS

  if (resultado.situacao === 'indisponivel') {
    return (
      <SecaoDasNoticias>
        <EstadoVazio titulo={estados.indisponivel} tom="alerta" />
      </SecaoDasNoticias>
    )
  }

  if (resultado.itens.length === 0 && categoria === undefined) {
    return (
      <SecaoDasNoticias>
        <EstadoVazio titulo={estados.vazio} />
      </SecaoDasNoticias>
    )
  }

  return (
    <SecaoDasNoticias>
      <FiltroDeCategorias escolhida={categoria} />
      {resultado.itens.length === 0 ? (
        <EstadoVazio titulo={estados.categoriaVazia} />
      ) : (
        /* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit tira o papel da lista sem marcador */
        <ul role="list" className={estilos.grade}>
          {resultado.itens.map((noticia) => (
            <li key={noticia.id} className={estilos.item}>
              <CartaoDaNoticia noticia={noticia} />
            </li>
          ))}
        </ul>
      )}
    </SecaoDasNoticias>
  )
}
