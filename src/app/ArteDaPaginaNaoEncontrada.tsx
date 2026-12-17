import Image from 'next/image'
import { BorboletaDaLiga } from '@/componentes/ui/BorboletaDaLiga'
import estilos from './ArteDaPaginaNaoEncontrada.module.css'

/*
 * A arte da página de não encontrada (404) publicada: uma grade 3 × 3 de
 * blocos com um canto arredondado, nas cores da marca, e um bloco inclinado
 * por cima. Um bloco é a logo da liga num círculo, outro tem a borboleta, e
 * um fica vazio e tracejado: a página que falta.
 *
 * Emenda 1 da preparar-lancamento, decisão do Gabriel, 16/12/2026: da
 * referência dele vale a composição (texto à esquerda, arte à direita), e não
 * as cores nem a fonte, que são as do site, pelos tokens.
 *
 * Toda decorativa: escondida do leitor de tela, sem texto, sem foco e sem
 * animação. A logo vem pelo next/image, como no cabeçalho e no rodapé, com o
 * mesmo color:transparent que a política de conteúdo já libera (Q8).
 *
 * Mora ao lado do not-found.tsx, que é o único que a usa.
 */

type Bloco = 'escuro' | 'creme' | 'lilas' | 'lilasClaro' | 'logo' | 'borboleta' | 'vazio' | 'verde'

/* Da esquerda para a direita, de cima para baixo. */
const BLOCOS: readonly Bloco[] = [
  'escuro',
  'borboleta',
  'lilas',
  'lilasClaro',
  'logo',
  'vazio',
  'verde',
  'escuro',
  'creme',
]

function ConteudoDoBloco({ bloco }: { bloco: Bloco }) {
  if (bloco === 'logo') {
    return (
      <Image
        src="/logo-liacup-256.png"
        alt=""
        width={128}
        height={128}
        className={estilos.imagemDaLogo}
      />
    )
  }
  if (bloco === 'borboleta') return <BorboletaDaLiga className={estilos.desenhoDaBorboleta} />
  return null
}

export function ArteDaPaginaNaoEncontrada() {
  return (
    <div className={estilos.arte} aria-hidden="true">
      <div className={estilos.grade}>
        {BLOCOS.map((bloco, posicao) => (
          <div key={posicao} className={`${estilos.bloco} ${estilos[bloco]}`}>
            <ConteudoDoBloco bloco={bloco} />
          </div>
        ))}
      </div>
      <div className={`${estilos.bloco} ${estilos.inclinado}`} />
    </div>
  )
}
