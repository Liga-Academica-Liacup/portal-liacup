/*
 * @vitest-environment node
 *
 * O teste da conferência das chaves do banco (change papeis-da-diretoria-no-banco, D1,
 * tarefa 2.2), e do que ela divide com a contagem em scripts/projetos-do-banco/.
 *
 * NENHUM CASO FAZ REDE NEM LÊ O `.env` DE VERDADE. A leitura é falsa, e decide a resposta
 * pelas chaves que chegaram, como o banco faria. Os casos de processo copiam o script para
 * uma pasta temporária, com um `.env` falso ao lado e o `fetch` trocado.
 *
 * TODA EXECUÇÃO PASSA PELAS MESMAS CONFERÊNCIAS, dentro de rodar(): só `HEAD`, só os dois
 * endereços falsos, só as duas tabelas, e nenhum valor de chave numa linha impressa.
 *
 * NENHUMA CHAVE FALSA ESTÁ ESCRITA INTEIRA AQUI: cada uma é montada na hora. Os nomes das
 * variáveis vêm do módulo, e o .env.example confere se são os do projeto.
 */
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { executar, MEDIDAS } from '../../scripts/conferir-chaves-do-banco/funcoes.mjs'
import {
  criarImpressora,
  IDENTIFICADOR_DE_PRODUCAO,
  lerOpcoes,
  lerProjetos,
  PROJETOS,
  valoresDaLinha,
} from '../../scripts/projetos-do-banco/funcoes.mjs'
import { lerValorDeProva } from '../valor-de-prova.mjs'

const junto = (...pedacos) => pedacos.join('')
const emBase64 = (objeto) => Buffer.from(JSON.stringify(objeto)).toString('base64url')
const jwt = (papel, ref) =>
  [
    emBase64({ alg: 'HS256', typ: 'JWT' }),
    emBase64({ iss: 'supabase', ref, role: papel }),
    'V'.repeat(43),
  ].join('.')

const IDENTIFICADORES = { teste: 'testetestetestetest0', producao: 'producaoproducaopro1' }

// As 4 chaves falsas de um projeto, cada uma diferente das outras.
const chavesDe = (nome) => ({
  publica: junto('sb_publi', 'shable_', nome, 'P'.repeat(20)),
  servico: junto('sb_se', 'cret_', nome, 'S'.repeat(20)),
  publicaAntiga: jwt('anon', IDENTIFICADORES[nome]),
  servicoAntiga: jwt('service_role', IDENTIFICADORES[nome]),
})
const CHAVES = { teste: chavesDe('teste'), producao: chavesDe('producao') }
const TODAS_AS_CHAVES = Object.values(CHAVES).flatMap((chaves) => Object.values(chaves))

/*
 * Os valores do `.env` falso, por nome de variável. `mudar` troca ou tira (undefined) um.
 * As duas secretas de produção vêm só do terminal (seguranca-do-painel, D1): TERMINAL.
 */
function montarEnv(mudar = {}) {
  const valores = {}
  for (const [nome, projeto] of Object.entries(PROJETOS)) {
    valores[projeto.endereco] = `https://${IDENTIFICADORES[nome]}.supabase.co`
    valores[projeto.publica] = CHAVES[nome].publica
    valores[`${projeto.publica}_ANTIGA`] = CHAVES[nome].publicaAntiga
    if (nome === 'producao') continue
    valores[projeto.servico] = CHAVES[nome].servico
    valores[`${projeto.servico}_ANTIGA`] = CHAVES[nome].servicoAntiga
  }
  return Object.entries({ ...valores, ...mudar })
    .filter(([, valor]) => valor !== undefined)
    .map(([nome, valor]) => `${nome}=${valor}`)
    .join('\n')
}

const TERMINAL = {
  [PROJETOS.producao.servico]: CHAVES.producao.servico,
  [`${PROJETOS.producao.servico}_ANTIGA`]: CHAVES.producao.servicoAntiga,
}

