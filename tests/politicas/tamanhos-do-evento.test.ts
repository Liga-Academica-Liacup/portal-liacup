/*
 * A descricao e o local do evento tem tamanho maximo (change seguranca-do-painel, D3, Q7 (a);
 * migracao 0018), e o tipo e a observacao tambem (change painel-de-eventos, D1; migracao 0024).
 *
 * A restricao e da tabela, e nao da politica: vale para a diretoria E para a chave de
 * servico. Texto vazio tambem e recusado, porque sem texto e nulo, como na `fonte` da 0017.
 * O banco conta por caractere, e um emoji conta um.
 */
import { afterAll, beforeAll, describe, it } from 'vitest'
import {
  apagarContas,
  clienteAutenticado,
  clienteDeServico,
  semTipos,
  type Cliente,
} from './clientes'
import { linhaMinima } from './colecoes'
import { linhaMarcada, ninguemGravou, permitiu, recusouCom } from './matriz'
import { limpar } from './preparo'

const LIMITES: [string, number][] = [
  ['descricao', 2_000],
  ['local', 200],
  ['tipo', 60],
  ['observacao', 120],
]
const RESTRICAO_DA_TABELA = '23514'

let servico: Cliente
let diretoria: Cliente

beforeAll(async () => {
  servico = clienteDeServico()
  diretoria = await clienteAutenticado()
  await limpar(servico, ['eventos'])
}, 120_000)

afterAll(async () => {
  await apagarContas()
  await limpar(servico, ['eventos'])
}, 120_000)

const evento = (campos: Record<string, unknown>) =>
  linhaMarcada('eventos', { ...linhaMinima('eventos'), ...campos })

describe.each(LIMITES)('eventos.%s, ate %i caracteres', (coluna, limite) => {
  it.each([limite + 1, 0])('recusa %i caracteres, a diretoria e a chave de servico', async (n) => {
    for (const [nome, quem] of [
      ['diretoria', diretoria],
      ['servico', servico],
    ] as const) {
      const oQue = `eventos.${coluna}: ${nome} grava ${n} caracteres`
      const { linha, achar } = evento({ [coluna]: 'x'.repeat(n) })
      const r = await semTipos(quem).from('eventos').insert(linha)
      await ninguemGravou(achar, servico, oQue)
      recusouCom(r, RESTRICAO_DA_TABELA, oQue)
    }
  })

  it('aceita o limite, tambem em emoji, e a falta do texto', async () => {
    for (const [nome, texto] of [
      ['no limite', 'x'.repeat(limite)],
      ['no limite, em emoji', '\u{1F98B}'.repeat(limite)],
      ['ausente', null],
    ] as const) {
      const r = await semTipos(diretoria)
        .from('eventos')
        .insert(evento({ [coluna]: texto }).linha)
      permitiu(r, `eventos.${coluna}: ${nome}`)
    }
  })
})
