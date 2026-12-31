/*
 * A LEITURA PÚBLICA DE NOTÍCIAS E EVENTOS CONTRA O BANCO DE VERDADE (change
 * leitura-de-noticias-e-eventos, D6, tarefa 2.2).
 *
 * Roda no banco local (`npm run test:banco:local`) e no projeto de teste
 * (`npm run test:banco`). Nunca em produção: os clientes daqui só leem as três variáveis
 * de teste (tests/politicas/ambiente.ts).
 *
 * A CAMADA RECEBE O CLIENTE ANÔNIMO DE TESTE PELA TROCA DO MÓDULO DOS CLIENTES, aqui
 * mesmo. A assinatura pública da camada não aceita cliente de fora, e a lista fechada de
 * variáveis dos testes de política não muda. O cliente de serviço trocado registra a
 * chamada e lança: a leitura que o criar fica vermelha.
 *
 * AS LINHAS DESTA SUÍTE são criadas e apagadas por ela, com o cliente de serviço de teste,
 * só na preparação e na limpeza. Ficam em 2031, com o `agora` no mesmo ano, para as linhas
 * de exemplo e as da diretoria nunca entrarem entre elas. O identificador é fixo: a
 * limpeza apaga por ele antes e depois, e uma execução interrompida não deixa resto que a
 * seguinte não apague.
 *
 * CADA CASO COMEÇA SEM PAUSA (change banco-sempre-acordado, D7): depois de uma falha, a camada fica
 * 30 s sem perguntar, e esse estado é do módulo, que atravessa os casos. O relógio da pausa é
 * adiantado antes de cada um; sem isso, o segundo caso com o banco fora passaria sem perguntar.
 * Reimportar a camada (`vi.resetModules`) não serve aqui: com `isolate: false`, zeraria também o
 * contador de células das políticas.
 *
 * O `unstable_cache` é uma passagem direta: fora do Next ele lança, e a leitura diria
 * `indisponivel` em tudo. O que se guarda é medido no site compilado (tests/e2e).
 */
import { createServer } from 'node:net'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { clienteDeServico, semTipos, type Cliente } from '../politicas/clientes'
import { listarEventosAnteriores, listarProximosEventos } from '@/features/eventos/dados'
import { listarNoticiasPublicadas } from '@/features/noticias/dados'

/* ---------- a troca do módulo dos clientes ---------------------------------------- */

const troca = vi.hoisted(() => ({
  /** Quando preenchido, a camada recebe um cliente apontado para este endereço. */
  enderecoFora: null as string | null,
  servicoCriado: 0,
}))

vi.mock('next/cache', () => ({ unstable_cache: <T>(funcao: T) => funcao }))

vi.mock('@/lib/supabase/servidor', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/supabase/servidor')>()
  const { createClient } = await import('@supabase/supabase-js')
  const { exigir } = await import('../politicas/ambiente')
  /* As opções do cliente de verdade (servidor.ts): uma tentativa só. */
  const opcoes = { auth: { persistSession: false }, db: { retry: false } }
  const anonimo = () =>
    troca.enderecoFora === null
      ? createClient(exigir('SUPABASE_TESTE_URL'), exigir('SUPABASE_TESTE_ANON_KEY'), opcoes)
      : // Nenhuma chave de verdade vai para o endereço fechado.
        createClient(troca.enderecoFora, 'chave-que-nao-e-de-ninguem', opcoes)
  return {
    ...original,
    criarClienteDeLeituraPublica: anonimo,
    criarClienteDeServidor: anonimo,
    criarClienteDeServico: () => {
      troca.servicoCriado += 1
      throw new Error('A leitura pública criou o cliente de serviço.')
    },
  }
})

/* ---------- o contrato esperado (D1, D4), antes de a camada existir --------------- */

