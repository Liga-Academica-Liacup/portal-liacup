/*
 * O cartão de uma notícia (change pagina-noticias, D6): a etiqueta da categoria, o título
 * de nível 2, o resumo e "data · fonte". Sem a área de imagem do protótipo até a R3
 * (Q6 (a)): `imagemUrl` chega, mas não é usada.
 *
 * Com link externo, o TÍTULO é o link (e não o cartão inteiro, como no protótipo): abre a
 * publicação original em outra aba, com `rel="noopener noreferrer"` (LB-19), o nome
 * acessível dizendo que abre em nova aba e o ícone decorativo. O link tem pelo menos 44 px
 * de altura (RP-04). Sem link, o título é texto, sem ícone.
 */
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { Icone } from '@/componentes/ui/Icone'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import { linhaDaDataEFonte, ROTULO_DA_CATEGORIA } from '../regras'
import type { NoticiaPublica } from '../tipos'
import estilos from './CartaoDaNoticia.module.css'

type PropsDoCartao = {
  noticia: NoticiaPublica
}

export function CartaoDaNoticia({ noticia }: PropsDoCartao) {
  const { titulo, resumo, linkExterno, dataNoticia, categoria, fonte } = noticia

  return (
    <article className={estilos.cartao}>
      {categoria ? (
        <span className={estilos.etiqueta}>
          <Etiqueta variante="apoio">{ROTULO_DA_CATEGORIA[categoria]}</Etiqueta>
        </span>
      ) : null}
      <h2 className={estilos.titulo}>
        {linkExterno ? (
          <a className={estilos.link} href={linkExterno} target="_blank" rel="noopener noreferrer">
            <span>
              {/* O espaço fica fora do trecho escondido: dentro dele, o cálculo do nome
                  acessível o descarta, e o nome sairia "título(abre em nova aba)". */}
              {`${titulo} `}
              <span className={estilos.soParaLeitorDeTela}>
                {CONTEUDO_DAS_NOTICIAS.abreEmNovaAba}
              </span>
            </span>
            <span className={estilos.icone}>
              <Icone nome="externo" />
            </span>
          </a>
        ) : (
          titulo
        )}
      </h2>
      {resumo ? <p className={estilos.resumo}>{resumo}</p> : null}
      <p className={estilos.data}>{linhaDaDataEFonte(dataNoticia, fonte)}</p>
    </article>
  )
}
