/*
 * @vitest-environment node
 *
 * O teste do script do banco local e do passo do CI (change
 * papeis-da-diretoria-no-banco-2, D8, tarefa 2.7; LB-09).
 *
 * NENHUM CASO SOBE O DOCKER NEM CHAMA A CLI: os processos são falsos. O banco de verdade
 * só é visto no CI, ou na máquina de quem tem o Docker ligado.
 *
 * TODA EXECUÇÃO PASSA PELAS MESMAS CONFERÊNCIAS, dentro de rodar(): o banco é parado e
 * apagado por último, a pasta some, e nenhuma chave local aparece na saída.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { afterAll, describe, expect, it } from 'vitest'
import { CONTAR_LINHAS, ehLocal, executar, lerEstado } from '../../scripts/banco-local/funcoes.mjs'
import { TABELAS } from '../../scripts/nomes-no-banco/funcoes.mjs'

const ler = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8')
const CONFIG = ler('supabase/config.toml')
const MIGRACOES = readdirSync(new URL('../../supabase/migrations/', import.meta.url))

const junto = (...pedacos) => pedacos.join('')
const PUBLICA = junto('sb_publi', 'shable_', 'P'.repeat(24))
const SECRETA = junto('sb_se', 'cret_', 'S'.repeat(24))
const ESTADO = {
  API_URL: 'http://127.0.0.1:24321',
  DB_URL: junto('postgres', 'ql://', 'postgres:postgres', '@127.0.0.1:24322/postgres'),
  PUBLISHABLE_KEY: PUBLICA,
  SECRET_KEY: SECRETA,
}
const certo = (saida = '') => ({ codigo: 0, saida, erro: '' })
const errado = (erro, codigo = 1) => ({ codigo, saida: `${SECRETA} na saída padrão`, erro })
const linhasPorTabela = (n) => TABELAS.map((tabela) => `${tabela}|${n}`).join('\n')

let execucoes = 0

/*
 * `trocar` muda a resposta de uma etapa, e recebe a vez dela: `stop`, `start`, `status`,
 * `migracoes`, `seed`, `linhas`, `suite` e `verificador`.
 */
function rodar({ trocar = {}, config = CONFIG, migracoes = MIGRACOES, ...mais } = {}) {
  const etapas = []
  const linhas = []
  const vezes = {}
  let envDaSuite = null
  const responder = (etapa, padrao) => {
    etapas.push(etapa)
    vezes[etapa] = (vezes[etapa] ?? 0) + 1
    const r = trocar[etapa]?.(vezes[etapa]) ?? padrao
    if (r instanceof Error) throw r
    return r
  }
  let codigo
  try {
    codigo = executar({
      config,
      seed: 'o seed',
      migracoes,
      criarPasta: () => 'pasta-falsa',
      apagarPasta: () => etapas.push('apagar a pasta'),
      rodarCli: ([comando, ...resto], pasta) => {
        expect(pasta).toBe('pasta-falsa')
        if (comando === 'stop') expect(resto).toEqual(['--no-backup'])
        if (comando === 'status') expect(resto).toEqual(['-o', 'json'])
        return responder(comando, certo(comando === 'stop' ? '' : JSON.stringify(ESTADO)))
      },
      rodarDocker: (argumentos, sql) => {
        expect(argumentos).toContain('supabase_db_portal-liacup')
        expect(argumentos).toContain('ON_ERROR_STOP=1')
        if (sql === 'o seed') return responder('seed', certo())
        if (sql === CONTAR_LINHAS) return responder('linhas', certo(linhasPorTabela(2)))
        expect(sql).toContain('schema_migrations')
        return responder('migracoes', certo(`${MIGRACOES.length}\n`))
      },
      rodarSuite: (variaveis) => {
        envDaSuite = variaveis
        return responder('suite', certo(`células: 10\n${SECRETA}`))
      },
      rodarVerificador: () => responder('verificador', certo('verificadas: 13')),
      imprimir: (linha) => linhas.push(linha),
      ...mais,
    })
  } catch {
    codigo = 'lançou'
  }
  const saida = linhas.join('\n')
  expect(etapas.slice(-2)).toEqual(['stop', 'apagar a pasta'])
  for (const valor of [PUBLICA, SECRETA]) expect(saida).not.toContain(valor)
  execucoes += 1
  return { codigo, etapas, envDaSuite, saida }
}

