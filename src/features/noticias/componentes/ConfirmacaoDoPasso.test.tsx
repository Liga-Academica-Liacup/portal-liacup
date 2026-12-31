/* A CONFIRMAÇÃO DE PUBLICAR, TIRAR DO AR E ARQUIVAR (change publicar-noticias, D3), em cada situação. */
import { readFileSync } from 'node:fs'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import type { PassoComConfirmacao } from '@/lib/utils/painel-publicado'
import type { NoticiaPublica, SituacaoDaNoticia } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import { ConfirmacaoDoPasso } from './ConfirmacaoDoPasso'

vi.mock('../acoes-da-situacao', () => ({
  publicarNoticia: vi.fn(),
  tirarNoticiaDoAr: vi.fn(),
  arquivarNoticia: vi.fn(),
  restaurarNoticia: vi.fn(),
}))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const CARTAO: NoticiaPublica = {
  id: ID,
  titulo: 'Um título de notícia',
  resumo: 'O resumo dela',
  foto: null,
  linkExterno: 'https://example.com/materia',
  dataNoticia: '2031-06-10',
  categoria: 'paliativos',
  fonte: 'Um setor',
}
const abrir = (
  passo: PassoComConfirmacao,
  situacao: SituacaoDaNoticia,
  { lado = 'painel' as Lado, foto = CARTAO.foto } = {}
) =>
  render(
    <ConfirmacaoDoPasso
      passo={passo}
      lado={lado}
      enderecoDaLista="/noticias"
      leitura={{
        situacao: 'encontrada',
        cartao: { ...CARTAO, foto },
        noticia: {
          id: ID,
          situacao,
          versao: VERSAO,
          valores: {
            titulo: CARTAO.titulo,
            categoria: 'paliativos',
            resumo: 'O resumo dela',
            fonte: 'Um setor',
            data_noticia: '2031-06-10',
            link_externo: 'https://example.com/materia',
          },
        },
      }}
    />
  )

const PUBLICAR =
  'Ela passa a aparecer no site, para qualquer pessoa, como neste cartão. Depois, dá para tirar do ar.'
const TIRAR =
  'Ela sai do site e volta a ser rascunho. Quem está com a página aberta ainda a vê até recarregar, e cópias já feitas, como as de buscadores, não mudam.'
const ARQUIVAR_NO_AR =
  'Ela sai do site e fica guardada nas arquivadas. Quem está com a página aberta ainda a vê até recarregar. Dá para restaurar, e ela volta como rascunho.'
const ARQUIVAR = 'Ela fica guardada nas arquivadas. Dá para restaurar, e ela volta como rascunho.'

describe.each([
  ['publicar', 'rascunho', 'Você vai publicar', PUBLICAR, 'Publicar'],
  ['tirar-do-ar', 'publicada', 'Você vai tirar do ar', TIRAR, 'Tirar do ar'],
  ['arquivar', 'publicada', 'Você vai arquivar', ARQUIVAR_NO_AR, 'Arquivar'],
  ['arquivar', 'rascunho', 'Você vai arquivar', ARQUIVAR, 'Arquivar'],
] as const)('%s, de %s', (passo, situacao, voceVai, efeito, botao) => {
  it('na ordem: o título em negrito, o efeito, o cartão, "Cancelar" e o botão', () => {
    const { container } = abrir(passo, situacao)
    const frase = screen.getByText(voceVai, { exact: false, selector: 'p' })
    expect(frase).toHaveTextContent(`${voceVai} ${CARTAO.titulo}`)
    expect(frase.querySelector('strong')).toHaveTextContent(CARTAO.titulo)
    const partes = [
      frase,
      screen.getByText(efeito),
      screen.getByRole('article'),
      screen.getByRole('link', { name: 'Cancelar' }),
      screen.getByRole('button', { name: botao }),
    ]
    const naTela = [...container.querySelectorAll('*')]
    const lugares = partes.map((parte) => naTela.indexOf(parte))
    expect(lugares).toEqual([...lugares].sort((a, b) => a - b))
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('"Cancelar" é um link para a lista, e o botão leva a versão que esta tela leu', () => {
    abrir(passo, situacao)
    expect(screen.getByRole('link', { name: 'Cancelar' })).toHaveAttribute('href', '/noticias')
    const formulario = screen.getByRole('button').closest('form')!
    expect([...new FormData(formulario)]).toEqual([
      ['id', ID],
      ['versao', VERSAO],
    ])
  })
})

it('até 480 px, os botões vão um embaixo do outro, na largura toda e na ordem do código', () => {
  const css = readFileSync(
    'src/features/noticias/componentes/ConfirmacaoDoPasso.module.css',
    'utf8'
  )
    .replace(/\/\*[^]*?\*\//g, '')
    .replace(/\s+/g, ' ')
  const [, noCelular = ''] = css.split('@media (max-width: 480px) {')
  expect(noCelular).toMatch(/\.botoes \{ flex-direction: column; \}/)
  /* O botão está dentro do formulário, que sozinho não o estica. */
  expect(noCelular).toMatch(/\.botoes > form \{ display: grid; \}/)
  /* A ordem que se vê é a do teclado e do leitor de tela. */
  expect(css).not.toMatch(/reverse|\border:/)
})

it('o cartão é o mesmo do site, marca por marca, com o link em nova aba', () => {
  const noSite = render(<CartaoDaNoticia noticia={CARTAO} />)
  const doSite = noSite.container.innerHTML
  noSite.unmount()
  abrir('publicar', 'rascunho')
  expect(screen.getByRole('article').outerHTML).toBe(doSite)
  const link = screen.getByRole('link', { name: `${CARTAO.titulo} (abre em nova aba)` })
  expect(link).toHaveAttribute('href', 'https://example.com/materia')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
})

it.each([
  ['publicar', 'publicada', 'Publicada'],
  ['publicar', 'arquivada', 'Arquivada'],
  ['tirar-do-ar', 'rascunho', 'Rascunho'],
  ['tirar-do-ar', 'arquivada', 'Arquivada'],
  ['arquivar', 'arquivada', 'Arquivada'],
] as const)(
  '%s não vale de %s: a situação de agora e só a volta à lista',
  (passo, situacao, rotulo) => {
    const { container } = abrir(passo, situacao)
    expect(container).toHaveTextContent(
      `Este passo não vale para ela agora. A situação desta notícia é: ${rotulo}`
    )
    expect(container.querySelector('form, button, article')).toBeNull()
    const links = screen.getAllByRole('link')
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Voltar à lista', '/noticias'],
    ])
  }
)

/* A do site não abre a foto de um rascunho (change imagem-das-noticias, D8). */
it.each([
  ['painel', '/noticias/foto/a'],
  ['junto', '/painel/noticias/foto/a'],
] as const)('a foto vem pela porta do painel (%s), e já ao abrir a tela', (lado, endereco) => {
  abrir('publicar', 'rascunho', { lado, foto: { arquivo: 'a', descricao: 'Uma roda.' } })
  const imagem = screen.getByRole('img', { name: 'Uma roda.' })
  expect(imagem).toHaveAttribute('src', endereco)
  expect(imagem).toHaveAttribute('loading', 'eager')
})
