import { afterAll, describe, expect, it } from 'vitest'
import { enderecoDeQuemVisita } from './endereco-de-quem-visita'

/* O endereço que entra no limite de tentativas (change entrar-no-painel, D5). */
const com = (valor: string, nome = 'x-vercel-forwarded-for') =>
  enderecoDeQuemVisita(new Headers({ [nome]: valor }))
let conferidos = 0

describe('enderecoDeQuemVisita', () => {
  it.each([
    ['203.0.113.7', '203.0.113.7'],
    [' 203.0.113.7 ', '203.0.113.7'],
    ['::ffff:203.0.113.7', '203.0.113.7'],
    ['::ffff:cb00:7107', '203.0.113.7'],
    ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2::/64'],
    ['2001:0DB8:0001:0002::9', '2001:db8:1:2::/64'],
    ['2001:db8::1', '2001:db8:0:0::/64'],
    ['2001:db8:1:3::9', '2001:db8:1:3::/64'],
    ['::1', '0:0:0:0::/64'],
  ])('%s conta como %s', (valor, esperado) => {
    expect(com(valor)).toBe(esperado)
    conferidos += 1
  })

  it.each([
    '',
    'texto',
    '203.0.113.7, 198.51.100.1',
    '999.1.1.1',
    '203.0.113.7:443',
    'fe80::1%eth0',
  ])('o que não é um endereço só (%j) conta como o visitante sem endereço', (valor) => {
    expect(com(valor)).toBe('sem-endereco')
    conferidos += 1
  })

  it.each(['x-forwarded-for', 'x-real-ip', 'forwarded', 'cf-connecting-ip', 'x-client-ip'])(
    'RP-12: %s, que o visitante pode escrever, não é lido',
    (nome) => {
      expect(com('203.0.113.7', nome)).toBe('sem-endereco')
      conferidos += 1
    }
  )

  afterAll(() => {
    process.stdout.write(`Endereço de quem visita: ${conferidos} casos conferidos\n`)
  })
})