describe('o caminho certo: código 0', () => {
  it('a ordem das etapas, o seed duas vezes e as chaves só no ambiente da suíte', () => {
    const r = rodar()
    expect(r.codigo).toBe(0)
    expect(r.etapas).toEqual([
      ...['stop', 'start', 'status', 'migracoes'],
      ...['seed', 'linhas', 'seed', 'linhas'],
      ...['suite', 'verificador', 'stop', 'apagar a pasta'],
    ])
    expect(r.envDaSuite).toEqual({
      SUPABASE_TESTE_URL: ESTADO.API_URL,
      SUPABASE_TESTE_ANON_KEY: PUBLICA,
      SUPABASE_TESTE_SERVICE_ROLE_KEY: SECRETA,
    })
    expect(r.saida).toContain('células: 10')
    expect(r.saida).toContain(`linhas depois da segunda carga do seed: ${TABELAS.length * 2}`)
  })
})

describe('com as etapas de outro comando, como a suíte do painel', () => {
  const palavras = { titulo: 'outra suíte', semProva: 'nada foi provado', passou: 'tudo' }
  const outra = (codigo) => ({
    palavras,
    etapas: (_opcoes, variaveis) => [
      ['a outra suíte', () => ({ codigo, saida: Object.keys(variaveis).join(' '), erro: '' })],
    ],
  })

  it('roda só as dela, com as chaves do banco, e fala dela', () => {
    const r = rodar(outra(0))
    expect(r.codigo).toBe(0)
    expect(r.etapas).not.toContain('suite')
    expect(r.saida).toContain('SUPABASE_TESTE_URL SUPABASE_TESTE_ANON_KEY')
    expect(r.saida).toContain('=== PASSOU — outra suíte: tudo ===')
  })

  it('sem o seed só quando ela diz, com `null`: faltando, não roda', () => {
    const sem = rodar({ ...outra(0), seed: null })
    expect(sem.codigo).toBe(0)
    expect(sem.etapas).not.toContain('seed')
    expect(sem.saida).toContain('seed: não carregado')
    expect(rodar({ ...outra(0), seed: undefined }).codigo).not.toBe(0)
  })

  it('RP-12: vermelha é 1, e sem etapa nenhuma é 2, nunca 0', () => {
    expect(rodar(outra(1)).codigo).toBe(1)
    const r = rodar({ palavras, etapas: () => [] })
    expect(r.codigo).toBe(2)
    expect(r.saida).toContain('A suíte NÃO rodou: nada foi provado.')
  })
})

describe('a suíte não rodou: código 2, e nunca verde', () => {
  const casos = [
    ['o Docker não responde', { stop: () => errado('sem docker') }],
    ['o banco não sobe', { start: () => errado(`sem imagem ${SECRETA}`) }],
    ['o programa não começa', { start: () => errado('ENOENT', null) }],
    ['o estado não se lê', { status: () => certo('nada') }],
    ['falta uma chave', { status: () => certo(JSON.stringify({ ...ESTADO, SECRET_KEY: '' })) }],
    ['falta uma migração no banco', { migracoes: () => certo(`${MIGRACOES.length - 1}`) }],
    ['as migrações não se contam', { migracoes: () => errado('sem tabela') }],
    ['a primeira carga do seed falha', { seed: () => errado('ERROR: x') }],
    ['a segunda carga falha', { seed: (vez) => (vez === 2 ? errado('duplicate key') : null) }],
    ['as linhas não se contam', { linhas: () => errado('x') }],
    ['falta uma tabela na contagem', { linhas: () => certo('faq|8') }],
    ['a contagem vem com outro texto', { linhas: () => certo(`${linhasPorTabela(2)}x`) }],
    ['o seed não criou nada', { linhas: () => certo(linhasPorTabela(0)) }],
  ]
  for (const [nome, trocar] of casos) {
    it(nome, () => {
      const r = rodar({ trocar })
      expect(r.codigo).toBe(2)
      expect(r.etapas).not.toContain('suite')
      expect(r.saida).toContain('A suíte NÃO rodou')
    })
  }
  it('sem migração nenhuma, ou sem o project_id, nem sobe', () => {
    for (const opcoes of [{ migracoes: [] }, { config: '' }]) {
      const r = rodar(opcoes)
      expect([r.codigo, r.etapas]).toEqual([2, ['stop', 'apagar a pasta']])
    }
  })
  it('um erro não previsto ainda derruba o banco', () => {
    expect(rodar({ trocar: { suite: () => new Error('x') } }).codigo).toBe('lançou')
  })
})

