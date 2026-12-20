/*
 * @vitest-environment node
 *
 * O teste da barreira 3, a chave de serviço no pacote compilado (change
 * papeis-da-diretoria-no-banco-3, D2; LB-10).
 *
 * O script confere a pasta atual ao ser carregado. Cada caso monta, numa pasta temporária,
 * um `.next` falso com os arquivos do caso, e roda o script como processo nela, com um
 * valor de prova no ambiente. O valor não é chave nenhuma, e só o caso da Q2 (c) põe `.env` e
 * `.env.local` na pasta temporária, com valores falsos: nenhum caso lê o `.env` nem o `.next`
 * deste repositório.
 *
 * RP-12: o primeiro caso põe o valor num arquivo `.body`, a extensão em que o Next grava o
 * corpo de uma página já gerada, e que a lista de extensões de antes não lia. A barreira de
 * antes dizia VERIFICADO; a de agora diz FALHA e nomeia o arquivo.
 *
 * O contador no fim diz quantos casos foram conferidos, porque um arquivo sem caso também
 * passaria.
 *
 * RP-12 da parada do `.env.local` (Q2 (c) do Portão 1; rodada 2 do revisor): contra uma cópia
 * do script sem a parada, o caso dava PARCIALMENTE VERIFICADO, sem nomear os arquivos.
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'

const SCRIPT = fileURLToPath(
  new URL('../../scripts/verificar-chave-de-servico.mjs', import.meta.url)
)
// eslint-disable-next-line no-restricted-syntax -- o teste precisa do nome para procurá-lo; não lê a variável
const NOME = 'SUPABASE_SERVICE_ROLE_KEY'
const VALOR = 'valor-de-prova-do-teste-da-barreira-3-nao-e-segredo'
const pastas = []

let casos = 0
const caso = (nome, corpo) =>
  it(nome, () => {
    corpo()
    casos++
  })

// Um pacote mínimo que a barreira aceita: um arquivo do navegador, sem valor nem nome.
const BASE = { 'static/chunks/pagina.js': 'console.log("ola")' }

/*
 * Monta um `.next` com os arquivos dados ({ caminho: texto ou bytes }) e roda o script.
 * `naRaiz` são arquivos da pasta, fora do `.next` ({ '.env': texto }).
 */
function rodar(arquivos, { valor = VALOR, naRaiz = {} } = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'chave-no-pacote-'))
  pastas.push(raiz)
  for (const [arquivo, texto] of Object.entries(naRaiz)) writeFileSync(join(raiz, arquivo), texto)
  for (const [caminho, conteudo] of Object.entries({ ...BASE, ...arquivos })) {
    const destino = join(raiz, '.next', ...caminho.split('/'))
    mkdirSync(dirname(destino), { recursive: true })
    writeFileSync(destino, conteudo)
  }
  const ambiente = { ...process.env }
  delete ambiente[NOME]
  if (valor) ambiente[NOME] = valor
  const processo = spawnSync(process.execPath, [SCRIPT], {
    cwd: raiz,
    encoding: 'utf8',
    env: ambiente,
  })
  const saida = `${processo.stdout}\n${processo.stderr}`
  return { codigo: processo.status, saida: saida.split('\\').join('/') }
}

afterAll(() => pastas.forEach((pasta) => rmSync(pasta, { recursive: true, force: true })))

describe('o valor em arquivo de qualquer extensão', () => {
  caso('o valor num .body, fora da lista de antes: FALHA, com o arquivo', () => {
    const { codigo, saida } = rodar({ 'server/app/inicio.body': `<p>${VALOR}</p>` })
    expect(saida, saida).toContain('FALHA')
    expect(saida).toContain('VALOR da chave em: .next/server/app/inicio.body')
    expect(codigo).toBe(1)
  })

  caso('o valor num arquivo sem extensão: FALHA, com o arquivo', () => {
    const { codigo, saida } = rodar({ 'server/app/sem-extensao': `x=${VALOR};` })
    expect(saida).toContain('VALOR da chave em: .next/server/app/sem-extensao')
    expect(codigo).toBe(1)
  })

  caso('o valor no meio de bytes que não são texto: FALHA', () => {
    const bytes = Buffer.concat([
      Buffer.from([0, 255, 254, 1]),
      Buffer.from(VALOR, 'utf8'),
      Buffer.from([0, 0]),
    ])
    const { codigo, saida } = rodar({ 'server/chunks/modulo.wasm': bytes })
    expect(saida).toContain('VALOR da chave em: .next/server/chunks/modulo.wasm')
    expect(codigo).toBe(1)
  })

  caso('o nome num arquivo do navegador de extensão nova: FALHA', () => {
    const { codigo, saida } = rodar({ 'static/chunks/modulo.wasm': `ler ${NOME}` })
    expect(saida).toContain(
      'NOME da chave em arquivo de navegador: .next/static/chunks/modulo.wasm'
    )
    expect(codigo).toBe(1)
  })

  caso('a saída nunca traz o valor', () => {
    const { saida } = rodar({ 'server/app/inicio.body': VALOR })
    expect(saida).not.toContain(VALOR)
  })
})

