/*
 * O QUE É
 * A faixa roxa que diz o que aconteceu depois de uma ação: salvou, ou não salvou. É o aviso do protótipo
 * no painel, com uma diferença: lá ele flutua e some sozinho; aqui fica parado no lugar, porque um texto
 * que some não dá tempo a quem lê devagar.
 *
 * QUANDO USAR
 * Uma frase curta sobre o que a pessoa acabou de fazer, com um link, se houver o que fazer depois.
 *
 * QUANDO NÃO USAR
 * Erro de um campo, que é do Campo. Lista vazia ou fora do ar, que é do EstadoDaLista.
 *
 * O leitor de tela o anuncia quando ele aparece (`role="alert"`). Quem usa só o põe na tela na hora.
 */
import type { ReactNode } from 'react'
import estilos from './Aviso.module.css'

export function Aviso({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className={estilos.aviso}>
      {children}
    </div>
  )
}
