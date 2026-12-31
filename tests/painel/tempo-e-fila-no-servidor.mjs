/*
 * O RELÓGIO E A FILA DAS FOTOS NAS MÃOS DO TESTE (change imagem-das-noticias, 4.6). Não é teste.
 *
 * A foto pública fica até 60 segundos na memória do servidor, e quem espera a vez na fila das fotos desiste em 20.
 * Esperar de verdade a cada passo não caberia no tempo de um caso. Por isso o iniciar-site.mjs carrega este arquivo,
 * com `--import`, ANTES do site, e só nos dois servidores com a R2 ligada. Nada em src/ sabe dele.
 *
 * Ele acrescenta um endereço, /__tempo-e-fila, que recebe:
 *   ?adiantar=<milissegundos>  adianta o relógio que só anda para a frente, `performance.now()`. É um dos dois que a
 *                              memória da foto olha, e o que o Next usa no cache dele, sempre o mesmo. A data não muda:
 *                              as sessões continuam a valer. Vai sempre aos dois servidores (adiantarORelogio);
 *   ?fila=segurar              ocupa a vez, como uma foto que ainda está sendo tratada;
 *   ?fila=soltar               devolve a vez;
 *   sem nada                   só responde.
 * E diz se alguém espera atrás da vez ocupada. Todo outro pedido segue para o site sem mudança.
 *
 * SÓ OS `*.sozinho.painel.ts` O USAM: o relógio e a fila são do servidor inteiro, e outro teste ao mesmo tempo os veria
 * mudar.
 */
import { Server } from 'node:http'

const lerDeVerdade = performance.now.bind(performance)
let adiantado = 0
performance.now = () => lerDeVerdade() + adiantado

/* O mesmo nome de src/lib/utils/tratar-foto.ts. Se ele mudar lá, ninguém espera atrás desta vez, e o teste falha. */
const FILA = Symbol.for('portal-liacup.fila-das-fotos')
let vez = null
let soltar = () => {}

function mandar(pedido) {
  const parametros = new URL(pedido.url, 'http://servidor').searchParams
  adiantado += Number(parametros.get('adiantar') ?? 0)
  if (parametros.get('fila') === 'segurar') {
    vez = new Promise((livre) => (soltar = livre))
    globalThis[FILA] = vez
  }
  const esperando = vez !== null && globalThis[FILA] !== vez
  if (parametros.get('fila') === 'soltar') {
    soltar()
    vez = null
  }
  return { esperando }
}

const emitir = Server.prototype.emit

Server.prototype.emit = function (evento, pedido, resposta, ...resto) {
  if (evento !== 'request' || !pedido.url.startsWith('/__tempo-e-fila'))
    return emitir.call(this, evento, pedido, resposta, ...resto)
  resposta.writeHead(200, { 'content-type': 'application/json' })
  resposta.end(JSON.stringify(mandar(pedido)))
  return true
}
