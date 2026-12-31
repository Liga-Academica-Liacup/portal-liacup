/*
 * O TIPO, O FIM E A OBSERVAÇÃO DO EVENTO (change painel-de-eventos, D1; migração 0024).
 *
 * O público lê as três colunas só nos eventos publicados e não arquivados, e não grava em nenhuma; a
 * conta sem papel não lê nem grava; a diretoria grava as três. Os tamanhos estão em
 * tamanhos-do-evento.test.ts. Aqui ficam o texto só com espaços e o fim, que precisa ser depois do início.
 *
 * A PREPARAÇÃO NÃO LANÇA, pelo mesmo motivo de categoria-e-fonte.test.ts: antes da 0024, cada célula
 * fica vermelha pela própria conferência (RP-12).
 */
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  apagarContas,
  clienteAnonimo,
  clienteAutenticado,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
} from './clientes'
import { MARCA } from './colecoes'
import {
  contagem,
  linhaMarcada,
  naoAltera,
  naoCria,
  naoGravaNaColuna,
  naoLe,
  ninguemGravou,
  permitiu,
  recusouCom,
} from './matriz'
import { limpar } from './preparo'

const RESTRICAO_DA_TABELA = '23514'
const TRES = 'tipo, data_fim, observacao'
const INICIO = '2027-08-22T22:00:00+00:00'
const FIM = '2027-08-23T00:00:00+00:00'
const VALORES = { tipo: 'Roda de conversa', data_fim: FIM, observacao: 'Aberto ao público' }
const OUTROS = { tipo: 'Cine', data_fim: '2027-08-23T01:00:00+00:00', observacao: 'Com inscrição' }
const COLUNAS = Object.entries(OUTROS)

const L = { publicado: randomUUID(), rascunho: randomUUID(), arquivado: randomUUID() }
const LINHAS = [
  { id: L.publicado, publicado: true, arquivado: false },
  { id: L.rascunho, publicado: false, arquivado: false },
  { id: L.arquivado, publicado: true, arquivado: true },
].map((linha) => ({ ...linha, titulo: MARCA, data_evento: INICIO, ...VALORES }))

let servico: Cliente
let anonimo: Cliente
let semPapel: Cliente
let diretoria: Cliente
let erroDoPreparo: string | null = null
const inicio = { ...contagem }

beforeAll(async () => {
  servico = clienteDeServico()
  anonimo = clienteAnonimo()
  semPapel = (await criarConta('evento.sem-papel@example.com')).cliente
  diretoria = await clienteAutenticado()
  await limpar(servico, ['eventos'])
  const { error } = await semTipos(servico).from('eventos').insert(LINHAS)
  erroDoPreparo = error ? `código ${error.code}` : null
}, 120_000)

afterAll(async () => {
  await apagarContas()
  await limpar(servico, ['eventos'])
  console.log(
    `\n  tipo, fim e observacao · permissoes: ${contagem.permissoes - inicio.permissoes}` +
      ` · recusas: ${contagem.recusas - inicio.recusas}\n`
  )
}, 120_000)

const preparado = () => expect(erroDoPreparo, 'as linhas da suíte não foram criadas').toBeNull()
const evento = (campos: Record<string, unknown>) =>
  linhaMarcada('eventos', { data_evento: INICIO, ...campos })
const ler = (cliente: Cliente, id: string) =>
  semTipos(cliente).from('eventos').select(TRES).eq('id', id).single()

/** A diretoria e a chave de serviço tentam criar, e a restrição da tabela recusa as duas. */
async function recusaAosDois(campos: Record<string, unknown>, oQue: string): Promise<void> {
  for (const [nome, quem] of [
    ['diretoria', diretoria],
    ['servico', servico],
  ] as const) {
    const { linha, achar } = evento(campos)
    const r = await semTipos(quem).from('eventos').insert(linha)
    await ninguemGravou(achar, servico, `${nome} grava ${oQue}`)
    recusouCom(r, RESTRICAO_DA_TABELA, `${nome} grava ${oQue}`)
  }
}

describe('quem lê os três campos', () => {
  it('quem visita lê os do evento publicado, com os valores gravados', async () => {
    preparado()
    const r = await ler(anonimo, L.publicado)
    permitiu(r, 'visitante le os tres campos do publicado')
    expect(r.data).toEqual(VALORES)
  })

  it('quem visita não lê os do rascunho nem os do arquivado', async () => {
    preparado()
    contagem.recusas += 1
    const proibidos = [L.rascunho, L.arquivado]
    const testemunha = await semTipos(servico).from('eventos').select(TRES).in('id', proibidos)
    expect(testemunha.data, 'preparação: as linhas nem existem').toEqual([VALORES, VALORES])
    const visto = await semTipos(anonimo).from('eventos').select(TRES).in('id', proibidos)
    expect(visto.error, 'a leitura quebrou, em vez de esconder').toBeNull()
    expect(visto.data, 'rascunho ou arquivado visível ao público').toEqual([])
  })

  it('a conta sem papel não lê nenhum, nem o publicado', async () => {
    preparado()
    await naoLe(semPapel, servico, 'eventos', Object.values(L), 'conta sem papel le os eventos')
  })
})

