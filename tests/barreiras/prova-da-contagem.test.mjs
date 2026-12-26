/*
 * @vitest-environment node
 *
 * O registro da prova da contagem (change recuperar-a-senha, D2; spec camada-de-dados, "Cada
 * ambiente registra a prova do próprio segredo").
 *
 * NENHUM CASO FAZ REDE NEM LÊ O `.env` DE VERDADE: o banco é falso, em memória. O sal e as chaves são
 * inventados, e nenhuma linha impressa pode trazer o sal, a prova, o resumo dela nem uma chave. Que
 * a chave de produção do `.env` nunca é usada, como processo, está em chave-de-producao.test.mjs.
 */
import { readFileSync } from 'node:fs'
import { afterAll, describe, expect, it } from 'vitest'
import { PROJETOS } from '../../scripts/projetos-do-banco/funcoes.mjs'
import {
  executar,
  FORMA_DO_ROTULO,
  provaDaContagem,
  resumoDaProva,
  SAIDA,
} from '../../scripts/registrar-prova-da-contagem/funcoes.mjs'
import { provaDaContagem as provaDoSite } from '../../src/lib/utils/prova-da-contagem'

const junto = (...pedacos) => pedacos.join('')
const IDENTIFICADORES = { teste: 'testetestetestetest0', producao: 'producaoproducaopro1' }
const secreta = (marca) => junto('sb_se', 'cret_', marca, 'S'.repeat(20))
const DE_TESTE = secreta('teste')
const DO_TERMINAL = secreta('terminal')
const DO_ARQUIVO = secreta('arquivo')
const SAL = 'sal-inventado-deste-teste-com-43-caracteres'
const SAL_DO_ARQUIVO = 'outro-sal-inventado-que-mora-no-arquivo-env'
const DESDE = '2026-12-26T12:00:00.000Z'

const env = (mais = []) =>
  [
    `${PROJETOS.teste.endereco}=https://${IDENTIFICADORES.teste}.supabase.co`,
    `${PROJETOS.teste.servico}=${DE_TESTE}`,
    `${PROJETOS.producao.endereco}=https://${IDENTIFICADORES.producao}.supabase.co`,
    ...mais,
  ].join('\n')

const SECRETOS = [SAL, SAL_DO_ARQUIVO].flatMap((sal) => [
  ...[sal, provaDaContagem(sal), resumoDaProva(provaDaContagem(sal))],
])
let execucoes = 0
let recusadas = 0

/** O comando inteiro, com o banco falso. `resposta(pedido)` troca a resposta de um pedido. */
async function rodar(argumentos, opcoes = {}) {
  const { ambiente = { SAL_DO_RESUMO_DE_ORIGEM: SAL }, textoDoEnv = env(), resposta } = opcoes
  const linhas = new Map(opcoes.registros ?? [])
  const pedidos = []
  const ditas = []
  const ler = async (endereco, { method, headers, body }) => {
    const url = new URL(endereco)
    const corpo = body === undefined ? undefined : JSON.parse(body)
    const pedido = { projeto: url.hostname.split('.')[0], method, url, corpo }
    pedidos.push({ ...pedido, apikey: new Headers(headers).get('apikey') })
    const trocada = resposta?.(pedido)
    if (trocada !== undefined) return trocada
    if (method === 'POST') {
      if (linhas.has(corpo.rotulo)) return new Response(JSON.stringify(corpo), { status: 409 })
      linhas.set(corpo.rotulo, corpo.resumo_da_prova)
      return new Response(null, { status: 201 })
    }
    if (method === 'DELETE') {
      const total = linhas.delete(url.searchParams.get('rotulo').replace('eq.', '')) ? 1 : 0
      return new Response(null, { status: 204, headers: { 'content-range': `*/${total}` } })
    }
    return Response.json([...linhas.keys()].map((rotulo) => ({ rotulo, registrada_em: DESDE })))
  }
  const codigo = await executar({
    argumentos,
    lerEnv: () => textoDoEnv,
    ambiente,
    ler,
    imprimir: (linha) => ditas.push(linha),
    identificadorDeProducao: IDENTIFICADORES.producao,
  })
  const saida = ditas.join('\n')
  for (const valor of [...SECRETOS, DE_TESTE, DO_TERMINAL, DO_ARQUIVO])
    expect(saida.includes(valor), 'um valor secreto na saída').toBe(false)
  for (const { url } of pedidos)
    for (const valor of SECRETOS)
      expect(url.href.includes(valor), 'segredo no endereço').toBe(false)
  execucoes += 1
  return { codigo, saida, pedidos, linhas }
}
const registrar = (rotulo, projeto = 'teste') => [
  ...['registrar', '--projeto', projeto],
  ...['--rotulo', rotulo],
]

