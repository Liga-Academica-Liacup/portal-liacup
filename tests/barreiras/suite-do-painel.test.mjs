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
import { executar as executarNoBancoLocal } from '../../scripts/banco-local/funcoes.mjs'
import { IDENTIFICADOR_DE_PRODUCAO } from '../../scripts/projetos-do-banco/funcoes.mjs'
import {
  FORMA_DO_ROTULO,
  provaDaContagem,
  resumoDaProva,
} from '../../scripts/registrar-prova-da-contagem/funcoes.mjs'
import { abrirContas, PREFIXO } from '../../scripts/testar-painel/contas.mjs'
import {
  executar,
  lerDaMaquina,
  lerDoProjetoDeTeste,
  SAIDA,
} from '../../scripts/testar-painel/funcoes.mjs'
import { nomeDaSuite, palavrasDoBancoLocal } from '../../scripts/testar-painel/partes.mjs'
import { abrirProvas, PREFIXO_DA_PROVA } from '../../scripts/testar-painel/provas.mjs'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const junto = (...pedacos) => pedacos.join('')
const PUBLICA = junto('sb_publi', 'shable_', 'P'.repeat(24))
const SECRETA = junto('sb_se', 'cret_', 'S'.repeat(24))
const SAL = 'o-sal-sorteado-desta-execucao'
const PROVA = provaDaContagem(SAL)
const DA_TELA = 'valor-da-credencial'
const DAS_PREVIAS = 'previas-2026-12'
const LOCAL = {
  SUPABASE_TESTE_URL: 'http://127.0.0.1:24321',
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

/** A tabela das provas falsa, com a parte da biblioteca que a suíte usa. */
function provasFalsas(iniciais, falhar = {}) {
  const linhas = new Map(iniciais.map((rotulo) => [rotulo, 'resumo-de-outro']))
  const pedidos = []
  const from = (tabela) => {
    let acao = 'contar'
    let acha = () => true
    let nova = null
    const consulta = {
      delete: () => ((acao = 'apagar'), consulta),
      insert: (linha) => ((acao = 'registrar'), (nova = linha), consulta),
      like: (_c, padrao) => ((acha = (r) => r.startsWith(padrao.slice(0, -1))), consulta),
      eq: (_c, valor) => ((acha = (r) => r === valor), consulta),
      select: async () => {
        pedidos.push(`${tabela} ${acao}`)
        if (falhar[acao]?.(pedidos.length)) return { data: null, error: new Error(PROVA) }
        if (acao === 'registrar') {
          linhas.set(nova.rotulo, nova.resumo_da_prova)
          return { data: [{ rotulo: nova.rotulo }], error: null }
        }
        const alvos = [...linhas.keys()].filter(acha)
        if (acao === 'apagar') alvos.forEach((rotulo) => linhas.delete(rotulo))
        return { data: alvos.map((rotulo) => ({ rotulo })), error: null }
      },
    }
    return consulta
  }
  return { linhas, pedidos, criar: () => ({ from }) }
}

/** O comando inteiro, com tudo falso. `suite` recebe o serviço e age como os testes agiriam. */
async function rodar(opcoes = {}) {
  const { ler = () => lerDaMaquina(LOCAL), iniciais = ['a@x', 'b@x'], falhar } = opcoes
  const { construcao = { codigo: 0, saida: '' }, restos = [], suite = criarEApagar } = opcoes
  writeFileSync(LISTA, opcoes.lista ?? '')
  const servico = servicoFalso(iniciais, { falhar })
  const provas = provasFalsas(opcoes.provas ?? [DAS_PREVIAS], opcoes.falharProva)
  const etapas = []
  const linhas = []
  let codigo
  try {
    codigo = await executar({
      ler,
      nome: opcoes.nome,
      segredosDaTela: [DA_TELA],
      sortear: () => SAL,
      execucao: 'esta',
      abrirContas: (acesso, execucao) =>
        abrirContas(acesso, { execucao, lista: LISTA }, { criar: servico.criar }),
      abrirProvas: (acesso, execucao) => abrirProvas(acesso, execucao, { criar: provas.criar }),
      iniciarConstrucao: () => etapas.push('compilar'),
      esperarConstrucao: async () => construcao,
      rodarSuite: async (recebido) => {
        etapas.push('suíte')
        return suite(servico, recebido, provas)
      },
      listarRestos: () => restos,
      imprimir: (linha) => linhas.push(linha),
    })
  } catch {
    codigo = 'lançou'
  }
  const saida = linhas.join('\n')
  for (const valor of [PUBLICA, SECRETA, SAL, PROVA, DA_TELA]) expect(saida).not.toContain(valor)
  return {
    ...{ codigo, etapas, saida, contas: [...servico.contas.values()] },
    ...{ pedidos: [...servico.pedidos, ...provas.pedidos], provas: [...provas.linhas.keys()] },
  }
}

function criar({ contas }, id, email) {
  contas.set(id, email)
  appendFileSync(LISTA, `${id}\n`)
}
const criarEApagar = (servico, { dizer }) => {
  criar(servico, 'nova', `${PREFIXO}esta.1@example.com`)
  servico.contas.delete('nova')
  dizer(`1 passed ${SECRETA} ${SAL} ${PROVA} ${DA_TELA}`)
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

describe('só alguns arquivos (encurtar-os-testes, D3)', () => {
  const nome = nomeDaSuite(['a-edital.painel.ts'])
  it('RP-12: no verde e no vermelho, o resultado diz que foi só uma parte, e nunca o da suíte inteira', async () => {
    for (const [mudanca, palavra] of [
      [{}, 'PASSOU'],
      [{ suite: () => ({ codigo: 1 }) }, 'FALHOU'],
      [{ construcao: { codigo: 1, saida: '' } }, 'NAO EXECUTADA'],
    ]) {
      const { saida } = await rodar({ nome, ...mudanca })
      expect(saida).toContain(
        `=== ${palavra} — SÓ UMA PARTE do painel (arquivos: a-edital.painel.ts)`
      )
      expect(saida).not.toContain(`${palavra} — suíte do painel`)
    }
  })

  /* O script do banco local de verdade, com os programas falsos: é dele a última linha. */
  const fimDoBancoLocal = (arquivos, codigo) => {
    const linhas = []
    const palavras = palavrasDoBancoLocal(arquivos)
    const estado = JSON.stringify({
      API_URL: LOCAL.SUPABASE_TESTE_URL,
      DB_URL: junto('postgres', 'ql://', '127.0.0.1:24322/postgres'),
      PUBLISHABLE_KEY: PUBLICA,
      SECRET_KEY: SECRETA,
    })
    executarNoBancoLocal({
      config: 'project_id = "portal-liacup"',
      seed: null,
      migracoes: ['0001.sql'],
      criarPasta: () => 'pasta-falsa',
      apagarPasta: () => {},
      rodarCli: () => ({ codigo: 0, saida: estado, erro: '' }),
      rodarDocker: () => ({ codigo: 0, saida: '1', erro: '' }),
      etapas: () => [[palavras.etapa, () => ({ codigo, saida: '', erro: '' })]],
      palavras,
      imprimir: (linha) => linhas.push(linha),
    })
    return linhas
  }
  it('RP-12: a última linha, do banco local, também: no verde e no vermelho', () => {
    const arquivos = ['a-edital.painel.ts', 'foto.sozinho.painel.ts']
    const parcial = `SÓ UMA PARTE do painel (arquivos: ${arquivos.join(', ')}) no banco local`
    expect(fimDoBancoLocal(arquivos, 0).at(-1)).toBe(
      `=== PASSOU — ${parcial}: banco criado, só esses arquivos rodados e banco apagado ===`
    )
    expect(fimDoBancoLocal(arquivos, 1).slice(-2)).toEqual([
      `=== FALHOU — ${parcial} ===`,
      '  só uma parte do painel terminou com erro (código 1)',
    ])
  })
  it('sem --arquivo, a última linha é a de sempre', () => {
    expect(fimDoBancoLocal(undefined, 0).at(-1)).toBe(
      '=== PASSOU — suíte do painel no banco local: banco criado, suíte rodada e banco apagado ==='
    )
  })
})

describe('a prova da contagem', () => {
  const DA_EXECUCAO = `${PREFIXO_DA_PROVA}esta`

  it('registrada antes da suíte, só o resumo, e apagada no fim, sem tocar na das prévias', async () => {
    let durante
    const r = await rodar({
      suite: (servico, recebido, { linhas }) => {
        durante = new Map(linhas)
        return criarEApagar(servico, recebido)
      },
    })
    expect(r.codigo).toBe(SAIDA.PASSOU)
    expect([...durante.keys()]).toEqual([DAS_PREVIAS, DA_EXECUCAO])
    expect(durante.get(DA_EXECUCAO)).toBe(resumoDaProva(PROVA))
    expect(DA_EXECUCAO + 'a'.repeat(4)).toMatch(FORMA_DO_ROTULO)
    expect(r.provas).toEqual([DAS_PREVIAS])
    expect(r.saida).toContain('provas da contagem no projeto: antes 1 · depois 1')
  })

  it('as sobras de uma execução interrompida saem, e só as desta suíte', async () => {
    const outras = [DAS_PREVIAS, 'suite-de-politicas-1']
    const r = await rodar({ provas: [...outras, `${PREFIXO_DA_PROVA}velha`] })
    expect(r.codigo).toBe(SAIDA.PASSOU)
    expect(r.provas).toEqual(outras)
    expect(r.saida).toContain('depois 2 · sobras de uma execução anterior 1')
  })

  it('RP-12: suíte vermelha, suíte que lança ou contas que não respondem: a prova sai igual', async () => {
    const lancar = () => {
      throw new Error(PROVA)
    }
    for (const [mudanca, codigo] of [
      [{ suite: () => ({ codigo: 1 }) }, SAIDA.FALHOU],
      [{ suite: lancar }, 'lançou'],
      [{ falhar: { listar: (n) => n > 4 } }, SAIDA.FALHOU],
    ]) {
      const r = await rodar(mudanca)
      expect([r.codigo, r.provas]).toEqual([codigo, [DAS_PREVIAS]])
    }
  })

  it('RP-12: sem ler ou sem registrar a prova, a suíte não roda', async () => {
    for (const falharProva of [{ contar: () => true }, { registrar: () => true }]) {
      const r = await rodar({ falharProva })
      expect(r.codigo).toBe(SAIDA.NAO_EXECUTADA)
      expect(r.etapas).not.toContain('suíte')
      expect(r.saida).toContain('nada foi provado sobre o painel')
    }
  })

  it('RP-12: a prova que não se apaga, ou uma a mais no fim: código 1', async () => {
    const presa = await rodar({ falharProva: { apagar: (n) => n > 2 } })
    expect(presa.codigo).toBe(SAIDA.FALHOU)
    expect(presa.saida).toContain('a prova da contagem não foi apagada ou contada')
    const aMais = await rodar({
      suite: (s, r, { linhas }) => (linhas.set('outra', 'x'), criarEApagar(s, r)),
    })
    expect(aMais.codigo).toBe(SAIDA.FALHOU)
    expect(aMais.saida).toContain('eram 1 provas da contagem, e ficaram 2')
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