describe('quem não grava os três campos', () => {
  it.each(COLUNAS)('quem visita não altera %s: não há concessão', async (coluna, valor) => {
    preparado()
    await naoGravaNaColuna(
      anonimo,
      servico,
      'eventos',
      L.publicado,
      coluna,
      valor,
      `visitante altera ${coluna}`
    )
  })

  it.each(COLUNAS)('a conta sem papel não altera %s: a política recusa', async (coluna, valor) => {
    preparado()
    const oQue = `conta sem papel altera ${coluna}`
    await naoAltera(semPapel, servico, 'eventos', L.publicado, { [coluna]: valor }, oQue)
  })

  it('nem quem visita nem a conta sem papel cria evento com os três', async () => {
    const linha = { data_evento: INICIO, ...VALORES }
    await naoCria(anonimo, servico, 'eventos', linha, 'visitante cria', 'concessao')
    await naoCria(semPapel, servico, 'eventos', linha, 'conta sem papel cria', 'politica')
  })
})

describe('a diretoria grava os três, e os três são opcionais', () => {
  it('cria com eles, altera cada um e apaga todos', async () => {
    const criado = await semTipos(diretoria)
      .from('eventos')
      .insert(evento(VALORES).linha)
      .select(`id, ${TRES}`)
      .single()
    permitiu(criado, 'diretoria cria com os tres')
    const { id, ...gravados } = criado.data as unknown as { id: string }
    expect(gravados).toEqual(VALORES)

    for (const [coluna, valor] of COLUNAS) {
      const r = await semTipos(diretoria)
        .from('eventos')
        .update({ [coluna]: valor })
        .eq('id', id)
      permitiu(r, `diretoria altera ${coluna}`)
    }
    expect((await ler(servico, id)).data).toEqual(OUTROS)

    const vazios = { tipo: null, data_fim: null, observacao: null }
    permitiu(
      await semTipos(diretoria).from('eventos').update(vazios).eq('id', id),
      'diretoria apaga os tres'
    )
    expect((await ler(servico, id)).data).toEqual(vazios)
  })

  it('cria sem nenhum dos três', async () => {
    const r = await semTipos(diretoria).from('eventos').insert(evento({}).linha)
    permitiu(r, 'diretoria cria sem os tres')
  })
})

describe('o texto só com espaços', () => {
  it.each(['tipo', 'observacao'])('em %s, o banco recusa', async (coluna) => {
    for (const texto of [' ', '   ', ' \t\r\n']) {
      await recusaAosDois({ [coluna]: texto }, `${coluna} = ${JSON.stringify(texto)}`)
    }
  })
})

describe('o fim, que precisa ser depois do início', () => {
  it.each([
    ['igual ao início', INICIO],
    ['igual ao início, escrito em outro fuso', '2027-08-22T19:00:00-03:00'],
    ['um segundo antes', '2027-08-22T21:59:59+00:00'],
  ])('%s, o banco recusa', async (oQue, data_fim) => {
    await recusaAosDois({ data_fim }, `o fim ${oQue}`)
  })

  it('um segundo depois, aceita', async () => {
    const { linha } = evento({ data_fim: '2027-08-22T22:00:01+00:00' })
    permitiu(await semTipos(diretoria).from('eventos').insert(linha), 'o fim um segundo depois')
  })

  it('não deixa o início passar do fim já gravado', async () => {
    preparado()
    const r = await semTipos(diretoria)
      .from('eventos')
      .update({ data_evento: FIM })
      .eq('id', L.rascunho)
    recusouCom(r, RESTRICAO_DA_TABELA, 'diretoria leva o inicio ate o fim gravado')
    const depois = await semTipos(servico)
      .from('eventos')
      .select('data_evento, data_fim')
      .eq('id', L.rascunho)
      .single()
    expect(depois.data).toEqual({ data_evento: INICIO, data_fim: FIM })
  })

  /* Limite declarado no D1: "mesmo dia" é regra do servidor, e não do banco. */
  it('no dia seguinte, o banco aceita', async () => {
    const { linha } = evento({ data_fim: '2027-08-24T15:00:00+00:00' })
    permitiu(await semTipos(diretoria).from('eventos').insert(linha), 'o fim no dia seguinte')
  })
})
