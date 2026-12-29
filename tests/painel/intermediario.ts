/*
 * O INTERMEDIÁRIO ENTRE O SITE E O SUPABASE (change recuperar-a-senha, 4.1). Não é teste.
 *
 * O servidor `que-cai` fala com o banco por ele. Ele repassa tudo, menos o que o teste mandar
 * barrar: nesse pedido, a conexão cai, como com o serviço fora do ar. O resto da suíte não o usa.
 */
import { createServer } from 'node:http'
import { PORTA_DO_INTERMEDIARIO } from '../../playwright.painel.config'
import { exigir } from '../politicas/ambiente'

/** O que é da conexão, e não do pedido, e o que o `fetch` já desfez. */
const DA_CONEXAO = ['host', 'connection', 'content-length', 'transfer-encoding', 'content-encoding']
const semOsDaConexao = (cabecalhos: Iterable<[string, string]>) =>
  Object.fromEntries([...cabecalhos].filter(([nome]) => !DA_CONEXAO.includes(nome)))

export async function abrirIntermediario() {
  const destino = exigir('SUPABASE_TESTE_URL')
  let proibido: RegExp | null = null
  let barrados = 0
  let recebidos = 0
  const servidor = createServer(async (pedido, resposta) => {
    recebidos += 1
    if (proibido?.test(`${pedido.method} ${pedido.url}`)) {
      barrados += 1
      pedido.socket.destroy()
      return
    }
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
    barrados: () => barrados,
    /** Todos os pedidos do servidor `que-cai` ao Supabase, desde o começo. */
    recebidos: () => recebidos,
    fechar: () => {
      servidor.closeAllConnections()
      return new Promise((pronto) => servidor.close(pronto))
    },
  }
}
