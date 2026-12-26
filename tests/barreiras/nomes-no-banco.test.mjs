/*
 * @vitest-environment node
 *
 * O teste da contagem do banco e da retirada dos nomes (change
 * papeis-da-diretoria-no-banco, D4, tarefa 2.3).
 *
 * NENHUM CASO FAZ REDE NEM LÊ O `.env` DE VERDADE. O serviço é falso, em memória, com as
 * linhas, as contas, os baldes e os arquivos de cada caso, e responde pelos formatos que a
 * biblioteca oficial instalada (@supabase/auth-js e storage-js) e o código público do
 * PostgREST mostram. O serviço de verdade não foi visto por este teste.
 *
 * TODA EXECUÇÃO PASSA PELAS MESMAS CONFERÊNCIAS, dentro de rodar(): a chave só no
 * `apikey`, do projeto certo; DELETE só em `ligantes` e `docentes`, com filtro, e nunca
 * sem --retirar; e nenhum nome, e-mail, conteúdo ou chave numa linha impressa.
 */
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  executar,
  pedidoDeApagar,
  TABELAS,
  TABELAS_COM_NOME,
  totalDaContagem,
  totalDoApagar,
} from '../../scripts/nomes-no-banco/funcoes.mjs'
import { IDENTIFICADOR_DE_PRODUCAO, PROJETOS } from '../../scripts/projetos-do-banco/funcoes.mjs'

const junto = (...pedacos) => pedacos.join('')
const IDENTIFICADORES = { teste: 'testetestetestetest0', producao: 'producaoproducaopro1' }
const CHAVES = {
  teste: junto('sb_se', 'cret_', 'teste', 'S'.repeat(20)),
  producao: junto('sb_se', 'cret_', 'producao', 'S'.repeat(20)),
}
// O que nunca pode sair: está em todo conteúdo que o serviço falso devolve.
const MARCA = 'NAO-PODE-SAIR'

const montarEnv = (mudar = {}) => {
  const valores = {}
  for (const [nome, projeto] of Object.entries(PROJETOS)) {
    valores[projeto.endereco] = `https://${IDENTIFICADORES[nome]}.supabase.co`
    // A de produção vem só do terminal (seguranca-do-painel, D1): ver TERMINAL.
    if (nome === 'teste') valores[projeto.servico] = CHAVES[nome]
  }
  return Object.entries({ ...valores, ...mudar })
    .map(([nome, valor]) => `${nome}=${valor}`)
    .join('\n')
}

const TERMINAL = { [PROJETOS.producao.servico]: CHAVES.producao }

const projetoFalso = (mudar = {}) => ({
  linhas: { ligantes: 5, docentes: 2, faq: 8, projetos: 4, ...mudar.linhas },
  contas: mudar.contas ?? 0,
  // { balde: [caminhos dos arquivos] }
  baldes: mudar.baldes ?? {},
})

const responderJson = (conteudo, cabecalhos = {}) =>
  new Response(JSON.stringify(conteudo), { status: 200, headers: cabecalhos })

// O que há numa pasta de um balde: arquivos com `id`, pastas com `id` nulo.
function listarPastaFalsa(balde, caminhos, prefixo) {
  const base = prefixo === '' ? '' : `${prefixo}/`
  const itens = new Map()
  for (const caminho of caminhos.filter((candidato) => candidato.startsWith(base))) {
    const [nome, ...resto] = caminho.slice(base.length).split('/')
    const arquivo = resto.length === 0
    itens.set(nome, { name: nome, id: arquivo ? `${balde}:${caminho}` : null, metadata: MARCA })
  }
  return [...itens.values()]
}

/*
 * O serviço falso. `antesDe(pedido, projetos)` roda antes de cada resposta: pode mudar o
 * banco, como outra pessoa faria, ou devolver uma resposta no lugar da de sempre.
 */