type ResultadoDeLeitura<T> = { situacao: 'disponivel'; itens: T[] } | { situacao: 'indisponivel' }
type EventoPublico = {
  id: string
  titulo: string
  tipo: string | null
  descricao: string | null
  dataEvento: string
  dataFim: string | null
  local: string | null
  observacao: string | null
  inscricaoUrl: string | null
}
type LerEventos = (opcoes: {
  limite: number
  agora?: Date
}) => Promise<ResultadoDeLeitura<EventoPublico>>
type CamadaDeEventos = { listarProximosEventos: LerEventos; listarEventosAnteriores: LerEventos }

const camadaDeEventos = async (): Promise<CamadaDeEventos> => ({
  listarProximosEventos,
  listarEventosAnteriores,
})

/* ---------- a pausa de 30 s depois de uma falha ------------------------------------ */

const agoraDeVerdade = performance.now.bind(performance)
let adiante = 0
const relogio = vi.spyOn(performance, 'now').mockImplementation(() => agoraDeVerdade() + adiante)
beforeEach(() => {
  adiante += 31_000
})
afterAll(() => {
  relogio.mockRestore()
})

/* ---------- as linhas da suíte, em 2031 ------------------------------------------- */

const MARCA = '[TESTE-DE-LEITURA]'
/** O banco aceita este endereço, e a leitura não o deixa sair (change publicar-noticias, D10). */
const SEM_DOMINIO = 'https://'
const id = (n: number) => `20310000-0000-4000-8000-${String(n).padStart(12, '0')}`

/*
 * Notícias. N1 e N2 têm a mesma data; N1 tem `ordem` menor e identificador MAIOR, para a
 * ordem por `ordem` e a ordem por identificador darem respostas diferentes.
 */
const N = {
  maisNova: id(103),
  mesmaDataOrdem1: id(102),
  mesmaDataOrdem2: id(101),
  maisVelha: id(104),
  rascunho: id(105),
  arquivada: id(106),
}
const NOTICIAS = [
  { id: N.maisNova, data_noticia: '2031-03-12', ordem: 5, publicado: true, arquivado: false },
  {
    id: N.mesmaDataOrdem1,
    data_noticia: '2031-03-10',
    ordem: 1,
    publicado: true,
    arquivado: false,
  },
  {
    id: N.mesmaDataOrdem2,
    data_noticia: '2031-03-10',
    ordem: 2,
    publicado: true,
    arquivado: false,
  },
  { id: N.maisVelha, data_noticia: '2031-03-01', ordem: 0, publicado: true, arquivado: false },
  // Rascunho e arquivada com a data mais nova: se o filtro falhar, eles vêm primeiro.
  { id: N.rascunho, data_noticia: '2031-03-15', ordem: 0, publicado: false, arquivado: false },
  { id: N.arquivada, data_noticia: '2031-03-14', ordem: 0, publicado: true, arquivado: true },
].map((linha) => ({
  ...linha,
  titulo: `${MARCA} notícia`,
  categoria: 'liga',
  link_externo: linha.id === N.maisVelha ? SEM_DOMINIO : null,
  autor_id: null,
}))

/*
 * Eventos, com o dia D = 10/06/2031. Brasília em 2031 é UTC−3 (sem horário de verão desde
 * 2019); a hora vai escrita com o fuso.
 */
