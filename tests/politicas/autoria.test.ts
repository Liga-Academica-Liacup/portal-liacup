/*
 * O publico nao le quem escreveu (LB-30; change papeis-da-diretoria-no-banco-2, D6).
 *
 * Por colecao: pedir `autor_id` e recusado, e filtrar por ele tambem, porque o filtro
 * responde a mesma pergunta. Sao 22 celulas de recusa. As outras colunas continuam
 * legiveis: a lista delas vem da propria linha, e nao de uma copia escrita aqui.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { clienteAnonimo, clienteDeServico, semTipos, type Cliente } from './clientes'
import { COLECOES_DE_CONTEUDO } from './colecoes'
import { permitiu, recusouCom } from './matriz'
import { limpar, semear, semearAlbum, type Semeadura } from './preparo'

const SEM_PERMISSAO = '42501'

let servico: Cliente
let anonimo: Cliente
const semeado = new Map<string, Semeadura>()

beforeAll(async () => {
  servico = clienteDeServico()
  anonimo = clienteAnonimo()
  await limpar(servico, COLECOES_DE_CONTEUDO)
  const albumId = await semearAlbum(servico)
  for (const colecao of COLECOES_DE_CONTEUDO) {
    semeado.set(colecao, await semear(servico, colecao, { albumId }))
  }
}, 120_000)

afterAll(async () => {
  await limpar(servico, COLECOES_DE_CONTEUDO)
}, 120_000)

describe.each(COLECOES_DE_CONTEUDO)('%s', (colecao) => {
  async function colunasDaLinha(): Promise<string[]> {
    const { publicado } = semeado.get(colecao)!
    const { data, error } = await semTipos(servico)
      .from(colecao)
      .select('*')
      .eq('id', publicado)
      .single()
    if (error) throw new Error(`preparacao falhou: ${error.message}`)
    return Object.keys(data as Record<string, unknown>)
  }

  it('o anonimo NAO le autor_id, nem filtra por ele', async () => {
    const { publicado } = semeado.get(colecao)!
    expect(await colunasDaLinha(), 'a coluna nem existe').toContain('autor_id')

    const leitura = await semTipos(anonimo).from(colecao).select('autor_id').eq('id', publicado)
    recusouCom(leitura, SEM_PERMISSAO, `${colecao}: anonimo le autor_id`)

    const filtro = await semTipos(anonimo)
      .from(colecao)
      .select('id')
      .eq('id', publicado)
      .is('autor_id', null)
    recusouCom(filtro, SEM_PERMISSAO, `${colecao}: anonimo filtra por autor_id`)
  })

  it('o anonimo le todas as outras colunas', async () => {
    const { publicado } = semeado.get(colecao)!
    const colunas = (await colunasDaLinha()).filter((coluna) => coluna !== 'autor_id')
    const r = await semTipos(anonimo).from(colecao).select(colunas.join(', ')).eq('id', publicado)
    permitiu(r, `${colecao}: anonimo le as colunas publicas`)
    expect(r.data).toHaveLength(1)
  })
})
