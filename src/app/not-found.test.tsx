/*
 * A PÁGINA DE NÃO ENCONTRADA, POR LADO (change painel-em-subdominio, D4; spec publicacao-do-site): no
 * endereço do painel, a mesma do site sem o cabeçalho, o menu e o rodapé dele.
 */
import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import PaginaNaoEncontrada, { generateMetadata } from './not-found'

let lado: Lado
vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('@/lib/utils/lado-do-pedido', () => ({ ladoDestePedido: async () => lado }))
/* O <Link> não escreve na página se carrega antes do toque: o falso conta o que recebeu. */
const recebidos: ComponentProps<'a'>[] = []
vi.mock('next/link', () => ({
  default: (props: ComponentProps<'a'>) => {
    recebidos.push(props)
    return <a href={props.href}>{props.children}</a>
  },
}))

beforeEach(() => {
  recebidos.length = 0
  vi.stubEnv('SITE_PUBLICADO', 'true')
  return () => vi.unstubAllEnvs()
})

const TEXTOS = ['Página não encontrada', /^Não encontramos o que você procurava\./]

describe('a página de não encontrada', () => {
  it('no painel, tem os mesmos textos e nenhum outro link', async () => {
    lado = 'painel'
    render(await PaginaNaoEncontrada())
    for (const texto of TEXTOS) expect(screen.getByText(texto)).toBeVisible()
    expect(screen.getAllByRole('heading')).toHaveLength(1)
    for (const papel of ['banner', 'navigation', 'contentinfo'])
      expect(screen.queryByRole(papel), papel).toBeNull()
    const links = screen.getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/'])
    expect(links[0]).toHaveTextContent('Voltar para a página inicial')
    expect(recebidos[0]).toHaveProperty('prefetch', false)
  })

  it.each(['site', 'junto'] as const)(
    'no lado %s, a moldura do site e o link de antes',
    async (qual) => {
      lado = qual
      render(await PaginaNaoEncontrada())
      for (const texto of TEXTOS) expect(screen.getByText(texto)).toBeVisible()
      for (const papel of ['banner', 'contentinfo']) expect(screen.getByRole(papel)).toBeVisible()
      expect(screen.getByRole('link', { name: 'Voltar para a página inicial' })).toBeVisible()
      const botao = recebidos.find(({ children }) => String(children).startsWith('Voltar'))
      expect(botao).toBeDefined()
      expect(botao).not.toHaveProperty('prefetch')
    }
  )

  it('o título da aba é o mesmo, e não cita lado nenhum', async () => {
    lado = 'painel'
    expect(await generateMetadata()).toMatchObject({
      title: { absolute: 'Página não encontrada · LIACUP' },
    })
  })
})
