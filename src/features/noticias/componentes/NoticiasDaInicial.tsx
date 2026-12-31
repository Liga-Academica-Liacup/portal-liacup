/*
 * O bloco das notícias da inicial, com a R2 ligada (change inicio-com-agenda-e-noticias,
 * D4): o título de seção, "Todas as notícias" e as mais recentes, na ordem recebida, no
 * mesmo cartão de /noticias, com o título um nível abaixo do da seção.
 *
 * Sem notícia ou com o banco fora, um painel no lugar dos cartões (D5b). Vazio, "Todas
 * as notícias" sai, porque levaria a uma página vazia. Só desenha: quem lê e decide se o bloco existe é a rota (D1). Não há carregando, porque a
 * inicial chega pronta do servidor.
 */
import Link from 'next/link'
import { TituloDeSecao } from '@/componentes/padroes/TituloDeSecao'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import { enderecoDaFoto } from '../endereco-da-foto'
import { enderecoDaCategoria } from '../regras'
import type { NoticiaPublica } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import { EstadoDasNoticiasDaInicial } from './EstadoDasNoticiasDaInicial'
import estilos from './NoticiasDaInicial.module.css'

type PropsDasNoticias = {
  resultado: ResultadoDeLeitura<NoticiaPublica>
}

const ID_DO_TITULO = 'titulo-das-noticias-da-inicial'
const { blocoDaInicial } = CONTEUDO_DAS_NOTICIAS

export function NoticiasDaInicial({ resultado }: PropsDasNoticias) {
  const noticias = resultado.situacao === 'disponivel' ? resultado.itens : []
  const vazio = resultado.situacao === 'disponivel' && noticias.length === 0

  return (
    <section className={estilos.secao} aria-labelledby={ID_DO_TITULO}>
      <div className={estilos.conteudo}>
        <div className={estilos.cabecalho}>
          <div>
            <TituloDeSecao
              titulo={blocoDaInicial}
              id={ID_DO_TITULO}
              tamanho="maior"
              espacoAbaixo="nenhum"
            />
          </div>
          {vazio ? null : (
            <Link href={enderecoDaCategoria(undefined)} className={aparenciaDeBotao('secundario')}>
              {blocoDaInicial.todas}
            </Link>
          )}
        </div>
        {noticias.length === 0 ? (
          <EstadoDasNoticiasDaInicial situacao={resultado.situacao} />
        ) : (
          /* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit tira o papel da lista sem marcador */
          <ul role="list" className={estilos.grade}>
            {noticias.map((noticia, posicao) => (
              <li key={noticia.id} className={estilos.item}>
                {/* 'site' escrito, e não o lado do pedido: ver o endereco-da-foto.ts. */}
                <CartaoDaNoticia
                  noticia={noticia}
                  nivelDoTitulo={3}
                  enderecoDaFoto={noticia.foto && enderecoDaFoto('site', noticia.foto.arquivo)}
                  posicao={posicao}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
