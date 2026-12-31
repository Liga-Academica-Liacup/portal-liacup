/*
 * A MOLDURA DO PAINEL E O MENU DELA (change painel-de-noticias, D2). Abrir o menu de verdade, sem JavaScript, é do
 * navegador: o jsdom não tem `popover`. Aqui se confere o que o HTML do servidor já traz, que é tudo de
 * que o navegador precisa, e o que o JavaScript acrescenta, com o evento que ele mandaria.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MenuDoPainel } from './MenuDoPainel'
import { MolduraDoPainel } from './MolduraDoPainel'

/* No computador, o CSS deixa o menu à vista, mesmo sem ninguém o abrir. O jsdom não lê o
   .module.css; a repetição só dá mais peso que a regra dele, que esconde. */
const comoNoComputador = document.createElement('style')
comoNoComputador.textContent = 'header[popover][popover][popover][popover] { display: flex }'
document.head.append(comoNoComputador)

const TELA = (
  <MolduraDoPainel
    menu={
      <MenuDoPainel
        conta="ana@example.com"
        destinos={[
          { rotulo: 'Um', endereco: '/um', atual: false },
          { rotulo: 'Dois', endereco: '/dois', atual: true },
        ]}
        voltaAoSite={{ rotulo: 'Voltar', endereco: 'https://example.com', foraDaqui: true }}
        sair={<button type="submit">Sair</button>}
        textos={{ marca: 'LIACUP', lugar: 'Painel', fecharMenu: 'Fechar' }}
      />
    }
    abrirMenu="Abrir"
    titulo="O título"
    subtitulo="O subtítulo"
    acoes={<a href="/novo">Novo</a>}
  >
    <p>O conteúdo</p>
  </MolduraDoPainel>
)

describe('o que a moldura mostra', () => {
  it('o "·" do título tem a letra escrita à parte, e o nome lido não muda', () => {
    render(<MolduraDoPainel {...TELA.props} titulo="Novo · Notícias" />)
    const titulo = screen.getByRole('heading', { level: 1, name: 'Novo · Notícias' })
    expect([...titulo.children].map((parte) => parte.textContent)).toEqual(['·'])
  })

  it('um <main> só, com um <h1> só, as ações e o conteúdo, e o menu fora dele', () => {
    render(TELA)
    const principal = within(screen.getByRole('main'))
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(principal.getByRole('heading', { level: 1 })).toHaveTextContent('O título')
    expect(principal.getByText('O subtítulo')).toBeVisible()
    expect(principal.getByRole('link', { name: 'Novo' })).toBeVisible()
    expect(principal.getByText('O conteúdo')).toBeVisible()
    expect(principal.queryByRole('navigation')).toBeNull()
  })

  it('o menu tem os destinos, a conta, a volta ao site e o sair, com o atual marcado', () => {
    render(TELA)
    const menu = within(screen.getByRole('banner'))
    expect(menu.getAllByRole('link').map((a) => a.textContent)).toEqual(['Um', 'Dois', 'Voltar'])
    expect(menu.getByRole('link', { name: 'Dois' })).toHaveAttribute('aria-current', 'page')
    expect(menu.getByRole('link', { name: 'Um' })).not.toHaveAttribute('aria-current')
    expect(menu.getByText('ana@example.com')).toBeVisible()
    expect(menu.getByRole('button', { name: 'Sair' })).toBeVisible()
  })
})

describe('o menu sem JavaScript', () => {
  it('no HTML do servidor, um botão mostra o trecho do menu, e outro, dentro dele, o esconde', () => {
    document.body.innerHTML = renderToString(TELA)
    const menu = document.querySelector('header')
    expect(menu).toHaveAttribute('popover', 'auto')
    expect(menu?.id).toBeTruthy()
    const abrir = screen.getByRole('button', { name: 'Abrir' })
    expect(abrir).toHaveAttribute('popovertarget', menu?.id)
    expect(abrir).not.toHaveAttribute('popovertargetaction')
    expect(menu).not.toContainElement(abrir)
    const fechar = screen.getByRole('button', { name: 'Fechar' })
    expect(menu).toContainElement(fechar)
    expect(fechar).toHaveAttribute('popovertarget', menu?.id)
    expect(fechar).toHaveAttribute('popovertargetaction', 'hide')
    document.body.innerHTML = ''
  })
})

describe('o que o JavaScript acrescenta ao menu', () => {
  const menu = () => screen.getByRole('banner')
  const botao = (name: string) => screen.getByRole('button', { name })
  const trocar = (newState: 'open' | 'closed') =>
    act(() => void menu().dispatchEvent(Object.assign(new Event('toggle'), { newState })))
  const esconder = vi.fn(() => trocar('closed'))
  let visivel = true

  beforeEach(() => {
    esconder.mockClear()
    visivel = true
    render(TELA)
    Object.assign(menu(), { hidePopover: esconder })
    Object.assign(botao('Abrir'), { checkVisibility: () => visivel })
  })

  it('ao abrir, o foco vai ao primeiro controle; ao fechar, volta ao botão que abriu', () => {
    trocar('open')
    expect(botao('Fechar')).toHaveFocus()
    trocar('closed')
    expect(botao('Abrir')).toHaveFocus()
  })

  it('o Tab dá a volta, nos dois sentidos', () => {
    trocar('open')
    fireEvent.keyDown(botao('Fechar'), { key: 'Tab', shiftKey: true })
    expect(botao('Sair')).toHaveFocus()
    fireEvent.keyDown(botao('Sair'), { key: 'Tab' })
    expect(botao('Fechar')).toHaveFocus()
  })

  it('fecha ao escolher um destino e ao tocar fora, e não ao tocar no próprio menu', () => {
    trocar('open')
    fireEvent.click(screen.getByText('ana@example.com'))
    expect(esconder).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link', { name: 'Dois' }))
    expect(esconder).toHaveBeenCalledTimes(1)
    trocar('open')
    fireEvent.click(screen.getByText('O conteúdo'))
    expect(esconder).toHaveBeenCalledTimes(2)
  })

  it('fecha quando a janela cresce e o botão some, e não antes', () => {
    trocar('open')
    fireEvent(window, new Event('resize'))
    expect(esconder).not.toHaveBeenCalled()
    visivel = false
    fireEvent(window, new Event('resize'))
    expect(esconder).toHaveBeenCalledTimes(1)
  })

  it('fechado, não faz nada: no computador o menu está sempre à vista', () => {
    fireEvent.click(screen.getByRole('link', { name: 'Dois' }))
    fireEvent.click(screen.getByText('O conteúdo'))
    fireEvent(window, new Event('resize'))
    expect(esconder).not.toHaveBeenCalled()
  })
})
