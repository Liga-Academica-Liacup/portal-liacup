/** O que a ação de entrar devolve à tela quando a pessoa não entrou. Nunca traz a senha. */
export type EstadoDaEntrada = {
  /** O e-mail digitado, para continuar no campo. */
  readonly email: string
  /** O erro de cada campo, ou `null`. */
  readonly erros: { readonly email: string | null; readonly senha: string | null }
  /** A recusa que não é de um campo só, ou `null`. */
  readonly aviso: string | null
}

/** O aviso que chega pelo endereço, no início do painel e na entrada. */
export type Chegada = {
  /** A frase, da lista fechada. Nunca vem do endereço. */
  readonly aviso: string
  /** Diferente a cada resposta do servidor, para a tela não repetir a que já mostrou. */
  readonly chave: string
}

/** O que se conta. Quem troca a senha chega por um link, e não diz e-mail nenhum. */
export type Tentativa =
  | { readonly tipo: 'entrar' | 'recuperar'; readonly email: string; readonly endereco: string }
  | { readonly tipo: 'trocar'; readonly endereco: string }

/** O que a contagem disse. `indisponivel` também impede de seguir. */
export type RespostaDaContagem = 'pode' | 'limite' | 'indisponivel'

/** O que a ação do pedido do link devolve à tela. */
export type EstadoDoPedido = {
  /** `pedido`: a resposta única, com ou sem conta, limite ou falha no envio. */
  readonly situacao: 'inicio' | 'pedido' | 'indisponivel'
  /** O e-mail digitado, para continuar no campo. */
  readonly email: string
  /** O erro do campo, ou `null`. */
  readonly erro: string | null
}

/** O que a ação da troca devolve à tela quando a senha não mudou. Nunca traz a senha nem o código. */
export type EstadoDaTroca = {
  /** `vencido` e `sem-acesso` tiram o formulário: ficam a frase de cada um e o caminho para pedir outro. */
  readonly situacao: 'inicio' | 'vencido' | 'sem-acesso' | 'limite' | 'indisponivel'
  /** O erro do campo da senha, ou `null`. */
  readonly erro: string | null
}