describe('o endereço que não é o da própria máquina: código 2, sem nenhum pedido', () => {
  const hospedagem = `https://${'t'.repeat(20)}.supabase.co`
  const remoto = ESTADO.DB_URL.replace('127.0.0.1', 'db.exemplo.invalid')
  for (const [nome, mudar] of [
    ['a API na hospedagem', { API_URL: hospedagem }],
    ['a API em outra máquina', { API_URL: 'http://192.168.0.10:24321' }],
    ['o banco em outra máquina', { DB_URL: remoto }],
  ]) {
    it(nome, () => {
      const r = rodar({ trocar: { status: () => certo(JSON.stringify({ ...ESTADO, ...mudar })) } })
      expect(r.codigo).toBe(2)
      expect(r.etapas).toEqual(['stop', 'start', 'status', 'stop', 'apagar a pasta'])
      expect(r.saida).toContain('Nenhum pedido foi feito')
    })
  }
  it('o que conta como local', () => {
    for (const sim of ['http://127.0.0.1:24321', 'http://localhost:1']) {
      expect(ehLocal(sim, ['http:'])).toBe(true)
    }
    for (const nao of [
      'http://127.0.0.1.exemplo.invalid',
      'http://127.0.0.1@exemplo.invalid',
      'https://127.0.0.1',
      'nada',
      undefined,
    ]) {
      expect([nao, ehLocal(nao, ['http:'])]).toEqual([nao, false])
    }
    expect(lerEstado(`aviso\n${JSON.stringify(ESTADO)}`)?.endereco).toBe(ESTADO.API_URL)
  })
})

describe('rodou e falhou: código 1', () => {
  it('a suíte vermelha, e o verificador roda mesmo assim', () => {
    const r = rodar({ trocar: { suite: () => errado('FAIL conteudo-recusa: mensagens') } })
    expect(r.codigo).toBe(1)
    expect(r.etapas).toContain('verificador')
    expect(r.saida).toContain('FAIL conteudo-recusa: mensagens')
    expect(r.saida).toContain('a suíte de banco terminou com erro')
  })
  it('o verificador vermelho', () => {
    const r = rodar({ trocar: { verificador: () => errado('privilégio a mais') } })
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('o verificador de acesso terminou com erro')
  })
  it('o seed que duplica: diz as tabelas', () => {
    const duplicou = linhasPorTabela(2).replace('faq|2', 'faq|4')
    const r = rodar({ trocar: { linhas: (vez) => (vez === 2 ? certo(duplicou) : null) } })
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('o seed não é repetível: faq')
  })
  it('a parada do fim com erro', () => {
    const r = rodar({ trocar: { stop: (vez) => (vez === 2 ? errado('x') : null) } })
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('pode ter ficado de pé')
  })
})

describe('a configuração do passo e a do banco', () => {
  const fluxo = ler('.github/workflows/ci.yml').replaceAll('\r\n', '\n')
  const job = /\n {2}banco-e-painel:\n([\s\S]*?)\n {2}[a-z][a-z-]*:\n/.exec(fluxo)?.[1] ?? ''
  it('o job Banco e painel tem o passo, sem segredo e sem deixar passar', () => {
    expect(job).toContain('    name: Banco e painel\n')
    expect(job).toContain('        run: npm run test:banco:local\n')
    expect(job).toContain('\n    timeout-minutes: 30\n')
    expect(job).not.toMatch(/secrets\.|continue-on-error|environment:/)
    const { scripts } = JSON.parse(ler('package.json'))
    expect(scripts['test:banco:local']).toBe('node scripts/banco-local.mjs')
    expect(scripts['test:painel:local']).toBe('node scripts/testar-painel.mjs --local')
  })
  /* O banco local é um só; e o repositório é público: o que a suíte do painel digita não sai dali. */
  it('a suíte do painel vem depois, no mesmo job, e nada dele vai a anexo', () => {
    const [antes, depois] = job.split('        run: npm run test:banco:local\n')
    expect(antes).not.toContain('test:painel')
    expect(depois).toContain('\n        run: npm run test:painel:local')
    expect(job).not.toContain('upload-artifact')
  })
  it('o config.toml: cadastro público e anônimo desligados, Postgres 17, armazenamento ligado', () => {
    const config = `\n${CONFIG.replaceAll('\r\n', '\n')}`
    const secao = (nome) => `\n${config.split(`\n[${nome}]\n`)[1]?.split('\n[')[0]}\n`
    expect(secao('auth')).toContain('\nenable_signup = false\n')
    expect(secao('auth')).toContain('\nenable_anonymous_sign_ins = false\n')
    expect(secao('auth.email')).toContain('\nenable_signup = true\n')
    expect(secao('db')).toContain('\nmajor_version = 17\n')
    for (const fora of ['db.seed', 'realtime', 'studio', 'analytics']) {
      expect(secao(fora)).toContain('\nenabled = false\n')
    }
    /* As fotos das notícias (change imagem-das-noticias, D1): sem ele, a migração 0023 nem se aplica. */
    expect(secao('storage')).toContain('\nenabled = true\n')
    /* A captura de e-mail, da recuperar-a-senha (D9). O resto do e-mail: email-da-troca.test.mjs. */
    expect(secao('local_smtp')).toContain('\nenabled = true\n')
  })
})

afterAll(() => {
  process.stdout.write(`banco local · execuções falsas conferidas: ${execucoes}\n`)
})
