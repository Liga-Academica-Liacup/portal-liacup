/*
 * A CATEGORIA E A FONTE DAS NOTÍCIAS (change pagina-noticias, D3; migração 0017).
 *
 * O público lê as duas colunas só nas notícias publicadas e não arquivadas, e não grava
 * nelas; a categoria é obrigatória e só aceita os dois códigos (`liga` e `paliativos`); a
 * fonte é opcional e curta. O filtro por categoria roda no banco.
 *
 * A PREPARAÇÃO NÃO LANÇA. Antes da 0017 a inserção das linhas falha (a coluna não existe), e
 * cada célula fica vermelha pela própria conferência, e não por um erro de preparação que
 * esconderia o motivo de cada uma (RP-12).
 *
 * As linhas levam a marca no título e saem pela limpeza comum (preparo.ts).
 */
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  apagarContas,
  clienteAnonimo,
  clienteAutenticado,
  clienteDeServico,
  semTipos,
  type Cliente,
} from './clientes'
import { MARCA } from './colecoes'
import { contagem, naoAlterou, naoCria, permitiu, recusouCom } from './matriz'
import { limpar } from './preparo'

const CODIGOS = ['liga', 'paliativos'] as const
const FORA_DOS_CODIGOS = ['outra', 'Liga', '']
const LIMITE_DA_FONTE = 120
const RESTRICAO_DA_TABELA = '23514'
const SEM_VALOR_OBRIGATORIO = '23502'
const FONTE = `${MARCA} Diretoria de Comunicação`

const L = {
  publicadaLiga: randomUUID(),
  publicadaPaliativos: randomUUID(),
  rascunho: randomUUID(),
  arquivada: randomUUID(),
}
const LINHAS = [
  { id: L.publicadaLiga, categoria: 'liga', fonte: FONTE, publicado: true, arquivado: false },
  {
    id: L.publicadaPaliativos,
    categoria: 'paliativos',
    fonte: null,
    publicado: true,
    arquivado: false,
  },
  { id: L.rascunho, categoria: 'paliativos', fonte: FONTE, publicado: false, arquivado: false },
  { id: L.arquivada, categoria: 'liga', fonte: FONTE, publicado: true, arquivado: true },
].map((linha) => ({ ...linha, titulo: MARCA }))

let servico: Cliente
let anonimo: Cliente
let diretoria: Cliente
let erroDoPreparo: string | null = null

beforeAll(async () => {
  servico = clienteDeServico()
  anonimo = clienteAnonimo()
  diretoria = await clienteAutenticado()
  await limpar(servico, ['noticias'])
  const { error } = await semTipos(servico).from('noticias').insert(LINHAS)
  erroDoPreparo = error ? `código ${error.code}` : null
}, 120_000)

afterAll(async () => {
  await apagarContas()
  await limpar(servico, ['noticias'])
}, 120_000)

const preparado = () => expect(erroDoPreparo, 'as linhas da suíte não foram criadas').toBeNull()

describe('noticias.categoria e noticias.fonte — o público lê', () => {
  it('as duas colunas de uma publicada, com os valores gravados', async () => {
    preparado()
    const r = await semTipos(anonimo)
      .from('noticias')
      .select('id, categoria, fonte')
      .in('id', [L.publicadaLiga, L.publicadaPaliativos])
      .order('categoria')
    permitiu(r, 'noticias: anonimo le categoria e fonte da publicada')
    expect(r.data).toEqual([
      { id: L.publicadaLiga, categoria: 'liga', fonte: FONTE },
      { id: L.publicadaPaliativos, categoria: 'paliativos', fonte: null },
    ])
  })

  it.each(CODIGOS)('o filtro por categoria, no banco: só %s', async (codigo) => {
    preparado()
    const r = await semTipos(anonimo)
      .from('noticias')
      .select('id, categoria')
      .eq('categoria', codigo)
      .in('id', Object.values(L))
    permitiu(r, `noticias: anonimo filtra por ${codigo}`)
    const esperada = codigo === 'liga' ? L.publicadaLiga : L.publicadaPaliativos
    expect(r.data).toEqual([{ id: esperada, categoria: codigo }])
  })

  it('nem a categoria nem a fonte de rascunho ou arquivada', async () => {
    contagem.recusas += 1
    const proibidas = [L.rascunho, L.arquivada]
    const testemunha = await semTipos(servico).from('noticias').select('id').in('id', proibidas)
    expect(testemunha.data ?? [], 'preparação: as linhas nem existem').toHaveLength(2)
    const visto = await semTipos(anonimo)
      .from('noticias')
      .select('id, categoria, fonte')
      .in('id', proibidas)
    expect(visto.error, 'a leitura quebrou, em vez de esconder').toBeNull()
    expect(visto.data, 'rascunho ou arquivada visível ao público').toHaveLength(0)
  })
})

