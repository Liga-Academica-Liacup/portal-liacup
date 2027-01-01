/*
 * AS INSCRIÇÕES PELO PORTAL, CONTRA O BANCO DE VERDADE (change estado-das-inscricoes, D3, D4 e D5): as três ações e as duas
 * leituras, com a sessão que o portal abre, e a regra do link do código comparada com a do banco. As regras de acesso estão
 * em tests/politicas/inscricoes.test.ts.
 *
 * A LINHA É UMA SÓ: este arquivo só começa com ela vazia ou de teste, e a deixa vazia.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { linhaCom } from '../inscricoes-falsas'
import { LINKS_ACEITOS, LINKS_RECUSADOS } from '../links-de-formulario'
import { exigir } from '../politicas/ambiente'
import { apagarContasDe } from '../politicas/arquivos'
import { apagarContas, clienteDeServico, criarConta, type Cliente } from '../politicas/clientes'
import {
  esvaziarInscricoes,
  inscricoesDeTeste,
  lerInscricoes,
  soSeForDeTeste,
} from '../politicas/linha-das-inscricoes'
import { contagem } from '../politicas/matriz'

vi.mock('next/headers', async () => {
  const { cabecalhosDoNext } = await import('./navegador-falso')
  return {
    ...cabecalhosDoNext,
    headers: async () =>
      new Headers({ host: 'painel.localhost:3000', origin: 'http://painel.localhost:3000' }),
  }
})
const doNext = vi.hoisted(() => ({ avisos: [] as string[] }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: (etiqueta: string) => void doNext.avisos.push(etiqueta),
  revalidateTag: (etiqueta: string) => void doNext.avisos.push(etiqueta),
  refresh: () => {},
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => {},
}))

const EMAIL = 'inscricoes-do-painel.teste@example.com'
/* Aberto em qualquer dia em que o teste rode; o terminado, em nenhum. */
const ABERTO = { ...inscricoesDeTeste('aberto'), inicio: '2001-01-01' }
const MARCADO = inscricoesDeTeste('marcado')
const TERMINADO = {
  ...inscricoesDeTeste('terminado'),
  ...{ inicio: '2001-08-14', fim: '2001-08-21', entrevistas_inicio: '2001-08-24' },
  ...{ entrevistas_fim: '2001-08-28', resultado: '2001-08-31' },
}
type Cronograma = typeof ABERTO

let acoes: typeof import('@/features/processo-seletivo/acoes')
let site: typeof import('@/features/processo-seletivo/dados')
let painel: typeof import('@/features/processo-seletivo/dados-do-painel')
let regras: typeof import('@/features/processo-seletivo/regras-do-cronograma')
let navegador: (typeof import('./navegador-falso'))['navegador']
let servico: Cliente
let diretoria: Cliente
let podeMexer = false
const registro: string[] = []

beforeAll(async () => {
  servico = clienteDeServico()
  await soSeForDeTeste(servico)
  podeMexer = true
  await apagarContasDe(servico, [EMAIL])
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  vi.spyOn(console, 'error').mockImplementation((...partes) => {
    registro.push(partes.map(String).join(' '))
  })

  /* A suíte não isola os arquivos: sem isto, viriam os módulos de outro. */
  vi.resetModules()
  acoes = await import('@/features/processo-seletivo/acoes')
  site = await import('@/features/processo-seletivo/dados')
  painel = await import('@/features/processo-seletivo/dados-do-painel')
  regras = await import('@/features/processo-seletivo/regras-do-cronograma')
  ;({ navegador } = await import('./navegador-falso'))
  const { criarSessao } = await import('@/lib/supabase/sessao')

  const conta = await criarConta(EMAIL, 'editor')
  diretoria = conta.cliente
  navegador.aparelho = new Map()
  expect((await criarSessao(EMAIL, conta.senha)).situacao).toBe('entrou')
}, 120_000)
beforeEach(async () => {
  await esvaziarInscricoes(diretoria)
  doNext.avisos = []
  registro.length = 0
})
afterAll(async () => {
  if (!podeMexer) return
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  if (navegador) navegador.aparelho = new Map()
  if (diretoria) await esvaziarInscricoes(diretoria)
  await apagarContas()
  vi.resetModules()
  Object.assign((await import('../politicas/matriz')).contagem, contagem)
})

