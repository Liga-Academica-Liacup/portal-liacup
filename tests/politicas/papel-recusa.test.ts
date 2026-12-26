/*
 * So quem tem papel dado por administrador abre o banco (LB-01; change
 * papeis-da-diretoria-no-banco-2, D1), e so enquanto a conta nao esta banida nem apagada
 * (seguranca-do-painel, D3) e a sessao nao foi encerrada (recuperar-a-senha, D5-A).
 *
 * Oito contas, e cada uma nas 35 combinacoes de tabela e operacao: ler, criar e alterar
 * nas 11 colecoes, ler e alterar em mensagens. Sao 280 celulas de recusa, e mais uma no
 * banimento que vence. As de permissao, com papel valido, estao em conteudo-permissao e
 * mensagens; aqui ha so as que provam que a conta abria o banco antes de perder o papel, de
 * ser banida ou apagada, ou de a sessao se encerrar, e a que volta a abrir quando o
 * banimento vence.
 *
 * RP-12: contra as politicas anteriores a migracao 0014, as 175 das cinco primeiras contas
 * tem de ficar vermelhas; contra a funcao anterior a 0018, as 70 da banida e da apagada;
 * contra a anterior a 0022, as 35 da sessao encerrada.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  apagarContas,
  clienteComToken,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
  type Conta,
} from './clientes'
import { COLECOES_DE_CONTEUDO, colunaDeTexto, linhaMinima, MARCA } from './colecoes'
import { contagem, naoAltera, naoCria, naoLe, permitiu } from './matriz'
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

const lerORascunho = (conta: Conta) =>
  conta.cliente.from('noticias').select('id').eq('id', semeado.get('noticias')!.rascunho)

/** Uma conta com papel e sessao aberta, que le um rascunho: ela abre o banco agora. */
async function contaQueAbre(nome: string, antesDe: string): Promise<Conta> {
  const conta = await criarConta(email(nome), 'editor')
  const antes = await lerORascunho(conta)
  permitiu(antes, `noticias: editor le rascunho, antes de ${antesDe}`)
  expect(antes.data, 'o editor deveria ler o rascunho').toHaveLength(1)
  return conta
}

async function contaDePapelRetirado(): Promise<Conta> {
  const conta = await contaQueAbre('retirado', 'perder o papel')
  const { data, error } = await servico.auth.admin.updateUserById(conta.id, {
    app_metadata: { papel: null },
  })
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  expect(data.user.app_metadata.papel ?? null, 'preparacao falhou: o papel ficou').toBeNull()
  return conta
}

/** Bane pelo prazo dado, sem tocar no papel, e devolve quando o banimento vence. */
async function banir(conta: Conta, prazo: string): Promise<Date> {
  const { data, error } = await servico.auth.admin.updateUserById(conta.id, { ban_duration: prazo })
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  expect(data.user.app_metadata.papel, 'preparacao falhou: o papel saiu').toBe('editor')
  const ate = new Date(data.user.banned_until ?? '')
  expect(ate.getTime(), 'preparacao falhou: a conta nao foi banida').not.toBeNaN()
  return ate
}

async function contaBanida(): Promise<Conta> {
  const conta = await contaQueAbre('banida', 'ser banida')
  await banir(conta, '24h')
  return conta
}

/**
 * A exclusao suave do Supabase marca `deleted_at` e limpa o papel. O papel e devolvido em
 * seguida: sem isso, quem recusaria seria a falta dele, e a celula nao provaria a marca.
 */
async function contaApagada(): Promise<Conta> {
  const conta = await contaQueAbre('apagada', 'ser apagada')
  const exclusao = await servico.auth.admin.deleteUser(conta.id, true)
  if (exclusao.error) throw new Error(`preparacao falhou: ${exclusao.error.message}`)
  const { data, error } = await servico.auth.admin.updateUserById(conta.id, {
    app_metadata: { papel: 'editor' },
  })
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  expect(data.user.app_metadata.papel, 'preparacao falhou: a conta ficou sem papel').toBe('editor')
  expect(data.user.deleted_at, 'preparacao falhou: a conta nao foi marcada').toBeTruthy()
  return conta
}

/**
 * A conta sai em todos os aparelhos, e quem pede dali em diante e o token que ela tinha. O papel
 * continua, e a conta nao esta banida nem apagada: so a sessao pode recusar.
 */
async function contaDeSessaoEncerrada(): Promise<Conta> {
  const conta = await contaQueAbre('encerrada', 'encerrar a sessao')
  const { data: aberta } = await conta.cliente.auth.getSession()
  if (!aberta.session) throw new Error('preparacao falhou: a conta nao tem sessao')
  const guardado = { ...conta, cliente: clienteComToken(aberta.session.access_token) }
  const antes = await lerORascunho(guardado)
  permitiu(antes, 'noticias: o token guardado le rascunho, com a sessao aberta')
  expect(antes.data, 'o token guardado deveria ler o rascunho').toHaveLength(1)

  const saida = await conta.cliente.auth.signOut({ scope: 'global' })
  if (saida.error) throw new Error(`preparacao falhou: ${saida.error.message}`)
  const { data, error } = await servico.auth.admin.getUserById(conta.id)
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  expect(data.user.app_metadata.papel, 'preparacao falhou: o papel saiu').toBe('editor')
  expect(data.user.banned_until ?? null, 'preparacao falhou: a conta esta banida').toBeNull()
  expect(data.user.deleted_at ?? null, 'preparacao falhou: a conta foi apagada').toBeNull()
  return guardado
}

const CONTAS: [string, () => Promise<Conta>][] = [
  ['conta sem papel', () => criarConta(email('sem-papel'))],
  ['conta com papel so em user_metadata', contaQueSePromove],
  ['conta com papel desconhecido', () => criarConta(email('desconhecido'), 'presidencia')],
  ['conta de colaborador', () => criarConta(email('colaborador'), 'colaborador')],
  ['conta com papel retirado, sessao aberta', contaDePapelRetirado],
  ['conta banida, sessao aberta', contaBanida],
  ['conta apagada, sessao aberta', contaApagada],
  ['conta com a sessao encerrada, token guardado', contaDeSessaoEncerrada],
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

describe('banimento com prazo', () => {
  it('recusa enquanto dura, e a conta volta a abrir quando vence', async () => {
    const conta = await contaQueAbre('banida-por-pouco', 'ser banida por pouco tempo')
    const ate = await banir(conta, '10s')

    contagem.recusas += 1
    const durante = await lerORascunho(conta)
    expect(durante.error, 'a leitura quebrou, em vez de ser recusada').toBeNull()
    expect(durante.data, 'a conta banida leu o rascunho').toHaveLength(0)

    /* O relogio que vale e o do banco: pergunta ate ele aceitar, com folga de 15 s. */
    const limite = ate.getTime() + 15_000
    let depois = await lerORascunho(conta)
    while (depois.data?.length !== 1 && Date.now() < limite) {
      await new Promise((seguir) => setTimeout(seguir, 1_000))
      depois = await lerORascunho(conta)
    }
    permitiu(depois, 'noticias: editor le rascunho, com o banimento vencido')
    expect(depois.data, 'o banimento venceu e a conta continua recusada').toHaveLength(1)
  })
})
