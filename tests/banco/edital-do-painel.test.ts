/*
 * O EDITAL PELO PORTAL, CONTRA O BANCO E O ARMAZENAMENTO DE VERDADE (change edital-como-arquivo, D3, D5 e D8): as quatro
 * ações e as duas portas, com a sessão que o portal abre. Cada linha da tabela do D3 tem um caso, e em cada um se confere a
 * linha do banco e os arquivos do balde. As regras do banco estão em tests/politicas/edital.test.ts.
 *
 * A FALHA SE PROVOCA NO CAMINHO, em `defeito`, e O TEMPO NÃO SE ESPERA: a limpeza recebe a hora de amanhã, como em
 * foto-do-painel.test.ts. Este arquivo também carrega módulos só dele, e os descarta ao sair.
 *
 * A LINHA É UMA SÓ: como nas políticas, este arquivo SÓ COMEÇA COM O EDITAL VAZIO OU DE TESTE, quem a prepara é a conta da
 * diretoria, e o serviço é a testemunha. No fim, ela fica vazia.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/lib/supabase/tipos'
import { exigir } from '../politicas/ambiente'
import {
  apagarArquivosDeTeste,
  EDITAIS,
  nomeDeTeste,
  nomesNoBalde,
  oQueHaNoProjeto,
  PREFIXO,
} from '../politicas/arquivos'
import {
  apagarContas,
  clienteAnonimo,
  clienteDeServico,
  criarConta,
  type Cliente,
} from '../politicas/clientes'
import { contagem } from '../politicas/matriz'
import { arquivoDe, comPeso, pdf } from './pdfs-gerados'

vi.mock('next/headers', async () => {
  const { cabecalhosDoNext } = await import('./navegador-falso')
  return {
    ...cabecalhosDoNext,
    headers: async () => {
      const cabecalhos = await cabecalhosDoNext.headers()
      cabecalhos.set('host', pedido.host)
      cabecalhos.set('origin', `http://${pedido.host}`)
      return cabecalhos
    },
  }
})
const pedido = vi.hoisted(() => ({
  host: 'painel.localhost:3000',
  avisos: [] as string[],
  depois: [] as (() => Promise<void>)[],
}))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: (etiqueta: string) => void pedido.avisos.push(etiqueta),
  revalidateTag: (etiqueta: string) => void pedido.avisos.push(etiqueta),
  refresh: () => {},
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: (tarefa: () => Promise<void>) => void pedido.depois.push(tarefa),
}))

const EMAIL = 'edital-do-painel.teste@example.com'
const HORA = 60 * 60 * 1000
const DIA_SEGUINTE = 25 * HORA
const VAZIO = {
  numero: null,
  arquivo: null,
  tamanho: null,
  espera_numero: null,
  espera_arquivo: null,
  espera_tamanho: null,
}
type Linha = Database['public']['Tables']['edital']['Row']
type Porta =
  typeof import('../../src/app/(site)/(publicas)/processo-seletivo/edital/[arquivo]/route')

let acoes: typeof import('@/features/edital/acoes')
let apagarEditaisSemDono: (typeof import('@/features/edital/dados-do-arquivo'))['apagarEditaisSemDono']
let lerEditalDoSite: (typeof import('@/features/edital/dados'))['lerEditalDoSite']
let doSite: Porta
let doPainel: Porta
let navegador: (typeof import('./navegador-falso'))['navegador']
let aparelho: Map<string, string>
let servico: Cliente
let diretoria: Cliente
let antes: Awaited<ReturnType<typeof oQueHaNoProjeto>>
let podeMexer = false
let conferidas = 0
const registro: string[] = []

/** O que fazer com um pedido no caminho: uma resposta no lugar dele, "perder" a resposta, ou nada. */
type Defeito = (pedido: { metodo: string; caminho: string }) => Response | 'perde' | undefined
let defeito: Defeito = () => undefined

