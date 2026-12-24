/*
 * AS DUAS PÁGINAS DO PAINEL (change entrar-no-painel, D3 e D8), com a guarda trocada por uma falsa:
 * o que ela confere tem o próprio teste (src/lib/supabase/sessao.test.ts).
 */
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { exigirPainelNoAr, exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { TODAS_AS_PAGINAS } from '@/lib/utils/paginas-publicas'
import LayoutDoPainel, { metadata as metadadosDaMoldura } from './layout'
import FalhaDaEntrada from './painel/entrar/error'
import PaginaDeEntrada, { metadata as metadadosDaEntrada } from './painel/entrar/page'
import PaginaDoPainel, { metadata as metadadosDoPainel } from './painel/page'

vi.mock('@/lib/supabase/guarda-do-painel', () => ({
  exigirPainelNoAr: vi.fn(),
  exigirPapelDaDiretoria: vi.fn(),
}))
vi.mock('@/features/entrada/acoes', () => ({ entrar: vi.fn(), sair: vi.fn() }))

const RECUSA = new Error('a guarda interrompeu o pedido')
const EMAIL = 'ana@example.com'

beforeEach(() => {
  vi.mocked(exigirPainelNoAr).mockReset().mockResolvedValue()
  vi.mocked(exigirPapelDaDiretoria)
    .mockReset()
    .mockResolvedValue({ id: 'id-ana', email: EMAIL, papel: 'editor' })
})

describe('a guarda', () => {
  it('interrompe a página de entrada com o painel fora do ar', async () => {
    vi.mocked(exigirPainelNoAr).mockRejectedValue(RECUSA)
    await expect(PaginaDeEntrada()).rejects.toBe(RECUSA)
  })

  it('interrompe a página do painel para quem não pode', async () => {
    vi.mocked(exigirPapelDaDiretoria).mockRejectedValue(RECUSA)
    await expect(PaginaDoPainel()).rejects.toBe(RECUSA)
  })

  it('a entrada não pergunta quem pede: ela nunca leva sozinha ao painel', async () => {
    await PaginaDeEntrada()
    expect(exigirPapelDaDiretoria).not.toHaveBeenCalled()
  })
})

describe('/painel/entrar', () => {
  it('mostra o título, o formulário e a volta ao site, sem a moldura do site', async () => {
    render(<LayoutDoPainel>{await PaginaDeEntrada()}</LayoutDoPainel>)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Painel LIACUP')
    expect(screen.getByText('Acesso restrito à diretoria')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Entrar no painel' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Voltar ao site' })).toHaveAttribute('href', '/')
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.queryByRole('contentinfo')).toBeNull()
  })

  it('se o envio não chega ao servidor, diz isso e leva o foco ao link que recarrega', () => {
    render(<FalhaDaEntrada />)
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível entrar agora.')
    const link = screen.getByRole('link', { name: 'Entrar no painel' })
    expect(link).toHaveAttribute('href', '/painel/entrar')
    expect(link).toHaveFocus()
  })
})

describe('/painel', () => {
  it('mostra de quem é a conta e o botão de sair, dentro de um formulário', async () => {
    render(await PaginaDoPainel())
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Painel LIACUP')
    expect(screen.getByText(/^Você entrou como/)).toHaveTextContent(`Você entrou como ${EMAIL}`)
    const sair = screen.getByRole('button', { name: 'Sair' })
    expect(sair).toHaveAttribute('type', 'submit')
    expect(sair.closest('form')).not.toBeNull()
  })
})

describe('fora do buscador e do menu', () => {
  it('a moldura proíbe a indexação, e nenhuma das duas páginas a libera', () => {
    expect(metadadosDaMoldura.robots).toEqual({ index: false, follow: false })
    for (const metadados of [metadadosDaEntrada, metadadosDoPainel])
      expect(Object.keys(metadados)).toEqual(['title'])
    expect(metadadosDaEntrada.title).not.toBe(metadadosDoPainel.title)
  })

  it('nenhum endereço do painel está na lista de páginas públicas', () => {
    expect(TODAS_AS_PAGINAS.length).toBeGreaterThan(0)
    expect(TODAS_AS_PAGINAS.filter(({ endereco }) => endereco.startsWith('/painel'))).toEqual([])
  })
})
