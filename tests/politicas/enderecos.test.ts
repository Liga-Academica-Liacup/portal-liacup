/*
 * O banco so guarda endereco https (LB-19; change papeis-da-diretoria-no-banco-2, D5).
 *
 * Nas 10 colunas, `javascript:` e `http:` sao recusados a diretoria E a chave de servico:
 * a restricao e da tabela, e nao da politica. Sao 40 celulas de recusa e 20 de permissao.
 */
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  apagarContas,
  clienteAutenticado,
  clienteDeServico,
  semTipos,
  type Cliente,
} from './clientes'
import { COLECOES_DE_CONTEUDO, linhaMinima, type ColecaoDeConteudo } from './colecoes'
import { permitiu, recusouCom } from './matriz'
import { limpar, semearAlbum } from './preparo'

const COLUNAS: [ColecaoDeConteudo, string][] = [
  ['noticias', 'imagem_url'],
  ['noticias', 'link_externo'],
  ['eventos', 'inscricao_url'],
  ['conteudos_educativos', 'link'],
  ['leituras', 'link'],
  ['materiais', 'arquivo_url'],
  ['ligantes', 'foto_url'],
  ['docentes', 'foto_url'],
  ['galeria_albuns', 'capa_url'],
  ['galeria_fotos', 'arquivo_url'],
]
const PERIGOSOS = ['javascript:alert(1)', 'http://example.com/a']
const RESTRICAO_DA_TABELA = '23514'

let servico: Cliente
let diretoria: Cliente
let albumId: string

beforeAll(async () => {
  servico = clienteDeServico()
  diretoria = await clienteAutenticado()
  await limpar(servico, COLECOES_DE_CONTEUDO)
  albumId = await semearAlbum(servico)
}, 120_000)

afterAll(async () => {
  await apagarContas()
  await limpar(servico, COLECOES_DE_CONTEUDO)
}, 120_000)

describe.each(COLUNAS)('%s.%s', (colecao, coluna) => {
  const gravar = (quem: Cliente, id: string, endereco: string | null) =>
    semTipos(quem)
      .from(colecao)
      .insert({ ...linhaMinima(colecao, { albumId }), id, [coluna]: endereco })

  it.each(PERIGOSOS)('recusa %s, a diretoria e a chave de servico', async (endereco) => {
    for (const [nome, quem] of [
      ['diretoria', diretoria],
      ['servico', servico],
    ] as const) {
      const id = randomUUID()
      const r = await gravar(quem, id, endereco)
      const depois = await semTipos(servico).from(colecao).select('id').eq('id', id)
      expect(depois.data, `${nome} gravou ${endereco}`).toHaveLength(0)
      recusouCom(r, RESTRICAO_DA_TABELA, `${colecao}.${coluna}: ${nome} grava ${endereco}`)
    }
  })

  it('aceita https e vazio', async () => {
    for (const endereco of ['https://example.com/a', null]) {
      const r = await gravar(diretoria, randomUUID(), endereco)
      permitiu(r, `${colecao}.${coluna}: diretoria grava ${endereco}`)
    }
  })
})
