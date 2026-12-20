/*
 * @vitest-environment node
 *
 * O leitor único do arquivo de variáveis (change papeis-da-diretoria-no-banco-3, D1; LB-21;
 * Q2 (c) do Portão 1).
 *
 * O CRITÉRIO É O PRÓPRIO SITE. Cada caso passa pelo leitor e pelo carregador de variáveis
 * que o Next já instala (`@next/env`), e os dois têm de dar o mesmo valor. É a única
 * importação dele, e só aqui: o leitor roda sem dependência nenhuma. Se uma atualização do
 * Next mudar o carregador, este teste fica vermelho, e isso é o aviso certo.
 *
 * Nenhum valor de chave está aqui: os valores são de mentira, e nenhum caso lê o `.env` de
 * verdade.
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  ARQUIVO,
  OUTROS_ARQUIVOS,
  doAmbienteOuDoArquivo,
  lerArquivos,
  valorDoArquivo,
} from '../../scripts/arquivo-de-variaveis/funcoes.mjs'

const require = createRequire(import.meta.url)
const { processEnv } = require('@next/env')

/*
 * O que o site lê do texto, como `.env`. O carregador escreve no ambiente do processo: o
 * que ele pôs sai logo depois, e cada caso usa um nome que o ambiente não tem.
 */
function peloSite(texto) {
  const silencioso = { info() {}, error() {} }
  const [, lidos] = processEnv(
    [{ path: '.env', contents: texto, env: {} }],
    tmpdir(),
    silencioso,
    true
  )
  for (const nome of Object.keys(lidos)) delete process.env[nome]
  delete process.env.__NEXT_PROCESSED_ENV
  return lidos
}

const N = 'LIACUP_LB21_CASO'
const VALOR = 'valor-de-mentira_123'

// [caso, texto do arquivo]. O nome pedido é sempre N.
const CASOS = [
  ['sem aspas', `${N}=${VALOR}\n`],
  ['aspas duplas', `${N}="${VALOR}"\n`],
  ['aspas simples', `${N}='${VALOR}'\n`],
  ['crase', `${N}=\`${VALOR}\`\n`],
  ['comentário no fim da linha', `${N}=${VALOR} # comentario\n`],
  ['comentário colado no valor', `${N}=${VALOR}#comentario\n`],
  ['aspas simples e comentário no fim', `${N}='${VALOR}' # comentario\n`],
  ['cerquilha dentro das aspas', `${N}="va#lor" # comentario\n`],
  ['export na frente', `export ${N}=${VALOR}\n`],
  ['espaço em volta', `   ${N} =   ${VALOR}   \n`],
  ['dois-pontos no lugar do igual', `${N}: ${VALOR}\n`],
  ['fim de linha CRLF', `OUTRO=x\r\n${N}=${VALOR}\r\nMAIS=y\r\n`],
  ['marca de ordem de bytes', `\uFEFF${N}=${VALOR}\n`],
  ['quebra de linha escrita entre aspas duplas', `${N}="linha1\\nlinha2"\n`],
  ['quebra de linha escrita entre aspas simples', `${N}='linha1\\nlinha2'\n`],
  ['valor em várias linhas, entre aspas', `${N}="linha1\nlinha2"\n`],
  ['valor vazio', `${N}=\n`],
  ['aspas que não fecham', `${N}="torto'\n`],
  ['só a linha do nome, e não a de um nome maior', `${N}_ANTIGA=outro\n${N}=${VALOR}\n`],
  ['linha comentada', `# ${N}=comentada\n`],
  ['nome ausente', `OUTRO=${VALOR}\n`],
]

describe('o leitor dá o mesmo valor que o site', () => {
  for (const [caso, texto] of CASOS) {
    it(caso, () => {
      const lido = valorDoArquivo({ textoDoEnv: texto, nome: N })
      expect(lido.falta).toBeNull()
      expect(lido.valor).toBe(peloSite(texto)[N] ?? '')
    })
  }
  it('o critério é de verdade: o site tira as aspas simples e o comentário', () => {
    expect(peloSite(`${N}='${VALOR}' # comentario\n`)[N]).toBe(VALOR)
  })
})

