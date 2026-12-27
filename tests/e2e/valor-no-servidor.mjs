/*
 * O VALOR DE PROVA CHEGOU AO SERVIDOR? (change seguranca-do-painel, D7.)
 *
 * O teste chave-e-origem-nas-respostas.spec.ts procura o valor de prova nas respostas do site. Se
 * o processo do site tivesse outro valor, ou nenhum, ele passaria sem ter o que achar. Por isso o
 * playwright.config.ts carrega este arquivo, com `--import`, no processo de cada um dos quatro
 * servidores do site, ANTES do site, e só no e2e: nada em src/ sabe dele.
 *
 * Ele acrescenta um endereço, /__valor-de-prova, que responde se o processo tem o valor, com
 * verdadeiro ou falso, e nunca o valor. É perguntado na hora do pedido, com o site já iniciado,
 * porque o Next lê os arquivos `.env` ao subir. Todo outro pedido segue para o site sem mudança.
 */
import { Server } from 'node:http'
import { NOME, lerValorDeProva } from '../valor-de-prova.mjs'

const emitir = Server.prototype.emit

Server.prototype.emit = function (evento, pedido, resposta, ...resto) {
  if (evento !== 'request' || pedido.url !== '/__valor-de-prova')
    return emitir.call(this, evento, pedido, resposta, ...resto)
  resposta.writeHead(200, { 'content-type': 'application/json' })
  resposta.end(JSON.stringify({ igual: process.env[NOME] === lerValorDeProva() }))
  return true
}
