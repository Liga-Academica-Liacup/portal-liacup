/*
 * @vitest-environment node
 *
 * A credencial de demonstração fica só no protótipo (LB-22; change seguranca-do-painel, D7).
 *
 * O protótipo aprovado traz um e-mail e uma senha de mentira, para a tela de entrada dele
 * funcionar. Copiados para o site, para um teste ou para um documento, virariam a primeira
 * tentativa de quem quer entrar no painel. Este teste lê os dois do próprio protótipo, na hora de
 * rodar, e os procura em todo arquivo versionado fora de `prototipo/`, e também no arquivo novo
 * que ainda não foi commitado e não está no .gitignore.
 *
 * O VALOR NUNCA SAI DAQUI: nem no código, nem na falha, que diz só arquivo e linha. Por isso
 * nenhum `expect` deste arquivo recebe a credencial nem o texto de um arquivo.
 *
 * Se ele ficar vermelho num documento, o caso vai ao gestor: não se cria exceção.
 *
 * Limites ditos: a busca é nos bytes de cada arquivo, sem diferenciar maiúsculas; o que está
 * dentro de um arquivo comprimido (imagem) não é visto, nem a credencial cortada em pedaços.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const PASTA = 'prototipo/'
const PROTOTIPO = `${PASTA}Portal-LIACUP.html`
const CAMPOS = ['email', 'senha']

/** O e-mail e a senha do bloco LOGIN_DEMO do protótipo, ou lista vazia se um deles não aparece. */
function lerCredencial(texto) {
  const bloco = /LOGIN_DEMO\s*=\s*\{([^}]*)\}/.exec(texto)?.[1] ?? ''
  /* O código da página mora dentro de um texto JSON: a aspa pode vir com barra antes. */
  const valores = CAMPOS.map(
    (campo) => new RegExp(`\\b${campo}\\s*:\\s*\\\\?(["'])(.*?)\\\\?\\1`).exec(bloco)?.[2] ?? ''
  )
  return valores.every((valor) => valor.length >= 6) ? valores : []
}

/** Os bytes como texto, um caractere por byte, para ler igual arquivo de texto e binário. */
const emBytes = (texto) => Buffer.from(texto, 'utf8').toString('latin1').toLowerCase()

/** Procura a credencial do protótipo de `raiz` nos arquivos da lista. Só devolve arquivo e linha. */
function conferir(raiz, arquivos) {
  const credencial = lerCredencial(readFileSync(join(raiz, PROTOTIPO), 'utf8')).map(emBytes)
  if (credencial.length === 0)
    return {
      achada: false,
      lidos: 0,
      ausentes: 0,
      onde: ['a credencial não está no protótipo: nada foi conferido'],
    }
  const onde = []
  let lidos = 0
  let ausentes = 0
  for (const arquivo of arquivos) {
    if (arquivo.startsWith(PASTA)) continue
    const caminho = join(raiz, arquivo)
    /* Apagado do disco e ainda no índice do Git. */
    if (!statSync(caminho, { throwIfNoEntry: false })?.isFile()) {
      ausentes += 1
      continue
    }
    lidos += 1
    const texto = readFileSync(caminho, 'latin1').toLowerCase()
    if (!credencial.some((valor) => texto.includes(valor))) continue
    texto.split('\n').forEach((linha, i) => {
      if (credencial.some((valor) => linha.includes(valor))) onde.push(`${arquivo}:${i + 1}`)
    })
  }
  return { achada: true, lidos, ausentes, onde }
}

/** Os arquivos versionados e os novos fora do .gitignore. O `.env` está no .gitignore: não é lido. */
function arquivosDoRepositorio() {
  const saida = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: RAIZ, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
  )
  return [...new Set(saida.split('\0').filter(Boolean))]
}

const temporarias = []
function arvore(arquivos) {
  const raiz = mkdtempSync(join(tmpdir(), 'credencial-do-prototipo-'))
  temporarias.push(raiz)
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(raiz, caminho)), { recursive: true })
    writeFileSync(join(raiz, caminho), conteudo)
  }
  return raiz
}
afterAll(() => temporarias.forEach((raiz) => rmSync(raiz, { recursive: true, force: true })))

describe('a credencial de demonstração fica só no protótipo', () => {
  it('nenhum arquivo do repositório fora de prototipo/ a traz', () => {
    const r = conferir(RAIZ, arquivosDoRepositorio())
    process.stdout.write(
      `credencial do protótipo: ${r.achada ? 'lida' : 'NÃO LIDA'} · arquivos lidos: ${r.lidos} · ` +
        `apagados do disco: ${r.ausentes} · ocorrências fora do protótipo: ${r.achada ? r.onde.length : 'não apurado'}\n`
    )
    expect(r.onde).toEqual([])
    expect(r.achada).toBe(true)
    expect(r.lidos).toBeGreaterThan(500)
  }, 30_000)

  /* Valores inventados aqui, que não são os do protótipo. */
  const FALSA = { email: 'pessoa@inventada.test', senha: 'inventada-77' }
  const HTML = `"<script>const LOGIN_DEMO = { email: \\"${FALSA.email}\\", senha: \\"${FALSA.senha}\\" };"`
  const LIMPA = {
    [PROTOTIPO]: HTML,
    'prototipo/README.md': FALSA.senha,
    'src/a.ts': 'const a = 1\n',
  }

  it('RP-12: a senha ou o e-mail copiados ficam vermelhos, só com arquivo e linha', () => {
    const arquivos = {
      ...LIMPA,
      'src/entrar.ts': `// linha 1\nconst senha = '${FALSA.senha}'\n`,
      'docs/x.md': `Entre com ${FALSA.email.toUpperCase()}.\n`,
    }
    const r = conferir(arvore(arquivos), Object.keys(arquivos))
    expect(r).toEqual({
      achada: true,
      lidos: 3,
      ausentes: 0,
      onde: ['src/entrar.ts:2', 'docs/x.md:1'],
    })
  })

  it('RP-12: sem a credencial no protótipo, vermelho, e diz que nada foi conferido', () => {
    for (const html of ['<p>nada</p>', 'LOGIN_DEMO = { email: "", senha: "" }']) {
      const r = conferir(arvore({ ...LIMPA, [PROTOTIPO]: html }), Object.keys(LIMPA))
      expect(r.achada).toBe(false)
      expect(r.onde).toEqual(['a credencial não está no protótipo: nada foi conferido'])
    }
  })

  it('a árvore limpa fica verde, com a credencial só no protótipo', () => {
    const r = conferir(arvore(LIMPA), [...Object.keys(LIMPA), 'src/apagado.ts'])
    expect(r).toEqual({ achada: true, lidos: 1, ausentes: 1, onde: [] })
  })
})