describe('o que o leitor recusa, em vez de escolher', () => {
  it('a linha repetida, que o site resolveria pela última', () => {
    const texto = `${N}=primeiro\n${N}=segundo\n`
    expect(peloSite(texto)[N]).toBe('segundo')
    const lido = valorDoArquivo({ textoDoEnv: texto, nome: N })
    expect(lido.valor).toBeNull()
    expect(lido.falta).toBe(`${N} aparece em mais de uma linha do .env.`)
  })
  it('o valor com $, que o site troca pelo de outra variável', () => {
    const texto = `${N}=antes$LIACUP_LB21_NAO_EXISTE\n`
    expect(peloSite(texto)[N]).toBe('antes')
    const lido = valorDoArquivo({ textoDoEnv: texto, nome: N })
    expect(lido.valor).toBeNull()
    expect(lido.falta).toContain(`${N} tem um $ no .env`)
    expect(lido.falta).not.toContain('antes')
  })
})

describe('a mesma variável em dois arquivos (Q2 (c))', () => {
  const NO_ENV = 'valor-do-env-abc123'
  const NO_LOCAL = 'valor-do-local-def456'
  it('o nome no .env.local para a leitura, nomeia os dois arquivos e não mostra valor', () => {
    const lido = valorDoArquivo({
      textoDoEnv: `${N}=${NO_ENV}\n`,
      outros: [{ arquivo: '.env.local', texto: `${N}=${NO_LOCAL}\n` }],
      nome: N,
    })
    expect(lido.valor).toBeNull()
    expect(lido.falta).toContain(N)
    expect(lido.falta).toContain('.env.local')
    expect(lido.falta).toContain('.env ')
    expect(lido.falta).not.toContain(NO_ENV)
    expect(lido.falta).not.toContain(NO_LOCAL)
  })
  it('vale também quando o nome está só no outro arquivo', () => {
    const lido = valorDoArquivo({
      textoDoEnv: '',
      outros: [{ arquivo: '.env.local', texto: `export ${N}='${NO_LOCAL}'\n` }],
      nome: N,
    })
    expect(lido.falta).toContain('.env.local')
  })
  it('outro nome no .env.local não atrapalha', () => {
    const lido = valorDoArquivo({
      textoDoEnv: `${N}=${NO_ENV}\n`,
      outros: [{ arquivo: '.env.local', texto: `SITE_PUBLICADO=sim\n` }],
      nome: N,
    })
    expect(lido).toEqual({ valor: NO_ENV, falta: null })
  })
  it('os arquivos conferidos são os que o site lê antes do .env, nas duas formas', () => {
    expect(ARQUIVO).toBe('.env')
    expect([...OUTROS_ARQUIVOS].sort()).toEqual(
      [
        '.env.local',
        '.env.development',
        '.env.development.local',
        '.env.production',
        '.env.production.local',
      ].sort()
    )
  })

  const pasta = mkdtempSync(join(tmpdir(), 'liacup-variaveis-'))
  afterAll(() => rmSync(pasta, { recursive: true, force: true }))
  it('lido do disco: o .env.local de verdade, numa pasta temporária', () => {
    writeFileSync(join(pasta, '.env'), `${N}=${NO_ENV}\n`)
    writeFileSync(join(pasta, '.env.local'), `${N}=${NO_LOCAL}\n`)
    const lidos = lerArquivos(pasta)
    expect(lidos.textoDoEnv).toBe(`${N}=${NO_ENV}\n`)
    expect(lidos.outros).toEqual([{ arquivo: '.env.local', texto: `${N}=${NO_LOCAL}\n` }])
    const doArquivo = doAmbienteOuDoArquivo(N, { raiz: pasta, ambiente: {} })
    expect(doArquivo.valor).toBeNull()
    expect(doArquivo.falta).toContain('.env.local')
  })
  it('do ambiente do processo, que vence os arquivos no site também, sem ler disco', () => {
    expect(doAmbienteOuDoArquivo(N, { raiz: pasta, ambiente: { [N]: 'do-ambiente' } })).toEqual({
      valor: 'do-ambiente',
      origem: 'ambiente',
      falta: null,
    })
  })
  it('sem arquivo nenhum: valor vazio, e sem falta (quem chama diz que faltou)', () => {
    const vazia = mkdtempSync(join(tmpdir(), 'liacup-variaveis-vazia-'))
    try {
      expect(doAmbienteOuDoArquivo(N, { raiz: vazia, ambiente: {} })).toEqual({
        valor: '',
        origem: null,
        falta: null,
      })
    } finally {
      rmSync(vazia, { recursive: true, force: true })
    }
  })
})