/*
 * O banco falso, com o papel decidido como no de verdade (medido em 19/12/2026): pela
 * chave secreta nova no `apikey`, ou pelo JWT em `Authorization`. A chave de serviço antiga
 * só no `apikey` cai no papel anônimo. Sem as antigas, a pública antiga, a de serviço antiga e o JWT antigo em
 * `Authorization` são recusados. `trocar({ projeto, medida })` muda uma resposta: devolve
 * um código, ou uma função que lança, ou undefined para deixar a de sempre.
 */
function bancoFalso({ antigasValem, trocar = () => undefined }) {
  const pedidos = []
  const ler = async (endereco, opcoes) => {
    const url = new URL(endereco)
    const projeto = Object.keys(IDENTIFICADORES).find(
      (nome) => url.hostname === `${IDENTIFICADORES[nome]}.supabase.co`
    )
    const cabecalhos = new Headers(opcoes.headers)
    const qual = (valor) =>
      Object.keys(CHAVES[projeto]).find((nome) => CHAVES[projeto][nome] === valor)
    const apikey = qual(cabecalhos.get('apikey'))
    const autorizacao = cabecalhos.get('authorization')
    const jwtEnviado = autorizacao === null ? undefined : qual(autorizacao.slice(7))
    const tabela = url.pathname.replace('/rest/v1/', '')
    const medida = jwtEnviado !== undefined && apikey === 'publica' ? 'm1' : apikey
    pedidos.push({ endereco, opcoes, projeto, tabela, medida })

    const trocada = trocar({ projeto, medida })
    if (typeof trocada === 'function') return trocada()
    if (trocada !== undefined) return new Response(null, { status: trocada })
    const usadas = [apikey, jwtEnviado].filter((nome) => nome !== undefined)
    const papel = apikey === 'servico' || jwtEnviado === 'servicoAntiga' ? 'servico' : 'anonimo'
    if (apikey === undefined) return new Response(null, { status: 401 })
    if (!antigasValem && usadas.some((nome) => nome.endsWith('Antiga'))) {
      return new Response(null, { status: 401 })
    }
    if (tabela === 'controle_de_origem' && papel !== 'servico') {
      return new Response(null, { status: 401 })
    }
    return new Response(null, { status: 200 })
  }
  return { ler, pedidos }
}

let execucoes = 0
let pedidosConferidos = 0

function conferirSaida(linhas) {
  const saida = linhas.join('\n')
  for (const chave of TODAS_AS_CHAVES) {
    expect(saida).not.toContain(chave)
    expect(saida).not.toContain(chave.slice(-20))
  }
  for (const identificador of Object.values(IDENTIFICADORES)) {
    expect(saida).not.toContain(identificador)
  }
  return saida
}

async function rodar({ argumentos, env = montarEnv(), antigasValem = true, trocar, limite }) {
  const { ler, pedidos } = bancoFalso({ antigasValem, trocar })
  const linhas = []
  const codigo = await executar({
    argumentos,
    lerEnv: () => env,
    ambiente: TERMINAL,
    ler,
    imprimir: (linha) => linhas.push(linha),
    tempoLimiteMs: limite,
    identificadorDeProducao: IDENTIFICADORES.producao,
  })
  for (const { endereco, opcoes, projeto, tabela } of pedidos) {
    expect(opcoes.method).toBe('HEAD')
    expect(opcoes.body).toBeUndefined()
    expect(opcoes.redirect).toBe('manual')
    expect(opcoes.signal).toBeInstanceOf(AbortSignal)
    expect(projeto).toBeDefined()
    expect(['faq', 'controle_de_origem']).toContain(tabela)
    for (const chave of TODAS_AS_CHAVES) expect(endereco).not.toContain(chave)
  }
  execucoes += 1
  pedidosConferidos += pedidos.length
  return { codigo, pedidos, linhas, saida: conferirSaida(linhas) }
}

const ANTES = ['--fase', 'antes']
const DEPOIS = ['--fase', 'depois']
const resumo = (feitas, total, diferentes) =>
  `medidas feitas: ${feitas} de ${total} · diferentes do esperado: ${diferentes} · ` +
  `não medidas: ${total - feitas}`