/** A testemunha pede pelo mesmo `fetch`, e a falha provocada não é para ela. */
async function semDefeito<T>(ler: () => PromiseLike<T>): Promise<T> {
  const provocado = defeito
  defeito = () => undefined
  try {
    return await ler()
  } finally {
    defeito = provocado
  }
}
async function lerLinha(): Promise<Linha> {
  const { data, error } = await semDefeito(() => servico.from('edital').select('*').single())
  if (error) throw new Error(`a testemunha não leu o edital (${error.code})`)
  return data
}
async function esvaziar(): Promise<void> {
  const { data, error } = await diretoria.from('edital').update(VAZIO).eq('id', 1).select('id')
  if (error || data.length !== 1) throw new Error(`a linha não foi esvaziada: ${error?.message}`)
}
const noBalde = async () => (await semDefeito(() => nomesNoBalde(servico, '', EDITAIS))).sort()
const esvaziarAMemoria = () =>
  Reflect.deleteProperty(globalThis, Symbol.for('portal-liacup.edital-do-site'))

beforeAll(async () => {
  servico = clienteDeServico()
  const { arquivo, espera_arquivo } = await lerLinha()
  if ([arquivo, espera_arquivo].some((nome) => nome && !nome.startsWith(PREFIXO)))
    throw new Error('há um edital que não é de teste neste projeto: nada foi tocado')
  podeMexer = true

  vi.resetModules()
  acoes = await import('@/features/edital/acoes')
  ;({ apagarEditaisSemDono } = await import('@/features/edital/dados-do-arquivo'))
  ;({ lerEditalDoSite } = await import('@/features/edital/dados'))
  doSite = await import('../../src/app/(site)/(publicas)/processo-seletivo/edital/[arquivo]/route')
  doPainel = await import('../../src/app/(painel)/painel/processo-seletivo/arquivo/[arquivo]/route')
  ;({ navegador } = await import('./navegador-falso'))
  const { criarSessao } = await import('@/lib/supabase/sessao')

  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  /* O nome sorteado leva o prefixo de teste, para a limpeza achar o que uma execução interrompida deixou. */
  vi.spyOn(crypto, 'randomUUID').mockImplementation(
    () => nomeDeTeste() as ReturnType<typeof crypto.randomUUID>
  )
  vi.spyOn(console, 'error').mockImplementation((...partes) => {
    registro.push(partes.map(String).join(' '))
  })

  const conta = await criarConta(EMAIL, 'editor')
  diretoria = conta.cliente
  await esvaziar()
  await apagarArquivosDeTeste(servico, EDITAIS)
  antes = await oQueHaNoProjeto(servico, EDITAIS)
  navegador.aparelho = new Map()
  expect((await criarSessao(EMAIL, conta.senha)).situacao).toBe('entrou')
  aparelho = navegador.aparelho

  const deVerdade = fetch
  vi.stubGlobal('fetch', async (alvo: string | URL | Request, opcoes: RequestInit = {}) => {
    const caminho = new URL(alvo instanceof Request ? alvo.url : String(alvo)).pathname
    const feito = defeito({ metodo: opcoes.method ?? 'GET', caminho })
    if (feito instanceof Response) return feito
    const resposta = await deVerdade(alvo, opcoes)
    if (feito !== 'perde') return resposta
    await resposta.text()
    throw new TypeError('a resposta se perdeu')
  })
}, 120_000)
beforeEach(async () => {
  defeito = () => undefined
  pedido.host = 'painel.localhost:3000'
  navegador.aparelho = new Map(aparelho)
  await esvaziar()
  await apagarArquivosDeTeste(servico, EDITAIS)
  esvaziarAMemoria()
  registro.length = 0
  pedido.avisos.length = 0
  pedido.depois.length = 0
})
afterEach(() => {
  /* Nem o identificador, nem o número, nem o que o serviço respondeu. */
  expect(registro.join('\n')).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|\d\/20|perdeu|https?:/i)
})
afterAll(async () => {
  if (!podeMexer) return
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  esvaziarAMemoria()
  if (navegador) navegador.aparelho = new Map()
  if (diretoria) await esvaziar()
  await apagarArquivosDeTeste(servico, EDITAIS)
  await apagarContas()
  console.log(`\n  edital do painel · situacoes conferidas na linha e no balde: ${conferidas}\n`)
  const { contas, ...resto } = await oQueHaNoProjeto(servico, EDITAIS)
  /* A conta deste arquivo já existia na contagem de antes. */
  expect({ contas: contas + 1, ...resto }).toEqual(antes)

  vi.resetModules()
  Object.assign((await import('../politicas/matriz')).contagem, contagem)
})

