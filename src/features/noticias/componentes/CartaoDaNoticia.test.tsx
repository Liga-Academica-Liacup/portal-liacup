import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { NoticiaPublica } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import { variacaoDaIlustracao } from './IlustracaoDaNoticia'

const noticia = (extra: Partial<NoticiaPublica> = {}): NoticiaPublica => ({
  id: 'a',
  titulo: 'Liga abre inscrições para o Cine Paliativo',
  resumo: 'Sessão comentada seguida de roda de conversa.',
  foto: null,
  linkExterno: null,
  dataNoticia: '2026-08-10',
  categoria: 'liga',
  fonte: 'Diretoria de Comunicação',
  ...extra,
})

describe('CartaoDaNoticia', () => {
  it('com link externo, o título de nível 2 é o link, que abre em nova aba sem passar a origem', () => {
    render(<CartaoDaNoticia noticia={noticia({ linkExterno: 'https://example.com/a' })} />)
    const titulo = screen.getByRole('heading', { level: 2 })
    const link = within(titulo).getByRole('link', {
      name: 'Liga abre inscrições para o Cine Paliativo (abre em nova aba)',
    })
    expect(link).toHaveAttribute('href', 'https://example.com/a')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    const icone = link.querySelector('svg')
    expect(icone).toHaveAttribute('aria-hidden', 'true')
  })

  it('sem link externo, o título é texto, sem link e sem ícone', () => {
    render(<CartaoDaNoticia noticia={noticia()} />)
    const titulo = screen.getByRole('heading', {
      level: 2,
      name: 'Liga abre inscrições para o Cine Paliativo',
    })
    expect(within(titulo).queryByRole('link')).toBeNull()
    expect(titulo.querySelector('svg')).toBeNull()
  })

  it('mostra a etiqueta da categoria, o resumo e "data · fonte"', () => {
    render(<CartaoDaNoticia noticia={noticia({ categoria: 'paliativos' })} />)
    expect(screen.getByText('Paliativos no geral')).toBeInTheDocument()
    expect(screen.getByText('Sessão comentada seguida de roda de conversa.')).toBeInTheDocument()
    expect(screen.getByText('10 ago 2026 · Diretoria de Comunicação')).toBeInTheDocument()
  })

  it('sem fonte, só a data; sem resumo, sem parágrafo vazio; categoria desconhecida, sem etiqueta', () => {
    const { container } = render(
      <CartaoDaNoticia noticia={noticia({ fonte: null, resumo: null, categoria: null })} />
    )
    expect(screen.getByText('10 ago 2026')).toBeInTheDocument()
    expect(screen.queryByText('Notícias da liga')).toBeNull()
    expect(container.querySelectorAll('p')).toHaveLength(1)
  })

  it('é um artigo, e sem foto não tem imagem (Q6 (a))', () => {
    const { container } = render(<CartaoDaNoticia noticia={noticia({ foto: null })} />)
    expect(screen.getByRole('article')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })
})

/* A faixa da foto (change imagem-das-noticias, D8). O CSS se confere no texto dele, como logo abaixo. */
describe('CartaoDaNoticia: com foto', () => {
  const FOTO = { arquivo: 'a', descricao: 'Estudantes conversam em roda.' }
  const LINK = 'https://example.com/a'
  const comFoto = (extra: Partial<NoticiaPublica> = {}) => (
    <CartaoDaNoticia
      noticia={noticia({ foto: FOTO, linkExterno: LINK, ...extra })}
      enderecoDaFoto="/noticias/foto/a"
    />
  )

  it('a foto vem antes do texto, com a descrição, e só é pedida quando a pessoa chega perto', () => {
    render(comFoto())
    const imagem = screen.getByRole('img', { name: FOTO.descricao })
    expect(imagem).toHaveAttribute('src', '/noticias/foto/a')
    expect(imagem).toHaveAttribute('loading', 'lazy')
    expect(screen.getByRole('article').firstElementChild).toContainElement(imagem)
  })

  it('o lugar dela está reservado: 180 px, ou 16 por 10 no celular, sem margem', () => {
    const faixa = regra('.foto')
    expect(faixa).toMatch(/height:\s*var\(--altura-da-foto-da-noticia\)/)
    expect(faixa).toMatch(/margin:\s*calc\(\(var\(--space-2\) \+ var\(--space-3\)\) \* -1\)/)
    expect(regra('.foto', blocoDaMidia('(max-width:'))).toMatch(
      /aspect-ratio:\s*var\(--proporcao-da-foto-da-noticia-celular\)/
    )
    const tokens = readFileSync('src/estilos/tokens.css', 'utf8')
    expect(tokens).toMatch(/--altura-da-foto-da-noticia: 180\s?px;/)
    expect(tokens).toMatch(/--proporcao-da-foto-da-noticia-celular: 16 \/ 10;/)
  })

  it('a foto que não carrega não muda nada de lugar: o que está em volta dela é o mesmo', () => {
    render(comFoto())
    const faixa = screen.getByRole('article').firstElementChild!
    const antes = faixa.cloneNode()
    fireEvent.error(screen.getByRole('img'))
    expect(faixa.cloneNode()).toEqual(antes)
    expect(within(faixa as HTMLElement).getByText(FOTO.descricao)).toBeInTheDocument()
  })

  it('o link do título cobre também a foto: ela vem antes dele e não sobe de camada', () => {
    render(comFoto())
    const link = within(screen.getByRole('article')).getByRole('link')
    const depois = screen.getByRole('img').compareDocumentPosition(link)
    expect(depois & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const daFoto = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'FotoDaNoticia.module.css'),
      'utf8'
    )
    expect(regra('.link::after')).toMatch(/inset:\s*0/)
    expect(CSS + daFoto).not.toMatch(/z-index/)
    /* Um pai posicionado prenderia a camada do link ao título. */
    for (const seletor of ['.titulo', '.link']) expect(regra(seletor)).not.toMatch(/position:/)
  })

  /* Emenda 1 (Gabriel, 30/12/2026): antes, sem faixa, sobrava um vão antes da data. */
  it.each([
    ['sem foto', { foto: null }, '/noticias/foto/a'],
    ['sem o endereço dela', { foto: FOTO }, null],
  ])(
    '%s, uma ilustração no lugar dela, sem texto, e fora do leitor de tela',
    (_, extra, endereco) => {
      const { container: antes } = render(<CartaoDaNoticia noticia={noticia()} />)
      const { container } = render(
        <CartaoDaNoticia noticia={noticia(extra)} enderecoDaFoto={endereco} />
      )
      expect(container.innerHTML).toBe(antes.innerHTML)
      expect(container.querySelector('img')).toBeNull()
      const cartao = container.querySelector('article')!
      expect(cartao.children).toHaveLength(5)
      const faixa = cartao.firstElementChild!
      expect(faixa).toHaveAttribute('aria-hidden', 'true')
      expect(faixa.textContent).toBe('')
      expect(faixa.children).toHaveLength(1)
      const formas = [...faixa.firstElementChild!.children]
      expect(formas.map(({ tagName }) => tagName)).toEqual(['circle', 'path', 'path'])
      expect(faixa.firstElementChild).toHaveAttribute('focusable', 'false')
      expect(faixa.querySelector('[id]'), 'um id se repetiria na página').toBeNull()
      expect(faixa.className).toMatch(/foto.*semFoto/)
    }
  )

  it('a ilustração só tem cores da liga, e só aparece onde os cartões ficam lado a lado', () => {
    expect(regra('.semFoto', blocoDaMidia('(max-width:'))).toMatch(/display:\s*none/)
    expect(CSS.slice(0, CSS.indexOf('@media'))).not.toMatch(/\.semFoto \{/)
    const css = readFileSync(
      'src/features/noticias/componentes/IlustracaoDaNoticia.module.css',
      'utf8'
    )
    for (const classe of ['.lilas', '.salvia', '.areia']) {
      const cores = regra(classe, css).match(/--[\w-]+: .+;/g) ?? []
      expect(cores, classe).toHaveLength(5)
      for (const cor of cores)
        expect(cor).toMatch(/: var\(--color-(accent|accent-2|neutral)-\d00\);$/)
    }
    expect(css).toMatch(/linear-gradient\(160deg, var\(--ceu-de-cima\), var\(--ceu-de-baixo\)\)/)
  })

  it('três ilustrações se alternam: nunca a mesma em duas notícias seguidas, nem na de cima, em três colunas', () => {
    const doze = Array.from({ length: 12 }, (_, posicao) => variacaoDaIlustracao(posicao))
    expect(new Set(doze).size).toBe(3)
    doze.forEach((variacao, i) => {
      if (i >= 1) expect(variacao).not.toBe(doze[i - 1])
      if (i >= 3) expect(variacao).not.toBe(doze[i - 3])
    })
    const desenhos = [0, 1, 2].map((posicao) => {
      const { container } = render(<CartaoDaNoticia noticia={noticia()} posicao={posicao} />)
      return container.querySelector('article > div > svg')!.outerHTML
    })
    expect(new Set(desenhos).size).toBe(3)
  })
})

/*
 * Rodada 4 (Q8, Gabriel): o cartão inteiro clicável pelo link do título estendido, o
 * movimento do protótipo no hover e o mesmo destaque no foco de teclado. O CSS não roda no
 * jsdom, então as regras se conferem no texto do CSS Module, ao lado do DOM.
 */
const CSS = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'CartaoDaNoticia.module.css'),
  'utf8'
)

