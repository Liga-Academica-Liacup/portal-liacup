/*
 * Uma frase em que o @ da liga é o link do Instagram (change inicio-com-agenda-e-noticias,
 * D5b): acima dos últimos eventos, no roxo, e no painel vazio das notícias, no claro.
 *
 * Recebe a frase inteira, do conteudo.ts de quem usa, e devolve o conteúdo dela, sem o <p>: o
 * tamanho e a cor do texto são de quem usa. O texto lido e copiado não muda. O link abre em
 * nova aba, e o nome acessível diz o destino. O anel de foco envolve também a pontuação colada
 * no @, que não se separa dele. Frase sem o @ sai como veio.
 */
import { CONTATO_DA_LIGA } from './contato-da-liga'
import estilos from './FraseComInstagram.module.css'

type PropsDaFrase = {
  texto: string
  /** O fundo em que a frase está, para as cores do link. */
  fundo: 'claro' | 'escuro'
}

const { valor, endereco } = CONTATO_DA_LIGA.instagram
const NOME_DO_LINK = `Instagram da LIACUP, ${valor} (abre em nova aba)`

export function FraseComInstagram({ texto, fundo }: PropsDaFrase) {
  const [antes, depois] = texto.split(valor)
  if (depois === undefined) return texto
  /* O que vem colado no link, até o primeiro espaço ou o fim. */
  const [pontuacao = ''] = depois.split(' ', 1)

  return (
    <>
      {antes}
      <span
        className={fundo === 'escuro' ? `${estilos.trecho} ${estilos.noEscuro}` : estilos.trecho}
      >
        <a
          className={estilos.link}
          href={endereco}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={NOME_DO_LINK}
        >
          {valor}
        </a>
        {pontuacao}
      </span>
      {depois.slice(pontuacao.length)}
    </>
  )
}