describe('como esperado: código 0', () => {
  it('fase antes, com as novas e as antigas aceitas: 10 medidas', async () => {
    const r = await rodar({ argumentos: ANTES })
    expect([r.codigo, r.pedidos.length]).toEqual([0, 10])
    expect(r.saida).toContain('=== COMO ESPERADO')
    expect(r.saida).toContain(resumo(10, 10, 0))
  })
  it('fase depois, com as antigas recusadas: 10 medidas', async () => {
    const r = await rodar({ argumentos: DEPOIS, antigasValem: false })
    expect([r.codigo, r.pedidos.length]).toEqual([0, 10])
    expect(r.saida).toContain(resumo(10, 10, 0))
  })
  it('as 5 medidas do D1, com a chave e a tabela de cada uma', async () => {
    const r = await rodar({ argumentos: [...ANTES, '--projeto', 'teste'] })
    const { publica, servico, publicaAntiga, servicoAntiga } = CHAVES.teste
    const enviado = r.pedidos.map(({ opcoes, tabela }) => [opcoes.headers, tabela])
    expect(enviado).toEqual([
      [{ apikey: publica }, 'faq'],
      [{ apikey: servico }, 'controle_de_origem'],
      [{ apikey: publicaAntiga }, 'faq'],
      [{ apikey: servicoAntiga, Authorization: `Bearer ${servicoAntiga}` }, 'controle_de_origem'],
      [{ apikey: publica, Authorization: `Bearer ${servicoAntiga}` }, 'controle_de_origem'],
    ])
  })
  it('--projeto mede um só', async () => {
    for (const projeto of ['teste', 'producao']) {
      const r = await rodar({
        argumentos: [...DEPOIS, '--projeto', projeto],
        antigasValem: false,
      })
      expect([r.codigo, r.pedidos.length]).toEqual([0, 5])
      expect(new Set(r.pedidos.map((pedido) => pedido.projeto))).toEqual(new Set([projeto]))
    }
  })
  it('206 também é aceita, e 403 também é recusada', async () => {
    const antes = await rodar({ argumentos: ANTES, trocar: () => 206 })
    expect(antes.codigo).toBe(0)
    const depois = await rodar({
      argumentos: DEPOIS,
      trocar: ({ medida }) => (['publica', 'servico'].includes(medida) ? 200 : 403),
    })
    expect(depois.codigo).toBe(0)
  })
})

describe('diferente do esperado: código 1, com o projeto e a medida', () => {
  const casos = [
    ['a pública antiga ainda aceita', 'publicaAntiga', 200, 'pública antiga · faq'],
    ['a de serviço antiga ainda aceita', 'servicoAntiga', 200, 'serviço antiga · controle'],
    ['a M1 aceita', 'm1', 200, 'M1, pública nova com a de serviço antiga · controle'],
    ['a pública nova recusada', 'publica', 401, 'pública nova · faq'],
    ['a secreta nova recusada', 'servico', 403, 'secreta nova · controle'],
  ]
  for (const [nome, medida, resposta, texto] of casos) {
    it(`fase depois, ${nome}`, async () => {
      const r = await rodar({
        argumentos: DEPOIS,
        antigasValem: false,
        trocar: (pedido) =>
          pedido.projeto === 'producao' && pedido.medida === medida ? resposta : undefined,
      })
      expect(r.codigo).toBe(1)
      expect(r.saida).toContain(resumo(10, 10, 1))
      const diferentes = r.linhas.filter((linha) => linha.includes(' · DIFERENTE DO ESPERADO'))
      expect(diferentes).toHaveLength(1)
      expect(diferentes[0]).toContain(texto)
      expect(r.linhas.indexOf(diferentes[0])).toBeGreaterThan(r.linhas.indexOf('  PRODUCAO'))
    })
  }
  const avisosDe = (linhas) => linhas.filter((linha) => linha.includes('não vai provar nada'))
  for (const [medida, nome] of [
    ['publicaAntiga', 'pública antiga'],
    ['servicoAntiga', 'serviço antiga'],
    ['m1', 'M1, pública nova com a de serviço antiga'],
  ]) {
    it(`fase antes, ${nome} já recusada: avisa o projeto e a medida`, async () => {
      const r = await rodar({
        argumentos: ANTES,
        trocar: (pedido) =>
          pedido.projeto === 'producao' && pedido.medida === medida ? 401 : undefined,
      })
      expect(r.codigo).toBe(1)
      expect(avisosDe(r.linhas)).toEqual([
        `  PRODUCAO · ${nome}: já recusada antes da troca; a recusa de depois não vai provar nada.`,
      ])
      expect(r.saida).toContain('leve ao gestor')
    })
  }
  it('chave nova recusada antes, ou antiga recusada depois, não traz esse aviso', async () => {
    const nova = await rodar({
      argumentos: ANTES,
      trocar: ({ medida }) => (medida === 'servico' ? 401 : undefined),
    })
    expect([nova.codigo, avisosDe(nova.linhas)]).toEqual([1, []])
    const depois = await rodar({ argumentos: DEPOIS, antigasValem: false })
    expect([depois.codigo, avisosDe(depois.linhas)]).toEqual([0, []])
  })
  it('uma diferença e uma medida sem resposta: 1, com os dois números', async () => {
    const r = await rodar({
      argumentos: DEPOIS,
      antigasValem: false,
      trocar: ({ projeto, medida }) => {
        if (medida !== 'm1') return undefined
        return projeto === 'teste' ? 200 : 540
      },
    })
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain(resumo(9, 10, 1))
  })
})