type Acao = 'publicarEdital' | 'tirarEditalDoAr' | 'descartarEdital'
async function destinoDe<T>(acao: Promise<T>): Promise<T | string> {
  try {
    return await acao
  } catch (erro) {
    const { digest = '' } = erro as { digest?: string }
    if (!digest.startsWith('NEXT_REDIRECT')) throw erro
    return digest.split(';')[2]!
  }
}
const formulario = (campos: Record<string, string | File>) => {
  const dados = new FormData()
  for (const [campo, valor] of Object.entries(campos)) dados.set(campo, valor)
  return dados
}
const mudar = async (acao: Acao, versao?: string) =>
  destinoDe(acoes[acao](formulario({ versao: versao ?? (await lerLinha()).alterado_em })))
const enviar = async (numero: string, bytes = pdf(), versao?: string) => {
  const daLinha = versao ?? (await lerLinha()).alterado_em
  const campos = { numero, arquivo: arquivoDe(bytes, 'do-aparelho.pdf'), versao: daLinha }
  const vazio = { numero: '', versao: '', erros: { numero: null, arquivo: null }, aviso: null }
  return destinoDe(acoes.enviarEdital(vazio, formulario(campos)))
}

const PUBLICAR = '/processo-seletivo/publicar'
const tela = (aviso: string) => `/processo-seletivo?aviso=${aviso}`
const deuCerto = (visto: unknown, esperado: string) => {
  if (visto !== esperado) throw new Error(`a preparação não deu certo: ${JSON.stringify(visto)}`)
}

/** Um edital no site, `01/2026`, e outro à espera, `02/2026`, postos pelas ações. */
async function osDois() {
  deuCerto(await enviar('01/2026'), PUBLICAR)
  deuCerto(await mudar('publicarEdital'), tela('publicado'))
  deuCerto(await enviar('02/2026', pdf({ catalogo: '/Lang(pt)' })), PUBLICAR)
  pedido.avisos.length = 0
  const linha = await lerLinha()
  const { arquivo, espera_arquivo } = linha
  if (!arquivo || !espera_arquivo) throw new Error('a preparação não pôs os dois')
  return { linha, doSite: arquivo, daEspera: espera_arquivo }
}

/** A linha, sem a versão, e os arquivos que há no balde. */
async function conferir(campos: Partial<Linha>, arquivos: readonly string[]) {
  conferidas += 1
  expect(await lerLinha()).toMatchObject({ ...VAZIO, ...campos })
  expect(await noBalde()).toEqual([...arquivos].sort())
}
async function nadaMudou({
  linha,
  doSite: um,
  daEspera: outro,
}: Awaited<ReturnType<typeof osDois>>) {
  await conferir(linha, [um, outro])
  expect(pedido.avisos).toEqual([])
}

const recusar = (status: number, code: string) => Response.json({ code, message: 'x' }, { status })
const NA_LINHA = '/rest/v1/edital'

/** A resposta de uma porta, com o corpo em base64. */
async function pedir(porta: Porta, host: string, arquivo: string) {
  pedido.host = host
  const { status, headers, ...resposta } = await porta
    .GET(new Request('http://portal.teste/'), { params: Promise.resolve({ arquivo }) })
    .then(async (r) => ({
      status: r.status,
      headers: Object.fromEntries(r.headers),
      corpo: Buffer.from(await r.arrayBuffer()).toString('base64'),
    }))
  pedido.host = 'painel.localhost:3000'
  return { status, cabecalhos: headers, ...resposta }
}
const pelaDoSite = (arquivo: string) => pedir(doSite, 'localhost:3000', arquivo)
const pelaDoPainel = (arquivo: string) => pedir(doPainel, 'painel.localhost:3000', arquivo)
const anexo = (numero: string, copia: string, bytes: Buffer) => ({
  status: 200,
  cabecalhos: {
    'cache-control': copia,
    'content-disposition': `attachment; filename="edital-liacup-${numero}.pdf"`,
    'content-type': 'application/pdf',
    'x-content-type-options': 'nosniff',
  },
  corpo: bytes.toString('base64'),
})
const PUBLICA = 'public, max-age=0, must-revalidate, s-maxage=60'

