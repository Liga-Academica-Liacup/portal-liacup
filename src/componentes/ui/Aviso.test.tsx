import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Aviso } from './Aviso'

it('é anunciado, com o texto e o link que vier dentro', () => {
  render(
    <Aviso>
      Não salvou. <a href="/de-novo">Abrir de novo</a>
    </Aviso>
  )
  expect(screen.getByRole('alert')).toHaveTextContent('Não salvou. Abrir de novo')
  expect(screen.getByRole('link')).toHaveAttribute('href', '/de-novo')
})