describe('a prova', () => {
  it('é a mesma no script e no site, e tem a forma que o banco aceita', () => {
    for (const sal of [SAL, SAL_DO_ARQUIVO]) {
      expect(provaDaContagem(sal) === provaDoSite(sal), 'as duas contas').toBe(true)
      expect(provaDaContagem(sal)).toMatch(/^[A-Za-z0-9_-]{43}$/)
      expect(resumoDaProva(provaDaContagem(sal))).toMatch(/^[0-9a-f]{64}$/)
    }
    expect(provaDaContagem(SAL) === provaDaContagem(SAL_DO_ARQUIVO)).toBe(false)
  })
  it('o rótulo tem a forma da migração', () => {
    const migracao = readFileSync(
      new URL('../../supabase/migrations/0020_prova_da_contagem.sql', import.meta.url),
      'utf8'
    )
    expect(migracao).toContain(`check (rotulo ~ '${FORMA_DO_ROTULO.source}')`)
  })
})

describe('registrar, listar e apagar', () => {
  it('RP-12: grava só o rótulo e o resumo, nunca a prova em claro nem o sal', async () => {
    const r = await rodar(registrar('previas-2026-12'))
    expect(r.codigo).toBe(SAIDA.EXECUTADA)
    const [gravado, lista] = r.pedidos
    expect(Object.keys(gravado.corpo).sort()).toEqual(['resumo_da_prova', 'rotulo'])
    const certo = gravado.corpo.resumo_da_prova === resumoDaProva(provaDaContagem(SAL))
    expect(certo, 'o que foi gravado é o resumo da prova').toBe(true)
    expect([gravado.method, lista.method]).toEqual(['POST', 'GET'])
    expect(lista.url.searchParams.get('select')).toBe('rotulo,registrada_em')
    expect(r.saida).toContain('ambientes registrados: 1')
    expect(r.saida).toContain(`previas-2026-12 · desde ${DESDE}`)
  })
  it('rótulo que já existe: código 1, e o registro antigo fica', async () => {
    const r = await rodar(registrar('previas'), { registros: [['previas', 'antigo']] })
    expect([r.codigo, r.pedidos.length]).toEqual([SAIDA.RECUSADA, 1])
    expect(r.linhas.get('previas')).toBe('antigo')
    expect(r.saida).toContain('Nada mudou')
  })
  it('lista sem sal nenhum; vazia, diz que ninguém entra', async () => {
    const r = await rodar(['listar', '--projeto', 'teste'], { ambiente: {} })
    expect(r.codigo).toBe(SAIDA.EXECUTADA)
    expect(r.saida).toContain('ambientes registrados: 0')
    expect(r.saida).toContain('ninguém entra')
  })
  it('apaga só o rótulo pedido; o que não existe dá código 1', async () => {
    const registros = [
      ['previas', 'a'],
      ['producao-1', 'b'],
    ]
    const apagar = (rotulo) =>
      rodar(['apagar', '--projeto', 'teste', '--rotulo', rotulo], { ambiente: {}, registros })
    const r = await apagar('previas')
    expect(r.codigo).toBe(SAIDA.EXECUTADA)
    expect([...r.linhas.keys()]).toEqual(['producao-1'])
    const nenhum = await apagar('outro')
    expect([nenhum.codigo, nenhum.linhas.size]).toEqual([SAIDA.RECUSADA, 2])
  })
  it('em produção, com a chave e o sal do terminal: só fala com produção', async () => {
    const ambiente = { [PROJETOS.producao.servico]: DO_TERMINAL, SAL_DO_RESUMO_DE_ORIGEM: SAL }
    const r = await rodar(registrar('producao-2026-12', 'producao'), { ambiente })
    expect(r.codigo).toBe(SAIDA.EXECUTADA)
    for (const { projeto, apikey } of r.pedidos) {
      expect(projeto).toBe(IDENTIFICADORES.producao)
      expect(apikey === DO_TERMINAL).toBe(true)
    }
  })
})

