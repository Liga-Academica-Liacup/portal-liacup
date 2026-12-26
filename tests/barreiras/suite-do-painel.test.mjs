/*
 * @vitest-environment node
 *
 * O teste do comando da suíte do painel (change entrar-no-painel, 4.1, D6; spec fundacao-e-ci, "A
 * entrada é provada com contas de verdade, sem segredo e nunca em produção").
 *
 * NENHUM CASO COMPILA O SITE, ABRE NAVEGADOR NEM FAZ PEDIDO: o serviço de contas e os processos são
 * falsos. O que se prova aqui é o que o comando faz com cada resultado: quando recusa, quando diz
 * que não rodou, e que as contas são apagadas e contadas mesmo com a suíte vermelha.
 */
import { spawnSync } from 'node:child_process'
import {
  appendFileSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { IDENTIFICADOR_DE_PRODUCAO } from '../../scripts/projetos-do-banco/funcoes.mjs'
import { abrirContas, PREFIXO } from '../../scripts/testar-painel/contas.mjs'
import {
  executar,
  lerDaMaquina,
  lerDoProjetoDeTeste,
  SAIDA,
} from '../../scripts/testar-painel/funcoes.mjs'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const junto = (...pedacos) => pedacos.join('')
const PUBLICA = junto('sb_publi', 'shable_', 'P'.repeat(24))
const SECRETA = junto('sb_se', 'cret_', 'S'.repeat(24))
const SAL = 'o-sal-sorteado-desta-execucao'
const DA_TELA = 'valor-da-credencial'
const LOCAL = {
  SUPABASE_TESTE_URL: 'http://127.0.0.1:54321',
  SUPABASE_TESTE_ANON_KEY: PUBLICA,
  SUPABASE_TESTE_SERVICE_ROLE_KEY: SECRETA,
}

const pasta = mkdtempSync(join(tmpdir(), 'suite-do-painel-'))
afterAll(() => rmSync(pasta, { recursive: true, force: true }))
const LISTA = join(pasta, 'contas.txt')

/** O serviço de contas falso. As contas se dividem em páginas, como no de verdade. */
function servicoFalso(iniciais, { falhar = {} } = {}) {
  const contas = new Map(iniciais.map((email, i) => [`id-${i}`, email]))
  const pedidos = []
  const admin = {
    listUsers: async ({ page, perPage }) => {
      pedidos.push('listar')
      if (falhar.listar?.(pedidos.length)) return { data: null, error: new Error(SECRETA) }
      const todas = [...contas].map(([id, email]) => ({ id, email }))
      return { data: { users: todas.slice((page - 1) * perPage, page * perPage) }, error: null }
    },
    deleteUser: async (id) => {
      pedidos.push('apagar')
      if (falhar.apagar) return { error: new Error(SECRETA) }
      contas.delete(id)
      return { error: null }
    },
  }
  return { contas, pedidos, criar: () => ({ auth: { admin } }) }
}

/** O comando inteiro, com tudo falso. `suite` recebe o serviço e age como os testes agiriam. */
async function rodar(opcoes = {}) {
  const { ler = () => lerDaMaquina(LOCAL), iniciais = ['a@x', 'b@x'], falhar } = opcoes
  const { construcao = { codigo: 0, saida: '' }, restos = [], suite = criarEApagar } = opcoes
  writeFileSync(LISTA, opcoes.lista ?? '')
  const servico = servicoFalso(iniciais, { falhar })
  const etapas = []
  const linhas = []
  let codigo
  try {
    codigo = await executar({
      ler,
      segredosDaTela: [DA_TELA],
      sortear: () => SAL,
      execucao: 'esta',
      abrirContas: (acesso, execucao) =>
        abrirContas(acesso, { execucao, lista: LISTA }, { criar: servico.criar }),
      iniciarConstrucao: () => etapas.push('compilar'),
      esperarConstrucao: async () => construcao,
      rodarSuite: async (recebido) => {
        etapas.push('suíte')
        return suite(servico, recebido)
      },
      listarRestos: () => restos,
      imprimir: (linha) => linhas.push(linha),
    })
  } catch {
    codigo = 'lançou'
  }
  const saida = linhas.join('\n')
  for (const valor of [PUBLICA, SECRETA, SAL, DA_TELA]) expect(saida).not.toContain(valor)
  return { codigo, etapas, saida, contas: [...servico.contas.values()], pedidos: servico.pedidos }
}

function criar({ contas }, id, email) {
  contas.set(id, email)
  appendFileSync(LISTA, `${id}\n`)
}
const criarEApagar = (servico, { dizer }) => {
  criar(servico, 'nova', `${PREFIXO}esta.1@example.com`)
  servico.contas.delete('nova')
  dizer(`1 passed ${SECRETA} ${SAL} ${DA_TELA}`)
  return { codigo: 0 }
}

describe('o caminho certo', () => {
  it('conta, compila, roda, conta de novo, e nenhum segredo sai', async () => {
    const r = await rodar()
    expect(r.codigo).toBe(SAIDA.PASSOU)
    expect(r.etapas).toEqual(['compilar', 'suíte'])
    expect(r.saida).toContain('contas no projeto: antes 2 · depois 2 · criadas pela suíte 1')
    expect(r.saida).toContain('=== PASSOU — suíte do painel · banco local ===')
  })

  it('as sobras de uma execução interrompida saem antes, pelo nome e pela lista', async () => {
    const r = await rodar({
      iniciais: ['a@x', `${PREFIXO}outra.1@example.com`, 'sem-o-nome-por-exclusao-suave'],
      lista: 'id-2\n',
    })
    expect(r.codigo).toBe(SAIDA.PASSOU)
    expect(r.contas).toEqual(['a@x'])
    expect(r.saida).toContain('sobras de uma execução anterior 2')
  })

  it('mais de uma página de contas: todas contadas, e nenhuma de fora da suíte apagada', async () => {
    const r = await rodar({ iniciais: Array.from({ length: 450 }, (_, i) => `${i}@x`) })
    expect(r.saida).toContain('antes 450 · depois 450')
    expect(r.contas).toHaveLength(450)
  })
})

describe('nunca verde por omissão', () => {
  const TESTE = 't'.repeat(20)
  const env = (doTeste, daProducao = IDENTIFICADOR_DE_PRODUCAO) =>
    [
      `NEXT_PUBLIC_SUPABASE_URL=https://${daProducao}.supabase.co`,
      `SUPABASE_TESTE_URL=https://${doTeste}.supabase.co`,
      `SUPABASE_TESTE_ANON_KEY=${PUBLICA}`,
      `SUPABASE_TESTE_SERVICE_ROLE_KEY=${SECRETA}`,
    ].join('\n')

  it('o `.env` certo aponta para o projeto de teste', () => {
    const { faltas, acesso } = lerDoProjetoDeTeste({ textoDoEnv: env(TESTE) })
    expect(faltas).toEqual([])
    expect(acesso.endereco).toBe(`https://${TESTE}.supabase.co`)
  })

  it.each([
    [
      'produção no lugar do teste',
      () => lerDoProjetoDeTeste({ textoDoEnv: env(IDENTIFICADOR_DE_PRODUCAO) }),
    ],
    [
      'os dois blocos trocados',
      () => lerDoProjetoDeTeste({ textoDoEnv: env(IDENTIFICADOR_DE_PRODUCAO, TESTE) }),
    ],
    ['`.env` vazio', () => lerDoProjetoDeTeste({ textoDoEnv: '' })],
    [
      'produção no modo local',
      () =>
        lerDaMaquina({
          ...LOCAL,
          SUPABASE_TESTE_URL: `https://${IDENTIFICADOR_DE_PRODUCAO}.supabase.co`,
        }),
    ],
    ['o modo local sem o ambiente', () => lerDaMaquina({})],
  ])('RP-12, %s: não executada, com 0 pedidos', async (_caso, ler) => {
    const r = await rodar({ ler })
    expect(r.codigo).toBe(SAIDA.NAO_EXECUTADA)
    expect(r.pedidos).toEqual([])
    expect(r.etapas).toEqual([])
    expect(r.saida).toContain('Nenhum pedido foi feito.')
    expect(r.saida).toContain('nada foi provado sobre o painel')
  })

  it('RP-12: o serviço de contas não responde, ou o site não compila: a suíte não roda', async () => {
    for (const mudanca of [
      { falhar: { listar: () => true } },
      { construcao: { codigo: 1, saida: `erro com ${SECRETA}` } },
      { construcao: { codigo: null, saida: '' } },
    ]) {
      const r = await rodar(mudanca)
      expect(r.codigo).toBe(SAIDA.NAO_EXECUTADA)
      expect(r.etapas).toEqual(['compilar'])
    }
  })
})

describe('RP-12: a falha é vista, e as contas saem do mesmo jeito', () => {
  it('suíte vermelha, que deixou duas contas, uma sem o nome: código 1, e o projeto como antes', async () => {
    const r = await rodar({
      suite: (servico) => {
        criar(servico, 'x', `${PREFIXO}esta.2@example.com`)
        criar(servico, 'y', 'sem-o-nome-por-exclusao-suave')
        return { codigo: 1 }
      },
    })
    expect(r.codigo).toBe(SAIDA.FALHOU)
    expect(r.contas).toEqual(['a@x', 'b@x'])
    expect(r.saida).toContain('apagadas só no fim 2')
    expect(r.saida).toContain('o Playwright terminou com 1')
  })

  it('a suíte lança: as contas saem antes de o comando parar', async () => {
    const r = await rodar({
      suite: (servico) => {
        criar(servico, 'x', `${PREFIXO}esta.2@example.com`)
        throw new Error(SECRETA)
      },
    })
    expect(r.codigo).toBe('lançou')
    expect(r.contas).toEqual(['a@x', 'b@x'])
  })

  it.each([
    [
      'uma conta a mais no fim, que a suíte não reconhece',
      { suite: (s, r) => (s.contas.set('z', 'c@x'), criarEApagar(s, r)) },
      'eram 2 contas no projeto, e ficaram 3',
    ],
    ['nenhuma conta criada', { suite: () => ({ codigo: 0 }) }, 'nenhuma conta foi criada'],
    [
      'um print gravado',
      { restos: ['test-failed-1.png'] },
      'o Playwright gravou: test-failed-1.png',
    ],
    ['a contagem do fim não responde', { falhar: { listar: (n) => n > 4 } }, 'confira o projeto'],
  ])('%s: código 1', async (_caso, mudanca, esperado) => {
    const r = await rodar(mudanca)
    expect(r.codigo).toBe(SAIDA.FALHOU)
    expect(r.saida).toContain(esperado)
  })
})

describe('os arquivos da suíte', () => {
  it('os dois comandos existem, e a configuração não roda sem eles', () => {
    const { scripts } = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'))
    expect(scripts['test:painel']).toBe('node scripts/testar-painel.mjs')
    expect(scripts['test:painel:local']).toBe('node scripts/testar-painel.mjs --local')
    const r = spawnSync(
      process.execPath,
      [
        join(RAIZ, 'node_modules/@playwright/test/cli.js'),
        ...['test', '--list', '--config', 'playwright.painel.config.ts'],
      ],
      { cwd: RAIZ, encoding: 'utf8', env: { ...process.env, SUITE_DO_PAINEL_PASTA: '' } }
    )
    expect(r.status).not.toBe(0)
    expect(r.stdout + r.stderr).toContain('A suíte do painel só roda por `npm run test:painel`')
  }, 30_000)

  it('nada do que se digita se grava, e nenhum outro comando pega os testes dela', () => {
    const config = readFileSync(join(RAIZ, 'playwright.painel.config.ts'), 'utf8')
    for (const regra of [
      "trace: 'off'",
      "video: 'off'",
      "screenshot: 'off'",
      "reporter: [['list']]",
    ])
      expect(config).toContain(regra)
    const testes = readdirSync(join(RAIZ, 'tests/painel')).filter((a) => /painel\.ts$/.test(a))
    process.stdout.write(`suíte do painel: arquivos de teste ${testes.length}\n`)
    expect(testes.length).toBeGreaterThan(5)
    for (const nome of readdirSync(join(RAIZ, 'tests/painel')))
      expect(nome).not.toMatch(/\.(test|spec)\./)
  })
})