describe('o que a barreira não lê por inteiro', () => {
  caso('arquivo comprimido entra na contagem, com o caminho, e não muda o veredito', () => {
    const { codigo, saida } = rodar({
      'static/media/fonte.woff2': Buffer.from('wOF2qualquer'),
      'server/app/inicio.html.gz': Buffer.from([0x1f, 0x8b, 8, 0]),
      'cache/bloco': Buffer.from([0x28, 0xb5, 0x2f, 0xfd, 1, 2]),
    })
    expect(saida).toContain('nao lidos por inteiro: 3')
    expect(saida).toContain('  comprimido: .next/static/media/fonte.woff2')
    expect(saida).toContain('  comprimido: .next/server/app/inicio.html.gz')
    expect(saida).toContain('  comprimido: .next/cache/bloco')
    expect(saida).toContain('arquivos lidos por inteiro: 1')
    expect(saida).toContain('=== VERIFICADO')
    expect(codigo).toBe(0)
  })

  caso('o valor cru num arquivo comprimido ainda é achado', () => {
    const { codigo, saida } = rodar({ 'static/media/fonte.woff2': `wOF2${VALOR}` })
    expect(saida).toContain('VALOR da chave em: .next/static/media/fonte.woff2')
    expect(codigo).toBe(1)
  })
})

describe('o build sem vazamento', () => {
  caso('nenhum valor nem nome: VERIFICADO, com o número de arquivos lidos', () => {
    const { codigo, saida } = rodar({
      'server/app/inicio.body': '<p>ola</p>',
      'server/app/inicio.meta': '{}',
      BUILD_ID: 'abc',
    })
    expect(saida).toContain('arquivos lidos por inteiro: 4')
    expect(saida).toContain('nao lidos por inteiro: 0')
    expect(saida).toContain('ocorrencias do VALOR (em todo o build): 0')
    expect(saida).toContain('=== VERIFICADO')
    expect(codigo).toBe(0)
  })

  caso('sem o valor no ambiente nem no .env: PARCIALMENTE VERIFICADO, vermelho', () => {
    const { codigo, saida } = rodar({}, { valor: '' })
    expect(saida).toContain('PARCIALMENTE VERIFICADO')
    expect(codigo).toBe(1)
  })
})

describe('o nome no .env.local (Q2 (c))', () => {
  const DO_ENV = 'valor-falso-do-env-do-teste-nao-e-chave'
  const DO_ENV_LOCAL = 'valor-falso-do-env-local-do-teste-nao-e-chave'

  caso('o nome no .env e no .env.local, sem o valor no ambiente: NAO VERIFICADO', () => {
    const { codigo, saida } = rodar(
      {},
      {
        valor: '',
        naRaiz: { '.env': `${NOME}=${DO_ENV}\n`, '.env.local': `${NOME}=${DO_ENV_LOCAL}\n` },
      }
    )
    expect(saida, saida).toContain('=== NAO VERIFICADO')
    expect(saida).toContain(`${NOME} aparece no .env.local, e o script lê só o .env`)
    expect(saida).not.toContain('PARCIALMENTE VERIFICADO')
    expect(saida).not.toContain(DO_ENV)
    expect(saida).not.toContain(DO_ENV_LOCAL)
    expect(codigo).toBe(1)
  })
})

describe('o contador', () => {
  it('conferiu os 10 casos', () => {
    expect(casos).toBe(10)
  })
})