// Os cinco leitores de antes passam pelo módulo, e nenhum guarda leitura própria.
const CINCO = [
  'scripts/verificar-chave-de-servico.mjs',
  'scripts/manter-banco-acordado/funcoes.mjs',
  'scripts/verificar-tipos-do-banco.mjs',
  'scripts/purgar-dado-pessoal.mjs',
  'scripts/projetos-do-banco/funcoes.mjs',
]
// Os que liam o texto do `.env` para o leitor de projetos.
const QUE_LIAM_O_TEXTO = [
  'scripts/manter-banco-acordado.mjs',
  'scripts/conferir-chaves-do-banco.mjs',
  'scripts/nomes-no-banco.mjs',
  'scripts/escrever-no-banco.mjs',
  'scripts/verificar-rls.mjs',
]
const texto = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8')

describe('os scripts usam o leitor único', () => {
  for (const caminho of [...CINCO, ...QUE_LIAM_O_TEXTO]) {
    it(caminho, () => {
      const codigo = texto(caminho)
      expect(codigo).toMatch(/from '(\.\.?\/)+(scripts\/)?arquivo-de-variaveis\/funcoes\.mjs'/)
      expect(codigo).not.toContain('.replace(/^"|"$/g')
      expect(codigo).not.toMatch(/['"]\.env['"]/)
      expect(codigo).not.toMatch(/startsWith\(`\$\{[A-Za-z_]+\}=`\)/)
    })
  }
})

describe('os scripts de verdade, como processo, com o nome no .env.local', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'liacup-variaveis-processo-'))
  afterAll(() => rmSync(pasta, { recursive: true, force: true }))
  const rodar = (script, argumentos, nome) => {
    writeFileSync(join(pasta, '.env'), `${nome}=https://${'a'.repeat(20)}.supabase.co\n`)
    writeFileSync(join(pasta, '.env.local'), `${nome}=https://${'b'.repeat(20)}.supabase.co\n`)
    const caminho = fileURLToPath(new URL(`../../${script}`, import.meta.url))
    return spawnSync(process.execPath, [caminho, ...argumentos], {
      cwd: pasta,
      env: { SYSTEMROOT: process.env.SYSTEMROOT ?? '' },
      encoding: 'utf8',
      timeout: 30_000,
    })
  }
  const conferir = (r, nome) => {
    const saida = `${r.stdout}\n${r.stderr}`
    expect(r.status).toBe(1)
    expect(saida).toContain(nome)
    expect(saida).toContain('.env.local')
    expect(saida).not.toContain('a'.repeat(20))
    expect(saida).not.toContain('b'.repeat(20))
    return saida
  }
  it('a conferência dos tipos: NAO VERIFICADO, sem chamar a ferramenta', () => {
    const nome = 'NEXT_PUBLIC_SUPABASE_URL'
    const saida = conferir(rodar('scripts/verificar-tipos-do-banco.mjs', [], nome), nome)
    expect(saida).toContain('NAO VERIFICADO')
  })
  it('a purga: NAO EXECUTADA, sem pedido ao banco', () => {
    const nome = 'SUPABASE_TESTE_URL'
    const saida = conferir(
      rodar('scripts/purgar-dado-pessoal.mjs', ['--teste', '--simular'], nome),
      nome
    )
    expect(saida).toContain('NAO EXECUTADA')
  })
})
