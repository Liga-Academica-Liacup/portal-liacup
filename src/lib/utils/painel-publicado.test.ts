import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import {
  ehAEntradaDoPainel,
  ehDaRecuperacao,
  painelNoAr,
  painelPublicado,
} from './painel-publicado'

/*
 * O interruptor do painel (change entrar-no-painel, D1; spec publicacao-do-site, cenário "Valores
 * parecidos não ligam o painel"). Os endereços são conferidos em src/proxy.test.ts.
 */
const NAO_LIGAM: ReadonlyArray<{ nome: string; valor: string | undefined }> = [
  { nome: 'ausente', valor: undefined },
  { nome: 'vazio', valor: '' },
  { nome: 'TRUE', valor: 'TRUE' },
  { nome: 'True', valor: 'True' },
  { nome: '1', valor: '1' },
  { nome: 'sim', valor: 'sim' },
  { nome: 'false', valor: 'false' },
  { nome: '" true" (com espaço)', valor: ' true' },
]

let valores = 0

describe('o interruptor do painel', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('o texto exato `true` liga, e só com o site publicado', () => {
    expect(painelPublicado('true')).toBe(true)
    expect(painelNoAr('true', 'true')).toBe(true)
    valores += 1
  })

  it.each(NAO_LIGAM)('$nome não liga, e no SITE_PUBLICADO também não', ({ valor }) => {
    expect(painelPublicado(valor)).toBe(false)
    vi.stubEnv('SITE_PUBLICADO', 'true')
    vi.stubEnv('PAINEL_PUBLICADO', valor)
    expect(painelNoAr()).toBe(false)
    vi.stubEnv('SITE_PUBLICADO', valor)
    vi.stubEnv('PAINEL_PUBLICADO', 'true')
    expect(painelNoAr()).toBe(false)
    valores += 1
  })

  it('lê as variáveis a cada chamada', () => {
    vi.stubEnv('SITE_PUBLICADO', 'true')
    vi.stubEnv('PAINEL_PUBLICADO', 'true')
    expect(painelNoAr()).toBe(true)
    vi.stubEnv('PAINEL_PUBLICADO', 'false')
    expect(painelNoAr()).toBe(false)
  })

  it('a tela de entrada é só ela, também em forma codificada', () => {
    for (const e of ['/painel/entrar', '/painel/entrar/', '/painel/%65ntrar', '/painel%2Fentrar'])
      expect(ehAEntradaDoPainel(e), e).toBe(true)
    for (const e of ['/painel', '/painel/entrar/x', '/painel/entrarx', '/entrar'])
      expect(ehAEntradaDoPainel(e), e).toBe(false)
  })

  it('as duas telas da recuperação são só elas, também em forma codificada', () => {
    for (const e of [
      '/painel/recuperar-senha',
      '/painel/nova-senha',
      '/painel/nova-senha/',
      '/painel/nova%2Dsenha',
    ])
      expect(ehDaRecuperacao(e), e).toBe(true)
    for (const e of ['/painel', '/painel/entrar', '/painel/nova-senha/x', '/painel/nova-senhas'])
      expect(ehDaRecuperacao(e), e).toBe(false)
  })

  afterAll(() => {
    process.stdout.write(`Valores de PAINEL_PUBLICADO conferidos: ${valores}\n`)
  })
})
