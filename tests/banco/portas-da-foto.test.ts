/*
 * AS DUAS PORTAS DA FOTO CONTRA O BANCO E O ARMAZENAMENTO DE VERDADE (change imagem-das-noticias, D2): o que cada
 * situação da notícia responde a quem visita, à conta sem papel e à diretoria. Os cabeçalhos da falha e a espera
 * estão em src/app/portas-da-foto.test.ts, e as regras do banco, em tests/politicas/foto-das-noticias.test.ts.
 *
 * O navegador é um só, com a sessão que cada caso põe nele. A porta do site é pedida SEMPRE com a sessão da
 * diretoria aberta, que é o caso em que ler com ela apareceria.
 *
 * Como em foto-do-painel.test.ts, este arquivo carrega módulos só dele e os descarta ao sair.
 */
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { exigir } from '../politicas/ambiente'
import { apagarArquivosDeTeste, BALDE, nomeDeTeste, oQueHaNoProjeto } from '../politicas/arquivos'
import { apagarContas, clienteDeServico, criarConta, type Cliente } from '../politicas/clientes'
import { MARCA } from '../politicas/colecoes'
import { contagem } from '../politicas/matriz'
import { limpar } from '../politicas/preparo'
import { lisa } from './fotos-geradas'

vi.mock('next/headers', async () => (await import('./navegador-falso')).cabecalhosDoNext)
vi.mock('next/cache', () => ({ unstable_cache: <T>(funcao: T) => funcao }))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => {},
}))

type Porta = typeof import('../../src/app/(site)/(publicas)/noticias/foto/[arquivo]/route')
type Aparelho = Map<string, string>

let doSite: Porta
let doPainel: Porta
let navegador: (typeof import('./navegador-falso'))['navegador']
let servico: Cliente
let antes: Awaited<ReturnType<typeof oQueHaNoProjeto>>
let webp: Buffer
let daDiretoria: Aparelho
let semPapel: Aparelho
let conferidas = 0

beforeAll(async () => {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  vi.stubEnv('R2_PUBLICADA', 'true')
  doSite = await import('../../src/app/(site)/(publicas)/noticias/foto/[arquivo]/route')
  doPainel = await import('../../src/app/(painel)/painel/noticias/foto/[arquivo]/route')
  ;({ navegador } = await import('./navegador-falso'))
  const { criarSessao } = await import('@/lib/supabase/sessao')

  servico = clienteDeServico()
  await limpar(servico, ['noticias'])
  await apagarArquivosDeTeste(servico)
  antes = await oQueHaNoProjeto(servico)
  webp = await lisa(60, 40).webp().toBuffer()

  const entrar = async (papel: 'editor' | null) => {
    const email = `portas-da-foto.${papel ?? 'sem-papel'}@example.com`
    /* A conta sem papel não entra pelo portal: ela o perde depois de entrar. */
    const conta = await criarConta(email, 'editor')
    navegador.aparelho = new Map()
    expect((await criarSessao(email, conta.senha)).situacao).toBe('entrou')
    if (papel === null) {
      const { error } = await servico.auth.admin.updateUserById(conta.id, {
        app_metadata: { papel: null },
      })
      if (error) throw new Error(`preparacao falhou: ${error.message}`)
    }
    return navegador.aparelho
  }
  daDiretoria = await entrar('editor')
  semPapel = await entrar(null)
})
afterAll(async () => {
  vi.unstubAllEnvs()
  navegador.aparelho = new Map()
  await limpar(servico, ['noticias'])
  await apagarArquivosDeTeste(servico)
  await apagarContas()
  console.log(`\n  portas da foto · respostas conferidas: ${conferidas}\n`)
  expect(await oQueHaNoProjeto(servico)).toEqual(antes)

  vi.resetModules()
  Object.assign((await import('../politicas/matriz')).contagem, contagem)
})

/*
 * Os dois relógios só andam por aqui: a porta do site guarda a foto aberta por 60 segundos (memoria-da-foto.ts), e a
 * resposta diz o que resta deles. Começam em milissegundo inteiro: com fração, 59 segundos às vezes davam um tico a
 * mais na conta, e o segundo que resta virava 0 (change painel-de-eventos, Q12).
 */
let passou = 0
beforeEach(() => {
  passou = 0
  const [data, relogio] = [Date.now(), Math.round(performance.now())]
  vi.spyOn(Date, 'now').mockImplementation(() => data + passou)
  vi.spyOn(performance, 'now').mockImplementation(() => relogio + passou)
})
afterEach(() => {
  vi.mocked(Date.now).mockRestore()
  vi.mocked(performance.now).mockRestore()
})