const E = {
  vespera22h: id(201), //        09/06 22h00
  hoje09h: id(202), //           10/06 09h00
  hoje20h: id(203), //           10/06 20h00
  hoje22h: id(204), //           10/06 22h00, que já é 11/06 01h00 em UTC
  amanha0030: id(205), //        11/06 00h30
  depoisOrdem2: id(206), //      12/06 10h00, ordem 2, identificador menor
  depoisOrdem1: id(207), //      12/06 10h00, ordem 1, identificador maior
  rascunho: id(208), //          11/06 12h00, não publicado
  arquivado: id(209), //         11/06 13h00, arquivado
}
const INSCRICAO = 'https://example.com/inscricao'
const EVENTOS = [
  { id: E.vespera22h, data_evento: '2031-06-09T22:00:00-03:00', ordem: 0 },
  { id: E.hoje09h, data_evento: '2031-06-10T09:00:00-03:00', ordem: 0 },
  /* O fim no dia seguinte, que o banco aceita, e a leitura não deixa sair (change publicar-eventos, D1). */
  {
    id: E.hoje20h,
    data_evento: '2031-06-10T20:00:00-03:00',
    data_fim: '2031-06-11T12:00:00-03:00',
    ordem: 0,
  },
  { id: E.hoje22h, data_evento: '2031-06-10T22:00:00-03:00', ordem: 0 },
  { id: E.amanha0030, data_evento: '2031-06-11T00:30:00-03:00', ordem: 0 },
  {
    id: E.depoisOrdem2,
    data_evento: '2031-06-12T10:00:00-03:00',
    ordem: 2,
    tipo: 'Roda de conversa',
    data_fim: '2031-06-12T12:00:00-03:00',
    observacao: 'Aberto ao público',
  },
  { id: E.depoisOrdem1, data_evento: '2031-06-12T10:00:00-03:00', ordem: 1 },
  { id: E.rascunho, data_evento: '2031-06-11T12:00:00-03:00', ordem: 0, publicado: false },
  { id: E.arquivado, data_evento: '2031-06-11T13:00:00-03:00', ordem: 0, arquivado: true },
].map((linha) => ({
  publicado: true,
  arquivado: false,
  tipo: null,
  data_fim: null,
  observacao: null,
  ...linha,
  titulo: `${MARCA} evento`,
  inscricao_url: { [E.amanha0030]: INSCRICAO, [E.hoje20h]: SEM_DOMINIO }[linha.id] ?? null,
  autor_id: null,
}))

const AS_23H59_DE_D = new Date('2031-06-10T23:59:00-03:00')
const AS_00H01_DE_D1 = new Date('2031-06-11T00:01:00-03:00')
const AS_15H_DE_D = new Date('2031-06-10T15:00:00-03:00')

/* ---------- preparação e limpeza, só com o cliente de serviço --------------------- */

let servico: Cliente
let portaFechada: number
/** Os casos que conferem que uma linha que não pode sair não saiu. */
let recusas = 0

async function apagarAsLinhasDaSuite(): Promise<void> {
  for (const [tabela, linhas] of [
    ['noticias', NOTICIAS],
    ['eventos', EVENTOS],
  ] as const) {
    const ids = linhas.map((linha) => linha.id)
    const porId = await semTipos(servico).from(tabela).delete().in('id', ids)
    const porMarca = await semTipos(servico).from(tabela).delete().like('titulo', `${MARCA}%`)
    const erro = porId.error ?? porMarca.error
    if (erro) throw new Error(`A limpeza de ${tabela} falhou (código ${erro.code}).`)
  }
}

async function contarAsLinhasDaSuite(): Promise<number> {
  let total = 0
  for (const tabela of ['noticias', 'eventos']) {
    const { count, error } = await semTipos(servico)
      .from(tabela)
      .select('id', { count: 'exact', head: true })
      .like('titulo', `${MARCA}%`)
    if (error || count === null) throw new Error(`A contagem de ${tabela} falhou.`)
    total += count
  }
  return total
}

/** Uma porta da própria máquina em que ninguém escuta: aberta, lida e fechada na hora. */
function acharPortaFechada(): Promise<number> {
  return new Promise((resolve, reject) => {
    const servidor = createServer()
    servidor.once('error', reject)
    servidor.listen(0, '127.0.0.1', () => {
      const endereco = servidor.address()
      const porta = typeof endereco === 'object' && endereco ? endereco.port : 0
      servidor.close(() => resolve(porta))
    })
  })
}