function servicoFalso(projetos, antesDe = () => undefined) {
  const pedidos = []
  const ler = async (endereco, opcoes) => {
    const url = new URL(endereco)
    const nome = Object.keys(IDENTIFICADORES).find(
      (candidato) => url.hostname === `${IDENTIFICADORES[candidato]}.supabase.co`
    )
    const corpo = opcoes.body === undefined ? undefined : JSON.parse(opcoes.body)
    const pedido = { nome, metodo: opcoes.method, caminho: url.pathname, url, opcoes, corpo }
    pedidos.push(pedido)
    const trocada = antesDe(pedido, projetos)
    if (trocada !== undefined) return trocada

    const projeto = projetos[nome]
    const pagina = (lista, limite, inicio) =>
      lista.slice(Number(inicio), Number(inicio) + Number(limite))
    const tabela = /^\/rest\/v1\/([a-z_]+)$/.exec(url.pathname)?.[1]
    if (tabela !== undefined) {
      const total = projeto.linhas[tabela] ?? 0
      if (opcoes.method === 'DELETE') {
        projeto.linhas[tabela] = 0
        return new Response(null, { status: 204, headers: { 'content-range': `*/${total}` } })
      }
      const intervalo = total === 0 ? '*' : '0-0'
      return new Response(null, {
        status: total > 1 ? 206 : 200,
        headers: { 'content-range': `${intervalo}/${total}` },
      })
    }
    if (url.pathname === '/auth/v1/admin/users') {
      const contas = Array.from({ length: projeto.contas }, (_, posicao) => ({
        id: `conta-${posicao}`,
        email: `${MARCA}@exemplo.invalid`,
      }))
      const limite = Number(url.searchParams.get('per_page'))
      const inicio = (Number(url.searchParams.get('page')) - 1) * limite
      return responderJson(
        { users: pagina(contas, limite, inicio), aud: MARCA },
        { 'x-total-count': String(projeto.contas) }
      )
    }
    if (url.pathname === '/storage/v1/bucket') {
      const baldes = Object.keys(projeto.baldes).map((id) => ({ id, name: MARCA }))
      const { limit, offset } = Object.fromEntries(url.searchParams)
      return responderJson(pagina(baldes, limit, offset))
    }
    const balde = decodeURIComponent(url.pathname.replace('/storage/v1/object/list/', ''))
    const itens = listarPastaFalsa(balde, projeto.baldes[balde], corpo.prefix)
    return responderJson(pagina(itens, corpo.limit, corpo.offset))
  }
  return { ler, pedidos }
}

let execucoes = 0
let pedidosConferidos = 0

function conferirSaida(linhas) {
  const saida = linhas.join('\n')
  for (const proibido of [MARCA, ...Object.values(CHAVES), ...Object.values(IDENTIFICADORES)]) {
    expect(saida).not.toContain(proibido)
  }
  return saida
}

async function rodar({ argumentos = [], env = montarEnv(), projetos, antesDe } = {}) {
  const banco = {
    teste: projetoFalso(projetos?.teste),
    producao: projetoFalso(projetos?.producao),
  }
  const { ler, pedidos } = servicoFalso(banco, antesDe)
  const linhas = []
  const codigo = await executar({
    argumentos,
    lerEnv: () => env,
    ambiente: TERMINAL,
    ler,
    imprimir: (linha) => linhas.push(linha),
    identificadorDeProducao: IDENTIFICADORES.producao,
  })
  for (const { nome, metodo, caminho, url, opcoes } of pedidos) {
    const cabecalhos = new Headers(opcoes.headers)
    expect(cabecalhos.get('apikey')).toBe(CHAVES[nome])
    expect(cabecalhos.has('authorization')).toBe(false)
    expect(opcoes.redirect).toBe('manual')
    expect(opcoes.signal).toBeInstanceOf(AbortSignal)
    expect(url.href).not.toContain(CHAVES[nome])
    if (metodo === 'DELETE') {
      expect(argumentos).toContain('--retirar')
      expect(['/rest/v1/ligantes', '/rest/v1/docentes']).toContain(caminho)
      expect(url.search).toBe('?id=not.is.null')
      expect(cabecalhos.get('prefer')).toBe('return=minimal,count=exact')
    } else if (metodo === 'POST') {
      expect(caminho.startsWith('/storage/v1/object/list/')).toBe(true)
    } else {
      expect(metodo).toBe(caminho.startsWith('/rest/v1/') ? 'HEAD' : 'GET')
    }
  }
  execucoes += 1
  pedidosConferidos += pedidos.length
  const apagados = pedidos.filter(({ metodo }) => metodo === 'DELETE')
  return { codigo, pedidos, apagados, linhas, banco, saida: conferirSaida(linhas) }
}

// O número que a saída dá para uma contagem, na ordem: teste, produção.
const numerosDe = (linhas, nome) =>
  linhas.filter((linha) => linha.startsWith(`    ${nome}: `)).map((linha) => linha.split(': ')[1])