const linha = () => lerInscricoes(servico)
async function destinoDe<T>(acao: Promise<T>): Promise<T | string> {
  try {
    return await acao
  } catch (erro) {
    const { digest = '' } = erro as { digest?: string }
    if (!digest.startsWith('NEXT_REDIRECT')) throw erro
    return digest.split(';')[2]!
  }
}
const formulario = (campos: Record<string, string>) => {
  const dados = new FormData()
  for (const [campo, valor] of Object.entries(campos)) dados.set(campo, valor)
  return dados
}
async function salvar(cronograma: Cronograma, versao?: string) {
  const campos = { ...cronograma, versao: versao ?? (await linha()).alterado_em }
  const { estadoInicialDoCronograma } =
    await import('@/features/processo-seletivo/regras-do-painel')
  const vazio = estadoInicialDoCronograma({ noSite: null, rascunho: null }, '')
  return destinoDe(acoes.salvarInscricoes(vazio, formulario(campos)))
}
const mudar = async (acao: 'publicarInscricoes' | 'tirarInscricoesDoAr', versao?: string) =>
  destinoDe(acoes[acao](formulario({ versao: versao ?? (await linha()).alterado_em })))

const REVISAR = '/processo-seletivo/inscricoes/publicar'
const tela = (aviso: string) => `/processo-seletivo?aviso=inscricoes-${aviso}`

describe('as três ações', () => {
  it('salvar, publicar, prorrogar e tirar do ar: a linha e o site a cada passo', async () => {
    const colado = { ...ABERTO, formulario: `${ABERTO.formulario}?usp=sharing` }
    expect(await salvar(colado)).toBe(REVISAR)
    expect(await linha()).toMatchObject(linhaCom(null, ABERTO))
    expect(await site.lerInscricoesDoSite()).toMatchObject({ estado: 'fechado' })

    expect(await mudar('publicarInscricoes')).toBe(tela('publicado'))
    expect(await linha()).toMatchObject(linhaCom(ABERTO, null))
    const { formulario: link, ...datas } = ABERTO
    expect(await site.lerInscricoesDoSite()).toEqual({ estado: 'aberto', datas, formulario: link })

    expect(await salvar(MARCADO)).toBe(REVISAR)
    expect(await linha()).toMatchObject(linhaCom(ABERTO, MARCADO))
    expect(await painel.lerInscricoesDoPainel()).toEqual({
      situacao: 'disponivel',
      noSite: ABERTO,
      rascunho: MARCADO,
      versao: (await linha()).alterado_em,
    })

    expect(await mudar('tirarInscricoesDoAr')).toBe(tela('fora-do-ar'))
    expect(await linha()).toMatchObject(linhaCom(null, MARCADO))
    expect(await site.lerInscricoesDoSite()).toMatchObject({ estado: 'fechado' })

    expect(await mudar('publicarInscricoes')).toBe(tela('publicado'))
    const marcado = await site.lerInscricoesDoSite()
    expect(marcado.estado).toBe('marcado')
    expect(JSON.stringify(marcado)).not.toContain('forms.gle')
    expect(doNext.avisos).toEqual(Array(5).fill('inscricoes'))
    expect(registro).toEqual([])
  })

  it('o que se recusa deixa a linha igual: a versão antiga, o passo que não vale e o resultado passado', async () => {
    const velha = (await linha()).alterado_em
    expect(await mudar('publicarInscricoes')).toBe(tela('nao-vale'))
    expect(await mudar('tirarInscricoesDoAr')).toBe(tela('nao-vale'))
    expect((await linha()).alterado_em).toBe(velha)

    expect(await salvar(TERMINADO)).toBe(REVISAR)
    const comRascunho = await linha()
    expect(await mudar('publicarInscricoes')).toBe(tela('resultado-passado'))
    expect(await salvar(ABERTO, velha)).toBe(tela('mudou-antes'))
    expect(await mudar('publicarInscricoes', velha)).toBe(tela('mudou-antes'))
    expect(await mudar('tirarInscricoesDoAr', velha)).toBe(tela('mudou-antes'))
    expect(await salvar({ ...ABERTO, fim: '2000-12-31' })).toMatchObject({ aviso: 'invalida' })
    expect(await linha()).toEqual(comRascunho)
  })
})

it('a regra do link do código é a do banco, nos dois lugares', async () => {
  const links = [...LINKS_ACEITOS, ...LINKS_RECUSADOS]
  const diferentes: unknown[] = []
  for (const link of links) {
    const noCodigo = regras.ehLinkDoFormulario(link)
    for (const lugares of [
      linhaCom({ ...ABERTO, formulario: link }, null),
      linhaCom(null, { ...ABERTO, formulario: link }),
    ]) {
      const { error } = await diretoria.from('inscricoes').update(lugares).eq('id', 1)
      if (error && error.code !== '23514')
        throw new Error(`recusou por outro motivo: ${error.code}`)
      if ((error === null) !== noCodigo) diferentes.push({ link, noCodigo, error: error?.code })
    }
  }
  console.log(
    `\n  links do formulário comparados, código e banco: ${links.length}, nos 2 lugares\n`
  )
  expect(diferentes).toEqual([])
})
