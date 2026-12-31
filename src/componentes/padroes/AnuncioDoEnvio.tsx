/*
 * O QUE É
 * O que o leitor de tela ouve enquanto um formulário do painel é enviado. Quem envia pela tecla Enter está no campo, e não
 * ouviria o botão mudar. Não aparece na tela.
 *
 * Fica sempre no HTML, vazio fora do envio: um lugar que nasce já com a frase nem sempre é lido.
 */
import estilos from './FormularioDoPainel.module.css'

export function AnuncioDoEnvio({ children }: { children: string | null }) {
  return (
    <span role="status" className={estilos.soParaLeitorDeTela}>
      {children}
    </span>
  )
}
