/*
 * A borboleta, símbolo da liga, desenhada como no protótipo aprovado
 * (<symbol id="borboleta">). Sempre decorativa: escondida do leitor de tela e
 * fora da ordem de foco. Quem usa decide o tamanho, o lugar e a opacidade pela
 * className.
 *
 * As cores das asas vêm dos tokens, no CSS ao lado: nenhuma cor escrita aqui.
 * O desenho mora em desenho-da-borboleta.ts, ao lado, que a imagem de
 * compartilhamento também usa.
 *
 * Mora em src/componentes/ui/ desde a change pagina-sobre-e-equipe (D6): a
 * inicial e a página Sobre a usam, e uma feature não importa de src/app/. Até
 * ali, morava junto do hero da inicial.
 */
import estilos from './BorboletaDaLiga.module.css'
import { DESENHO_DA_BORBOLETA as desenho } from './desenho-da-borboleta'

type PropsDaBorboleta = {
  className?: string
}

export function BorboletaDaLiga({ className = '' }: PropsDaBorboleta) {
  return (
    <svg
      className={`${estilos.borboleta} ${className}`}
      viewBox={desenho.viewBox}
      aria-hidden="true"
      focusable="false"
    >
      <path className={estilos.asaDeTras} d={desenho.asaDeTras} />
      <path className={estilos.asaDaFrente} d={desenho.asaDaFrente} />
      <path className={estilos.asaClara} d={desenho.asaClara} />
      <path className={estilos.asaMaisClara} d={desenho.asaMaisClara} />
      <rect
        className={estilos.corpo}
        x={desenho.corpo.x}
        y={desenho.corpo.y}
        width={desenho.corpo.largura}
        height={desenho.corpo.altura}
        rx={desenho.corpo.raio}
      />
      <path className={estilos.antenas} d={desenho.antenas} />
    </svg>
  )
}