/** A resposta inteira, ou o endereço para onde a guarda leva. */
async function pedir(porta: Porta, arquivo: string, aparelho: Aparelho) {
  navegador.aparelho = new Map(aparelho)
  conferidas += 1
  try {
    const resposta = await porta.GET(new Request('http://portal.teste/'), {
      params: Promise.resolve({ arquivo }),
    })
    return {
      status: resposta.status,
      cabecalhos: Object.fromEntries(resposta.headers),
      corpo: Buffer.from(await resposta.arrayBuffer()).toString('base64'),
    }
  } catch (erro) {
    const { digest = '' } = erro as { digest?: string }
    if (!digest.startsWith('NEXT_REDIRECT')) throw erro
    return digest.split(';')[2]!
  }
}

const VAZIA = {
  status: 404,
  cabecalhos: { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' },
  corpo: '',
}
const comFoto = (copia: string) => ({
  status: 200,
  cabecalhos: {
    'cache-control': copia,
    'content-type': 'image/webp',
    'x-content-type-options': 'nosniff',
  },
  corpo: webp.toString('base64'),
})

async function noticiaComFoto(situacao: { publicado: boolean; arquivado: boolean }) {
  const arquivo = nomeDeTeste()
  const envio = await servico.storage
    .from(BALDE)
    .upload(arquivo, webp, { contentType: 'image/webp', cacheControl: '0' })
  if (envio.error) throw new Error(`preparacao falhou: ${envio.error.message}`)
  const { data, error } = await servico
    .from('noticias')
    .insert({
      titulo: MARCA,
      categoria: 'liga',
      foto_arquivo: arquivo,
      foto_descricao: 'Uma mancha azul',
      ...situacao,
    })
    .select('id')
    .single()
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  return { id: data.id, arquivo }
}

it.each([
  ['em rascunho', { publicado: false, arquivado: false }, false],
  ['publicada', { publicado: true, arquivado: false }, true],
  ['arquivada', { publicado: false, arquivado: true }, false],
  ['arquivada ainda com a marca de publicada', { publicado: true, arquivado: true }, false],
])('a foto da notícia %s, nas duas portas', async (_nome, situacao, noSite) => {
  const { arquivo } = await noticiaComFoto(situacao)
  expect(await pedir(doSite, arquivo, daDiretoria)).toEqual(
    noSite ? comFoto('public, max-age=60, s-maxage=60') : VAZIA
  )
  expect(await pedir(doPainel, arquivo, daDiretoria)).toEqual(comFoto('private, no-store'))
  expect(await pedir(doPainel, arquivo, semPapel)).toBe('/entrar')
  expect(await pedir(doPainel, arquivo, new Map())).toBe('/entrar')
})

it('a inventada e a malformada: a mesma resposta das que não estão no site', async () => {
  for (const arquivo of [nomeDeTeste(), 'x', `${nomeDeTeste()}.png`]) {
    expect(await pedir(doSite, arquivo, daDiretoria), arquivo).toEqual(VAZIA)
    expect(await pedir(doPainel, arquivo, daDiretoria), arquivo).toEqual(VAZIA)
    expect(await pedir(doPainel, arquivo, new Map()), arquivo).toBe('/entrar')
  }
})

it('a foto do rascunho, aberta antes no painel, não passa a abrir no site', async () => {
  const { arquivo } = await noticiaComFoto({ publicado: false, arquivado: false })
  expect(await pedir(doPainel, arquivo, daDiretoria)).toEqual(comFoto('private, no-store'))
  expect(await pedir(doSite, arquivo, daDiretoria)).toEqual(VAZIA)
})

it('tirada do ar, deixa de abrir no site em até 60 segundos; publicada de novo, volta na hora, sem ninguém a enviar', async () => {
  const { id, arquivo } = await noticiaComFoto({ publicado: true, arquivado: false })
  const aberta = comFoto('public, max-age=60, s-maxage=60')
  for (const [publicado, esperada] of [
    [true, aberta],
    [false, VAZIA],
    [true, aberta],
  ] as const) {
    const { error } = await servico.from('noticias').update({ publicado }).eq('id', id)
    if (error) throw new Error(`preparacao falhou: ${error.message}`)
    if (!publicado) {
      /* A última fração do prazo: ainda a foto guardada, e por 1 segundo só. */
      passou += 59_000
      expect(await pedir(doSite, arquivo, new Map())).toEqual(
        comFoto('public, max-age=1, s-maxage=1')
      )
      passou += 1
    }
    expect(await pedir(doSite, arquivo, new Map())).toEqual(esperada)
    expect(await pedir(doPainel, arquivo, daDiretoria)).toEqual(comFoto('private, no-store'))
  }
})
