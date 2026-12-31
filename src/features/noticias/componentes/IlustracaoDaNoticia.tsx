/*
 * A ilustração da notícia sem foto: céu em degradê, um sol e dois morros, nas cores da liga (Gabriel, 30/12/2026
 * 21:13). Ela ocupa o quadro de quem a usa, e não diz nada: fica fora do leitor de tela.
 *
 * SÃO TRÊS VARIAÇÕES, escolhidas pela posição na lista, e nunca iguais em duas notícias seguidas. A cada linha de
 * três, a ordem anda uma casa: sem isso, no computador, cada coluna teria sempre a mesma.
 *
 * O CÉU É FUNDO DE CSS, e não um degradê do SVG: esse precisa de um `id`, que se repetiria na página a cada cartão.
 */
import estilos from './IlustracaoDaNoticia.module.css'

type Desenho = {
  readonly classe: string | undefined
  readonly sol: { readonly cx: number; readonly cy: number; readonly r: number }
  readonly morroDeTras: string
  readonly morroDaFrente: string
}

const DESENHOS: readonly [Desenho, Desenho, Desenho] = [
  {
    classe: estilos.lilas,
    sol: { cx: 286, cy: 44, r: 46 },
    morroDeTras: 'M0 150C60 108 128 108 196 146S330 190 400 126V180H0Z',
    morroDaFrente: 'M0 180C70 156 170 152 262 180Z',
  },
  {
    classe: estilos.salvia,
    sol: { cx: 104, cy: 58, r: 38 },
    morroDeTras: 'M0 128C70 172 140 178 214 142S346 104 400 136V180H0Z',
    morroDaFrente: 'M150 180C230 150 320 148 400 166V180Z',
  },
  {
    classe: estilos.areia,
    sol: { cx: 208, cy: 74, r: 42 },
    morroDeTras: 'M0 138C52 100 112 104 168 134S310 172 400 112V180H0Z',
    morroDaFrente: 'M0 162C90 148 180 156 250 180H0Z',
  },
]

/** `posicao` na lista, desde 0. */
export const variacaoDaIlustracao = (posicao: number) =>
  ((posicao + Math.floor(posicao / DESENHOS.length)) % DESENHOS.length) as 0 | 1 | 2

export function IlustracaoDaNoticia({ posicao }: { posicao: number }) {
  const { classe, sol, morroDeTras, morroDaFrente } = DESENHOS[variacaoDaIlustracao(posicao)]
  return (
    <svg
      className={`${estilos.ilustracao} ${classe}`}
      viewBox="0 0 400 180"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <circle className={estilos.sol} {...sol} />
      <path className={estilos.morroDeTras} d={morroDeTras} />
      <path className={estilos.morroDaFrente} d={morroDaFrente} />
    </svg>
  )
}