describe('a contagem, sem opção nenhuma', () => {
  it('diz as 17 contagens de cada projeto, e não altera nada', async () => {
    const r = await rodar({ projetos: { teste: { contas: 3 } } })
    expect([r.codigo, r.apagados.length]).toEqual([0, 0])
    expect(r.saida).toContain('contagens: 34 · medidas: 34 · não medidas: 0')
    expect(numerosDe(r.linhas, 'ligantes')).toEqual(['5', '5'])
    expect(numerosDe(r.linhas, 'docentes')).toEqual(['2', '2'])
    expect(numerosDe(r.linhas, 'mensagens')).toEqual(['0', '0'])
    expect(numerosDe(r.linhas, 'contas')).toEqual(['3', '0'])
    expect(numerosDe(r.linhas, 'baldes')).toEqual(['0', '0'])
    expect(numerosDe(r.linhas, 'arquivos guardados')).toEqual(['0', '0'])
  })
  it('as 14 tabelas são as que as migrações criam, e a coluna pedida existe em cada uma', async () => {
    const pasta = new URL('../../supabase/migrations/', import.meta.url)
    const criadas = readdirSync(pasta).flatMap((arquivo) =>
      [
        ...readFileSync(new URL(arquivo, pasta), 'utf8').matchAll(
          /^create table public\.([a-z_]+)/gm
        ),
      ].map(([, nome]) => nome)
    )
    expect(criadas).toHaveLength(14)
    expect([...TABELAS].sort()).toEqual(criadas.sort())
    const { pedidos } = await rodar()
    const colunas = pedidos
      .filter(({ nome, metodo }) => nome === 'teste' && metodo === 'HEAD')
      .map(({ caminho, url }) => [caminho.split('/').at(-1), url.searchParams.get('select')])
    expect(colunas).toEqual(TABELAS.map((t) => [t, t === 'prova_da_contagem' ? 'rotulo' : 'id']))
  })
  it('percorre as páginas e as pastas até o fim', async () => {
    const muitos = Array.from({ length: 230 }, (_, posicao) => `a/b/${MARCA}-${posicao}`)
    const baldes = { 'fotos da liga': ['raiz', ...muitos, 'a/solto'], vazio: [] }
    for (let numero = 0; numero < 120; numero++) baldes[`balde-${numero}`] = ['x']
    const r = await rodar({ projetos: { producao: { contas: 201, baldes } } })
    expect(r.codigo).toBe(0)
    expect(numerosDe(r.linhas, 'contas')).toEqual(['0', '201'])
    expect(numerosDe(r.linhas, 'baldes')).toEqual(['0', '122'])
    expect(numerosDe(r.linhas, 'arquivos guardados')).toEqual(['0', '352'])
  })
  it('a página menor que o pedido não é tomada como o fim', async () => {
    // O serviço limita a página a 10, seja qual for o tamanho pedido.
    const r = await rodar({
      projetos: { teste: { contas: 25 } },
      antesDe: ({ caminho, url }, { teste }) => {
        if (caminho !== '/auth/v1/admin/users' || !url.hostname.startsWith('teste'))
          return undefined
        const inicio = (Number(url.searchParams.get('page')) - 1) * 10
        const users = []
        for (let n = inicio; n < Math.min(inicio + 10, teste.contas); n++)
          users.push({ id: `${n}` })
        return responderJson({ users })
      },
    })
    expect(r.codigo).toBe(0)
    expect(numerosDe(r.linhas, 'contas')).toEqual(['25', '0'])
  })
})

