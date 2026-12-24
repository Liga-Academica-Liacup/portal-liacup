/*
 * A forma dos dois campos da entrada (change entrar-no-painel, D4). Regra pura, a mesma na tela e
 * no servidor. A ação a confere antes de contar a tentativa e de perguntar ao serviço de contas.
 */
import { MENSAGENS_DA_ENTRADA } from './conteudo'
import type { EstadoDaEntrada } from './tipos'

export const TAMANHO_DO_EMAIL = 254
/** O limite do serviço de contas, em bytes: "ã" ocupa dois. */
export const BYTES_DA_SENHA = 72

/** O estado da tela que ainda não enviou nada. */
export const ENTRADA_VAZIA: EstadoDaEntrada = {
  email: '',
  erros: { email: null, senha: null },
  aviso: null,
}

/*
 * Só caracteres comuns, sem acento: o serviço de contas passa letras especiais para as comuns
 * ("İ" vira "i"), e cada grafia contaria como outro e-mail no limite de tentativas.
 */
const FORMA_DO_EMAIL = /^[!-?A-~]+@[!-?A-~]+\.[!-?A-~]+$/

export type CamposDaEntrada =
  | {
      readonly valido: true
      /** Em minúsculas: a forma de contar e de entrar. */
      readonly email: string
      /** Como a pessoa escreveu, para voltar ao campo. */
      readonly digitado: string
      readonly senha: string
    }
  | { readonly valido: false; readonly estado: EstadoDaEntrada }

const texto = (valor: unknown) => (typeof valor === 'string' ? valor : '')

/**
 * Confere os dois campos. O e-mail sai em minúsculas e sem espaço nas pontas, a mesma forma para
 * contar e para entrar; a senha, como foi digitada.
 */
export function conferirCampos(valorDoEmail: unknown, valorDaSenha: unknown): CamposDaEntrada {
  const digitado = texto(valorDoEmail).trim()
  const senha = texto(valorDaSenha)
  const erros = {
    email:
      digitado.length <= TAMANHO_DO_EMAIL && FORMA_DO_EMAIL.test(digitado)
        ? null
        : MENSAGENS_DA_ENTRADA.emailInvalido,
    senha: erroDaSenha(senha),
  }
  if (erros.email === null && erros.senha === null)
    return { valido: true, email: digitado.toLowerCase(), digitado, senha }
  return {
    valido: false,
    estado: { ...ENTRADA_VAZIA, email: digitado.slice(0, TAMANHO_DO_EMAIL), erros },
  }
}

function erroDaSenha(senha: string): string | null {
  if (senha === '') return MENSAGENS_DA_ENTRADA.semSenha
  /* Nenhuma conta tem uma senha maior que isso: ela está, de fato, incorreta. */
  if (new TextEncoder().encode(senha).length > BYTES_DA_SENHA) return MENSAGENS_DA_ENTRADA.recusada
  return null
}
