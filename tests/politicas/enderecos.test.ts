/*
 * O banco so guarda endereco https (LB-19; change papeis-da-diretoria-no-banco-2, D5).
 *
 * Nas 10 colunas, `javascript:` e `http:` sao recusados a diretoria E a chave de servico:
 * a restricao e da tabela, e nao da politica. Sao 42 celulas de recusa e 20 de permissao.
 *
 * `noticias.imagem_url` ficou sem uso (change imagem-das-noticias, D1, migracao 0023): a diretoria nao a
 * grava mais, com endereco nenhum, e a restricao continua valendo para a chave de servico.
 */
import { afterAll, beforeAll, describe, it } from 'vitest'
import {
  apagarContas,
  clienteAutenticado,
  clienteDeServico,
  semTipos,
  type Cliente,
} from './clientes'
import { COLECOES_DE_CONTEUDO, linhaMinima, type ColecaoDeConteudo } from './colecoes'
import { linhaMarcada, ninguemGravou, permitiu, recusouCom } from './matriz'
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
const SEM_PERMISSAO = '42501'
const SO_O_SERVICO_GRAVA = new Set(['noticias.imagem_url'])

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
  const soOServico = SO_O_SERVICO_GRAVA.has(`${colecao}.${coluna}`)
  const marcada = (endereco: string | null) =>
    linhaMarcada(colecao, { ...linhaMinima(colecao, { albumId }), [coluna]: endereco })

  it.each(PERIGOSOS)('recusa %s, a diretoria e a chave de servico', async (endereco) => {
    for (const [nome, quem] of [
      ['diretoria', diretoria],
      ['servico', servico],
    ] as const) {
      const { linha, achar } = marcada(endereco)
      const r = await semTipos(quem).from(colecao).insert(linha)
      await ninguemGravou(achar, servico, `${colecao}.${coluna}: ${nome} grava ${endereco}`)
      const motivo = soOServico && nome === 'diretoria' ? SEM_PERMISSAO : RESTRICAO_DA_TABELA
      recusouCom(r, motivo, `${colecao}.${coluna}: ${nome} grava ${endereco}`)
    }
  })

  it(`aceita https e vazio${soOServico ? ', so da chave de servico' : ''}`, async () => {
    for (const endereco of ['https://example.com/a', null]) {
      const r = await semTipos(diretoria).from(colecao).insert(marcada(endereco).linha)
      const oQue = `${colecao}.${coluna}: diretoria grava ${endereco}`
      if (!soOServico) {
        permitiu(r, oQue)
        continue
      }
      recusouCom(r, SEM_PERMISSAO, oQue)
      const doServico = await semTipos(servico).from(colecao).insert(marcada(endereco).linha)
      permitiu(doServico, `${colecao}.${coluna}: servico grava ${endereco}`)
    }
  })
})
