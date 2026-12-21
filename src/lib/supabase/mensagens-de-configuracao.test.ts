/*
 * As mensagens de variável ausente dos dois clientes do banco (change pagina-noticias, D12).
 * Elas mandam copiar o modelo para o `.env`, o arquivo que o README manda usar, e não para
 * o `.env.local`. Nenhum caso fala com a rede: o erro sai antes de criar o cliente.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { criarClienteDeNavegador } from './navegador'
import { criarClienteDeLeituraPublica, criarClienteDeServidor } from './servidor'

afterEach(() => {
  vi.unstubAllEnvs()
})

/** O texto do erro que a função lança, ou falha o teste se ela não lançar. */
function mensagemDe(criar: () => unknown): string {
  try {
    criar()
  } catch (erro) {
    return erro instanceof Error ? erro.message : String(erro)
  }
  throw new Error('a função não lançou com a variável ausente')
}

describe('a mensagem de variável ausente', () => {
  it.each([
    ['criarClienteDeServidor', criarClienteDeServidor],
    ['criarClienteDeLeituraPublica', () => criarClienteDeLeituraPublica()],
    ['criarClienteDeNavegador', criarClienteDeNavegador],
  ])('%s manda copiar para o .env, com a seção do README', (_nome, criar) => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '')
    const mensagem = mensagemDe(criar)
    expect(mensagem).toContain('Copie .env.example para .env e preencha.')
    expect(mensagem).not.toContain('.env.local')
    expect(mensagem).toContain('Ver README, secao "O banco de dados".')
  })
})
