'use client'

/*
 * POR QUAL ENDEREÇO A PESSOA CHEGOU AO PAINEL, para os links dos componentes de cliente e dos
 * error.tsx (change enderecos-do-painel, D3).
 *
 * Quem sabe é o servidor: o layout.tsx do painel lê o lado do pedido e o põe aqui. O navegador não
 * pode descobri-lo pelo caminho: em painel.liacup.com.br, a página de `/entrar` é `/painel/entrar`
 * por dentro. Em cada link: `enderecosDoPainel(useLadoDoPainel()).entrada`.
 *
 * SÓ O PAINEL IMPORTA ESTE ARQUIVO: as páginas públicas não ganham nada com ele.
 */
import { createContext, useContext, type ReactNode } from 'react'
/* Só o tipo: aquele arquivo lê o pedido no servidor, e este vai ao navegador. */
import type { Lado } from './lado-do-pedido'

/* Sem o layout em volta, vale o endereço de produção: a prévia é o caso especial. */
const Contexto = createContext<Lado>('painel')

export function LadoDoPainel({ lado, children }: { lado: Lado; children: ReactNode }) {
  return <Contexto value={lado}>{children}</Contexto>
}

export const useLadoDoPainel = (): Lado => useContext(Contexto)
