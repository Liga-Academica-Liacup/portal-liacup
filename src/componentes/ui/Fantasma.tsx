/*
 * O QUE É
 * O traço de um conteúdo que ainda vai chegar: um bloco nos tons da superfície, com um
 * brilho lento que passa por ele (change pagina-noticias, rodada 5, nota de design D7).
 *
 * QUANDO USAR
 * Dentro de um "fantasma" do componente real, no estado carregando, para a pessoa ver a
 * forma do que vem e a página não pular quando o conteúdo chega. Quem usa dá a medida
 * pela className, com os mesmos tokens do texto que o traço substitui.
 *
 * QUANDO NÃO USAR
 * Sozinho, como aviso: ele não diz nada a ninguém. Quem usa o esconde do leitor de tela
 * (o EstadoDaLista faz isso) e anuncia o carregando numa região de status.
 *
 * Com `prefers-reduced-motion`, o brilho para e o traço fica parado.
 */
import estilos from './Fantasma.module.css'

/** `traco`: linha de texto, cantos pouco arredondados. `pilula`: etiqueta ou botão. */
export type FormaDoFantasma = 'traco' | 'pilula'

type PropsDoFantasma = {
  forma?: FormaDoFantasma
  /** A medida, dada por quem usa. */
  className?: string
}

export function Fantasma({ forma = 'traco', className = '' }: PropsDoFantasma) {
  return <span className={`${estilos.fantasma} ${estilos[forma]} ${className}`} />
}