function regra(seletor: string, dentro = CSS): string {
  const inicio = dentro.indexOf(`${seletor} {`)
  if (inicio < 0) return ''
  return dentro.slice(inicio, dentro.indexOf('}', inicio) + 1)
}

function blocoDaMidia(consulta: string): string {
  const inicio = CSS.indexOf(`@media ${consulta}`)
  if (inicio < 0) return ''
  let profundidade = 0
  for (let i = CSS.indexOf('{', inicio); i < CSS.length; i += 1) {
    if (CSS[i] === '{') profundidade += 1
    if (CSS[i] === '}') profundidade -= 1
    if (profundidade === 0) return CSS.slice(inicio, i + 1)
  }
  return ''
}

describe('CartaoDaNoticia: o cartão inteiro clicável (Q8)', () => {
  it('com link, o link do título é o único elemento interativo, e o cartão leva a variante com destino', () => {
    render(<CartaoDaNoticia noticia={noticia({ linkExterno: 'https://example.com/a' })} />)
    const cartao = screen.getByRole('article')
    expect(cartao.className).toContain('comDestino')
    expect(cartao.querySelectorAll('a, button, input, select, textarea, [tabindex]')).toHaveLength(
      1
    )
    expect(within(cartao).getByRole('link').className).toContain('link')
  })

  it('sem link, o cartão não leva a variante com destino nem nenhum elemento interativo', () => {
    render(<CartaoDaNoticia noticia={noticia()} />)
    const cartao = screen.getByRole('article')
    expect(cartao.className).not.toContain('comDestino')
    expect(cartao.querySelectorAll('a, button, input, select, textarea, [tabindex]')).toHaveLength(
      0
    )
  })

  it('o link se estende sobre o cartão: o artigo é a referência e o ::after do link o cobre inteiro', () => {
    expect(regra('.cartao')).toMatch(/position:\s*relative/)
    const camada = regra('.link::after')
    expect(camada).toMatch(/position:\s*absolute/)
    expect(camada).toMatch(/inset:\s*0/)
    expect(camada).toMatch(/content:\s*''/)
    expect(camada).toMatch(/border-radius:\s*var\(--radius-xl\)/)
    /* Só o link tem a camada: o cartão sem destino não tem ::after nenhum. */
    expect(CSS.match(/::after/g)).toHaveLength(2)
    expect(CSS).not.toMatch(/\.cartao::after|\.titulo::after/)
  })

  it('o anel de foco vai para a camada do link, em volta do cartão inteiro, e não fica no título', () => {
    expect(regra('.link:focus-visible')).toMatch(/outline:\s*none/)
    const anel = regra('.link:focus-visible::after')
    expect(anel).toMatch(/outline:\s*var\(--focus-ring-width\) solid var\(--color-accent-700\)/)
    expect(anel).toMatch(/outline-offset:\s*var\(--focus-ring-offset\)/)
  })

  it('o movimento do protótipo, por token, só no cartão com destino: no hover e no foco de teclado', () => {
    expect(regra('.comDestino')).toMatch(
      /transition:\s*transform var\(--duracao-destaque-do-cartao\) var\(--curva-destaque-do-cartao\),\s*box-shadow var\(--duracao-destaque-do-cartao\) var\(--curva-destaque-do-cartao\)/
    )
    const destaque =
      /translateY\(var\(--elevacao-destaque-do-cartao\)\)[\s\S]*box-shadow:\s*var\(--shadow-lg\)/
    expect(blocoDaMidia('(hover: hover)')).toMatch(/\.comDestino:has\(\.link:hover\)\s*\{/)
    expect(regra('.comDestino:has(.link:hover)', blocoDaMidia('(hover: hover)'))).toMatch(destaque)
    expect(regra('.comDestino:has(.link:focus-visible)')).toMatch(destaque)
  })

  it('com movimento reduzido, sem transform nem transição; a sombra fica', () => {
    const reduzido = blocoDaMidia('(prefers-reduced-motion: reduce)')
    expect(reduzido).toMatch(/transition:\s*none/)
    expect(reduzido).toMatch(/transform:\s*none/)
    expect(reduzido).not.toMatch(/box-shadow:\s*none/)
  })
})

/*
 * Rodada 5 (pedidos do Gabriel de 21/12/2026 14:04; nota de design D9 e D10): o "aspecto
 * de ativado" no mouse, no foco e pressionado, e mais espaço antes de "data · fonte".
 */
const DESTAQUES = [
  ['mouse', '.comDestino:has(.link:hover)', () => blocoDaMidia('(hover: hover)')],
  ['foco', '.comDestino:has(.link:focus-visible)', () => CSS],
  ['pressionado', '.comDestino:has(.link:active)', () => CSS],
] as const

describe('CartaoDaNoticia: o destaque do cartão com destino (rodada 5)', () => {
  it.each(DESTAQUES)(
    'no %s: sobe, a sombra grande, o fundo mais claro e o texto de apoio mais escuro',
    (_estado, seletor, dentro) => {
      const bloco = regra(seletor, dentro())
      expect(bloco).toMatch(/transform:\s*translateY\(var\(--elevacao-destaque-do-cartao\)\)/)
      expect(bloco).toMatch(/box-shadow:\s*var\(--shadow-lg\)/)
      expect(bloco).toMatch(/background:\s*var\(--color-fundo-do-cartao-em-destaque\)/)
      expect(bloco).toMatch(/--cor-do-texto-de-apoio:\s*var\(--color-neutral-800\)/)
    }
  )

  it('parado, o resumo e "data · fonte" ficam no --color-neutral-700, pela mesma variável', () => {
    expect(regra('.cartao')).toMatch(/--cor-do-texto-de-apoio:\s*var\(--color-neutral-700\)/)
    expect(regra('.resumo')).toMatch(/color:\s*var\(--cor-do-texto-de-apoio\)/)
    expect(regra('.data')).toMatch(/color:\s*var\(--cor-do-texto-de-apoio\)/)
  })

  it('o título não ganha sublinhado em estado nenhum, e a espessura da fonte não muda', () => {
    expect(CSS).not.toMatch(/text-decoration:\s*underline/)
    expect(CSS).not.toMatch(/font-weight:(?!\s*var\(--font-heading-weight\))/)
  })

  it('pressionado, o título fica no --color-accent-700', () => {
    expect(regra('.link:active')).toMatch(/color:\s*var\(--color-accent-700\)/)
  })

  it('o fundo e a sombra mudam com a mesma transição do movimento', () => {
    expect(regra('.comDestino')).toMatch(
      /background-color var\(--duracao-destaque-do-cartao\) var\(--curva-destaque-do-cartao\)/
    )
  })

  it('com movimento reduzido, só o subir sai: nenhum fundo nem cor desfeitos', () => {
    const reduzido = blocoDaMidia('(prefers-reduced-motion: reduce)')
    expect(reduzido).toMatch(/\.comDestino:has\(\.link:active\)/)
    expect(reduzido).not.toMatch(/background|--cor-do-texto-de-apoio/)
  })

  it('"data · fonte" tem uma margem acima, no degrau --space-2, nos dois tipos de cartão', () => {
    expect(regra('.data')).toMatch(/margin:\s*var\(--space-2\) 0 0/)
    expect(CSS).not.toMatch(/\.comDestino \.data|\.comDestino .*\.data \{/)
  })
})
