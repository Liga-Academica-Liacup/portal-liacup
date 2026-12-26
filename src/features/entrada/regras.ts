/*
 * A forma dos campos da entrada (change entrar-no-painel, D4) e da recuperação da senha (change
 * recuperar-a-senha, D4 e D5). Regra pura, a mesma na tela e no servidor. A ação a confere antes de
 * contar a tentativa e de perguntar ao serviço de contas.
 */
import { AVISO_DOS_OUTROS_APARELHOS } from '@/lib/utils/painel-publicado'
import { MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO } from './conteudo'
import type { EstadoDaEntrada, EstadoDaTroca, EstadoDoPedido } from './tipos'

export const TAMANHO_DO_EMAIL = 254
/** O limite do serviço de contas, em bytes: "ã" ocupa dois. */
export const BYTES_DA_SENHA = 72
/** O mínimo da senha nova. O serviço de contas também o exige (supabase/config.toml). */
export const CARACTERES_DA_SENHA_NOVA = 12

/** O estado da tela que ainda não enviou nada. */
export const ENTRADA_VAZIA: EstadoDaEntrada = {
  email: '',
  erros: { email: null, senha: null },
  aviso: null,
}
export const PEDIDO_VAZIO: EstadoDoPedido = { situacao: 'inicio', email: '', erro: null }
export const TROCA_VAZIA: EstadoDaTroca = { situacao: 'inicio', erro: null }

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

/*
 * O código do link é um resumo que o serviço de contas escreve em letras, números, `_` e `-`. A
 * folga no tamanho é de propósito: quem diz se o código vale é o serviço.
 */
const FORMA_DO_CODIGO = /^[\w-]{20,200}$/

const texto = (valor: unknown) => (typeof valor === 'string' ? valor : '')

/** O e-mail como foi digitado, sem espaço nas pontas, e o erro dele, ou `null`. */
export function conferirEmail(valor: unknown): { digitado: string; erro: string | null } {
  const digitado = texto(valor).trim()
  const certo = digitado.length <= TAMANHO_DO_EMAIL && FORMA_DO_EMAIL.test(digitado)
  return {
    digitado: digitado.slice(0, TAMANHO_DO_EMAIL),
    erro: certo ? null : MENSAGENS_DA_ENTRADA.emailInvalido,
  }
}

/**
 * Confere os dois campos. O e-mail sai em minúsculas e sem espaço nas pontas, a mesma forma para
 * contar e para entrar; a senha, como foi digitada.
 */
export function conferirCampos(valorDoEmail: unknown, valorDaSenha: unknown): CamposDaEntrada {
  const { digitado, erro } = conferirEmail(valorDoEmail)
  const senha = texto(valorDaSenha)
  const erros = { email: erro, senha: erroDaSenha(senha) }
  if (erros.email === null && erros.senha === null)
    return { valido: true, email: digitado.toLowerCase(), digitado, senha }
  return { valido: false, estado: { ...ENTRADA_VAZIA, email: digitado, erros } }
}

const passaDosBytes = (senha: string) => new TextEncoder().encode(senha).length > BYTES_DA_SENHA

function erroDaSenha(senha: string): string | null {
  if (senha === '') return MENSAGENS_DA_ENTRADA.semSenha
  /* Nenhuma conta tem uma senha maior que isso: ela está, de fato, incorreta. */
  if (passaDosBytes(senha)) return MENSAGENS_DA_ENTRADA.recusada
  return null
}

/** Diz se o código tem a forma do que vem no link. Não diz se ele ainda vale. */
export function codigoTemForma(valor: unknown): valor is string {
  return typeof valor === 'string' && FORMA_DO_CODIGO.test(valor)
}

/** A senha nova como foi digitada, e o erro dela, ou `null`. Só o tamanho conta. */
export function conferirSenhaNova(valor: unknown): { senha: string; erro: string | null } {
  const senha = texto(valor)
  if ([...senha].length < CARACTERES_DA_SENHA_NOVA)
    return { senha, erro: MENSAGENS_DA_RECUPERACAO.senhaCurta }
  return { senha, erro: passaDosBytes(senha) ? MENSAGENS_DA_RECUPERACAO.senhaLonga : null }
}

/** Se o endereço traz o aviso de que os outros aparelhos podem continuar abertos. */
export function temAvisoDosOutrosAparelhos(valor: unknown): boolean {
  return valor === AVISO_DOS_OUTROS_APARELHOS
}
