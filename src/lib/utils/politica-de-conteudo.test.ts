import { describe, expect, it } from 'vitest'
import {
  HASH_DO_ESTILO_DA_IMAGEM,
  gerarNonce,
  montarPoliticaDeConteudo,
  montarPoliticaSemNonce,
} from './politica-de-conteudo'

/*
 * Confere a política de conteúdo (spec cabecalhos-de-seguranca, "Só roda
 * script do próprio site, autorizado a cada resposta"; Q8 (a) e Q9 (a) do
 * gestor). Os cabeçalhos de verdade, em cada rota e nos dois modos, são lidos
 * pelo teste de ponta a ponta.
 */
function diretivas(politica: string): string[] {
  return politica.split(';').map((parte) => parte.trim())
}

function diretiva(politica: string, nome: string): string | undefined {
  return diretivas(politica).find((parte) => parte.startsWith(`${nome} `))
}

/** O nome de cada diretiva que leva 'unsafe-inline'; vazio é o esperado. */
function diretivasComEmbutidoLiberado(politica: string): string[] {
  return diretivas(politica)
    .filter((parte) => parte.split(' ').includes(`'unsafe-inline'`))
    .map((parte) => parte.split(' ')[0] ?? parte)
}

/* Todo hash ('sha256-', 'sha384-' ou 'sha512-') das diretivas de estilo. */
function hashesDeEstilo(politica: string): string[] {
  return diretivas(politica)
    .filter((parte) => parte.startsWith('style-src'))
    .flatMap((parte) => parte.split(' ').slice(1))
    .filter((valor) => /^'sha(256|384|512)-/.test(valor))
}

describe('montarPoliticaDeConteudo', () => {
  const politica = montarPoliticaDeConteudo('abc123', 'production')

  it('autoriza script só do próprio site e com o nonce, sem liberar o embutido', () => {
    const script = diretiva(politica, 'script-src')
    expect(script).toBe(`script-src 'self' 'nonce-abc123' 'strict-dynamic'`)
    expect(politica).not.toContain('unsafe-eval')
  })

  it('no painel, só muda a imagem embutida, que sai (painel-em-subdominio, D6)', () => {
    const doPainel = montarPoliticaDeConteudo('abc123', 'production', { doPainel: true })
    expect(diretiva(politica, 'img-src')).toBe(`img-src 'self' data:`)
    expect(diretiva(doPainel, 'img-src')).toBe(`img-src 'self'`)
    expect(doPainel.replace(`img-src 'self'`, `img-src 'self' data:`)).toBe(politica)
  })

  it('proíbe objeto embutido, troca do endereço base e ser embutido em outro site', () => {
    expect(diretiva(politica, 'object-src')).toBe(`object-src 'none'`)
    expect(diretiva(politica, 'base-uri')).toBe(`base-uri 'self'`)
    expect(diretiva(politica, 'frame-ancestors')).toBe(`frame-ancestors 'none'`)
  })

  it('autoriza estilo do próprio site, com o nonce e só o estilo da imagem pelo hash', () => {
    expect(diretiva(politica, 'style-src')).toBe(
      `style-src 'self' 'nonce-abc123' 'unsafe-hashes' ${HASH_DO_ESTILO_DA_IMAGEM}`
    )
  })

  it.each(['production', 'test', undefined, 'qualquer-outro'])(
    'o único hash de estilo é o de color:transparent (NODE_ENV %s)',
    (ambiente) => {
      expect(hashesDeEstilo(montarPoliticaDeConteudo('abc123', ambiente))).toEqual([
        `'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='`,
      ])
    }
  )

  it.each(['production', 'test', undefined, 'qualquer-outro'])(
    "não leva 'unsafe-inline' em diretiva nenhuma fora do desenvolvimento (NODE_ENV %s)",
    (ambiente) => {
      const nomes = diretivasComEmbutidoLiberado(montarPoliticaDeConteudo('abc123', ambiente))
      expect(nomes, `'unsafe-inline' nas diretivas: ${nomes.join(', ')}`).toEqual([])
    }
  )

  it("em desenvolvimento, acrescenta 'unsafe-eval' ao script e 'unsafe-inline' só ao estilo", () => {
    const emDesenvolvimento = montarPoliticaDeConteudo('abc123', 'development')
    expect(diretiva(emDesenvolvimento, 'script-src')).toContain(`'unsafe-eval'`)
    expect(diretivasComEmbutidoLiberado(emDesenvolvimento)).toEqual(['style-src'])
    /* Sem nonce nem hash ali: com eles, o navegador ignora o 'unsafe-inline'. */
    expect(diretiva(emDesenvolvimento, 'style-src')).toBe(`style-src 'self' 'unsafe-inline'`)
    expect(hashesDeEstilo(emDesenvolvimento)).toEqual([])
  })
})

describe('gerarNonce', () => {
  it('dá um valor novo a cada chamada', () => {
    const valores = new Set(Array.from({ length: 50 }, () => gerarNonce()))
    expect(valores.size).toBe(50)
  })

  it('dá um valor que cabe na política sem aspas nem espaço', () => {
    expect(gerarNonce()).toMatch(/^[A-Za-z0-9+/=]+$/)
  })
})

describe('montarPoliticaSemNonce', () => {
  const politica = montarPoliticaSemNonce('production')

  it('proíbe ser embutido em outro site, objeto embutido e troca do endereço base', () => {
    expect(diretiva(politica, 'frame-ancestors')).toBe(`frame-ancestors 'none'`)
    expect(diretiva(politica, 'object-src')).toBe(`object-src 'none'`)
    expect(diretiva(politica, 'base-uri')).toBe(`base-uri 'self'`)
  })

  it('fora do desenvolvimento, só libera script do próprio site e os estilos conhecidos pelo hash', () => {
    expect(diretiva(politica, 'script-src')).toBe(`script-src 'self'`)
    expect(diretiva(politica, 'style-src')).toMatch(/^style-src 'self' 'unsafe-hashes' 'sha256-/)
    expect(politica).not.toContain('nonce-')
    expect(politica).not.toContain(`'unsafe-eval'`)
  })

  /*
   * Q10 (b) do gestor: o de color:transparent e os 5 da 404 do Next
   * (hashes-da-404-do-next.ts), escritos aqui por extenso, e nenhum outro.
   */
  it.each(['production', 'test', undefined, 'qualquer-outro'])(
    'os únicos hashes de estilo são o da imagem e os 5 da 404 do Next (NODE_ENV %s)',
    (ambiente) => {
      expect(hashesDeEstilo(montarPoliticaSemNonce(ambiente))).toEqual([
        `'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='`,
        `'sha256-Z5XTK23DFuEMs0PwnyZDO9SWxemQ5HxcpVaBNuUJyWY='`,
        `'sha256-B3Jk7Rws8l6DgOhoy0oMP4k8gk16joGygBpDXz05ZXo='`,
        `'sha256-62bzXi2UhdWpYgtGCqraCZs6PtBsZ0N+iYsYwCmJyFM='`,
        `'sha256-jKE6QZqne5OsrfemNvuLSNoud++NsCOiSlGuIsQns5o='`,
        `'sha256-tdnkoSkLUgRhOgw6H8vgY/Cqyq1n8ju33p/Pple8Dyg='`,
      ])
    }
  )

  it("em desenvolvimento, libera o embutido e o 'unsafe-eval'", () => {
    const emDesenvolvimento = montarPoliticaSemNonce('development')
    expect(diretiva(emDesenvolvimento, 'script-src')).toBe(
      `script-src 'self' 'unsafe-inline' 'unsafe-eval'`
    )
    expect(diretiva(emDesenvolvimento, 'style-src')).toBe(`style-src 'self' 'unsafe-inline'`)
    expect(hashesDeEstilo(emDesenvolvimento)).toEqual([])
  })

  it('tem as mesmas diretivas da política com nonce, para as duas valerem juntas sem conflito', () => {
    const nomes = (texto: string) => diretivas(texto).map((parte) => parte.split(' ')[0])
    expect(nomes(politica)).toEqual(nomes(montarPoliticaDeConteudo(gerarNonce(), 'production')))
  })
})

/*
 * Q9 (a) do gestor: o build e a política de produção não levam 'unsafe-inline'
 * em lugar nenhum. Confere as duas políticas, e a falha diz qual e em que
 * diretiva.
 */
describe("nenhuma política leva 'unsafe-inline' fora do desenvolvimento", () => {
  const politicas: Readonly<Record<string, (ambiente: string | undefined) => string>> = {
    'com nonce': (ambiente) => montarPoliticaDeConteudo('abc123', ambiente),
    'sem nonce': (ambiente) => montarPoliticaSemNonce(ambiente),
  }
  const ambientes = ['production', 'test', undefined, 'qualquer-outro']
  const casos = Object.keys(politicas).flatMap((nome) => ambientes.map((a) => [nome, a] as const))

  it.each(casos)('política %s, NODE_ENV %s', (nome, ambiente) => {
    const montar = politicas[nome]
    if (!montar) throw new Error(`política desconhecida: ${nome}`)
    const comEmbutido = diretivasComEmbutidoLiberado(montar(ambiente))
    expect(
      comEmbutido,
      `política ${nome} (NODE_ENV ${String(ambiente)}) leva 'unsafe-inline' em: ${comEmbutido.join(', ')}`
    ).toEqual([])
  })
})
