/*
 * O cartão de uma notícia (change pagina-noticias, D6): a etiqueta da categoria, o título
 * (de nível 2, ou 3 dentro de uma seção com título, como na inicial), o resumo e "data · fonte". Sem a área de imagem do protótipo até a R3
 * (Q6 (a)): `imagemUrl` chega, mas não é usada.
 *
 * Com link externo, o link é o do TÍTULO, estendido sobre o cartão inteiro por uma camada
 * do próprio link (Q8, Gabriel, rodada 4): qualquer ponto do cartão abre a publicação
 * original em outra aba, com `rel="noopener noreferrer"` (LB-19), e o leitor de tela
 * continua anunciando só o título, com "(abre em nova aba)"; o ícone é decorativo. É o
 * único elemento interativo do cartão. O cartão com destino leva a variante `comDestino`:
 * no mouse, no foco de teclado e pressionado, sobe e ganha sombra como no protótipo, e o
 * fundo fica um pouco mais claro e o resumo e "data · fonte" mais escuros (rodada 5, D9),
 * sem sublinhado no título; o anel de foco fica em volta do cartão inteiro, e com
 * `prefers-reduced-motion` ele não sobe. O link tem pelo menos 44 px de altura (RP-04).
 * Sem link, o título é texto, sem ícone, e o cartão fica parado.
 */
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { Icone } from '@/componentes/ui/Icone'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import { linhaDaDataEFonte, ROTULO_DA_CATEGORIA } from '../regras'
import type { NoticiaPublica } from '../tipos'
import estilos from './CartaoDaNoticia.module.css'

type PropsDoCartao = {
  noticia: NoticiaPublica
  /** 2 numa página com h1; 3 dentro de uma seção com h2, como na inicial. */
  nivelDoTitulo?: 2 | 3
}

export function CartaoDaNoticia({ noticia, nivelDoTitulo = 2 }: PropsDoCartao) {
  const { titulo, resumo, linkExterno, dataNoticia, categoria, fonte } = noticia
  const Titulo = nivelDoTitulo === 3 ? 'h3' : 'h2'

  return (
    <article className={linkExterno ? `${estilos.cartao} ${estilos.comDestino}` : estilos.cartao}>
      {categoria ? (
        <span className={estilos.etiqueta}>
          <Etiqueta variante="apoio">{ROTULO_DA_CATEGORIA[categoria]}</Etiqueta>
        </span>
      ) : null}
      <Titulo className={estilos.titulo}>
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
      </Titulo>
      {resumo ? <p className={estilos.resumo}>{resumo}</p> : null}
      <p className={estilos.data}>{linhaDaDataEFonte(dataNoticia, fonte)}</p>
    </article>
  )
}