describe('não medido nunca é zero: código 2', () => {
  const semResposta = () => {
    throw new Error(`${MARCA} ${CHAVES.producao}`)
  }
  const comRange = (valor, status = 200) =>
    new Response(null, { status, headers: valor === null ? {} : { 'content-range': valor } })
  const casos = [
    ['a tabela sem resposta', '/rest/v1/ligantes', semResposta, 'ligantes'],
    ['a tabela recusada', '/rest/v1/faq', () => comRange('*/0', 401), 'faq'],
    ['a tabela com 404', '/rest/v1/faq', () => comRange('*/0', 404), 'faq'],
    ['o projeto pausado', '/rest/v1/faq', () => comRange(null, 540), 'faq'],
    ['a contagem sem o total', '/rest/v1/faq', () => comRange('0-0/*'), 'faq'],
    ['a contagem sem o cabeçalho', '/rest/v1/faq', () => comRange(null), 'faq'],
    ['as contas recusadas', '/auth/v1/admin/users', () => comRange(null, 403), 'contas'],
    ['as contas fora de JSON', '/auth/v1/admin/users', () => new Response(MARCA), 'contas'],
    ['as contas sem a lista', '/auth/v1/admin/users', () => responderJson({ a: MARCA }), 'contas'],
    ['as contas como lista solta', '/auth/v1/admin/users', () => responderJson([]), 'contas'],
    [
      'as contas com outro total',
      '/auth/v1/admin/users',
      () => responderJson({ users: [] }, { 'x-total-count': '7' }),
      'contas',
    ],
    [
      'a página que não anda',
      '/auth/v1/admin/users',
      () => responderJson({ users: [{ id: 'a' }] }),
      'contas',
    ],
    ['os baldes com erro', '/storage/v1/bucket', () => comRange(null, 500), 'baldes'],
    ['o balde sem id', '/storage/v1/bucket', () => responderJson([{ name: MARCA }]), 'baldes'],
    ['o balde `..`', '/storage/v1/bucket', () => responderJson([{ id: '..' }]), 'baldes'],
    ['os arquivos com erro', '/object/list/', () => comRange(null, 400), 'arquivos guardados'],
    ['os arquivos sem lista', '/object/list/', () => responderJson({}), 'arquivos guardados'],
    [
      'a pasta sem nome',
      '/object/list/',
      () => responderJson([{ id: null, name: '' }]),
      'arquivos guardados',
    ],
  ]
  for (const [nome, alvo, resposta, contagem] of casos) {
    it(nome, async () => {
      const r = await rodar({
        projetos: { producao: { baldes: { b: ['x'] } } },
        antesDe: (pedido) =>
          pedido.nome === 'producao' && pedido.caminho.includes(alvo) ? resposta() : undefined,
      })
      expect(r.codigo).toBe(2)
      expect(numerosDe(r.linhas, contagem)[1]).toMatch(/^NAO MEDIDO \(.+\)$/)
      expect(numerosDe(r.linhas, contagem)[0]).toMatch(/^\d+$/)
      const naoMedidas = contagem === 'baldes' ? 2 : 1
      expect(r.saida).toContain(`medidas: ${34 - naoMedidas} · não medidas: ${naoMedidas}`)
    })
  }
  it('os totais do Content-Range, lidos só no formato esperado', () => {
    expect(['0-0/8', '*/0'].map(totalDaContagem)).toEqual([8, 0])
    const invalidos = ['*/8', '0-0/0', '0-0/*', '', null, 'x', '0-0/8 ']
    expect(invalidos.map(totalDaContagem)).toEqual(invalidos.map(() => null))
    expect(['*/7', '*/0', '*/*', null, '0-6/7'].map(totalDoApagar)).toEqual([
      7,
      0,
      null,
      null,
      null,
    ])
  })
})

const retirar = (projeto, esperado) => [
  '--retirar',
  '--projeto',
  projeto,
  '--esperado',
  String(esperado),
]

describe('a retirada, com a quantidade certa: código 0', () => {
  for (const projeto of ['teste', 'producao']) {
    it(`apaga só as duas tabelas, só em ${projeto}, e reconta 0`, async () => {
      const r = await rodar({ argumentos: retirar(projeto, 7) })
      expect(r.codigo).toBe(0)
      expect(r.apagados.map(({ nome, caminho }) => [nome, caminho])).toEqual([
        [projeto, '/rest/v1/ligantes'],
        [projeto, '/rest/v1/docentes'],
      ])
      expect(new Set(r.pedidos.map(({ nome }) => nome))).toEqual(new Set([projeto]))
      expect(r.banco[projeto].linhas).toEqual({ ligantes: 0, docentes: 0, faq: 8, projetos: 4 })
      expect(r.saida).toContain('quantidade informada: 7 · apagadas: 7 · restantes: 0')
    })
  }
  it('diz o projeto e que não tem volta antes do primeiro apagar', async () => {
    const linhas = []
    const { ler } = servicoFalso({ teste: projetoFalso() })
    let ditoAntes
    await executar({
      argumentos: retirar('teste', 7),
      lerEnv: () => montarEnv(),
      ler: (endereco, opcoes) => {
        if (opcoes.method === 'DELETE') ditoAntes ??= linhas.join('\n')
        return ler(endereco, opcoes)
      },
      imprimir: (linha) => linhas.push(linha),
      identificadorDeProducao: IDENTIFICADORES.producao,
    })
    expect(ditoAntes).toContain('Vai apagar 7 linhas do projeto de TESTE. NAO TEM VOLTA.')
  })
  it('com 0 linhas e 0 informado, não há nada a apagar', async () => {
    const vazio = { linhas: { ligantes: 0, docentes: 0 } }
    const r = await rodar({ argumentos: retirar('teste', 0), projetos: { teste: vazio } })
    expect([r.codigo, r.apagados.length]).toEqual([0, 0])
    expect(r.saida).toContain('Não há linha nenhuma a apagar.')
  })
})