describe('falta de resposta não é recusa: código 2', () => {
  const lancar = (erro) => () => () => {
    throw erro
  }
  const casos = [
    ['falha de rede', lancar(new TypeError(`falhou com ${CHAVES.teste.servico}`)), 'falha de rede'],
    ['tempo esgotado', lancar(new DOMException('x', 'TimeoutError')), 'tempo esgotado'],
    ['projeto pausado (540)', () => 540, 'resposta 540'],
    ['erro do servidor (500)', () => 500, 'resposta 500'],
    ['tabela não achada (404)', () => 404, 'resposta 404'],
    ['redirecionamento (302)', () => 302, 'resposta 302'],
    ['200 trocado por 204', () => 204, 'resposta 204'],
    ['algo que nem é resposta', () => () => ({}), 'sem resposta'],
  ]
  for (const [nome, trocar, texto] of casos) {
    it(`${nome}, na fase depois, em que a recusa seria o esperado`, async () => {
      const r = await rodar({
        argumentos: DEPOIS,
        antigasValem: false,
        trocar: (pedido) => (pedido.medida.endsWith('Antiga') ? trocar() : undefined),
      })
      expect(r.codigo).toBe(2)
      expect(r.saida).toContain('=== NAO EXECUTADA')
      expect(r.saida).toContain(resumo(6, 10, 0))
      expect(r.saida).toContain(texto)
    })
  }
  it('a resposta que nunca chega cai pelo tempo limite', async () => {
    const pendente = (sinal) =>
      new Promise((_resolver, rejeitar) => {
        sinal.addEventListener('abort', () => rejeitar(sinal.reason), { once: true })
      })
    const linhas = []
    const codigo = await executar({
      argumentos: [...ANTES, '--projeto', 'teste'],
      lerEnv: () => montarEnv(),
      ler: (_endereco, opcoes) => pendente(opcoes.signal),
      imprimir: (linha) => linhas.push(linha),
      tempoLimiteMs: 20,
      identificadorDeProducao: IDENTIFICADORES.producao,
    })
    expect(codigo).toBe(2)
    expect(conferirSaida(linhas)).toContain('tempo esgotado')
  })
})

