/** O que a ação de entrar devolve à tela quando a pessoa não entrou. Nunca traz a senha. */
export type EstadoDaEntrada = {
  /** O e-mail digitado, para continuar no campo. */
  readonly email: string
  /** O erro de cada campo, ou `null`. */
  readonly erros: { readonly email: string | null; readonly senha: string | null }
  /** A recusa que não é de um campo só, ou `null`. */
  readonly aviso: string | null
}

/** O que se conta. Quem troca a senha chega por um link, e não diz e-mail nenhum. */
export type Tentativa =
  | { readonly tipo: 'entrar' | 'recuperar'; readonly email: string; readonly endereco: string }
  | { readonly tipo: 'trocar'; readonly endereco: string }

/** O que a contagem disse. `indisponivel` também impede de seguir. */
export type RespostaDaContagem = 'pode' | 'limite' | 'indisponivel'