describe('dá certo', () => {
  it('enviar, publicar, trocar, descartar e tirar do ar: a linha, o balde e o site a cada passo', async () => {
    expect(await enviar('01/2026')).toBe(PUBLICAR)
    const primeiro = (await lerLinha()).espera_arquivo!
    const tamanho = pdf().length
    await conferir(
      { espera_numero: '01/2026', espera_arquivo: primeiro, espera_tamanho: tamanho },
      [primeiro]
    )
    expect(await lerEditalDoSite()).toEqual({ situacao: 'sem-edital' })
    expect(pedido.avisos).toEqual([])

    expect(await mudar('publicarEdital')).toBe(tela('publicado'))
    const noSite = { numero: '01/2026', arquivo: primeiro, tamanho }
    await conferir(noSite, [primeiro])
    expect(await lerEditalDoSite()).toEqual({ situacao: 'com-edital', edital: noSite })
    expect(pedido.avisos).toEqual(['edital'])

    /* Um envio que troca o que está à espera: só a espera muda. */
    expect(await enviar('02/2026')).toBe(PUBLICAR)
    const segundo = (await lerLinha()).espera_arquivo!
    expect(await enviar('03/2026')).toBe(PUBLICAR)
    const terceiro = (await lerLinha()).espera_arquivo!
    expect(new Set([primeiro, segundo, terceiro]).size).toBe(3)
    await conferir(
      {
        ...noSite,
        espera_numero: '03/2026',
        espera_arquivo: terceiro,
        espera_tamanho: tamanho,
      },
      [primeiro, terceiro]
    )

    expect(await mudar('publicarEdital')).toBe(tela('publicado'))
    await conferir({ numero: '03/2026', arquivo: terceiro, tamanho }, [terceiro])

    await enviar('04/2026')
    pedido.avisos.length = 0
    expect(await mudar('descartarEdital')).toBe(tela('descartado'))
    await conferir({ numero: '03/2026', arquivo: terceiro, tamanho }, [terceiro])
    expect(pedido.avisos).toEqual([])

    expect(await mudar('tirarEditalDoAr')).toBe(tela('fora-do-ar'))
    await conferir({}, [])
    expect(pedido.avisos).toEqual(['edital'])
    expect(registro).toEqual([])
  })

  it('no limite do peso, os bytes guardados são os enviados, também pela porta', async () => {
    const bytes = comPeso(3_670_016)
    expect(await enviar('01/2026', bytes)).toBe(PUBLICAR)
    await mudar('publicarEdital')
    const { arquivo, tamanho } = await lerLinha()
    expect(tamanho).toBe(3_670_016)
    const baixado = await pelaDoSite(arquivo!)
    expect(baixado.corpo === bytes.toString('base64')).toBe(true)
  })
})

describe('as duas portas', () => {
  it('cada uma abre só o que é dela, e a do site lê como visitante', async () => {
    const dois = await osDois()
    const daEspera = pdf({ catalogo: '/Lang(pt)' })
    expect(await pelaDoSite(dois.doSite)).toEqual(anexo('01-2026', PUBLICA, pdf()))
    expect(await pelaDoPainel(dois.doSite)).toEqual(anexo('01-2026', 'private, no-store', pdf()))
    expect(await pelaDoPainel(dois.daEspera)).toEqual(
      anexo('02-2026', 'private, no-store', daEspera)
    )
    const desvio = await pelaDoSite(dois.daEspera)
    expect(desvio).toMatchObject({ status: 307, corpo: '' })
    expect(desvio.cabecalhos.location).toBe('/processo-seletivo')
    for (const arquivo of [nomeDeTeste(), 'x', `${dois.doSite}.pdf`])
      expect(await pelaDoSite(arquivo), arquivo).toEqual(desvio)
  })

  it('publicado o da espera, o novo baixa na hora e o antigo leva à página', async () => {
    const dois = await osDois()
    expect((await pelaDoSite(dois.doSite)).status).toBe(200)
    await mudar('publicarEdital')
    expect((await pelaDoSite(dois.daEspera)).status).toBe(200)
    expect((await pelaDoSite(dois.doSite)).status).toBe(307)
  })

  it('a do painel, sem sessão: a entrada', async () => {
    const { daEspera } = await osDois()
    navegador.aparelho = new Map()
    expect(await destinoDe(pelaDoPainel(daEspera))).toBe('/entrar')
  })
})

