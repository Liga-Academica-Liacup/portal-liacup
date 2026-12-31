import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import {
  caminhoDeDentro,
  ehAEntradaDoPainel,
  avisoDoEndereco,
  AVISOS_DA_LISTA_DO_PAINEL,
  ehAPortaDaFoto,
  ehDaRecuperacao,
  enderecoDaConfirmacao,
  enderecoDaEdicao,
  enderecoDaListaComAviso,
  enderecoDaNoticia,
  enderecoDoPainel,
  enderecoDoPasso,
  enderecosDaSecao,
  enderecosDoPainel,
  painelNoAr,
  painelPublicado,
  PASSOS_COM_CONFIRMACAO,
  type PassoComConfirmacao,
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

  it('a porta da foto, e não a lista, a edição nem uma tela de nome parecido', () => {
    for (const e of [
      '/painel/noticias/foto/x',
      '/painel/noticias/foto/x/',
      '/painel/noticias/f%6Fto/x',
    ])
      expect(ehAPortaDaFoto(e), e).toBe(true)
    for (const e of [
      '/painel/noticias',
      '/painel/noticias/foto',
      '/painel/noticias/fotos/x',
      '/noticias/foto/x',
    ])
      expect(ehAPortaDaFoto(e), e).toBe(false)
  })

  it('os endereços das telas, por lado: curtos, e com /painel só na prévia', () => {
    const curtos = {
      inicio: '/',
      inicioComAviso: '/?aviso=outros-aparelhos',
      entrada: '/entrar',
      entradaComAviso: '/entrar?aviso=outros-aparelhos',
      pedido: '/recuperar-senha',
      troca: '/nova-senha',
      noticias: '/noticias',
      noticiasComRascunhoSalvo: '/noticias?aviso=rascunho-salvo',
      noticiasComAlteracoesSalvas: '/noticias?aviso=alteracoes-salvas',
      noticiaNova: '/noticias/nova',
    }
    expect(enderecosDoPainel('painel')).toEqual(curtos)
    /* No do site o painel não responde: só a prévia é o caso especial (D3). */
    expect(enderecosDoPainel('site')).toEqual(curtos)
    expect(enderecosDoPainel('junto')).toEqual({
      inicio: '/painel',
      inicioComAviso: '/painel?aviso=outros-aparelhos',
      entrada: '/painel/entrar',
      entradaComAviso: '/painel/entrar?aviso=outros-aparelhos',
      pedido: '/painel/recuperar-senha',
      troca: '/painel/nova-senha',
      noticias: '/painel/noticias',
      noticiasComRascunhoSalvo: '/painel/noticias?aviso=rascunho-salvo',
      noticiasComAlteracoesSalvas: '/painel/noticias?aviso=alteracoes-salvas',
      noticiaNova: '/painel/noticias/nova',
    })
  })

  /* Change painel-de-noticias, D6. */
  it('a edição: o identificador conferido entra no endereço, e o de fora leva à lista', () => {
    const id = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
    expect(enderecoDaNoticia('painel', id)).toBe(`/noticias/${id}`)
    expect(enderecoDaNoticia('junto', id)).toBe(`/painel/noticias/${id}`)
    for (const deFora of ['', '../entrar', '/outro.site', `${id}/../../entrar`, `${id}?aviso=x`]) {
      expect(enderecoDaNoticia('painel', deFora), deFora).toBe('/noticias')
      expect(enderecoDaNoticia('junto', deFora), deFora).toBe('/painel/noticias')
    }
  })

  /* Change publicar-noticias, D2 e D3. */
  it('a confirmação: só os três passos, e só com o identificador conferido', () => {
    const id = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
    expect(PASSOS_COM_CONFIRMACAO).toEqual(['publicar', 'tirar-do-ar', 'arquivar'])
    for (const passo of PASSOS_COM_CONFIRMACAO) {
      expect(enderecoDaConfirmacao('painel', id, passo)).toBe(`/noticias/${id}/${passo}`)
      expect(enderecoDaConfirmacao('junto', id, passo)).toBe(`/painel/noticias/${id}/${passo}`)
      for (const deFora of ['', '../entrar', '/outro.site', `${id}/../../entrar`])
        expect(enderecoDaConfirmacao('painel', deFora, passo), deFora).toBe('/noticias')
    }
    for (const outro of ['restaurar', 'excluir', '../../entrar', '', 'Publicar', 'toString'])
      expect(enderecoDaConfirmacao('junto', id, outro as PassoComConfirmacao), outro).toBe(
        '/painel/noticias'
      )
  })

  it('a lista com cada aviso, por lado', () => {
    expect(AVISOS_DA_LISTA_DO_PAINEL).toHaveLength(9)
    for (const aviso of AVISOS_DA_LISTA_DO_PAINEL) {
      expect(aviso).toMatch(/^[a-z-]+$/)
      expect(enderecoDaListaComAviso('painel', 'noticias', aviso)).toBe(`/noticias?aviso=${aviso}`)
      expect(enderecoDaListaComAviso('junto', 'noticias', aviso)).toBe(
        `/painel/noticias?aviso=${aviso}`
      )
    }
  })

  /* Change painel-de-eventos, D2 e D3. */
  it('os eventos: a lista, o novo, a edição, a confirmação e os mesmos nove avisos', () => {
    const id = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
    for (const [lado, lista] of [
      ['painel', '/eventos'],
      ['junto', '/painel/eventos'],
    ] as const) {
      expect(enderecosDaSecao(lado, 'eventos')).toEqual({
        lista,
        comRascunhoSalvo: `${lista}?aviso=rascunho-salvo`,
        comAlteracoesSalvas: `${lista}?aviso=alteracoes-salvas`,
        novo: `${lista}/novo`,
      })
      expect(enderecoDaEdicao(lado, 'eventos', id)).toBe(`${lista}/${id}`)
      expect(enderecoDaEdicao(lado, 'eventos', '../entrar')).toBe(lista)
      for (const passo of PASSOS_COM_CONFIRMACAO) {
        expect(enderecoDoPasso(lado, 'eventos', id, passo)).toBe(`${lista}/${id}/${passo}`)
        expect(enderecoDoPasso(lado, 'eventos', '../entrar', passo)).toBe(lista)
      }
      for (const outro of ['restaurar', 'excluir', '../../entrar', ''])
        expect(enderecoDoPasso(lado, 'eventos', id, outro as PassoComConfirmacao)).toBe(lista)
      expect(enderecoDaListaComAviso(lado, 'eventos', 'publicada')).toBe(`${lista}?aviso=publicada`)
    }
    const pedidos = [...AVISOS_DA_LISTA_DO_PAINEL, 'outro', '', undefined]
    expect(pedidos.filter((aviso) => avisoDoEndereco('eventos', aviso))).toEqual([
      ...AVISOS_DA_LISTA_DO_PAINEL,
    ])
  })

  it('o caminho de dentro de cada endereço curto é o da prévia, e nenhum sai do painel', () => {
    const deDentro = Object.values(enderecosDoPainel('painel')).map((endereco) => {
      const [caminho = '', busca] = endereco.split('?')
      return caminhoDeDentro(caminho) + (busca ? `?${busca}` : '')
    })
    expect(deDentro).toEqual(Object.values(enderecosDoPainel('junto')))
    for (const pedido of ['/', '/sobre', '/painel', '//outro.site', '/..%2fsobre'])
      expect(enderecoDoPainel(caminhoDeDentro(pedido)), pedido).toBe(true)
  })

  it('serve ao navegador: não carrega o que só existe no servidor', async () => {
    const recusar = () => {
      throw new Error('só existe no servidor')
    }
    vi.resetModules()
    vi.doMock('next/headers', recusar)
    vi.doMock('server-only', recusar)
    expect((await import('./painel-publicado')).enderecosDoPainel('painel').inicio).toBe('/')
    vi.doUnmock('next/headers')
    vi.doUnmock('server-only')
  })

  afterAll(() => {
    process.stdout.write(`Valores de PAINEL_PUBLICADO conferidos: ${valores}\n`)
  })
})