describe('noticias.categoria e noticias.fonte — o público não grava', () => {
  it('não insere notícia com categoria e fonte', async () => {
    await naoCria(
      anonimo,
      servico,
      'noticias',
      { titulo: MARCA, categoria: 'liga', fonte: FONTE },
      'noticias: anonimo insere com categoria e fonte'
    )
  })

  it('não altera a categoria', async () => {
    preparado()
    await naoAlterou(
      () =>
        semTipos(anonimo)
          .from('noticias')
          .update({ categoria: 'paliativos' })
          .eq('id', L.publicadaLiga),
      servico,
      'noticias',
      L.publicadaLiga,
      'categoria',
      'liga',
      'noticias: anonimo altera a categoria'
    )
  })

  it('não altera a fonte', async () => {
    preparado()
    await naoAlterou(
      () =>
        semTipos(anonimo)
          .from('noticias')
          .update({ fonte: `${MARCA} invadido` })
          .eq('id', L.publicadaLiga),
      servico,
      'noticias',
      L.publicadaLiga,
      'fonte',
      FONTE,
      'noticias: anonimo altera a fonte'
    )
  })
})

describe('noticias.categoria — só os dois códigos, e obrigatória', () => {
  const gravar = (quem: Cliente, id: string, extra: Record<string, unknown>) =>
    semTipos(quem)
      .from('noticias')
      .insert({ titulo: MARCA, id, ...extra })

  const ninguemGravou = async (id: string, oQue: string) => {
    const depois = await semTipos(servico).from('noticias').select('id').eq('id', id)
    expect(depois.error, `a testemunha não leu: ${oQue}`).toBeNull()
    expect(depois.data, `gravou: ${oQue}`).toHaveLength(0)
  }

  it.each(FORA_DOS_CODIGOS)('recusa "%s", à diretoria e à chave de serviço', async (valor) => {
    for (const [nome, quem] of [
      ['diretoria', diretoria],
      ['servico', servico],
    ] as const) {
      const id = randomUUID()
      const r = await gravar(quem, id, { categoria: valor })
      await ninguemGravou(id, `${nome} grava a categoria "${valor}"`)
      recusouCom(r, RESTRICAO_DA_TABELA, `noticias: ${nome} grava a categoria "${valor}"`)
    }
  })

  it('recusa a diretoria trocar a categoria de uma notícia por um valor fora', async () => {
    preparado()
    const r = await semTipos(diretoria)
      .from('noticias')
      .update({ categoria: 'outra' })
      .eq('id', L.publicadaLiga)
    recusouCom(r, RESTRICAO_DA_TABELA, 'noticias: diretoria troca a categoria por "outra"')
    const depois = await semTipos(servico)
      .from('noticias')
      .select('categoria')
      .eq('id', L.publicadaLiga)
      .single()
    expect(depois.data).toEqual({ categoria: 'liga' })
  })

  it('recusa notícia sem categoria: o padrão não ficou na coluna', async () => {
    const id = randomUUID()
    const r = await gravar(diretoria, id, {})
    await ninguemGravou(id, 'diretoria grava sem categoria')
    recusouCom(r, SEM_VALOR_OBRIGATORIO, 'noticias: diretoria grava sem categoria')
  })

  it.each(CODIGOS)('aceita %s, gravado pela diretoria', async (codigo) => {
    const r = await gravar(diretoria, randomUUID(), { categoria: codigo, fonte: FONTE })
    permitiu(r, `noticias: diretoria grava a categoria ${codigo}`)
  })
})

describe('noticias.fonte — opcional e curta', () => {
  it(`recusa fonte vazia e acima de ${LIMITE_DA_FONTE} caracteres`, async () => {
    for (const fonte of ['', 'x'.repeat(LIMITE_DA_FONTE + 1)]) {
      const id = randomUUID()
      const r = await semTipos(diretoria)
        .from('noticias')
        .insert({ id, titulo: MARCA, categoria: 'liga', fonte })
      const depois = await semTipos(servico).from('noticias').select('id').eq('id', id)
      expect(depois.data, `gravou a fonte de ${fonte.length} caracteres`).toHaveLength(0)
      recusouCom(r, RESTRICAO_DA_TABELA, `noticias: fonte de ${fonte.length} caracteres`)
    }
  })

  it(`aceita sem fonte e com ${LIMITE_DA_FONTE} caracteres`, async () => {
    for (const fonte of [null, 'x'.repeat(LIMITE_DA_FONTE)]) {
      const r = await semTipos(diretoria)
        .from('noticias')
        .insert({ id: randomUUID(), titulo: MARCA, categoria: 'liga', fonte })
      permitiu(r, `noticias: fonte ${fonte === null ? 'ausente' : `de ${fonte.length}`}`)
    }
  })
})