describe('não executada: código 2, nenhum pedido, e só o nome da variável', () => {
  async function semPedido(opcoes) {
    const r = await rodar(opcoes)
    expect([r.codigo, r.pedidos.length]).toEqual([2, 0])
    expect(r.saida).toContain('=== NAO EXECUTADA')
    expect(r.saida).toContain('medidas feitas: 0')
    return r
  }
  it('opção que falta, desconhecida, repetida ou com valor que não existe', async () => {
    const combinacoes = [
      [],
      ['--fase'],
      ['--fase', 'durante'],
      ['--fase', 'toString'],
      [...ANTES, '--projeto'],
      [...ANTES, '--projeto', 'homologacao'],
      [...ANTES, '--projeto', 'toString'],
      [...ANTES, ...DEPOIS],
      [...ANTES, '--outra'],
      [...ANTES, CHAVES.teste.servico],
      ['--projeto', 'teste'],
    ]
    for (const argumentos of combinacoes) {
      const r = await semPedido({ argumentos })
      expect(r.saida).toContain('Uso: node scripts/conferir-chaves-do-banco.mjs')
    }
  })
  it('cada uma das 8 variáveis do .env, ausente, vazia ou repetida', async () => {
    const nomes = montarEnv()
      .split('\n')
      .map((linha) => linha.split('=')[0])
    expect(nomes).toHaveLength(8)
    for (const nome of nomes) {
      const ausente = await semPedido({ argumentos: ANTES, env: montarEnv({ [nome]: undefined }) })
      expect(ausente.saida).toContain(`${nome} não está no .env`)
      const vazia = await semPedido({ argumentos: ANTES, env: montarEnv({ [nome]: "''" }) })
      expect(vazia.saida).toContain(`${nome} não está no .env`)
      const repetida = await semPedido({ argumentos: ANTES, env: `${montarEnv()}\n${nome}=x` })
      expect(repetida.saida).toContain(`${nome} aparece em mais de uma linha`)
    }
  })
  it('chave fora do formato do lugar dela', async () => {
    const { teste } = PROJETOS
    const trocas = [
      [teste.publica, CHAVES.teste.publicaAntiga],
      [teste.publica, CHAVES.teste.servico],
      [teste.servico, CHAVES.teste.servicoAntiga],
      [teste.servico, CHAVES.teste.publica],
      // Com `# nota` o site tira o comentário, e o leitor também (LB-21): a chave fica no
      // formato. Texto solto depois dela, sem a cerquilha, continua no valor.
      [teste.servico, `${CHAVES.teste.servico} nota`],
      [`${teste.publica}_ANTIGA`, CHAVES.teste.publica],
      [`${teste.publica}_ANTIGA`, CHAVES.teste.servicoAntiga],
      [`${teste.servico}_ANTIGA`, CHAVES.teste.publicaAntiga],
      [`${teste.servico}_ANTIGA`, CHAVES.producao.servicoAntiga],
      [`${teste.servico}_ANTIGA`, CHAVES.teste.servicoAntiga.split('.').slice(0, 2).join('.')],
      [`${teste.servico}_ANTIGA`, junto('ey', 'J', 'x'.repeat(20), '.', 'y'.repeat(20), '.zzz')],
    ]
    for (const [nome, valor] of trocas) {
      const r = await semPedido({ argumentos: DEPOIS, env: montarEnv({ [nome]: valor }) })
      expect(r.saida).toContain(`  ${nome} `)
    }
  })
  it('endereço fora do formato', async () => {
    const certo = `https://${IDENTIFICADORES.teste}.supabase.co`
    const errados = [
      certo.replace('https', 'http'),
      `${certo}/rest/v1/mensagens`,
      `${certo}.exemplo.invalid`,
      `${certo}:8443`,
      'https://127.0.0.1',
      CHAVES.teste.servico,
    ]
    for (const valor of errados) {
      const env = montarEnv({ [PROJETOS.teste.endereco]: valor })
      const r = await semPedido({ argumentos: ANTES, env })
      expect(r.saida).toContain(`${PROJETOS.teste.endereco} não está no formato`)
      expect(r.saida).not.toContain(valor)
    }
  })
  it('os dois projetos com o mesmo endereço, mesmo pedindo um só', async () => {
    const env = montarEnv({
      [PROJETOS.teste.endereco]: `https://${IDENTIFICADORES.producao}.supabase.co`,
    })
    for (const argumentos of [ANTES, [...ANTES, '--projeto', 'producao']]) {
      const r = await semPedido({ argumentos, env })
      expect(r.saida).toContain('apontam para o mesmo projeto')
    }
  })
  it('os dois blocos do .env trocados por inteiro', async () => {
    const { teste, producao } = PROJETOS
    const mudar = {}
    for (const [destino, origem] of [
      [teste, 'producao'],
      [producao, 'teste'],
    ]) {
      mudar[destino.endereco] = `https://${IDENTIFICADORES[origem]}.supabase.co`
      mudar[destino.publica] = CHAVES[origem].publica
      mudar[`${destino.publica}_ANTIGA`] = CHAVES[origem].publicaAntiga
      if (destino === producao) continue
      mudar[destino.servico] = CHAVES[origem].servico
      mudar[`${destino.servico}_ANTIGA`] = CHAVES[origem].servicoAntiga
    }
    for (const argumentos of [ANTES, DEPOIS, [...ANTES, '--projeto', 'teste']]) {
      const r = await semPedido({ argumentos, env: montarEnv(mudar) })
      expect(r.saida).toContain(`${teste.endereco} é o endereço do projeto de PRODUCAO`)
    }
  })
})

