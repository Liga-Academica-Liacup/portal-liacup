/*
 * O bloco das notícias da inicial, com a R2 ligada (change inicio-com-agenda-e-noticias,
 * D4): o título de seção, "Todas as notícias" e as mais recentes, na ordem recebida, no
 * mesmo cartão de /noticias, com o título um nível abaixo do da seção.
 *
 * Sem notícia ou com o banco fora, uma frase no lugar dos cartões (D5; Q3 (a)), do
 * conteudo.ts, sem cópia; a região é a `status` do EstadoDaLista, o padrão do site. Só
 * desenha: quem lê e decide se o bloco existe é a rota (D1). Não há carregando, porque a
 * inicial chega pronta do servidor.
 */
import Link from 'next/link'
import { TituloDeSecao } from '@/componentes/padroes/TituloDeSecao'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import { enderecoDaCategoria } from '../regras'
import type { NoticiaPublica } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import estilos from './NoticiasDaInicial.module.css'

type PropsDasNoticias = {
  resultado: ResultadoDeLeitura<NoticiaPublica>
}

const ID_DO_TITULO = 'titulo-das-noticias-da-inicial'
const { blocoDaInicial, estadosDaLista } = CONTEUDO_DAS_NOTICIAS
const { indisponivel, vazio } = estadosDaLista

export function NoticiasDaInicial({ resultado }: PropsDasNoticias) {
  const noticias = resultado.situacao === 'disponivel' ? resultado.itens : []
  const frase =
    resultado.situacao === 'indisponivel'
      ? `${indisponivel.titulo} ${indisponivel.texto}`
      : vazio.titulo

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
          <Link href={enderecoDaCategoria(undefined)} className={aparenciaDeBotao('secundario')}>
            {blocoDaInicial.todas}
          </Link>
        </div>
        {noticias.length === 0 ? (
          <p role="status" className={estilos.frase}>
            {frase}
          </p>
        ) : (
          /* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit tira o papel da lista sem marcador */
          <ul role="list" className={estilos.grade}>
            {noticias.map((noticia) => (
              <li key={noticia.id} className={estilos.item}>
                <CartaoDaNoticia noticia={noticia} nivelDoTitulo={3} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
