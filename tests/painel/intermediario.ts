/*
 * O INTERMEDIÁRIO ENTRE O SITE E O SUPABASE (change recuperar-a-senha, 4.1). Não é teste.
 *
 * O servidor `que-cai` fala com o banco por ele. Ele repassa tudo, menos o que o teste mandar
 * barrar: nesse pedido, a conexão cai, como com o serviço fora do ar. O resto da suíte não o usa.
 *
 * Também pode responder com um código de erro (change imagem-das-noticias, 4.4), calar um pedido, que chega ao banco e fica sem resposta, e inventar a lista das notícias,
 * que assim não depende do que os outros testes, ao mesmo tempo, põem e tiram do banco (change
 * painel-de-noticias, 4.1 e 4.2). Com o banco de verdade, a lista é provada em tests/banco/.
 */
import { createServer } from 'node:http'
import { PORTA_DO_INTERMEDIARIO } from '../../playwright.painel.config'
import { exigir } from '../politicas/ambiente'

/** O que é da conexão, e não do pedido, e o que o `fetch` já desfez. */
const DA_CONEXAO = ['host', 'connection', 'content-length', 'transfer-encoding', 'content-encoding']
const semOsDaConexao = (cabecalhos: Iterable<[string, string]>) =>
  Object.fromEntries([...cabecalhos].filter(([nome]) => !DA_CONEXAO.includes(nome)))

/** O pedido da lista de cada seção do painel: é o único que vem com o teto de 100. */
const DA_LISTA = {
  noticias: /^GET \/rest\/v1\/noticias\?.*limit=100\b/,
  eventos: /^GET \/rest\/v1\/eventos\?.*limit=100\b/,
}
type Secao = keyof typeof DA_LISTA

export type EventoInventado = {
  id: string
  titulo: string
  data_evento: string
  local: string | null
  publicado: boolean
  arquivado: boolean
  /** A versão que a lista lê para "Restaurar" (change publicar-eventos, D3). */
  alterado_em: string
}

export type LinhaInventada = {
  id: string
  titulo: string
  categoria: string
  fonte: string | null
  link_externo: string | null
  publicado: boolean
  arquivado: boolean
  /** A versão que a lista lê para "Restaurar" (change publicar-noticias, D3). */
  alterado_em: string
}

/** A linha do edital, com os dois lugares ocupados (change edital-como-arquivo, 4.1). */
export type LinhaDoEditalInventada = {
  numero: string
  arquivo: string
  tamanho: number
  espera_numero: string
  espera_arquivo: string
  espera_tamanho: number
  alterado_em: string
}
const DO_EDITAL = /^GET \/rest\/v1\/edital\?/

export async function abrirIntermediario() {
  const destino = exigir('SUPABASE_TESTE_URL')
  let proibido: RegExp | null = null
  let mudo: RegExp | null = null
  let recusado: { quais: RegExp; status: number; codigo: number | string } | null = null
  let edital: { linha: LinhaDoEditalInventada } | null = null
  let lista: { linhas: readonly unknown[]; total: number; secao: Secao } | null = null
  let barrados = 0
  let recebidos = 0
  const servidor = createServer(async (pedido, resposta) => {
    recebidos += 1
    const qual = `${pedido.method} ${pedido.url}`
    if (proibido?.test(qual)) {
      barrados += 1
      pedido.socket.destroy()
      return
    }
    if (recusado?.quais.test(qual)) {
      barrados += 1
      resposta
        .writeHead(recusado.status, { 'content-type': 'application/json; charset=utf-8' })
        .end(JSON.stringify({ code: recusado.codigo, msg: 'recusado pelo teste' }))
      return
    }
    if (lista && DA_LISTA[lista.secao].test(qual)) {
      const { linhas, total } = lista
      const quais = linhas.length > 0 ? `0-${linhas.length - 1}` : '*'
      resposta
        .writeHead(200, {
          'content-type': 'application/json; charset=utf-8',
          'content-range': `${quais}/${total}`,
        })
        .end(JSON.stringify(linhas))
      return
    }
    if (edital && DO_EDITAL.test(qual)) {
      const versao = new URL(`http://x${pedido.url}`).searchParams.get('alterado_em')
      const achada = !versao || versao === `eq.${edital.linha.alterado_em}`
      resposta
        .writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        .end(JSON.stringify(achada ? [edital.linha] : []))
      return
    }
    const semResposta = mudo?.test(qual) ?? false
    try {
      const partes: Buffer[] = []
      for await (const parte of pedido) partes.push(parte)
      const recebida = await fetch(destino + pedido.url, {
        method: pedido.method,
        headers: semOsDaConexao(
          Object.entries(pedido.headers).map(([nome, valor]) => [nome, String(valor)])
        ),
        ...(partes.length > 0 && { body: Buffer.concat(partes) }),
      })
      const corpo = Buffer.from(await recebida.arrayBuffer())
      if (semResposta) {
        barrados += 1
        return
      }
      resposta.writeHead(recebida.status, semOsDaConexao(recebida.headers)).end(corpo)
    } catch {
      pedido.socket.destroy()
    }
  })
  await new Promise<void>((pronto, falhou) =>
    servidor.once('error', falhou).listen(PORTA_DO_INTERMEDIARIO, '127.0.0.1', pronto)
  )
  return {
    /** Derruba os pedidos cujo "MÉTODO /caminho" casar. `null` volta a repassar tudo. */
    barrar: (quais: RegExp | null) => {
      proibido = quais
      barrados = 0
    },
    /** Entrega ao banco os pedidos que casarem, e nunca responde. `null` volta a responder. */
    calar: (quais: RegExp | null) => {
      mudo = quais
      barrados = 0
    },
    /** Responde com este status e este código, sem perguntar ao Supabase. `null` volta a repassar. */
    responder: (quais: RegExp | null, status = 429, codigo: number | string = status) => {
      recusado = quais && { quais, status, codigo }
      barrados = 0
    },
    /** Responde estas linhas a quem pede a lista do painel. `null` volta a perguntar ao banco. */
    inventarLista: (linhas: readonly LinhaInventada[] | null, total = linhas?.length ?? 0) => {
      lista = linhas && { linhas, total, secao: 'noticias' }
    },
    /** O mesmo, na lista dos eventos (change painel-de-eventos, 4.2). */
    inventarEventos: (linhas: readonly EventoInventado[] | null, total = linhas?.length ?? 0) => {
      lista = linhas && { linhas, total, secao: 'eventos' }
    },
    /**
     * Responde esta linha a quem lê o edital. A de verdade é uma só, e outro teste mexe nela ao mesmo tempo
     * (a-edital.painel.ts). `null` volta a perguntar ao banco.
     */
    inventarEdital: (linha: LinhaDoEditalInventada | null) => {
      edital = linha && { linha }
    },
    /** Quantos caíram, ficaram sem resposta ou foram recusados desde a última ordem. */
    barrados: () => barrados,
    /** Todos os pedidos do servidor `que-cai` ao Supabase, desde o começo. */
    recebidos: () => recebidos,
    fechar: () => {
      servidor.closeAllConnections()
      return new Promise((pronto) => servidor.close(pronto))
    },
  }
}
