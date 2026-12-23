/*
 * O RELÓGIO DE TESTE (change banco-sempre-acordado, D7). O `node --import` o carrega no processo
 * do site ANTES do site, e só no e2e: nada em src/ sabe dele.
 *
 * Os dois relógios do servidor andam separados, porque o site usa um para cada coisa:
 *   POST /__adiantar/<ms>  soma ao `performance.now()`: a pausa de 30 s depois de uma falha, da
 *                          camada, e a validade de 5 min da resposta guardada, do Next;
 *   POST /__data/<ms>      põe a data a tantos ms da de verdade (0 volta a ela): o dia de hoje.
 * Só atende em 127.0.0.1, na porta da variável PORTA_DO_RELOGIO_DE_TESTE. Os temporizadores
 * (`setTimeout`) não mudam: os 5 s e o 1,5 s da camada correm no tempo de verdade.
 */
import { createServer } from 'node:http'
import { isMainThread } from 'node:worker_threads'

const adiante = { pausa: 0, data: 0 }

const agoraDaPausa = performance.now.bind(performance)
performance.now = () => agoraDaPausa() + adiante.pausa

const DataDeVerdade = Date
const agora = () => DataDeVerdade.now() + adiante.data
function DataDeTeste(...partes) {
  if (!new.target) return new DataDeVerdade(agora()).toString()
  const alvo = new.target === DataDeTeste ? DataDeVerdade : new.target
  return Reflect.construct(DataDeVerdade, partes.length === 0 ? [agora()] : partes, alvo)
}
/* Como propriedades PRÓPRIAS: o Next copia as do Date, e sem elas toda página dá 500. */
for (const nome of Object.getOwnPropertyNames(DataDeVerdade))
  if (!['length', 'name', 'prototype'].includes(nome)) DataDeTeste[nome] = DataDeVerdade[nome]
DataDeTeste.now = agora
DataDeTeste.prototype = DataDeVerdade.prototype
globalThis.Date = DataDeTeste

const porta = Number(process.env.PORTA_DO_RELOGIO_DE_TESTE)
if (isMainThread && porta > 0) {
  const servidor = createServer((pedido, resposta) => {
    const [, qual, ms] = /^\/__(adiantar|data)\/(-?\d+)$/.exec(pedido.url ?? '') ?? []
    const vale = pedido.method === 'POST' && qual !== undefined
    if (vale && qual === 'data') adiante.data = Number(ms)
    /* Só para a frente, como o relógio de verdade. */ else if (vale)
      adiante.pausa += Math.max(0, Number(ms))
    resposta.writeHead(vale ? 200 : 400, { 'content-type': 'application/json' })
    resposta.end(JSON.stringify(adiante))
  })
  servidor.listen(porta, '127.0.0.1')
  /* Não segura o processo do site quando ele quer sair. */
  servidor.unref()
}
