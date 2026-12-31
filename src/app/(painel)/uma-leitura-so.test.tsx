/*
 * A CONFIRMAÇÃO DE UM EVENTO PERGUNTA AO BANCO UMA VEZ SÓ (gestor, 31/12/2026): a página e o título da aba leem o mesmo
 * evento, com as leituras e as bibliotecas de verdade e a rede falsa.
 *
 * Fora do servidor do Next, o `cache` do React não guarda nada. Aqui ele é trocado por um que guarda como o dele: pelos
 * valores recebidos, comparados um a um, e pela quantidade deles. Uma data nova a cada chamada seria outra pergunta.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { desmontarPainelFalso, montarPainelFalso } from '../../../tests/banco-da-sessao-falso'
import { PASSOS_COM_CONFIRMACAO } from '@/lib/utils/painel-publicado'
import * as deArquivar from './painel/eventos/[id]/arquivar/page'
import * as daEdicao from './painel/eventos/[id]/page'
import * as dePublicar from './painel/eventos/[id]/publicar/page'
import * as deTirarDoAr from './painel/eventos/[id]/tirar-do-ar/page'

vi.mock('react', async (original) => ({
  ...(await original<object>()),
  cache: <Valores extends unknown[], T>(funcao: (...valores: Valores) => T) => {
    const guardados: { valores: Valores; resposta: T }[] = []
    return (...valores: Valores): T => {
      const igual = guardados.find(
        (g) => g.valores.length === valores.length && g.valores.every((v, i) => v === valores[i])
      )
      if (igual) return igual.resposta
      const resposta = funcao(...valores)
      guardados.push({ valores, resposta })
      return resposta
    }
  },
}))
vi.mock('next/server', async (original) => ({
  ...(await original<object>()),
  connection: async () => undefined,
}))
vi.mock(
  'next/headers',
  async () => (await import('../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)

const PAGINAS = {
  publicar: dePublicar,
  'tirar-do-ar': deTirarDoAr,
  arquivar: deArquivar,
  edicao: daEdicao,
}
/* Um evento para cada página: o que uma guardou não serve às outras. */
const idDe = (n: number) => `0b9f6a52-7a0e-4c57-9f0e-${String(n).padStart(12, '0')}`

let painel: ReturnType<typeof montarPainelFalso>
beforeEach(() => {
  painel = montarPainelFalso()
  painel.entrar()
})
afterEach(desmontarPainelFalso)

it.each([...PASSOS_COM_CONFIRMACAO, 'edicao'] as const)(
  '%s: a página e o título da aba, um pedido',
  async (qual) => {
    const id = idDe(Object.keys(PAGINAS).indexOf(qual))
    painel.bancoResponde(async () =>
      Response.json([
        {
          id,
          titulo: 'Um título',
          data_evento: '2031-06-10T22:00:00+00:00',
          publicado: false,
          arquivado: false,
          alterado_em: '2031-06-10T12:00:00+00:00',
        },
      ])
    )
    const props = { params: Promise.resolve({ id }) }
    expect((await PAGINAS[qual].generateMetadata(props)).title).toMatch(/ · LIACUP$/)
    await PAGINAS[qual].default(props)
    expect(painel.pedidos.map(({ tabela }) => tabela)).toEqual(['eventos'])
  }
)
