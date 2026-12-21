/*
 * O cartão fantasma de uma notícia, no estado carregando (change pagina-noticias, rodada 5,
 * nota de design D7): a forma do cartão real, sem conteúdo, para a pessoa ver o que vem e a
 * página não pular quando a lista chega.
 *
 * Usa a classe do próprio cartão real (CartaoDaNoticia.module.css: preenchimento, vão,
 * raio, sombra e fundo) e, em cada linha, o tamanho de letra e a altura de linha do texto
 * que ela substitui: a etiqueta, o título em duas linhas, o resumo em três e "data ·
 * fonte". Os traços são o Fantasma da camada base. Sem texto nenhum: quem o põe na tela
 * (o EstadoDaLista) o esconde do leitor de tela.
 */
import { Fantasma } from '@/componentes/ui/Fantasma'
import estilosDoCartao from './CartaoDaNoticia.module.css'
import estilos from './CartaoFantasmaDaNoticia.module.css'

/* A largura de cada traço, para parecer texto, e não uma grade de barras iguais. */
const LINHAS_DO_TITULO = [estilos.cheia, estilos.curta]
const LINHAS_DO_RESUMO = [estilos.cheia, estilos.quaseCheia, estilos.media]

export function CartaoFantasmaDaNoticia() {
  return (
    <div data-fantasma="noticia" className={estilosDoCartao.cartao}>
      <span className={estilosDoCartao.etiqueta}>
        <Fantasma forma="pilula" className={estilos.etiqueta} />
      </span>
      <span className={`${estilos.bloco} ${estilos.titulo}`}>
        {LINHAS_DO_TITULO.map((largura, linha) => (
          <span key={linha} className={estilos.linha}>
            <Fantasma className={`${estilos.traco} ${largura}`} />
          </span>
        ))}
      </span>
      <span className={`${estilos.bloco} ${estilos.resumo}`}>
        {LINHAS_DO_RESUMO.map((largura, linha) => (
          <span key={linha} className={estilos.linha}>
            <Fantasma className={`${estilos.traco} ${largura}`} />
          </span>
        ))}
      </span>
      <span className={`${estilos.bloco} ${estilos.data}`}>
        <span className={estilos.linha}>
          <Fantasma className={`${estilos.traco} ${estilos.media}`} />
        </span>
      </span>
    </div>
  )
}