describe('a retirada que não confere: código 1', () => {
  for (const esperado of [0, 5, 6, 8]) {
    it(`com 7 linhas e ${esperado} informado, nenhum pedido de apagar`, async () => {
      const r = await rodar({ argumentos: retirar('teste', esperado) })
      expect([r.codigo, r.apagados.length]).toEqual([1, 0])
      expect(r.saida).toContain(`linhas achadas: 7 · quantidade informada: ${esperado}`)
      expect(r.saida).toContain('Nada foi apagado.')
    })
  }
  it('uma linha nova entre a contagem e o apagar: diz os números', async () => {
    const r = await rodar({
      argumentos: retirar('teste', 7),
      antesDe: ({ metodo, caminho }, { teste }) => {
        if (metodo === 'DELETE' && caminho.endsWith('/docentes')) teste.linhas.docentes += 1
      },
    })
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('quantidade informada: 7 · apagadas: 8 · restantes: 0')
  })
  // D4 da papeis-da-diretoria-no-banco-2: a primeira tabela é a de ligantes, com 5 linhas.
  for (const [nome, mudanca, apagadas] of [
    ['a mais', 1, 6],
    ['a menos', -1, 4],
  ]) {
    it(`a primeira apaga uma linha ${nome}: a segunda não é apagada, e reconta`, async () => {
      const r = await rodar({
        argumentos: retirar('teste', 7),
        antesDe: ({ metodo, caminho }, { teste }) => {
          if (metodo === 'DELETE' && caminho.endsWith('/ligantes')) teste.linhas.ligantes += mudanca
        },
      })
      expect(r.codigo).toBe(1)
      expect(r.apagados.map(({ caminho }) => caminho)).toEqual(['/rest/v1/ligantes'])
      expect(r.banco.teste.linhas.docentes).toBe(2)
      expect(r.saida).toContain(`ligantes: contadas 5, apagadas ${apagadas}`)
      expect(r.saida).toContain(`quantidade informada: 7 · apagadas: ${apagadas} · restantes: 2`)
    })
  }
  it('a primeira apaga a soma das duas: ainda é diferente do esperado', async () => {
    const r = await rodar({
      argumentos: retirar('teste', 7),
      antesDe: ({ metodo }, { teste }) => {
        if (metodo === 'DELETE') Object.assign(teste.linhas, { ligantes: 7, docentes: 0 })
      },
    })
    expect([r.codigo, r.apagados.length]).toEqual([1, 1])
    expect(r.saida).toContain('apagadas: 7 · restantes: 0')
  })
  it('a recontagem maior que 0', async () => {
    let apagou = false
    const r = await rodar({
      argumentos: retirar('teste', 7),
      antesDe: ({ metodo, caminho }, { teste }) => {
        if (metodo === 'DELETE') apagou = true
        else if (apagou && caminho.endsWith('/ligantes')) teste.linhas.ligantes = 1
      },
    })
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('apagadas: 7 · restantes: 1')
  })
  it('o apagar recusado para no primeiro, e a recontagem mostra o que ficou', async () => {
    const r = await rodar({
      argumentos: retirar('teste', 7),
      antesDe: ({ metodo }) =>
        metodo === 'DELETE' ? new Response(MARCA, { status: 403 }) : undefined,
    })
    expect([r.codigo, r.apagados.length]).toEqual([1, 1])
    expect(r.saida).toContain('apagadas: NAO MEDIDO · restantes: 7')
  })
})

