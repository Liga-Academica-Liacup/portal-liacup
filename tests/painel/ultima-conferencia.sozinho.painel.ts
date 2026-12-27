import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { LISTA_DE_CONTAS, NA_HOSPEDAGEM, PEDIDOS_DE_LINK } from './apoio'

/*
 * NENHUM E-MAIL PEDIDO PARA FORA (change recuperar-a-senha; spec fundacao-e-ci, "No projeto de
 * teste"). Roda por último, pelo nome do arquivo, e soma o que cada teste conferiu ao terminar
 * (Cenario.encerrar, em apoio.ts). Se um teste de antes falhou, este não roda; cada um já conferiu as
 * próprias contas, e na hospedagem fica vermelho sozinho.
 */
test('no fim da suíte: no projeto de teste, nenhum link pedido para e-mail com conta', () => {
  const linhas = (arquivo: string) => readFileSync(arquivo, 'utf8').split('\n').filter(Boolean)
  const criadas = new Set(linhas(LISTA_DE_CONTAS)).size
  let conferidas = 0
  let pedidos = 0
  for (const linha of linhas(PEDIDOS_DE_LINK)) {
    const [contas = NaN, links = NaN] = linha.split(' ').map(Number)
    conferidas += contas
    pedidos += links
  }
  console.log(
    `links pedidos para e-mail com conta: ${pedidos} · contas conferidas ${conferidas}, de ${criadas} ` +
      `criadas · ${NA_HOSPEDAGEM ? 'projeto de teste: tem de ser 0' : 'banco local: a captura os recebe'}`
  )
  expect(criadas, 'contas criadas').toBeGreaterThan(0)
  expect(conferidas, 'toda conta criada foi conferida').toBe(criadas)
  /* O que daria um falso 0: no banco local, os testes pedem, e a mesma contagem tem de os ver. */
  if (NA_HOSPEDAGEM) expect(pedidos, 'links pedidos').toBe(0)
  else expect(pedidos, 'a contagem não vê os pedidos').toBeGreaterThan(0)
})