describe('o que falha (a tabela do D3)', () => {
  const ACOES = [
    ['enviar', () => enviar('09/2026')],
    ['publicar', () => mudar('publicarEdital')],
    ['tirar do ar', () => mudar('tirarEditalDoAr')],
    ['descartar', () => mudar('descartarEdital')],
  ] as const
  const naoFeito = (nome: string) =>
    nome === 'enviar' ? expect.objectContaining({ aviso: 'recusada' }) : tela('nao-feito')

  it('guardar o arquivo: nada muda', async () => {
    const dois = await osDois()
    defeito = ({ metodo, caminho }) =>
      metodo === 'POST' && caminho.includes('/storage/') ? recusar(503, 'x') : undefined
    expect(await enviar('09/2026')).toMatchObject({ aviso: 'recusada', numero: '09/2026' })
    await nadaMudou(dois)
  })

  it.each(ACOES)('%s, com a leitura da linha fora: nada muda', async (nome, agir) => {
    const dois = await osDois()
    defeito = ({ metodo, caminho }) =>
      metodo === 'GET' && caminho === NA_LINHA ? recusar(503, 'x') : undefined
    expect(await agir()).toEqual(naoFeito(nome))
    defeito = () => undefined
    await nadaMudou(dois)
  })

  it.each(ACOES)('%s, com a gravação recusada: nada muda, e o novo sai', async (nome, agir) => {
    const dois = await osDois()
    defeito = ({ metodo }) => (metodo === 'PATCH' ? recusar(403, '42501') : undefined)
    expect(await agir()).toEqual(naoFeito(nome))
    await nadaMudou(dois)
  })

  it('com a versão antiga, nas quatro: nada muda', async () => {
    const versao = (await lerLinha()).alterado_em
    const dois = await osDois()
    expect(await enviar('09/2026', pdf(), versao)).toBe(tela('mudou-antes'))
    for (const acao of ['publicarEdital', 'tirarEditalDoAr', 'descartarEdital'] as const)
      expect(await mudar(acao, versao), acao).toBe(tela('mudou-antes'))
    await nadaMudou(dois)
  })

  it('duas pessoas enviam ao mesmo tempo: fica um, e o arquivo do outro sai', async () => {
    const versao = (await lerLinha()).alterado_em
    const destinos = await Promise.all([
      enviar('01/2026', pdf(), versao),
      enviar('02/2026', pdf(), versao),
    ])
    expect(destinos.sort()).toEqual([PUBLICAR, tela('mudou-antes')].sort())
    const linha = await lerLinha()
    expect(linha.arquivo).toBeNull()
    await conferir(linha, [linha.espera_arquivo!])
  })

  it('o que não vale agora: nada muda', async () => {
    for (const acao of ['publicarEdital', 'tirarEditalDoAr', 'descartarEdital'] as const)
      expect(await mudar(acao), acao).toBe(tela('nao-vale'))
    await conferir({}, [])
  })

  it.each(ACOES)('%s, sem resposta e sem gravar: nada se apaga', async (nome, agir) => {
    const dois = await osDois()
    defeito = ({ metodo }) => (metodo === 'PATCH' ? recusar(503, 'PGRST002') : undefined)
    expect(await agir()).toBe(tela('sem-confirmacao'))
    const novos = (await noBalde()).filter((um) => ![dois.doSite, dois.daEspera].includes(um))
    expect(novos).toHaveLength(nome === 'enviar' ? 1 : 0)
    await conferir(dois.linha, [dois.doSite, dois.daEspera, ...novos])
    defeito = () => undefined
    /* Um dia depois, só o sem dono sai. */
    await apagarEditaisSemDono(Date.now() + DIA_SEGUINTE)
    await conferir(dois.linha, [dois.doSite, dois.daEspera])
  })

  it.each(ACOES)(
    '%s, sem resposta mas gravado: nada se apaga, e um dia depois só o que saiu',
    async (_, agir) => {
      const dois = await osDois()
      defeito = ({ metodo }) => (metodo === 'PATCH' ? 'perde' : undefined)
      expect(await agir()).toBe(tela('sem-confirmacao'))
      defeito = () => undefined
      const depois = await lerLinha()
      expect(depois.alterado_em).not.toBe(dois.linha.alterado_em)
      const emUso = [depois.arquivo, depois.espera_arquivo].filter((um) => um !== null)
      const todos = [...new Set([dois.doSite, dois.daEspera, ...emUso])]
      await conferir(depois, todos)
      await apagarEditaisSemDono(Date.now() + DIA_SEGUINTE)
      await conferir(depois, emUso)
    }
  )

  it.each([
    ['enviar', PUBLICAR],
    ['publicar', tela('publicado-sem-apagar')],
    ['tirar do ar', tela('fora-do-ar-sem-apagar')],
    ['descartar', tela('descartado-sem-apagar')],
  ])(
    '%s, com o apagar fora: a mudança vale, e o arquivo sobra até o dia seguinte',
    async (nome, destino) => {
      const dois = await osDois()
      defeito = ({ metodo }) => (metodo === 'DELETE' ? recusar(503, 'x') : undefined)
      expect(await ACOES.find(([um]) => um === nome)![1]()).toBe(destino)
      defeito = () => undefined
      const depois = await lerLinha()
      const emUso = [depois.arquivo, depois.espera_arquivo].filter((um) => um !== null)
      await conferir(depois, [...new Set([dois.doSite, dois.daEspera, ...emUso])])
      expect(registro).toEqual(['[edital] arquivo nao apagado'])
      await apagarEditaisSemDono(Date.now() + DIA_SEGUINTE)
      await conferir(depois, emUso)
    }
  )
})

