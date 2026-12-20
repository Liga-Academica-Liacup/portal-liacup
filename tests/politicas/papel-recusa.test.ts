/*
 * So quem tem papel dado por administrador abre o banco (LB-01; change
 * papeis-da-diretoria-no-banco-2, D1).
 *
 * Cinco contas, e cada uma nas 35 combinacoes de tabela e operacao: ler, criar e alterar
 * nas 11 colecoes, ler e alterar em mensagens. Sao 175 celulas de recusa. As de permissao,
 * com papel valido, estao em conteudo-permissao e mensagens; aqui ha so as que provam que a
 * conta de papel retirado abria o banco antes, e que o editor tambem abre.
 *
 * Contra as politicas anteriores a migracao 0014, as 175 tem de ficar vermelhas (RP-12).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  apagarContas,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
  type Conta,
} from './clientes'
import { COLECOES_DE_CONTEUDO, colunaDeTexto, linhaMinima, MARCA } from './colecoes'
import { naoAltera, naoCria, naoLe, permitiu } from './matriz'
import { limpar, semear, semearAlbum, type Semeadura } from './preparo'

const TABELAS = [...COLECOES_DE_CONTEUDO, 'mensagens']

let servico: Cliente
let albumId: string
let mensagemId: string
const semeado = new Map<string, Semeadura>()

const email = (nome: string) => `${nome}.teste@example.com`

/** A propria conta escreve o papel em user_metadata, que e o que ela pode editar. */
async function contaQueSePromove(): Promise<Conta> {
  const conta = await criarConta(email('promovida'))
  const { data, error } = await conta.cliente.auth.updateUser({ data: { papel: 'administrador' } })
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  expect(data.user.user_metadata.papel, 'preparacao falhou: o papel nao foi escrito').toBe(
    'administrador'
  )
  return conta
}

/** A conta entra com papel valido, le um rascunho, e perde o papel com a sessao aberta. */
async function contaDePapelRetirado(): Promise<Conta> {
  const conta = await criarConta(email('retirado'), 'editor')
  const { rascunho } = semeado.get('noticias')!
  const antes = await conta.cliente.from('noticias').select('id').eq('id', rascunho)
  permitiu(antes, 'noticias: editor le rascunho, antes de perder o papel')
  expect(antes.data, 'o editor deveria ler o rascunho').toHaveLength(1)

  const { data, error } = await servico.auth.admin.updateUserById(conta.id, {
    app_metadata: { papel: null },
  })
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  expect(data.user.app_metadata.papel ?? null, 'preparacao falhou: o papel ficou').toBeNull()
  return conta
}

const CONTAS: [string, () => Promise<Conta>][] = [
  ['conta sem papel', () => criarConta(email('sem-papel'))],
  ['conta com papel so em user_metadata', contaQueSePromove],
  ['conta com papel desconhecido', () => criarConta(email('desconhecido'), 'presidencia')],
  ['conta de colaborador', () => criarConta(email('colaborador'), 'colaborador')],
  ['conta com papel retirado, sessao aberta', contaDePapelRetirado],
]

beforeAll(async () => {
  servico = clienteDeServico()
  await limpar(servico, TABELAS)
  albumId = await semearAlbum(servico)
  for (const colecao of COLECOES_DE_CONTEUDO) {
    semeado.set(colecao, await semear(servico, colecao, { albumId }))
  }
  const { data, error } = await servico
    .from('mensagens')
    .insert({ nome: MARCA, email: 'contato@example.com', texto: MARCA })
    .select('id')
    .single()
  if (error || !data) throw new Error(`preparacao falhou: ${error?.message}`)
  mensagemId = data.id
}, 120_000)

afterAll(async () => {
  await apagarContas()
  await limpar(servico, TABELAS)
}, 120_000)

describe.each(CONTAS)('%s', (nome, preparar) => {
  let conta: Cliente

  beforeAll(async () => {
    conta = (await preparar()).cliente
  }, 120_000)

  it.each(COLECOES_DE_CONTEUDO)('NAO le %s, nem o que esta publicado', async (colecao) => {
    const { publicado, rascunho, arquivado } = semeado.get(colecao)!
    const ids = [publicado, rascunho, arquivado]
    await naoLe(conta, servico, colecao, ids, `${colecao}: ${nome} le`)
  })

  it.each(COLECOES_DE_CONTEUDO)('NAO cria em %s', async (colecao) => {
    const linha = linhaMinima(colecao, { albumId })
    await naoCria(conta, servico, colecao, linha, `${colecao}: ${nome} cria`)
  })

  it.each(COLECOES_DE_CONTEUDO)('NAO altera %s', async (colecao) => {
    const { publicado } = semeado.get(colecao)!
    /* A marca fica no comeco, para a limpeza achar a linha se a alteracao passar. */
    const mudanca = { [colunaDeTexto(colecao)]: `${MARCA} alterado por ${nome}` }
    await naoAltera(conta, servico, colecao, publicado, mudanca, `${colecao}: ${nome} altera`)
  })

  it('NAO le mensagens', async () => {
    await naoLe(conta, servico, 'mensagens', [mensagemId], `mensagens: ${nome} le`)
  })

  it('NAO altera mensagens', async () => {
    /* Volta a nao lida pelo servico: antes da 0014, a conta anterior a teria marcado. */
    await semTipos(servico).from('mensagens').update({ situacao: 'nao_lida' }).eq('id', mensagemId)
    const mudanca = { situacao: 'lida' }
    await naoAltera(conta, servico, 'mensagens', mensagemId, mudanca, `mensagens: ${nome} altera`)
  })
})
