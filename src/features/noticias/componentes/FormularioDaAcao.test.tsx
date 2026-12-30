/*
 * O BOTÃO DE CADA AÇÃO (change publicar-noticias, D2 e D3), com as ações trocadas por falsas: o que elas
 * fazem está em ../acoes-da-situacao.test.ts. Sem JavaScript, o que vale é o HTML do servidor, conferido no
 * navegador.
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { redirect } from 'next/navigation'
import { Component, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as acoes from '../acoes-da-situacao'
import { AvisoDaFalha } from './AvisoDaFalha'
import { FormularioDaAcao } from './FormularioDaAcao'

vi.mock('../acoes-da-situacao', () => ({
  publicarNoticia: vi.fn(),
  tirarNoticiaDoAr: vi.fn(),
  arquivarNoticia: vi.fn(),
  restaurarNoticia: vi.fn(),
}))

const NOTICIA = {
  id: '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60',
  titulo: 'O título',
  versao: '2031-06-10T12:00:00.123456+00:00',
}
const QUATRO = [
  ['publicar', 'Publicar', 'publicarNoticia'],
  ['tirar-do-ar', 'Tirar do ar', 'tirarNoticiaDoAr'],
  ['arquivar', 'Arquivar', 'arquivarNoticia'],
  ['restaurar', 'Restaurar', 'restaurarNoticia'],
] as const
const FALHA = /^Não recebemos a confirmação\. Confira a situação da notícia/

const abrir = (acao: (typeof QUATRO)[number][0], forma: 'icone' | 'botao' = 'botao') =>
  render(
    <AvisoDaFalha>
      <FormularioDaAcao acao={acao} noticia={NOTICIA} forma={forma} />
    </AvisoDaFalha>
  )
const tocar = () => act(async () => void fireEvent.click(screen.getByRole('button')))

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
  for (const acao of Object.values(acoes)) vi.mocked(acao).mockReset()
})

describe.each(QUATRO)('%s', (acao, rotulo, funcao) => {
  it('chama a própria ação, e só ela, com o identificador e a versão da tela', async () => {
    abrir(acao)
    expect(screen.getByRole('button')).toHaveAccessibleName(rotulo)
    await tocar()
    const chamadas = Object.entries(acoes).map(([nome, f]) => [
      nome,
      vi.mocked(f).mock.calls.length,
    ])
    expect(chamadas.filter(([, vezes]) => vezes !== 0)).toEqual([[funcao, 1]])
    const [enviado] = vi.mocked(acoes[funcao]).mock.calls[0]!
    expect([...enviado]).toEqual([
      ['id', NOTICIA.id],
      ['versao', NOTICIA.versao],
    ])
  })

  it('em ícone, o nome diz também o título', () => {
    abrir(acao, 'icone')
    expect(screen.getByRole('button')).toHaveAccessibleName(`${rotulo}: O título`)
    expect(document.querySelector('svg')).toHaveAttribute('data-icone', acao)
  })
})

it('dois toques enviam uma vez, e o foco fica no botão', async () => {
  const { promise, resolve: terminar } = Promise.withResolvers<void>()
  vi.mocked(acoes.publicarNoticia).mockReturnValue(promise)
  abrir('publicar')
  screen.getByRole('button').focus()
  await tocar()
  await tocar()
  expect(acoes.publicarNoticia).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true')
  expect(screen.getByRole('button')).toHaveFocus()
  await act(async () => terminar())
  expect(screen.getByRole('button')).not.toHaveAttribute('aria-disabled')
})

it('sem internet: diz que não houve confirmação, o botão continua, e a segunda falha é anunciada de novo', async () => {
  vi.mocked(acoes.publicarNoticia).mockRejectedValue(new TypeError('Failed to fetch'))
  abrir('publicar')
  expect(screen.queryByRole('alert')).toBeNull()
  await tocar()
  const primeiro = screen.getByRole('alert')
  expect(primeiro).toHaveTextContent(FALHA)
  await tocar()
  expect(acoes.publicarNoticia).toHaveBeenCalledTimes(2)
  expect(screen.getByRole('alert')).toHaveTextContent(FALHA)
  expect(screen.getByRole('alert')).not.toBe(primeiro)
})

it('o desvio para a lista segue o caminho dele, e não vira aviso', async () => {
  class Desvio extends Component<{ children: ReactNode }> {
    override state = { digest: '' }
    static getDerivedStateFromError = ({ digest }: { digest: string }) => ({ digest })
    override render = () => this.state.digest || this.props.children
  }
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.mocked(acoes.publicarNoticia).mockImplementation(async () =>
    redirect('/noticias?aviso=publicada')
  )
  render(
    <Desvio>
      <AvisoDaFalha>
        <FormularioDaAcao acao="publicar" noticia={NOTICIA} forma="botao" />
      </AvisoDaFalha>
    </Desvio>
  )
  await tocar()
  expect(document.body).toHaveTextContent(/^NEXT_REDIRECT;.*\/noticias\?aviso=publicada;/)
  vi.restoreAllMocks()
})