describe('RP-12: não executada, com 0 pedidos', () => {
  const recusar = async (argumentos, opcoes, citado) => {
    const r = await rodar(argumentos, opcoes)
    expect([r.codigo, r.pedidos]).toEqual([SAIDA.NAO_EXECUTADA, []])
    expect(r.saida).toContain('Nenhum pedido foi feito')
    expect(r.saida).toContain(citado)
    recusadas += 1
    return r
  }
  it('a chave de produção só no `.env`: ignorada com aviso, nas três ações', async () => {
    const textoDoEnv = env([`${PROJETOS.producao.servico}=${DO_ARQUIVO}`])
    for (const argumentos of [
      registrar('producao-1', 'producao'),
      ['listar', '--projeto', 'producao'],
      ['apagar', '--projeto', 'producao', '--rotulo', 'producao-1'],
    ]) {
      const r = await recusar(argumentos, { textoDoEnv }, 'não está no terminal')
      expect(r.saida).toContain('AVISO')
    }
  })
  it('o sal só no `.env`, vazio, curto ou com espaço', async () => {
    const textoDoEnv = env([`SAL_DO_RESUMO_DE_ORIGEM=${SAL_DO_ARQUIVO}`])
    await recusar(registrar('previas'), { textoDoEnv, ambiente: {} }, 'não está no terminal')
    for (const [sal, citado] of [
      ['', 'não está no terminal'],
      ['curto', 'menos de 32'],
      [`${SAL}\n`, 'espaço ou quebra'],
      [`${SAL} x`, 'espaço ou quebra'],
    ]) {
      await recusar(registrar('previas'), { ambiente: { SAL_DO_RESUMO_DE_ORIGEM: sal } }, citado)
    }
  })
  it('pedido errado, e o que se digitou não é repetido', async () => {
    const digitado = 'Valor-Digitado-No-Lugar-Errado'
    for (const [argumentos, citado] of [
      [[], 'A ação é registrar'],
      [['toString'], 'A ação é registrar'],
      [['registrar', '--rotulo', 'previas'], 'Diga o projeto'],
      [registrar('previas', 'homologacao'), 'Diga o projeto'],
      [['registrar', '--projeto', 'teste'], 'Diga o --rotulo'],
      [registrar(digitado), 'Diga o --rotulo'],
      [registrar('a&rotulo=neq.x'), 'Diga o --rotulo'],
      [registrar('suite-do-painel-1'), 'é dos testes'],
      [[...registrar('previas'), digitado], 'não conhece'],
      [['listar', '--projeto', 'teste', '--rotulo', 'previas'], 'não conhece'],
      [[...registrar('previas'), '--sal', digitado], 'não conhece'],
    ]) {
      const r = await recusar(argumentos, {}, citado)
      expect(r.saida).not.toContain(digitado)
    }
  })
  it('os dois endereços do `.env` trocados', async () => {
    const trocado = env()
      .replace(IDENTIFICADORES.teste, 'x')
      .replace(IDENTIFICADORES.producao, IDENTIFICADORES.teste)
      .replace('//x.', `//${IDENTIFICADORES.producao}.`)
    await recusar(registrar('previas'), { textoDoEnv: trocado }, 'PRODUCAO')
  })
})

describe('RP-12: não confirmada, código 2', () => {
  const eco = () => {
    throw new Error(`falhou com ${SAL}`)
  }
  const casos = [
    ['a tabela não existe', () => new Response(SAL, { status: 404 }), 'falta a migração 0020'],
    ['a chave recusada', () => new Response(SAL, { status: 401 }), 'resposta 401'],
    ['sem resposta', eco, 'falha de rede'],
  ]
  for (const [caso, resposta, citado] of casos) {
    it(`${caso}, nas três ações`, async () => {
      for (const argumentos of [
        registrar('previas'),
        ['listar', '--projeto', 'teste'],
        ['apagar', '--projeto', 'teste', '--rotulo', 'previas'],
      ]) {
        const r = await rodar(argumentos, { resposta })
        expect(r.codigo).toBe(SAIDA.NAO_EXECUTADA)
        expect(r.saida).toContain(citado)
        expect(r.saida).toContain('NAO CONFIRMADA')
      }
    })
  }
  it('gravado, mas a lista de depois não veio, ou veio fora da forma', async () => {
    for (const lista of [() => new Response('x'), () => Response.json([{ rotulo: SAL }])]) {
      const resposta = ({ method }) => (method === 'GET' ? lista() : undefined)
      const r = await rodar(registrar('previas'), { resposta })
      expect(r.codigo).toBe(SAIDA.NAO_EXECUTADA)
      expect(r.saida).toContain('Os registros não foram lidos')
    }
  })
})

it('o comando está no package.json', () => {
  const { scripts } = JSON.parse(
    readFileSync(new URL('../../package.json', import.meta.url), 'utf8')
  )
  expect(scripts['banco:prova']).toBe('node scripts/registrar-prova-da-contagem.mjs')
})

afterAll(() => {
  process.stdout.write(
    `prova da contagem · execuções conferidas: ${execucoes} · recusadas com 0 pedidos: ${recusadas}\n`
  )
})
