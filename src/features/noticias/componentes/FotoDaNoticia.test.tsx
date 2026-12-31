/* A FOTO DE UMA NOTÍCIA (change imagem-das-noticias, D7 e D8): a foto, e a descrição no lugar dela. */
import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FotoDaNoticia } from './FotoDaNoticia'

const DESCRICAO = 'Estudantes conversam em roda.'
const foto = <FotoDaNoticia endereco="/noticias/foto/a" descricao={DESCRICAO} />
const css = readFileSync('src/features/noticias/componentes/FotoDaNoticia.module.css', 'utf8')
  .replace(/\/\*[^]*?\*\//g, '')
  .replace(/\s+/g, ' ')
const quadro = () => screen.getByRole('img').parentElement!

afterEach(() => void vi.restoreAllMocks())

describe('FotoDaNoticia', () => {
  it('a imagem diz a descrição ao leitor de tela, uma vez só', () => {
    render(foto)
    expect(screen.getByRole('img', { name: DESCRICAO })).toHaveAttribute('src', '/noticias/foto/a')
    expect(screen.getByText(DESCRICAO)).toHaveAttribute('aria-hidden', 'true')
  })

  it('só é pedida quando a pessoa chega perto, ou já, para a que aparece ao abrir a tela', () => {
    const { rerender } = render(foto)
    expect(screen.getByRole('img')).toHaveAttribute('loading', 'lazy')
    rerender(<FotoDaNoticia endereco="/a" descricao={DESCRICAO} carregar="ja" />)
    expect(screen.getByRole('img')).toHaveAttribute('loading', 'eager')
  })

  it('a descrição já vem do servidor, embaixo da imagem: aparece também sem JavaScript', () => {
    expect(renderToString(foto)).toMatch(new RegExp(`<span[^>]*>${DESCRICAO}</span><img `))
    /* Ela espera um segundo, para não piscar em toda visita, e então aparece sozinha. */
    expect(css).toMatch(
      /\.descricao \{[^}]*animation: esperar var\(--espera-da-descricao-da-foto\)/
    )
    expect(css).toMatch(/@keyframes esperar \{ from \{ visibility: hidden; \} \}/)
  })

  it('se a foto não carrega, some o desenho de imagem quebrada, e a descrição aparece na hora', () => {
    render(foto)
    fireEvent.error(screen.getByRole('img'))
    expect(quadro().className).toContain('falhou')
    expect(css).toMatch(/\.falhou \.descricao \{ animation: none; \}/)
    expect(css).toMatch(/\.falhou \.imagem \{ opacity: 0; \}/)
  })

  it('com a foto na tela, a descrição sai de baixo dela', () => {
    render(foto)
    fireEvent.load(screen.getByRole('img'))
    expect(quadro().className).toContain('chegou')
    expect(css).toMatch(/\.chegou \.descricao \{ display: none; \}/)
  })

  it.each([
    [0, 'falhou'],
    [1200, 'chegou'],
  ])('percebe a que terminou antes de o código rodar (largura %i)', (largura, situacao) => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(largura)
    render(foto)
    expect(quadro().className).toContain(situacao)
  })
})