describe('a retirada não executada ou não confirmada: código 2', () => {
  it('sem projeto, sem quantidade, ou com um valor que não serve: nenhum pedido', async () => {
    const combinacoes = [
      ['--retirar'],
      ['--retirar', '--projeto', 'teste'],
      ['--retirar', '--esperado', '7'],
      ['--retirar', '--projeto', '--esperado', '7'],
      ['--projeto', 'teste'],
      ['--esperado', '7'],
      ['--projeto', 'teste', '--esperado', '7'],
      [...retirar('teste', 7), '--projeto', 'producao'],
      [...retirar('teste', 7), 'producao'],
      retirar('homologacao', 7),
      retirar('toString', 7),
      ...['-1', '1.5', '7a', '', ' 7', '1e1', '0x7', '9'.repeat(20)].map((n) =>
        retirar('teste', n)
      ),
    ]
    for (const argumentos of combinacoes) {
      const r = await rodar({ argumentos })
      expect([argumentos, r.codigo, r.pedidos.length]).toEqual([argumentos, 2, 0])
      expect(r.saida).toContain('nada foi apagado')
    }
  })
  it('a contagem de antes sem resposta: nenhum pedido de apagar', async () => {
    const r = await rodar({
      argumentos: retirar('teste', 5),
      antesDe: ({ caminho }) =>
        caminho.endsWith('/docentes') ? new Response(null, { status: 500 }) : undefined,
    })
    expect([r.codigo, r.apagados.length]).toEqual([2, 0])
  })
  it('a recontagem sem resposta, ou o apagar sem a quantidade: não confirmada', async () => {
    let apagou = false
    const recontagem = await rodar({
      argumentos: retirar('teste', 7),
      antesDe: ({ metodo }) => {
        if (metodo === 'DELETE') apagou = true
        return apagou && metodo === 'HEAD' ? new Response(null, { status: 500 }) : undefined
      },
    })
    expect(recontagem.codigo).toBe(2)
    expect(recontagem.saida).toContain('O pedido de apagar FOI feito')
    const semQuantidade = await rodar({
      argumentos: retirar('teste', 5),
      projetos: { teste: { linhas: { docentes: 0 } } },
      antesDe: ({ metodo }, { teste }) => {
        if (metodo !== 'DELETE') return undefined
        teste.linhas.ligantes = 0
        return new Response(null, { status: 204 })
      },
    })
    expect([semQuantidade.codigo, semQuantidade.apagados.length]).toEqual([2, 1])
    expect(semQuantidade.saida).toContain('apagadas: NAO MEDIDO · restantes: 0')
  })
  it('chave antiga, endereço errado ou os dois projetos iguais: nenhum pedido', async () => {
    const { teste, producao } = PROJETOS
    const mudancas = [
      { [teste.servico]: junto('ey', 'J', 'a'.repeat(20), '.', 'b'.repeat(20), '.ccc') },
      { [teste.servico]: '' },
      { [teste.endereco]: 'http://127.0.0.1' },
      { [teste.endereco]: `https://${IDENTIFICADORES.producao}.supabase.co` },
      { [producao.endereco]: '' },
    ]
    for (const mudar of mudancas) {
      for (const argumentos of [[], retirar('teste', 7)]) {
        const r = await rodar({ argumentos, env: montarEnv(mudar) })
        expect([r.codigo, r.pedidos.length]).toEqual([2, 0])
        expect(r.saida).toContain(Object.keys(mudar)[0])
      }
    }
  })
  it('os dois blocos do .env trocados por inteiro: nenhum pedido', async () => {
    const { teste, producao } = PROJETOS
    const env = montarEnv({
      [teste.endereco]: `https://${IDENTIFICADORES.producao}.supabase.co`,
      [teste.servico]: CHAVES.producao,
      [producao.endereco]: `https://${IDENTIFICADORES.teste}.supabase.co`,
    })
    for (const argumentos of [[], retirar('teste', 7), retirar('producao', 7)]) {
      const r = await rodar({ argumentos, env })
      expect([r.codigo, r.pedidos.length]).toEqual([2, 0])
      expect(r.saida).toContain(`${teste.endereco} é o endereço do projeto de PRODUCAO`)
      expect(r.saida).toContain(`${producao.endereco} não é o endereço do projeto de produção`)
    }
  })
})

