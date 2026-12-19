/*
 * O desenho da imagem de compartilhamento, 1200 por 630: a logo centrada sobre
 * o creme do fundo do site, uma borboleta lilás no canto superior direito e
 * outra no inferior esquerdo (Q4 (a) do gestor, preparar-lancamento, 16/12/2026).
 *
 * A geometria é a do esboço aprovado, composicao-a.png, cuja fonte é o a.html
 * da mesma pasta da ponte (liacup-ponte/preparar-lancamento-og/). São
 * números do desenho da imagem, como os do viewBox da borboleta, e não
 * medidas de tela: a imagem não é página, não tem CSS e não lê var(--token).
 * As cores, essas sim, vêm dos tokens, lidas pela rota ao lado.
 *
 * Sem texto além do da própria logo, e por isso sem fonte.
 */
import { DESENHO_DA_BORBOLETA as desenho } from '@/componentes/ui/desenho-da-borboleta'

/* O esboço aprovado (a.html): logo de 440 em x 380, y 95; borboleta de 130 a
   70 da direita e 50 do topo; borboleta de 90 a 90 da esquerda e 70 da base.
   A logo fica inteira no recorte quadrado central de 600 por 600 (x 300 a 900,
   y 15 a 615), que algumas redes usam. */
const LOGO = { lado: 440, esquerda: 380, topo: 95 } as const
const BORBOLETA_DE_CIMA = { largura: 130, direita: 70, topo: 50 } as const
const BORBOLETA_DE_BAIXO = { largura: 90, esquerda: 90, base: 70 } as const

export type CoresDaImagem = {
  fundo: string
  /** Asa de trás e corpo e antenas: --color-accent-400. */
  lilas400: string
  /** Asa da frente: --color-accent-300. */
  lilas300: string
  /** Asa clara: --color-accent-200. */
  lilas200: string
  /** Asa mais clara: --color-accent-100. */
  lilas100: string
  opacidadeDaAsaClara: number
  opacidadeDaAsaMaisClara: number
  espessuraDaAntena: number
}

type PropsDaComposicao = {
  cores: CoresDaImagem
  /** A logo da liga, como endereço de dados (data:image/png;base64,...). */
  logo: string
}

export function ComposicaoDaImagem({ cores, logo }: PropsDaComposicao) {
  return (
    <div
      style={{
        display: 'flex',
        position: 'relative',
        width: '100%',
        height: '100%',
        background: cores.fundo,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem gerada na compilação, sem otimizador */}
      <img
        src={logo}
        alt=""
        width={LOGO.lado}
        height={LOGO.lado}
        style={{ position: 'absolute', left: LOGO.esquerda, top: LOGO.topo }}
      />
      <Borboleta
        cores={cores}
        largura={BORBOLETA_DE_CIMA.largura}
        posicao={{ right: BORBOLETA_DE_CIMA.direita, top: BORBOLETA_DE_CIMA.topo }}
      />
      <Borboleta
        cores={cores}
        largura={BORBOLETA_DE_BAIXO.largura}
        posicao={{ left: BORBOLETA_DE_BAIXO.esquerda, bottom: BORBOLETA_DE_BAIXO.base }}
      />
    </div>
  )
}

type PropsDaBorboleta = {
  cores: CoresDaImagem
  largura: number
  posicao: { left?: number; right?: number; top?: number; bottom?: number }
}

/** A borboleta da liga, nos lilases do esboço: o mesmo desenho das páginas. */
function Borboleta({ cores, largura, posicao }: PropsDaBorboleta) {
  const altura = (largura * desenho.altura) / desenho.largura
  return (
    <svg
      viewBox={desenho.viewBox}
      width={largura}
      height={altura}
      style={{ position: 'absolute', ...posicao }}
    >
      <path fill={cores.lilas400} d={desenho.asaDeTras} />
      <path fill={cores.lilas300} d={desenho.asaDaFrente} />
      <path fill={cores.lilas200} opacity={cores.opacidadeDaAsaClara} d={desenho.asaClara} />
      <path
        fill={cores.lilas100}
        opacity={cores.opacidadeDaAsaMaisClara}
        d={desenho.asaMaisClara}
      />
      <rect
        fill={cores.lilas400}
        x={desenho.corpo.x}
        y={desenho.corpo.y}
        width={desenho.corpo.largura}
        height={desenho.corpo.altura}
        rx={desenho.corpo.raio}
      />
      <path
        fill="none"
        stroke={cores.lilas400}
        strokeWidth={cores.espessuraDaAntena}
        strokeLinecap="round"
        d={desenho.antenas}
      />
    </svg>
  )
}
