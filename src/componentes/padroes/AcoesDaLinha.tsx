/*
 * O QUE É
 * O grupo dos ícones de uma linha das listas do painel (change publicar-noticias, D8). Embaixo dele fica
 * reservada a linha da dica.
 *
 * QUANDO USAR
 * Na TabelaDoPainel, com um AcaoDaLinha para cada endereço. Um formulário com um botão de ícone também cabe.
 */
import type { ReactNode } from 'react'
import estilos from './AcoesDaLinha.module.css'

export function AcoesDaLinha({ children }: { children: ReactNode }) {
  return <div className={estilos.acoes}>{children}</div>
}
