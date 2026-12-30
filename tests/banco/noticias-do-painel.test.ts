/*
 * AS NOTÍCIAS DO PAINEL CONTRA O BANCO DE VERDADE (change painel-de-noticias, D3 e D4): as funções que
 * as ações e as telas chamam, com a sessão que o portal abre. A guarda e a origem, que vêm antes delas,
 * estão em src/features/noticias/acoes.test.ts.
 *
 * As linhas ficam em 2031, à frente das de exemplo, e levam a marca, que a limpeza apaga.
 *
 * ESTE ARQUIVO CARREGA MÓDULOS SÓ DELE, e os descarta ao sair. A suíte do banco roda sem isolamento
 * (vitest.banco.config.mts), e a ordem dos arquivos muda: o `dados.ts` daqui, sem as trocas de módulo
 * de leitura-publica.test.ts, ficaria para ele, ou o de lá para cá. Descartar zera também o contador
 * de células das políticas, e por isso o que ele tinha passa para o novo.
 */
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { ConteudoDaNoticia, ListaDoPainel } from '@/features/noticias/tipos'
import { exigir } from '../politicas/ambiente'
import { apagarContas, clienteDeServico, criarConta, type Cliente } from '../politicas/clientes'
import { linhaMinima, MARCA } from '../politicas/colecoes'
import { contagem, ninguemGravou, permitiu, recusou } from '../politicas/matriz'
import { limpar, semear, type Semeadura } from '../politicas/preparo'
import { cookiesPara } from '../servico-de-contas-falso'

vi.mock('next/headers', async () => (await import('./navegador-falso')).cabecalhosDoNext)
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

type Camada = typeof import('@/features/noticias/dados')
let camada: Camada
let navegador: (typeof import('./navegador-falso'))['navegador']

let servico: Cliente
let idDaDiretoria: string
let linhas: Semeadura
const aparelhos = {
  diretoria: new Map<string, string>(),
  semPapel: new Map<string, string>(),
  semSessao: new Map<string, string>(),
}
const usar = (quem: keyof typeof aparelhos) => void (navegador.aparelho = aparelhos[quem])

const conteudo = (extra: Partial<ConteudoDaNoticia> = {}): ConteudoDaNoticia => ({
  titulo: `${MARCA} ${randomUUID()}`,
  categoria: 'liga',
  resumo: 'Resumo',
  data_noticia: '2031-06-10',
  fonte: null,
  link_externo: null,
  ...extra,
})
const lerLinha = async (id: string) => {
  const { data, error } = await servico.from('noticias').select('*').eq('id', id).single()
  if (error) throw new Error(`a testemunha não leu (${error.code})`)
  return data
}
const acharPeloTitulo = (titulo: string) => (cliente: Cliente) =>
  cliente.from('noticias').select('id').eq('titulo', titulo)
/** O resultado da camada, na forma que os contadores de células leem. */
const comoResposta = (r: { ok: boolean; motivo?: string }) => ({
  error: r.ok ? null : { message: r.motivo ?? '' },
})
const itensDe = (lista: ListaDoPainel) => {
  if (lista.situacao !== 'disponivel') throw new Error('a lista veio indisponível')
  return lista.itens
}

beforeAll(async () => {
  vi.resetModules()
  camada = await import('@/features/noticias/dados')
  ;({ navegador } = await import('./navegador-falso'))
  const { criarSessao } = await import('@/lib/supabase/sessao')

  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  servico = clienteDeServico()
  await limpar(servico, ['noticias'])
  linhas = await semear(servico, 'noticias')
  const { error } = await servico
    .from('noticias')
    .update({ data_noticia: '2031-06-10' })
    .in('id', Object.values(linhas))
  if (error) throw new Error(`preparação falhou (${error.code})`)
  const email = 'noticias-do-painel.teste@example.com'
  const conta = await criarConta(email, 'editor')
  idDaDiretoria = conta.id
  usar('diretoria')
  expect((await criarSessao(email, conta.senha)).situacao).toBe('entrou')

  /* O portal não deixa a conta sem papel entrar. A sessão dela vem direto do serviço de contas, para o
     banco ser quem recusa. */
  const semPapel = await criarConta('noticias-sem-papel.teste@example.com')
  const { data } = await semPapel.cliente.auth.getSession()
  if (!data.session) throw new Error('a conta sem papel ficou sem sessão')
  for (const { name, value } of cookiesPara(data.session)) aparelhos.semPapel.set(name, value)
})
afterAll(async () => {
  vi.unstubAllEnvs()
  navegador.aparelho = new Map()
  await apagarContas()
  await limpar(servico, ['noticias'])

  vi.resetModules()
  Object.assign((await import('../politicas/matriz')).contagem, contagem)
})