beforeAll(async () => {
  servico = clienteDeServico()
  portaFechada = await acharPortaFechada()
  await apagarAsLinhasDaSuite()
  for (const [tabela, linhas] of [
    ['noticias', NOTICIAS],
    ['eventos', EVENTOS],
  ] as const) {
    const { error } = await semTipos(servico)
      .from(tabela)
      .insert(linhas as Record<string, unknown>[])
    if (error) throw new Error(`A preparação de ${tabela} falhou (código ${error.code}).`)
  }
}, 120_000)

afterAll(async () => {
  troca.enderecoFora = null
  await apagarAsLinhasDaSuite()
  const sobraram = await contarAsLinhasDaSuite()
  console.log(
    `\n  leitura pública: casos de linha que não pode sair: ${recusas}` +
      ` · linhas da suíte que sobraram no banco: ${sobraram}\n`
  )
  expect(sobraram, 'a suíte deixou linha no banco').toBe(0)
}, 120_000)

/* ---------- ajudantes ------------------------------------------------------------- */

function itensDe<T>(resultado: ResultadoDeLeitura<T>): T[] {
  expect(resultado.situacao, 'o banco respondeu, e a leitura disse outra coisa').toBe('disponivel')
  return resultado.situacao === 'disponivel' ? resultado.itens : []
}

const ids = (itens: { id: string }[]) => itens.map((item) => item.id)
const daSuite = (lista: string[], suite: Record<string, string>) => {
  const nossas = new Set(Object.values(suite))
  return lista.filter((item) => nossas.has(item))
}

/** Confere que nenhuma das linhas dadas saiu, e conta o caso como de recusa. */
function naoSaiu(lista: string[], proibidas: string[], oQue: string): void {
  for (const proibida of proibidas) expect(lista, oQue).not.toContain(proibida)
  recusas += 1
}

/* ---------- as notícias ----------------------------------------------------------- */

describe('a leitura das notícias, no banco', () => {
  it('não devolve rascunho nem arquivada', async () => {
    const lista = ids(itensDe(await listarNoticiasPublicadas({ limite: 50 })))
    naoSaiu(lista, [N.rascunho, N.arquivada], 'rascunho ou arquivada na leitura pública')
    expect(daSuite(lista, N)).toHaveLength(4)
  })

  it('da data mais nova para a mais velha e, na mesma data, pela ordem', async () => {
    const lista = ids(itensDe(await listarNoticiasPublicadas({ limite: 50 })))
    // As linhas de 2031 são as mais novas do banco: vêm primeiro, nesta ordem.
    expect(lista.slice(0, 4)).toEqual([
      N.maisNova,
      N.mesmaDataOrdem1,
      N.mesmaDataOrdem2,
      N.maisVelha,
    ])
  })

  it('pedidas 2, vêm as 2 mais novas', async () => {
    const lista = ids(itensDe(await listarNoticiasPublicadas({ limite: 2 })))
    expect(lista).toEqual([N.maisNova, N.mesmaDataOrdem1])
  })

  it('cada notícia sai só com os campos públicos', async () => {
    const [primeira] = itensDe(await listarNoticiasPublicadas({ limite: 1 }))
    expect(Object.keys(primeira ?? {}).sort()).toEqual([
      'categoria',
      'dataNoticia',
      'fonte',
      'foto',
      'id',
      'linkExterno',
      'resumo',
      'titulo',
    ])
    expect(primeira).toMatchObject({ id: N.maisNova, dataNoticia: '2031-03-12' })
  })
})

/* ---------- o endereço sem domínio ------------------------------------------------- */

it('o endereço sem domínio, que o banco aceita, não sai: nem na notícia nem no evento', async () => {
  const noticias = itensDe(await listarNoticiasPublicadas({ limite: 50 }))
  const eventos = itensDe(await listarProximosEventos({ limite: 50, agora: AS_15H_DE_D }))
  expect(noticias.find((item) => item.id === N.maisVelha)).toMatchObject({ linkExterno: null })
  expect(eventos.find((item) => item.id === E.hoje20h)).toMatchObject({ inscricaoUrl: null })
  expect(eventos.find((item) => item.id === E.amanha0030)?.inscricaoUrl).toBe(INSCRICAO)
  recusas += 2
})

