/*
 * O AVISO DA CHEGADA, na tela de entrada (change recuperar-a-senha, D6 e A8 da revisão): vale até a
 * primeira resposta da tela. Sem JavaScript, o endereço continua com ele, e a página sempre o pede
 * de novo.
 *
 * As duas formas de a resposta chegar: no navegador, e pelo servidor, que sem JavaScript escreve a
 * página outra vez com o estado da ação. A segunda usa a mesma passagem do Next (`formState`).
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { PassThrough } from 'node:stream'
import type { ReactNode } from 'react'
import type { ReactFormState } from 'react-dom/client'
import { renderToPipeableStream } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { entrar } from '@/features/entrada/acoes'
import { MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO } from '@/features/entrada/conteudo'
import { ENTRADA_VAZIA } from '@/features/entrada/regras'
import type { EstadoDaEntrada } from '@/features/entrada/tipos'
import PaginaDeEntrada from './page'

vi.mock('@/lib/supabase/guarda-do-painel', () => ({ exigirPainelNoAr: vi.fn() }))
vi.mock('@/lib/utils/lado-do-pedido', async (original) => ({
  ...(await original<object>()),
  ladoDestePedido: async () => 'painel',
}))

/* A ação falsa traz o que o Next põe numa ação de servidor: o React só aceita com isso o estado
   que veio do envio. */
vi.mock('@/features/entrada/acoes', () => {
  const partes = {
    $$FORM_ACTION: () => ({ name: '', method: 'POST', data: new FormData() }),
    $$IS_SIGNATURE_EQUAL: () => true,
  }
  const acao = vi.fn()
  return {
    entrar: Object.assign(acao, partes, { bind: () => Object.assign(() => {}, partes) }),
  }
})

const CHEGADA = MENSAGENS_DA_RECUPERACAO.saiuMasOutros
const { recusada, semSenha } = MENSAGENS_DA_ENTRADA

const RESPOSTAS: [string, EstadoDaEntrada, string][] = [
  ['outro aviso', { ...ENTRADA_VAZIA, aviso: recusada }, recusada],
  ['erro de campo', { ...ENTRADA_VAZIA, erros: { email: null, senha: semSenha } }, semSenha],
]

const pagina = () =>
  PaginaDeEntrada({ searchParams: Promise.resolve({ aviso: 'outros-aparelhos' }) })

/** O que o servidor escreve. `envio`: o estado, a chave do formulário, a ação e os argumentos presos. */
async function noServidor(conteudo: ReactNode, envio?: [EstadoDaEntrada, string, string, number]) {
  const saida = new PassThrough()
  let html = ''
  saida.on('data', (parte: Buffer) => (html += parte.toString()))
  await new Promise<void>((pronto, falhar) => {
    saida.on('end', pronto)
    const { pipe } = renderToPipeableStream(conteudo, {
      /* O tipo do React não diz o que tem dentro. */
      formState: envio as ReactFormState | undefined,
      onAllReady: () => pipe(saida),
      onError: falhar,
    })
  })
  return html
}

beforeEach(() => vi.mocked(entrar).mockReset())

describe('o aviso da chegada', () => {
  it.each(RESPOSTAS)('no navegador, sai com a primeira resposta: %s', async (_, estado, frase) => {
    let responder: (estado: EstadoDaEntrada) => void = () => {}
    vi.mocked(entrar).mockReturnValue(new Promise((pronto) => (responder = pronto)))
    render(await pagina())
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Entrar no painel' })))
    expect(screen.getByText(CHEGADA)).toHaveAttribute('role', 'alert')

    await act(async () => responder(estado))
    expect(screen.getByText(frase)).toBeVisible()
    expect(screen.queryByText(CHEGADA)).toBeNull()
  })

  it.each(RESPOSTAS)('sem JavaScript, não volta com a resposta: %s', async (_, estado, frase) => {
    const chegada = await noServidor(await pagina())
    expect(chegada).toContain(CHEGADA)
    const chave = /name="\$ACTION_KEY" value="([^"]+)"/.exec(chegada)?.[1]
    expect(chave).toBeDefined()

    const resposta = await noServidor(await pagina(), [estado, chave!, 'entrar', 0])
    expect(resposta).toContain(frase)
    expect(resposta).not.toContain(CHEGADA)
  })
})
