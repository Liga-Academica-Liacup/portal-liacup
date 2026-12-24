/** O que a ação de entrar devolve à tela quando a pessoa não entrou. Nunca traz a senha. */
export type EstadoDaEntrada = {
  /** O e-mail digitado, para continuar no campo. */
  readonly email: string
  /** O erro de cada campo, ou `null`. */
  readonly erros: { readonly email: string | null; readonly senha: string | null }
  /** A recusa que não é de um campo só, ou `null`. */
  readonly aviso: string | null
}

export type TipoDeTentativa = 'entrar' | 'recuperar'

/** O que a contagem disse. `indisponivel` também impede de seguir. */
export type RespostaDaContagem = 'pode' | 'limite' | 'indisponivel'