/* ---------- os eventos ------------------------------------------------------------ */

describe('a leitura dos eventos, no banco, pelo dia de Brasília', () => {
  it('às 23h59 de D: a véspera às 22h em anteriores, D+1 às 00h30 em próximos', async () => {
    const { listarProximosEventos, listarEventosAnteriores } = await camadaDeEventos()
    const proximos = ids(itensDe(await listarProximosEventos({ limite: 50, agora: AS_23H59_DE_D })))
    const anteriores = ids(
      itensDe(await listarEventosAnteriores({ limite: 50, agora: AS_23H59_DE_D }))
    )
    expect(anteriores[0]).toBe(E.vespera22h)
    expect(proximos).toContain(E.amanha0030)
    expect(proximos).not.toContain(E.vespera22h)
  })

  it('às 00h01 de D+1: D às 22h, que já é D+1 em UTC, em anteriores', async () => {
    const { listarProximosEventos, listarEventosAnteriores } = await camadaDeEventos()
    const proximos = ids(
      itensDe(await listarProximosEventos({ limite: 50, agora: AS_00H01_DE_D1 }))
    )
    const anteriores = ids(
      itensDe(await listarEventosAnteriores({ limite: 50, agora: AS_00H01_DE_D1 }))
    )
    expect(anteriores[0]).toBe(E.hoje22h)
    expect(proximos).not.toContain(E.hoje22h)
    expect(proximos).toContain(E.depoisOrdem1)
  })

  it('o evento de hoje, mais cedo e mais tarde que agora, fica em próximos', async () => {
    const { listarProximosEventos, listarEventosAnteriores } = await camadaDeEventos()
    const proximos = ids(itensDe(await listarProximosEventos({ limite: 50, agora: AS_15H_DE_D })))
    const anteriores = ids(
      itensDe(await listarEventosAnteriores({ limite: 50, agora: AS_15H_DE_D }))
    )
    expect(proximos.slice(0, 2)).toEqual([E.hoje09h, E.hoje20h])
    expect(anteriores).not.toContain(E.hoje09h)
  })

  it('próximos do mais perto ao mais longe; anteriores do mais recente ao mais antigo', async () => {
    const { listarProximosEventos, listarEventosAnteriores } = await camadaDeEventos()
    const proximos = ids(
      itensDe(await listarProximosEventos({ limite: 50, agora: AS_00H01_DE_D1 }))
    )
    const anteriores = ids(
      itensDe(await listarEventosAnteriores({ limite: 50, agora: AS_00H01_DE_D1 }))
    )
    // Na mesma hora, a ordem 1 antes da 2, mesmo com o identificador maior.
    expect(proximos.slice(0, 3)).toEqual([E.amanha0030, E.depoisOrdem1, E.depoisOrdem2])
    expect(anteriores.slice(0, 4)).toEqual([E.hoje22h, E.hoje20h, E.hoje09h, E.vespera22h])
  })

  it('o limite vale nas duas listas', async () => {
    const { listarProximosEventos, listarEventosAnteriores } = await camadaDeEventos()
    const proximos = itensDe(await listarProximosEventos({ limite: 2, agora: AS_00H01_DE_D1 }))
    const anteriores = itensDe(await listarEventosAnteriores({ limite: 1, agora: AS_00H01_DE_D1 }))
    expect(ids(proximos)).toEqual([E.amanha0030, E.depoisOrdem1])
    expect(ids(anteriores)).toEqual([E.hoje22h])
  })

  it('não publicado e arquivado não saem em nenhuma das duas listas', async () => {
    const { listarProximosEventos, listarEventosAnteriores } = await camadaDeEventos()
    for (const agora of [AS_23H59_DE_D, AS_00H01_DE_D1, new Date('2031-12-31T12:00:00-03:00')]) {
      const proximos = ids(itensDe(await listarProximosEventos({ limite: 50, agora })))
      const anteriores = ids(itensDe(await listarEventosAnteriores({ limite: 50, agora })))
      naoSaiu([...proximos, ...anteriores], [E.rascunho, E.arquivado], 'rascunho ou arquivado')
    }
  })

  it('o tipo, o fim certo e a observação saem; o fim em outro dia, não', async () => {
    const { listarProximosEventos } = await camadaDeEventos()
    const itens = itensDe(await listarProximosEventos({ limite: 50, agora: AS_15H_DE_D }))
    const cheio = itens.find((item) => item.id === E.depoisOrdem2)
    expect(cheio).toMatchObject({ tipo: 'Roda de conversa', observacao: 'Aberto ao público' })
    expect(Date.parse(cheio?.dataFim ?? '')).toBe(Date.parse('2031-06-12T12:00:00-03:00'))
    expect(itens.find((item) => item.id === E.hoje20h)).toMatchObject({
      tipo: null,
      observacao: null,
      dataFim: null,
    })
    recusas += 1
  })

  it('cada evento sai só com os nove campos públicos, e a inscrição https chega inteira', async () => {
    const { listarProximosEventos } = await camadaDeEventos()
    const [primeiro] = itensDe(await listarProximosEventos({ limite: 1, agora: AS_00H01_DE_D1 }))
    expect(Object.keys(primeiro ?? {}).sort()).toEqual([
      'dataEvento',
      'dataFim',
      'descricao',
      'id',
      'inscricaoUrl',
      'local',
      'observacao',
      'tipo',
      'titulo',
    ])
    /* A autoria, a situação e a versão ficam fora, com o nome do banco ou com o da camada. */
    for (const fora of ['autor_id', 'autorId', 'publicado', 'arquivado', 'alterado_em', 'versao'])
      expect(primeiro).not.toHaveProperty(fora)
    expect(primeiro).toMatchObject({ id: E.amanha0030, inscricaoUrl: INSCRICAO })
  })
})