describe('o que é comum aos dois comandos', () => {
  it('os nomes das variáveis são os do .env.example', () => {
    const exemplo = readFileSync(new URL('../../.env.example', import.meta.url), 'utf8')
    const nomes = Object.values(PROJETOS).flatMap((p) => [p.endereco, p.publica, p.servico])
    expect(new Set(nomes).size).toBe(6)
    /* Todos vazios, menos a chave de produção, que traz o valor de prova (seguranca-do-painel, D7).
       A falha diz o nome, e nunca o valor achado. */
    const fora = nomes.filter((nome) => {
      const esperado = nome === PROJETOS.producao.servico ? lerValorDeProva() : ''
      const lidos = valoresDaLinha(exemplo, nome)
      return lidos.length !== 1 || lidos[0] !== esperado
    })
    expect(fora).toEqual([])
    expect(PROJETOS.teste.endereco).toContain('TESTE')
    expect(PROJETOS.producao.endereco).not.toContain('TESTE')
  })
  it('lerProjetos sem chave nenhuma confere só os endereços, com a constante por padrão', () => {
    const pedido = { nomes: ['teste'], chaves: [] }
    const deMentira = { ...pedido, identificadorDeProducao: IDENTIFICADORES.producao }
    expect(lerProjetos({ ...deMentira, textoDoEnv: montarEnv() })).toEqual({
      projetos: [{ rotulo: 'TESTE', identificador: IDENTIFICADORES.teste, chaves: {} }],
      faltas: [],
      avisos: [],
      segredos: [],
    })
    expect(IDENTIFICADOR_DE_PRODUCAO).toMatch(/^[a-z]{20}$/)
    expect(lerProjetos({ ...pedido, textoDoEnv: montarEnv() }).faltas).toHaveLength(1)
    const real = {
      [PROJETOS.producao.endereco]: `https://${IDENTIFICADOR_DE_PRODUCAO}.supabase.co`,
    }
    expect(lerProjetos({ ...pedido, textoDoEnv: montarEnv(real) }).faltas).toEqual([])
  })
  it('a linha do .env, com aspas simples, duplas ou nenhuma, e só a do nome', () => {
    const texto = `\uFEFFA='um'\r\nB="dois"\r\nC=tres\r\n# C=x\r\nC_ANTIGA=y\r\nD="torto'\r\n`
    const lidos = ['A', 'B', 'C', 'D', 'E'].map((nome) => valoresDaLinha(texto, nome))
    expect(lidos).toEqual([['um'], ['dois'], ['tres'], [`"torto'`], []])
  })
  it('a impressora mascara a chave dita e todo formato de segredo', () => {
    const linhas = []
    const dizer = criarImpressora((linha) => linhas.push(linha), ['segredo-sem-formato'])
    dizer(`a segredo-sem-formato b ${TODAS_AS_CHAVES.join(' ')}`)
    expect(conferirSaida(linhas)).not.toContain('segredo-sem-formato')
    expect(linhas[0].match(/MASCARADO/g)).toHaveLength(9)
  })
  it('a opção sem valor não engole a seguinte', () => {
    const { opcoes, erros } = lerOpcoes(['--a', '--b'], { comValor: ['--a'], semValor: ['--b'] })
    expect(opcoes).toEqual({ '--a': '', '--b': true })
    expect(erros).toHaveLength(1)
  })
  it('são 5 medidas, e só 2 são das chaves novas', () => {
    expect(MEDIDAS.map(({ antiga }) => antiga)).toEqual([false, false, true, true, true])
  })
})

