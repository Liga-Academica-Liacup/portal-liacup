import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EstadoDaLista } from './EstadoDaLista'

/*
 * O padrão único dos estados de uma lista (change pagina-noticias, rodada 5, D1 a D7):
 * carregando, vazio, sem resultado e indisponível. Os textos daqui são de teste: quem usa
 * passa os próprios.
 */
describe('EstadoDaLista: os três estados com mensagem', () => {
  it.each(['vazio', 'sem-resultado', 'indisponivel'] as const)(
    '%s: título de nível 2, a frase de apoio, numa região status, e a borboleta escondida',
    (variante) => {
      const { container } = render(
        <EstadoDaLista variante={variante} titulo="Título curto." texto="Frase de apoio." />
      )
      const regiao = screen.getByRole('status')
      expect(within(regiao).getByRole('heading', { level: 2, name: 'Título curto.' })).toBeTruthy()
      expect(within(regiao).getByText('Frase de apoio.').tagName).toBe('P')
      expect(screen.queryByRole('alert')).toBeNull()
      const arte = container.querySelector('svg')
      expect(arte).not.toBeNull()
      expect(arte?.closest('[aria-hidden="true"]')).not.toBeNull()
      /* A arte vem antes do título, e nunca dentro dele. */
      expect(regiao.contains(arte)).toBe(false)
    }
  )

  it('o nível do título é 3 quando pedido (blocos da inicial, vitrine)', () => {
    render(<EstadoDaLista variante="vazio" titulo="Título." texto="Apoio." nivelDoTitulo={3} />)
    expect(screen.getByRole('heading', { level: 3, name: 'Título.' })).toBeTruthy()
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull()
  })

  it('as ações entram fora da região status, depois da mensagem', () => {
    render(
      <EstadoDaLista
        variante="sem-resultado"
        titulo="Título."
        texto="Apoio."
        acoes={<a href="/noticias">Ver todas</a>}
      />
    )
    const acao = screen.getByRole('link', { name: 'Ver todas' })
    expect(screen.getByRole('status').contains(acao)).toBe(false)
  })

  it('sem ações, nenhum bloco de ações vazio', () => {
    const { container } = render(<EstadoDaLista variante="vazio" titulo="T." texto="A." />)
    expect(container.querySelectorAll('a, button')).toHaveLength(0)
    expect(container.firstElementChild?.children).toHaveLength(2)
  })

  it('cada variante leva a própria classe, e nenhuma é caixa com borda', () => {
    const classes = (['vazio', 'sem-resultado', 'indisponivel'] as const).map((variante) => {
      const { container, unmount } = render(
        <EstadoDaLista variante={variante} titulo="T." texto="A." />
      )
      const classe = container.firstElementChild?.className ?? ''
      unmount()
      return classe
    })
    expect(new Set(classes).size).toBe(3)
    expect(CSS).not.toMatch(/border:\s*var\(--largura-borda\)|border-color/)
  })
})

describe('EstadoDaLista: a apresentação em painel, dentro de um bloco', () => {
  const abrir = (apresentacao?: 'pagina' | 'painel' | 'painel-no-escuro') => {
    const { container, unmount } = render(
      <EstadoDaLista
        variante="indisponivel"
        apresentacao={apresentacao}
        titulo="T."
        texto="A."
        nivelDoTitulo={3}
        acoes={<a href="/noticias">Ação</a>}
      />
    )
    const html = container.innerHTML
    unmount()
    return html
  }
  const semClasses = (html: string) => html.replace(/ class="[^"]*"/g, '')

  it('sem pedir, é a da página; o painel tem as mesmas partes, na mesma ordem', () => {
    expect(abrir()).toBe(abrir('pagina'))
    expect(abrir('painel')).not.toBe(abrir())
    expect(semClasses(abrir('painel'))).toBe(semClasses(abrir()))
    expect(semClasses(abrir('painel-no-escuro'))).toBe(semClasses(abrir()))
    expect(abrir('painel')).not.toContain('painelNoEscuro')
    expect(abrir('painel-no-escuro')).toContain('painelNoEscuro')
  })
})

describe('EstadoDaLista: carregando', () => {
  it('o aviso numa região status só para leitor de tela, e os fantasmas escondidos dele', () => {
    render(
      <EstadoDaLista variante="carregando" aviso="Carregando as notícias.">
        <div data-testid="fantasmas">fantasma</div>
      </EstadoDaLista>
    )
    const regiao = screen.getByRole('status')
    expect(regiao).toHaveTextContent(/^Carregando as notícias\.$/)
    expect(regiao.className).toContain('soParaLeitorDeTela')
    expect(screen.getByTestId('fantasmas').closest('[aria-hidden="true"]')).not.toBeNull()
    expect(screen.queryByRole('heading')).toBeNull()
  })
})

const CSS = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'EstadoDaLista.module.css'),
  'utf8'
)

describe('EstadoDaLista: o CSS', () => {
  it('o título em Caprasimo e a frase em Figtree, cada um com o próprio token', () => {
    expect(CSS).toMatch(/\.titulo \{[^}]*font-family:\s*var\(--font-heading\)/)
    expect(CSS).toMatch(/\.titulo \{[^}]*color:\s*var\(--color-accent-800\)/)
    expect(CSS).toMatch(/\.texto \{[^}]*color:\s*var\(--color-neutral-800\)/)
    expect(CSS).not.toMatch(/\.texto \{[^}]*font-family:\s*var\(--font-heading\)/)
  })

  it('o círculo da borboleta: lilás claro, e sálvia claro no indisponível', () => {
    expect(CSS).toMatch(/\.circulo \{[^}]*background:\s*var\(--color-accent-200\)/)
    expect(CSS).toMatch(/\.indisponivel \.circulo \{[^}]*background:\s*var\(--color-accent-2-100\)/)
  })

  it('o título equilibra as linhas, para a última palavra não ficar sozinha (rodada 6)', () => {
    expect(CSS).toMatch(/\.titulo \{[^}]*text-wrap:\s*balance/)
  })
})