/* ---------- o banco fora ---------------------------------------------------------- */

describe('o banco fora: um endereço da própria máquina numa porta fechada', () => {
  /* A linha do registro prova que o caso perguntou: na pausa, a camada não escreve nada. */
  const comBancoFora = async <T>(dominio: string, ler: () => Promise<T>): Promise<T> => {
    troca.enderecoFora = `http://127.0.0.1:${portaFechada}`
    const registro = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const resultado = await ler()
      expect(registro.mock.calls).toEqual([[`[${dominio}] leitura indisponivel: rede`]])
      return resultado
    } finally {
      registro.mockRestore()
      troca.enderecoFora = null
    }
  }

  it('as notícias dizem indisponível, sem lançar e sem texto do banco', async () => {
    const resultado = await comBancoFora('noticias', () => listarNoticiasPublicadas({ limite: 5 }))
    expect(resultado).toEqual({ situacao: 'indisponivel' })
  })

  it('os próximos eventos dizem indisponível', async () => {
    const { listarProximosEventos } = await camadaDeEventos()
    const resultado = await comBancoFora('eventos', () =>
      listarProximosEventos({ limite: 5, agora: AS_23H59_DE_D })
    )
    expect(resultado).toEqual({ situacao: 'indisponivel' })
  })

  it('os eventos anteriores dizem indisponível', async () => {
    const { listarEventosAnteriores } = await camadaDeEventos()
    const resultado = await comBancoFora('eventos', () =>
      listarEventosAnteriores({ limite: 5, agora: AS_23H59_DE_D })
    )
    expect(resultado).toEqual({ situacao: 'indisponivel' })
  })
})

/* ---------- a chave ---------------------------------------------------------------- */

describe('a leitura usa só a chave publicável', () => {
  it('nenhuma leitura desta suíte criou o cliente de serviço', () => {
    expect(troca.servicoCriado).toBe(0)
  })
})