describe('o script de verdade, como processo, com um .env falso', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'chaves-do-banco-'))
  afterAll(() => rmSync(pasta, { recursive: true, force: true }))
  cpSync(fileURLToPath(new URL('../../scripts', import.meta.url)), join(pasta, 'scripts'), {
    recursive: true,
  })
  // O script copiado conhece o projeto de produção de mentira, e não o de verdade.
  const comum = join(pasta, 'scripts', 'projetos-do-banco', 'funcoes.mjs')
  const deVerdade = readFileSync(comum, 'utf8')
  const usarProducao = (identificador) =>
    writeFileSync(comum, deVerdade.replace(IDENTIFICADOR_DE_PRODUCAO, identificador))
  usarProducao(IDENTIFICADORES.producao)
  // O `fetch` falso só aceita HEAD e responde o código que o argumento disser.
  const fetchFalso = join(pasta, 'fetch-falso.mjs')
  writeFileSync(
    fetchFalso,
    [
      'globalThis.fetch = async (endereco, opcoes) => {',
      "  if (process.env.RESPOSTA === 'erro') throw new Error(JSON.stringify(opcoes.headers))",
      "  if (opcoes.method !== 'HEAD') throw new Error('fora do esperado')",
      '  return new Response(null, { status: Number(process.env.RESPOSTA) })',
      '}',
      // O erro que o script não prevê, com uma chave falsa na mensagem.
      "if (process.env.RESPOSTA === 'imprevisto') {",
      '  const imprimir = console.log',
      '  console.log = (linha) => {',
      `    if (linha.startsWith('Chaves')) throw new Error('${CHAVES.teste.servico}')`,
      '    imprimir(linha)',
      '  }',
      '}',
    ].join('\n')
  )
  const processo = (resposta, argumentos, env = montarEnv()) => {
    writeFileSync(join(pasta, '.env'), env)
    const r = spawnSync(
      process.execPath,
      [
        '--import',
        pathToFileURL(fetchFalso).href,
        join(pasta, 'scripts', 'conferir-chaves-do-banco.mjs'),
        ...argumentos,
      ],
      { env: { ...TERMINAL, RESPOSTA: resposta }, encoding: 'utf8', timeout: 30_000 }
    )
    conferirSaida([r.stdout, r.stderr])
    return r
  }
  /* 30 s, o prazo que o teste já dá a cada processo: com a máquina ocupada, 5 s não bastam. */
  it('os três códigos de saída', () => {
    const aceita = processo('200', ANTES)
    expect([aceita.status, aceita.stderr]).toEqual([0, ''])
    expect(aceita.stdout).toContain(resumo(10, 10, 0))
    expect(processo('200', DEPOIS).status).toBe(1)
    expect(processo('erro', DEPOIS).status).toBe(2)
    expect(processo('200', []).status).toBe(2)
    expect(processo('200', ANTES, '').status).toBe(2)
    const imprevisto = processo('imprevisto', ANTES)
    expect(imprevisto.status).toBe(2)
    expect(imprevisto.stdout).toContain('um erro que ela não previu')
  }, 30_000)
  it('o comando real usa a constante: outro projeto de produção é recusado', () => {
    usarProducao(IDENTIFICADOR_DE_PRODUCAO)
    const r = processo('200', ANTES)
    usarProducao(IDENTIFICADORES.producao)
    expect(r.status).toBe(2)
    expect(r.stdout).toContain('não é o endereço do projeto de produção conhecido')
  })
})

afterAll(() => {
  process.stdout.write(
    `chaves do banco · execuções conferidas: ${execucoes} · ` +
      `pedidos falsos conferidos, todos HEAD: ${pedidosConferidos}\n`
  )
})