describe('a diretoria', () => {
  it('cria: a notícia nasce rascunho, com a autoria de quem criou', async () => {
    usar('diretoria')
    const nova = conteudo({ fonte: 'UnB', link_externo: 'https://exemplo.org/a' })
    const criada = await camada.guardarNoticiaNova(nova)
    permitiu(comoResposta(criada), 'noticias: a diretoria cria pelo painel')
    if (!criada.ok) return
    expect(await lerLinha(criada.id)).toMatchObject({
      ...nova,
      publicado: false,
      arquivado: false,
      autor_id: idDaDiretoria,
    })
  })

  it('altera: a situação e a autoria ficam como estavam', async () => {
    usar('diretoria')
    const antes = await lerLinha(linhas.publicado)
    const mudanca = conteudo({ resumo: 'Outro', data_noticia: '2031-06-11' })
    const r = await camada.guardarAlteracoes(antes.id, antes.alterado_em, mudanca)
    permitiu(comoResposta(r), 'noticias: a diretoria altera pelo painel')
    expect(await lerLinha(antes.id)).toEqual({
      ...antes,
      ...mudanca,
      alterado_em: r.ok ? r.alteradoEm : '',
    })
  })

  it('duas edições com a mesma versão: a segunda é conflito, e fica o da primeira', async () => {
    usar('diretoria')
    const lida = await camada.lerNoticiaDoPainel(linhas.rascunho)
    if (lida.situacao !== 'encontrada') throw new Error('a preparação não achou a notícia')
    const { id, versao } = lida.noticia
    const primeira = conteudo()
    const segunda = conteudo()
    permitiu(
      comoResposta(await camada.guardarAlteracoes(id, versao, primeira)),
      'noticias: a primeira edição'
    )
    const r = await camada.guardarAlteracoes(id, versao, segunda)
    recusou(comoResposta(r), 'noticias: a segunda edição da mesma versão')
    expect(r).toEqual({ ok: false, motivo: 'conflito', conteudoTentado: segunda })
    expect((await lerLinha(id)).titulo).toBe(primeira.titulo)
  })

  it('lê as três situações, na lista e uma a uma', async () => {
    usar('diretoria')
    const lista = itensDe(await camada.listarNoticiasDoPainel())
    for (const [id, situacao] of [
      [linhas.publicado, 'publicada'],
      [linhas.rascunho, 'rascunho'],
      [linhas.arquivado, 'arquivada'],
    ] as const) {
      contagem.permissoes += 1
      expect(lista.find((item) => item.id === id)?.situacao).toBe(situacao)
      const linha = await lerLinha(id)
      expect(await camada.lerNoticiaDoPainel(id)).toMatchObject({
        situacao: 'encontrada',
        noticia: { id, situacao, versao: linha.alterado_em, valores: { titulo: linha.titulo } },
      })
    }
  })

  it('a que não existe é não encontrada', async () => {
    usar('diretoria')
    expect(await camada.lerNoticiaDoPainel(randomUUID())).toEqual({ situacao: 'nao-encontrada' })
  })
})

describe.each([
  ['a conta sem papel', 'semPapel'],
  ['quem não tem sessão', 'semSessao'],
] as const)('%s', (nome, quem) => {
  it('não cria, e nada é gravado', async () => {
    usar(quem)
    const nova = conteudo()
    const r = await camada.guardarNoticiaNova(nova)
    recusou(comoResposta(r), `noticias: ${nome} cria pelo painel`)
    expect(r).toEqual({ ok: false, motivo: 'recusada' })
    await ninguemGravou(acharPeloTitulo(nova.titulo), servico, `noticias: ${nome} cria`)
  })

  it.each(['publicado', 'rascunho', 'arquivado'] as const)(
    'não altera, e a linha fica igual: %s',
    async (qual) => {
      usar(quem)
      const antes = await lerLinha(linhas[qual])
      const r = await camada.guardarAlteracoes(antes.id, antes.alterado_em, conteudo())
      recusou(comoResposta(r), `noticias: ${nome} altera pelo painel (${qual})`)
      /* O limite do D6 da seguranca-do-painel: com sessão, a política esconde a linha, e não dá erro. */
      expect(r).toMatchObject({ motivo: quem === 'semPapel' ? 'conflito' : 'recusada' })
      expect(await lerLinha(antes.id)).toEqual(antes)
    }
  )

  it('não vê rascunho nem arquivada, na lista nem pelo identificador', async () => {
    usar(quem)
    const lista = await camada.listarNoticiasDoPainel()
    const ids = lista.situacao === 'disponivel' ? lista.itens.map(({ id }) => id) : []
    if (quem === 'semSessao') expect(lista).toEqual({ situacao: 'indisponivel' })
    for (const qual of ['rascunho', 'arquivado'] as const) {
      const id = linhas[qual]
      /* A testemunha: a linha existe. */
      expect((await lerLinha(id)).id).toBe(id)
      contagem.recusas += 1
      expect(ids, `${nome} viu a ${qual} na lista`).not.toContain(id)
      expect(await camada.lerNoticiaDoPainel(id)).toEqual({
        situacao: quem === 'semPapel' ? 'nao-encontrada' : 'indisponivel',
      })
    }
  })
})

it('com mais de 100 no banco: as 100 mais novas, na ordem, e o total de todas', async () => {
  const { error } = await servico.from('noticias').insert(
    Array.from({ length: 101 }, (_, n) => ({
      ...linhaMinima('noticias'),
      titulo: `${MARCA} ${n}`,
      categoria: 'liga',
      /* Quatro dias, para haver empate de data. */
      data_noticia: `2031-07-0${(n % 4) + 1}`,
    }))
  )
  expect(error).toBeNull()
  /* A mais nova pela criação, no dia mais novo: é a primeira. */
  const ultima = conteudo({ data_noticia: '2031-07-04' })
  usar('diretoria')
  const criada = await camada.guardarNoticiaNova(ultima)
  const todas = await servico
    .from('noticias')
    .select('id, data_noticia, criado_em', { count: 'exact' })
    .order('data_noticia', { ascending: false })
    .order('criado_em', { ascending: false })
    .order('id')
  expect(todas.count).toBeGreaterThan(101)

  const lista = await camada.listarNoticiasDoPainel()
  expect(lista).toMatchObject({ situacao: 'disponivel', total: todas.count })
  const itens = itensDe(lista)
  expect(itens).toHaveLength(camada.TETO_DA_LISTA_DO_PAINEL)
  expect(itens.map(({ id }) => id)).toEqual(todas.data?.slice(0, 100).map(({ id }) => id))
  expect(itens[0]?.id).toBe(criada.ok ? criada.id : 'não criou')
})