describe('só ligantes e docentes podem ser apagadas', () => {
  it('o pedido de apagar recusa as outras 12 tabelas e qualquer outro nome', () => {
    expect(TABELAS_COM_NOME).toEqual(['ligantes', 'docentes'])
    expect(Object.isFrozen(TABELAS_COM_NOME)).toBe(true)
    const outras = TABELAS.filter((tabela) => !['ligantes', 'docentes'].includes(tabela))
    expect(outras).toHaveLength(12)
    for (const tabela of [...outras, 'ligantes?x=', '', undefined]) {
      expect(() => pedidoDeApagar('x', tabela)).toThrow()
    }
  })
  it('DELETE aparece uma vez só no código dos scripts novos', () => {
    const arquivos = [
      'nomes-no-banco.mjs',
      'nomes-no-banco/funcoes.mjs',
      'projetos-do-banco/funcoes.mjs',
      'conferir-chaves-do-banco.mjs',
      'conferir-chaves-do-banco/funcoes.mjs',
    ]
    const textos = arquivos.map((arquivo) =>
      readFileSync(new URL(`../../scripts/${arquivo}`, import.meta.url), 'utf8')
    )
    expect(textos.join('\n').match(/'DELETE'/g)).toHaveLength(1)
  })
})

describe('o script de verdade, como processo, com um .env falso', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'nomes-no-banco-'))
  afterAll(() => rmSync(pasta, { recursive: true, force: true }))
  cpSync(fileURLToPath(new URL('../../scripts', import.meta.url)), join(pasta, 'scripts'), {
    recursive: true,
  })
  writeFileSync(join(pasta, '.env'), montarEnv())
  // O script copiado conhece o projeto de produção de mentira, e não o de verdade.
  const comum = join(pasta, 'scripts', 'projetos-do-banco', 'funcoes.mjs')
  const deVerdade = readFileSync(comum, 'utf8')
  const usarProducao = (identificador) =>
    writeFileSync(comum, deVerdade.replace(IDENTIFICADOR_DE_PRODUCAO, identificador))
  usarProducao(IDENTIFICADORES.producao)
  const fetchFalso = join(pasta, 'fetch-falso.mjs')
  // Toda tabela com 3 linhas, que nunca se apagam; nenhuma conta e nenhum balde.
  writeFileSync(
    fetchFalso,
    [
      'globalThis.fetch = async (endereco, { method }) => {',
      "  if (endereco.includes('/auth/')) return new Response('{\"users\":[]}')",
      "  if (endereco.includes('/storage/')) return new Response('[]')",
      "  const range = method === 'DELETE' ? '*/3' : '0-0/3'",
      "  return new Response(null, { status: 200, headers: { 'content-range': range } })",
      '}',
    ].join('\n')
  )
  const processo = (argumentos) => {
    const r = spawnSync(
      process.execPath,
      [
        '--import',
        pathToFileURL(fetchFalso).href,
        join(pasta, 'scripts', 'nomes-no-banco.mjs'),
        ...argumentos,
      ],
      { env: TERMINAL, encoding: 'utf8', timeout: 30_000 }
    )
    conferirSaida([r.stdout, r.stderr])
    expect(r.stderr).toBe('')
    return r
  }
  it('os três códigos de saída', () => {
    const contagem = processo([])
    expect(contagem.status).toBe(0)
    expect(contagem.stdout).toContain('contagens: 34 · medidas: 34 · não medidas: 0')
    const diferente = processo(retirar('teste', 5))
    expect(diferente.status).toBe(1)
    expect(diferente.stdout).toContain('Nada foi apagado.')
    const sobrou = processo(retirar('teste', 6))
    expect(sobrou.status).toBe(1)
    expect(sobrou.stdout).toContain('apagadas: 6 · restantes: 6')
    expect(processo(['--retirar']).status).toBe(2)
  })
  it('o comando real usa a constante: outro projeto de produção é recusado', () => {
    usarProducao(IDENTIFICADOR_DE_PRODUCAO)
    const r = processo([])
    usarProducao(IDENTIFICADORES.producao)
    expect(r.status).toBe(2)
    expect(r.stdout).toContain('não é o endereço do projeto de produção conhecido')
    expect(r.stdout).toContain('Nenhum pedido foi feito')
  })
})

afterAll(() => {
  process.stdout.write(
    `nomes no banco · execuções conferidas: ${execucoes} · ` +
      `pedidos falsos conferidos: ${pedidosConferidos}\n`
  )
})