describe('a limpeza', () => {
  it('nunca apaga um arquivo em uso, nem com uma leitura velha da linha', async () => {
    const dois = await osDois()
    /* A linha de antes de haver edital: para o portal, os dois arquivos não têm dono. Quem recusa é o banco. */
    const velha = { ...VAZIO, alterado_em: dois.linha.alterado_em }
    let apagou = 0
    defeito = ({ metodo, caminho }) => {
      if (metodo === 'DELETE') apagou += 1
      return metodo === 'GET' && caminho === NA_LINHA ? Response.json([velha]) : undefined
    }
    await apagarEditaisSemDono(Date.now() + DIA_SEGUINTE)
    expect(apagou, 'nem tentou apagar').toBe(1)
    await conferir(dois.linha, [dois.doSite, dois.daEspera])
    expect(registro).toEqual(['[edital] arquivos sem dono nao apagados'])
    for (const arquivo of [dois.doSite, dois.daEspera])
      expect((await servico.storage.from(EDITAIS).download(arquivo)).error).toBeNull()
    expect((await clienteAnonimo().storage.from(EDITAIS).download(dois.doSite)).error).toBeNull()
  })

  it.each([
    ['publicar', 'publicarEdital'],
    ['tirar do ar', 'tirarEditalDoAr'],
    ['descartar', 'descartarEdital'],
  ] as const)('depois de %s: sai o velho sem dono, e os em uso ficam', async (_, acao) => {
    const dois = await osDois()
    const orfao = nomeDeTeste()
    const { error } = await servico.storage
      .from(EDITAIS)
      .upload(orfao, pdf(), { contentType: 'application/pdf' })
    if (error) throw new Error('a preparação não guardou o arquivo')
    pedido.depois.length = 0
    await mudar(acao)
    const depois = await lerLinha()
    const emUso = [depois.arquivo, depois.espera_arquivo].filter((um) => um !== null)
    await conferir(depois, [...emUso, orfao])
    /* A data de criação não se muda pela API: só a lista é trocada, com os três velhos. O resto é o banco de verdade. */
    const created_at = new Date(Date.now() - DIA_SEGUINTE).toISOString()
    const velhos = [dois.doSite, dois.daEspera, orfao].map((name) => ({ name, created_at }))
    defeito = ({ caminho }) =>
      caminho.endsWith('/object/list/editais') ? Response.json(velhos) : undefined
    /* A limpeza é a última. A de antes, ao publicar e ao tirar, só espera para avisar o site de novo. */
    await pedido.depois.at(-1)?.()
    defeito = () => undefined
    await conferir(depois, emUso)
  })

  it('antes de 24 horas, o sem dono fica', async () => {
    const orfao = nomeDeTeste()
    const { error } = await servico.storage
      .from(EDITAIS)
      .upload(orfao, pdf(), { contentType: 'application/pdf' })
    if (error) throw new Error('a preparação não guardou o arquivo')
    await apagarEditaisSemDono(Date.now() + 23 * HORA)
    await conferir({}, [orfao])
    await apagarEditaisSemDono(Date.now() + DIA_SEGUINTE)
    await conferir({}, [])
  })
})
