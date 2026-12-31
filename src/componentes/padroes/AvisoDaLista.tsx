/*
 * O QUE É
 * O aviso de depois de uma ação, no alto de uma lista do painel: aparece uma vez só (AvisarUmaVez) e recebe o
 * foco se a tela não tem nenhum (AvisoDoPainel).
 *
 * A `key` é porque uma ação pode voltar a esta mesma tela, que não se monta de novo: sem ela, duas seguidas
 * teriam um aviso só, e o leitor de tela não ouviria o segundo.
 */
import { AvisarUmaVez } from './AvisarUmaVez'
import { AvisoDoPainel } from './AvisoDoPainel'

type PropsDoAviso = {
  /** Uma por resposta do servidor: `crypto.randomUUID()`, na página. */
  chave: string
  /** A frase, que é de quem usa e nunca vem do endereço. */
  children: string
}

export function AvisoDaLista({ chave, children }: PropsDoAviso) {
  return (
    <AvisarUmaVez key={chave} chave={chave}>
      <AvisoDoPainel aoAparecer="recebe-o-foco">{children}</AvisoDoPainel>
    </AvisarUmaVez>
  )
}
