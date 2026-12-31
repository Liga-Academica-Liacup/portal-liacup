/*
 * A LINHA E OS ARQUIVOS DO EDITAL, SEM REDE, para os testes de unidade das portas e das ações (change
 * edital-como-arquivo). Não é teste. Responde como as regras da migração 0026: quem visita lê só o lugar do site e abre só
 * o arquivo dele; a sessão lê e grava a linha, na versão certa, e não apaga o que está em uso. As contas são as de
 * `banco-da-sessao-falso.ts`. Quem prova o banco de verdade é tests/banco/edital-do-painel.test.ts.
 */
import { vi } from 'vitest'
import { montarPainelFalso } from './banco-da-sessao-falso'

export const DO_ARMAZENAMENTO = 'detalhe-interno-do-armazenamento'

type OQue =
  'pergunta do site' | 'lê a linha' | 'grava' | 'guarda' | 'abre' | 'apaga' | 'lista' | 'outro'
export type PedidoDoEdital = {
  oQue: OQue
  quem: 'sessao' | 'visitante'
  caminho: string
  busca: URLSearchParams
  corpo: unknown
  cabecalhos: Headers
}
/** O que fazer com um pedido: responder outra coisa, fazer e perder a resposta, ou nada. */
type Defeito = (pedido: PedidoDoEdital) => Promise<Response> | Response | 'perde' | undefined

export const VAZIA = {
  numero: null as string | null,
  arquivo: null as string | null,
  tamanho: null as number | null,
  espera_numero: null as string | null,
  espera_arquivo: null as string | null,
  espera_tamanho: null as number | null,
}

/* O tipo é mentira, de propósito: nenhum destes pode chegar a quem baixa. */
const CABECALHOS_DELE = {
  'content-type': 'text/html',
  'cache-control': 'public, max-age=31536000',
  'content-disposition': 'inline; filename="nome-do-aparelho.pdf"',
  'set-cookie': 'x=1',
  etag: `"${DO_ARMAZENAMENTO}"`,
}
export const recusaDoArmazenamento = (status: number, statusCode = `${status}`) =>
  Response.json(
    { statusCode, message: DO_ARMAZENAMENTO },
    { status, headers: { 'sb-request-id': DO_ARMAZENAMENTO } }
  )
export const recusaDoBanco = (status: number, code: string) =>
  Response.json({ code, message: DO_ARMAZENAMENTO, details: DO_ARMAZENAMENTO }, { status })

function oQueE(metodo: string, caminho: string, quem: string): OQue {
  if (caminho === '/rest/v1/edital') {
    if (metodo === 'PATCH') return 'grava'
    if (metodo === 'GET') return quem === 'visitante' ? 'pergunta do site' : 'lê a linha'
  }
  if (caminho === '/storage/v1/object/list/editais') return 'lista'
  if (caminho === '/storage/v1/object/editais' && metodo === 'DELETE') return 'apaga'
  if (/^\/storage\/v1\/object\/editais\/[^/]+$/.test(caminho)) {
    if (metodo === 'POST') return 'guarda'
    if (metodo === 'GET') return 'abre'
  }
  return 'outro'
}

export function montarEditalFalso() {
  const painel = montarPainelFalso()
  const linha = { ...VAZIA }
  let versao = 0
  const arquivos = new Map<string, { bytes: Buffer; criado: string }>()
  const pedidos: PedidoDoEdital[] = []
  let defeito: Defeito = () => undefined

  const falso = {
    painel,
    linha,
    arquivos,
    pedidos,
    /** A versão de agora, na forma do banco. */
    versao: () => `2031-06-10T12:00:00.${String(versao).padStart(6, '0')}+00:00`,
    mudarALinha: (campos: Partial<typeof VAZIA>) => {
      Object.assign(linha, campos)
      versao += 1
    },
    ordem: () => pedidos.map(({ oQue }) => oQue),
    provocar: (novo: Defeito) => void (defeito = novo),
    cancelados: 0,
  }

  const fazer = async ({ oQue, quem, caminho, busca, corpo }: PedidoDoEdital) => {
    const nome = caminho.split('/').at(-1)!
    const emUso = [linha.arquivo, linha.espera_arquivo]
    if (oQue === 'pergunta do site') {
      const { numero, arquivo, tamanho } = linha
      return Response.json([{ numero, arquivo, tamanho }])
    }
    if (oQue === 'lê a linha' || oQue === 'grava') {
      const pedida = busca.get('alterado_em')
      if (pedida !== null && pedida !== `eq.${falso.versao()}`) return Response.json([])
      if (oQue === 'grava') falso.mudarALinha(corpo as Partial<typeof VAZIA>)
      return Response.json([{ ...linha, alterado_em: falso.versao() }])
    }
    if (oQue === 'abre') {
      const guardado = arquivos.get(nome)
      const pode = quem === 'sessao' || linha.arquivo === nome
      return guardado && pode
        ? new Response(new Uint8Array(guardado.bytes), { headers: CABECALHOS_DELE })
        : recusaDoArmazenamento(400, '404')
    }
    if (oQue === 'guarda') {
      const criado = new Date(Date.now()).toISOString()
      arquivos.set(nome, { bytes: Buffer.from(corpo as Uint8Array), criado })
      return Response.json({ Key: `editais/${nome}`, Id: nome })
    }
    if (oQue === 'apaga') {
      const { prefixes } = corpo as { prefixes: string[] }
      const saem = prefixes.filter((um) => !emUso.includes(um) && arquivos.delete(um))
      return Response.json(saem.map((name) => ({ name })))
    }
    if (oQue === 'lista')
      return Response.json(
        [...arquivos].map(([name, { criado }]) => ({ id: name, name, created_at: criado }))
      )
    throw new Error(`pedido inesperado: ${caminho}`)
  }

  const asContas = fetch
  vi.stubGlobal('fetch', async (alvo: string | URL | Request, opcoes: RequestInit = {}) => {
    const url = new URL(alvo instanceof Request ? alvo.url : String(alvo))
    if (!/^\/(rest|storage)\//.test(url.pathname)) return asContas(alvo, opcoes)
    const cabecalhos = new Headers(opcoes.headers)
    const comSessao = /^Bearer acesso-\d+$/.test(cabecalhos.get('authorization') ?? '')
    const quem = comSessao ? 'sessao' : 'visitante'
    const { body } = opcoes
    const pedido: PedidoDoEdital = {
      oQue: oQueE(opcoes.method ?? 'GET', url.pathname, quem),
      quem,
      caminho: url.pathname,
      busca: url.searchParams,
      corpo: typeof body === 'string' ? JSON.parse(body) : (body ?? null),
      cabecalhos,
    }
    pedidos.push(pedido)
    const trocada = defeito(pedido)
    const resposta =
      trocada === undefined || trocada === 'perde' ? fazer(pedido) : Promise.resolve(trocada)
    if (trocada === 'perde') {
      await resposta
      throw new TypeError(DO_ARMAZENAMENTO)
    }
    /* Como a rede: cancelado o pedido, ele rejeita. */
    return Promise.race([
      resposta,
      new Promise<never>((_, recusar) =>
        opcoes.signal?.addEventListener('abort', () => {
          falso.cancelados += 1
          recusar(new DOMException(DO_ARMAZENAMENTO, 'AbortError'))
        })
      ),
    ])
  })
  return falso
}

/** A memória da porta pública (memoria-do-edital.ts) começa vazia. */
export const esvaziarAMemoriaDoEdital = () =>
  Reflect.deleteProperty(globalThis, Symbol.for('portal-liacup.edital-do-site'))
