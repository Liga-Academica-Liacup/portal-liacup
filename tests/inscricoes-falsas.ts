/*
 * A LINHA DAS INSCRIÇÕES, SEM REDE, para os testes de unidade (change estado-das-inscricoes). Não é teste. Responde como a
 * migração 0027: quem visita lê só os sete campos do site; a sessão lê e grava a linha, na versão certa.
 *
 * ENTRA POR CIMA do `fetch` que já houver: chame depois de `montarPainelFalso()` ou de `montarEditalFalso()`, e só os
 * pedidos às inscrições passam por aqui. Quem prova o banco de verdade é tests/banco/inscricoes-do-painel.test.ts.
 */
import { vi } from 'vitest'

export const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'

/** Um cronograma na forma do código. O do site e o do rascunho diferem em todos os campos, para nenhum passar pelo outro. */
export const DO_SITE = {
  inicio: '2026-08-14',
  fim: '2026-08-21',
  fim_hora: '23:59',
  entrevistas_inicio: '2026-08-24',
  entrevistas_fim: '2026-08-28',
  resultado: '2026-08-31',
  formulario: 'https://forms.gle/DoSite_1-a',
}
export const DO_RASCUNHO = {
  inicio: '2026-09-01',
  fim: '2026-09-08',
  fim_hora: '18:00',
  entrevistas_inicio: '2026-09-10',
  entrevistas_fim: '2026-09-11',
  resultado: '2026-09-15',
  formulario: 'https://docs.google.com/forms/d/e/DoRascunho_2-b/viewform',
}

type Campo = keyof typeof DO_SITE
type Lugar = Record<Campo, string | null>
export type LinhaDasInscricoes = Lugar & { [campo in Campo as `rascunho_${campo}`]: string | null }

const VAZIO = Object.fromEntries(Object.keys(DO_SITE).map((campo) => [campo, null])) as Lugar
/** O banco escreve a hora com os segundos. */
const comoOBanco = (lugar: Lugar): Lugar => ({
  ...lugar,
  fim_hora: lugar.fim_hora && `${lugar.fim_hora}:00`,
})

/** A linha inteira, como o banco a manda. */
export const linhaCom = (site: Lugar | null, rascunho: Lugar | null): LinhaDasInscricoes =>
  ({
    ...comoOBanco(site ?? VAZIO),
    ...Object.fromEntries(
      Object.entries(comoOBanco(rascunho ?? VAZIO)).map(([campo, valor]) => [
        `rascunho_${campo}`,
        valor,
      ])
    ),
  }) as LinhaDasInscricoes

type PedidoDasInscricoes = {
  oQue: 'pergunta do site' | 'lê a linha' | 'grava'
  quem: 'sessao' | 'visitante'
  busca: URLSearchParams
}
type Defeito = (
  pedido: PedidoDasInscricoes
) => Promise<Response> | Response | 'perde' | undefined | void

export const recusaDoBanco = (status: number, code: string) =>
  Response.json({ code, message: MENSAGEM_DO_BANCO, details: MENSAGEM_DO_BANCO }, { status })

export function montarInscricoesFalsas() {
  let linha = linhaCom(null, null)
  let versao = 0
  let defeito: Defeito = () => undefined
  const falsas = {
    pedidos: [] as PedidoDasInscricoes[],
    linha: () => linha,
    /** A versão de agora, na forma do banco. */
    versao: () => `2031-06-10T12:00:00.${String(versao).padStart(6, '0')}+00:00`,
    /** O que há em cada lugar. Muda a versão. */
    deixar: (site: Lugar | null, rascunho: Lugar | null = null) =>
      falsas.mudarALinha(linhaCom(site, rascunho)),
    mudarALinha: (campos: Partial<LinhaDasInscricoes>) => {
      linha = { ...linha, ...campos }
      versao += 1
    },
    ordem: () => falsas.pedidos.map(({ oQue }) => oQue),
    provocar: (novo: Defeito) => void (defeito = novo),
  }

  const fazer = ({ oQue, busca }: PedidoDasInscricoes, corpo: unknown) => {
    const inteira: Record<string, unknown> = { ...linha, id: 1, alterado_em: falsas.versao() }
    if (oQue !== 'pergunta do site') {
      const pedida = busca.get('alterado_em')
      if (pedida !== null && pedida !== `eq.${falsas.versao()}`) return Response.json([])
      if (oQue === 'grava') {
        const { rascunho_fim_hora, fim_hora, ...campos } = corpo as Partial<LinhaDasInscricoes>
        /* O banco acrescenta os segundos. */
        falsas.mudarALinha({
          ...campos,
          ...(fim_hora === undefined ? {} : { fim_hora: fim_hora && `${fim_hora}:00` }),
          ...(rascunho_fim_hora === undefined
            ? {}
            : { rascunho_fim_hora: rascunho_fim_hora && `${rascunho_fim_hora}:00` }),
        })
        return Response.json([{ alterado_em: falsas.versao() }])
      }
    }
    const colunas = (busca.get('select') ?? '').split(',')
    const proibida = colunas.find((coluna) => !(coluna in VAZIO))
    if (oQue === 'pergunta do site' && proibida !== undefined) return recusaDoBanco(401, '42501')
    return Response.json([Object.fromEntries(colunas.map((coluna) => [coluna, inteira[coluna]]))])
  }

  const oResto = fetch
  vi.stubGlobal('fetch', async (alvo: string | URL | Request, opcoes: RequestInit = {}) => {
    const url = new URL(alvo instanceof Request ? alvo.url : String(alvo))
    if (url.pathname !== '/rest/v1/inscricoes') return oResto(alvo, opcoes)
    const autorizacao = new Headers(opcoes.headers).get('authorization') ?? ''
    const quem = /^Bearer acesso-\d+$/.test(autorizacao) ? 'sessao' : 'visitante'
    const leitura = quem === 'sessao' ? 'lê a linha' : 'pergunta do site'
    const pedido: PedidoDasInscricoes = {
      oQue: opcoes.method === 'PATCH' ? 'grava' : leitura,
      quem,
      busca: url.searchParams,
    }
    falsas.pedidos.push(pedido)
    const trocada = defeito(pedido)
    if (trocada && trocada !== 'perde') return trocada
    const resposta = fazer(pedido, opcoes.body ? JSON.parse(String(opcoes.body)) : null)
    if (trocada === 'perde') throw new TypeError(MENSAGEM_DO_BANCO)
    return resposta
  })
  return falsas
}
