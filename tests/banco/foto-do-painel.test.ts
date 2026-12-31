/*
 * PÔR, TROCAR E TIRAR A FOTO CONTRA O BANCO E O ARMAZENAMENTO DE VERDADE (change imagem-das-noticias, D5): as
 * ações de criar e de salvar, com a sessão que o portal abre. Cada linha da tabela de falhas do D5 tem um caso,
 * e em cada um se confere a notícia no banco e os arquivos no balde. As regras do banco estão em
 * tests/politicas/foto-das-noticias.test.ts.
 *
 * A FALHA SE PROVOCA NO CAMINHO, em `defeito`: um pedido volta com erro sem sair daqui, ou sai, é feito e a
 * resposta se perde. O resto é de verdade.
 *
 * O TEMPO NÃO SE ESPERA NEM SE FALSIFICA NO ARQUIVO: a limpeza recebe a hora de amanhã. Por isso ela apaga, no
 * balde inteiro, todo arquivo que nenhuma notícia usa. É o que o portal faz um dia depois.
 *
 * O nome sorteado leva o prefixo de teste, para a limpeza achar também o que uma execução interrompida deixou.
 * Como em noticias-do-painel.test.ts, este arquivo carrega módulos só dele e os descarta ao sair.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { exigir } from '../politicas/ambiente'
import {
  apagarArquivosDeTeste,
  BALDE,
  nomeDeTeste,
  nomesNoBalde,
  oQueHaNoProjeto,
} from '../politicas/arquivos'
import {
  apagarContas,
  clienteAnonimo,
  clienteDeServico,
  criarConta,
  type Cliente,
} from '../politicas/clientes'
import { MARCA } from '../politicas/colecoes'
import { contagem } from '../politicas/matriz'
import { limpar } from '../politicas/preparo'
import { comoJpg, dadosEscondidos, fotoComDados, lisa } from './fotos-geradas'

vi.mock('next/headers', async () => {
  const { cabecalhosDoNext } = await import('./navegador-falso')
  const daTela = async () => {
    const cabecalhos = await cabecalhosDoNext.headers()
    cabecalhos.set('origin', 'http://painel.localhost:3000')
    return cabecalhos
  }
  return { ...cabecalhosDoNext, headers: daTela }
})
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: () => {},
  revalidateTag: () => {},
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => {},
}))

const HORA = 60 * 60 * 1000
const DIA_SEGUINTE = 25 * HORA
const DESCRICAO = 'Uma mancha azul, gerada por programa'

let acoes: typeof import('@/features/noticias/acoes')
let camada: typeof import('@/features/noticias/dados')
let apagarFotosSemDono: (typeof import('@/features/noticias/dados-da-foto'))['apagarFotosSemDono']
let estadoDaNoticiaNova: (typeof import('@/features/noticias/regras'))['estadoDaNoticiaNova']
let navegador: (typeof import('./navegador-falso'))['navegador']
let servico: Cliente
let antes: Awaited<ReturnType<typeof oQueHaNoProjeto>>
const registro: string[] = []
let conferidas = 0

/** O que fazer com um pedido no caminho: uma resposta no lugar dele, "perder" a resposta, ou nada. */
type Defeito = (pedido: { metodo: string; caminho: string }) => Response | 'perde' | undefined
let defeito: Defeito = () => undefined

beforeAll(async () => {
  vi.resetModules()
  acoes = await import('@/features/noticias/acoes')
  camada = await import('@/features/noticias/dados')
  ;({ apagarFotosSemDono } = await import('@/features/noticias/dados-da-foto'))
  ;({ estadoDaNoticiaNova } = await import('@/features/noticias/regras'))
  ;({ navegador } = await import('./navegador-falso'))
  const { criarSessao } = await import('@/lib/supabase/sessao')

  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  vi.spyOn(crypto, 'randomUUID').mockImplementation(
    () => nomeDeTeste() as ReturnType<typeof crypto.randomUUID>
  )
  vi.spyOn(console, 'error').mockImplementation((...partes) => {
    registro.push(partes.map(String).join(' '))
  })

  servico = clienteDeServico()
  await limpar(servico, ['noticias'])
  await apagarArquivosDeTeste(servico)
  antes = await oQueHaNoProjeto(servico)
  const conta = await criarConta('foto-do-painel.teste@example.com', 'editor')
  navegador.aparelho = new Map()
  expect((await criarSessao('foto-do-painel.teste@example.com', conta.senha)).situacao).toBe(
    'entrou'
  )

  const deVerdade = fetch
  vi.stubGlobal('fetch', async (alvo: string | URL | Request, opcoes: RequestInit = {}) => {
    const caminho = new URL(alvo instanceof Request ? alvo.url : String(alvo)).pathname
    const feito = defeito({ metodo: opcoes.method ?? 'GET', caminho })
    if (feito instanceof Response) return feito
    const resposta = await deVerdade(alvo, opcoes)
    if (feito !== 'perde') return resposta
    await resposta.text()
    throw new TypeError('a resposta se perdeu')
  })
})
beforeEach(() => {
  registro.length = 0
  defeito = () => undefined
})
afterEach(() => {
  /* Nem o identificador, nem o que o serviço respondeu. */
  expect(registro.join('\n')).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|perdeu|storage|https?:/i)
})
afterAll(async () => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  navegador.aparelho = new Map()
  await limpar(servico, ['noticias'])
  await apagarArquivosDeTeste(servico)
  await apagarContas()
  console.log(`\n  foto do painel · situacoes conferidas no banco e no balde: ${conferidas}\n`)
  expect(await oQueHaNoProjeto(servico)).toEqual(antes)

  vi.resetModules()
  Object.assign((await import('../politicas/matriz')).contagem, contagem)
})

type Campos = Record<string, string | File>
type Estado = Awaited<ReturnType<typeof acoes.criarNoticia>>

/** Envia o formulário. Salvou: o endereço para onde ele leva. Não salvou: o estado que volta à tela. */
async function enviar(acao: 'criarNoticia' | 'salvarNoticia', campos: Campos) {
  const formulario = new FormData()
  const texto = { titulo: `${MARCA} foto`, categoria: 'liga', resumo: 'Resumo' }
  const todos = { ...texto, data_noticia: '2031-06-10', ...campos }
  for (const [nome, valor] of Object.entries(todos)) formulario.set(nome, valor)
  try {
    return await acoes[acao](estadoDaNoticiaNova(''), formulario)
  } catch (erro) {
    const { digest = '' } = erro as { digest?: string }
    if (!digest.startsWith('NEXT_REDIRECT')) throw erro
    return digest.split(';')[2]!
  }
}
const avisoDe = (resultado: Estado | string) =>
  typeof resultado === 'string' ? resultado : resultado.aviso

const foto = async () => comoJpg(await lisa(60, 40).jpeg().toBuffer())
const lerLinha = async (id: string) => {
  const { data, error } = await servico.from('noticias').select('*').eq('id', id).single()
  if (error) throw new Error(`a testemunha não leu (${error.code})`)
  return data
}
/** Os arquivos que não existiam em `velhos`. */
const novosNoBalde = async (velhos: readonly string[]) =>
  (await nomesNoBalde(servico)).filter((nome) => !velhos.includes(nome))
const abre = async (cliente: Cliente, nome: string) =>
  (await cliente.storage.from(BALDE).download(nome)).error === null

/** Uma notícia com foto, criada pela ação, e publicada, que é o caso em que faltar a foto aparece. */
async function comFoto() {
  const resultado = await enviar('criarNoticia', {
    foto: await foto(),
    foto_descricao: DESCRICAO,
    destino: 'revisar-e-publicar',
  })
  const id = /^\/noticias\/([0-9a-f-]{36})\/publicar$/.exec(String(resultado))?.[1]
  if (!id) throw new Error('a preparação não criou a notícia com foto')
  const criada = await lerLinha(id)
  expect(await camada.mudarSituacao('publicar', id, criada.alterado_em)).toMatchObject({ ok: true })
  const linha = await lerLinha(id)
  if (!linha.foto_arquivo) throw new Error('a preparação não guardou a foto')
  return { ...linha, foto_arquivo: linha.foto_arquivo }
}
type ComFoto = Awaited<ReturnType<typeof comFoto>>
const daEdicao = ({ id, alterado_em }: ComFoto) => ({ id, versao: alterado_em })
const trocar = async (linha: ComFoto) =>
  enviar('salvarNoticia', { ...daEdicao(linha), foto: await foto(), foto_descricao: 'Outra' })

/** A foto que a notícia diz ter abre, para a diretoria e, publicada, para quem visita. */
async function aFotoDaNoticiaAbre(id: string): Promise<string> {
  conferidas += 1
  const { foto_arquivo, publicado } = await lerLinha(id)
  if (!foto_arquivo) throw new Error('a notícia está sem foto')
  expect(await abre(servico, foto_arquivo), 'a foto da notícia sumiu').toBe(true)
  expect(await abre(clienteAnonimo(), foto_arquivo)).toBe(publicado)
  return foto_arquivo
}

const recusar = (status: number, code: string) => Response.json({ code, message: 'x' }, { status })
const envioDoArquivo = (caminho: string) => caminho.includes(`/storage/v1/object/${BALDE}/`)

describe('dá certo', () => {
  it('pôr: a foto guardada é a tratada, sem os dados da original, e em rascunho não abre no site', async () => {
    const original = await fotoComDados()
    expect(await dadosEscondidos(original)).toMatchObject({ aparelho: 'Aparelho de teste' })
    const velhos = await nomesNoBalde(servico)
    const campos = { foto: comoJpg(original), foto_descricao: DESCRICAO }
    expect(await enviar('criarNoticia', campos)).toBe('/noticias?aviso=rascunho-salvo')
    const [nome, ...resto] = await novosNoBalde(velhos)
    expect(resto).toEqual([])
    const { data } = await servico
      .from('noticias')
      .select('id, foto_descricao')
      .eq('foto_arquivo', nome!)
      .single()
    expect(data?.foto_descricao).toBe(DESCRICAO)
    expect(await aFotoDaNoticiaAbre(data!.id)).toBe(nome)
    const guardada = await servico.storage.from(BALDE).download(nome!)
    const bytes = Buffer.from(await guardada.data!.arrayBuffer())
    expect((await dadosEscondidos(bytes)).outros).toBe(0)
  })

  it('trocar: outro nome, a nova abre, e a antiga some do balde', async () => {
    const linha = await comFoto()
    expect(await trocar(linha)).toBe('/noticias?aviso=alteracoes-salvas')
    const nova = await aFotoDaNoticiaAbre(linha.id)
    expect(nova).not.toBe(linha.foto_arquivo)
    expect(await nomesNoBalde(servico)).not.toContain(linha.foto_arquivo)
    expect(registro).toEqual([])
  })

  it('tirar: a notícia fica sem as duas, e o arquivo some', async () => {
    const linha = await comFoto()
    expect(await enviar('salvarNoticia', { ...daEdicao(linha), tirar_foto: 'sim' })).toBe(
      '/noticias?aviso=alteracoes-salvas'
    )
    expect(await lerLinha(linha.id)).toMatchObject({ foto_arquivo: null, foto_descricao: null })
    expect(await nomesNoBalde(servico)).not.toContain(linha.foto_arquivo)
  })

  it('só a descrição, e só o título: a foto é a mesma', async () => {
    const linha = await comFoto()
    await enviar('salvarNoticia', { ...daEdicao(linha), foto_descricao: 'Outra' })
    const segunda = await lerLinha(linha.id)
    expect(segunda).toMatchObject({ foto_arquivo: linha.foto_arquivo, foto_descricao: 'Outra' })
    const titulo = `${MARCA} outro`
    await enviar('salvarNoticia', { id: linha.id, versao: segunda.alterado_em, titulo })
    expect(await lerLinha(linha.id)).toMatchObject({ titulo, foto_descricao: 'Outra' })
    expect(await aFotoDaNoticiaAbre(linha.id)).toBe(linha.foto_arquivo)
  })

  it('tirar do ar, arquivar, restaurar e publicar de novo não mexem no arquivo', async () => {
    const { id, foto_arquivo } = await comFoto()
    for (const acao of ['tirar-do-ar', 'arquivar', 'restaurar', 'publicar'] as const) {
      const { alterado_em } = await lerLinha(id)
      expect(await camada.mudarSituacao(acao, id, alterado_em)).toMatchObject({ ok: true })
      expect(await aFotoDaNoticiaAbre(id)).toBe(foto_arquivo)
    }
  })

  it('o identificador da foto de outra notícia no pedido não é usado', async () => {
    const [alheia, linha] = [await comFoto(), await comFoto()]
    const forjado = { foto_arquivo: alheia.foto_arquivo, foto: alheia.foto_arquivo }
    const campos = { ...daEdicao(linha), ...forjado, foto_descricao: 'Outra' }
    expect(await enviar('salvarNoticia', campos)).toBe('/noticias?aviso=alteracoes-salvas')
    expect(await aFotoDaNoticiaAbre(linha.id)).toBe(linha.foto_arquivo)
    expect(await aFotoDaNoticiaAbre(alheia.id)).toBe(alheia.foto_arquivo)
  })
})

describe('o que falha (a tabela do D5)', () => {
  it('o envio: nada muda, nem no banco nem no balde', async () => {
    const linha = await comFoto()
    const velhos = await nomesNoBalde(servico)
    defeito = ({ metodo, caminho }) =>
      metodo === 'POST' && envioDoArquivo(caminho) ? recusar(503, 'x') : undefined
    const estado = await trocar(linha)
    expect(estado).toMatchObject({ aviso: 'recusada', foto: { naoGuardada: true } })
    expect(await lerLinha(linha.id)).toEqual(linha)
    expect(await nomesNoBalde(servico)).toEqual(velhos)
    await aFotoDaNoticiaAbre(linha.id)
    expect(registro).toEqual(['[noticias] foto nao guardada'])
  })

  it('a gravação, porque outra pessoa mudou antes: a nova é apagada, e fica a da outra pessoa', async () => {
    const linha = await comFoto()
    await trocar(linha)
    const daOutra = await lerLinha(linha.id)
    const velhos = await nomesNoBalde(servico)
    expect(avisoDe(await trocar(linha))).toBe('conflito')
    expect(await lerLinha(linha.id)).toEqual(daOutra)
    expect((await nomesNoBalde(servico)).sort()).toEqual(velhos.sort())
    expect(await aFotoDaNoticiaAbre(linha.id)).toBe(daOutra.foto_arquivo)
  })

  /* D14: sem foto nova no pedido, a leitura confere a versão antes de falar da foto. */
  it.each([
    ['tirou a foto', true, DESCRICAO],
    ['pôs uma foto', false, ''],
  ])(
    'outra pessoa %s antes, e o pedido só muda o título: é conflito, e nada muda',
    async (_, tinhaFoto, foto_descricao) => {
      const linha = await comFoto()
      if (!tinhaFoto) await enviar('salvarNoticia', { ...daEdicao(linha), tirar_foto: 'sim' })
      const { alterado_em: versao } = await lerLinha(linha.id)
      const daOutraPessoa: Campos = tinhaFoto
        ? { tirar_foto: 'sim' }
        : { foto: await foto(), foto_descricao: 'Da outra pessoa' }
      expect(await enviar('salvarNoticia', { id: linha.id, versao, ...daOutraPessoa })).toBe(
        '/noticias?aviso=alteracoes-salvas'
      )
      const [daOutra, velhos] = [await lerLinha(linha.id), await nomesNoBalde(servico)]
      expect(daOutra.foto_arquivo === null).toBe(tinhaFoto)

      const pedidos: string[] = []
      defeito = ({ metodo, caminho }) => {
        if (/^\/(rest|storage)\//.test(caminho)) pedidos.push(`${metodo} ${caminho}`)
        return undefined
      }
      const titulo = `${MARCA} só o título`
      const semFotoNova = { foto: new File([], ''), foto_descricao }
      const estado = await enviar('salvarNoticia', { id: linha.id, versao, titulo, ...semFotoNova })
      defeito = () => undefined
      expect(estado).toMatchObject({
        aviso: 'conflito',
        versao,
        valores: { titulo },
        foto: { descricao: foto_descricao, erros: { foto: null, foto_descricao: null } },
      })
      expect(pedidos).toEqual(['GET /rest/v1/noticias'])
      expect(await lerLinha(linha.id)).toEqual(daOutra)
      expect((await nomesNoBalde(servico)).sort()).toEqual(velhos.sort())
    }
  )

  it.each([
    ['recusada', () => recusar(403, '42501')],
    ['invalida', () => recusar(400, '23514')],
  ])('a gravação, %s pelo banco: a nova é apagada, e a antiga fica', async (_, resposta) => {
    const linha = await comFoto()
    const velhos = await nomesNoBalde(servico)
    defeito = ({ metodo }) => (metodo === 'PATCH' ? resposta() : undefined)
    expect(avisoDe(await trocar(linha))).toBe('recusada')
    expect(await lerLinha(linha.id)).toEqual(linha)
    expect((await nomesNoBalde(servico)).sort()).toEqual(velhos.sort())
    await aFotoDaNoticiaAbre(linha.id)
  })

  it('a gravação sem resposta que NÃO aconteceu: ficam as duas, e um dia depois só a antiga, que está em uso', async () => {
    const linha = await comFoto()
    const velhos = await nomesNoBalde(servico)
    defeito = ({ metodo }) => (metodo === 'PATCH' ? recusar(503, 'PGRST002') : undefined)
    expect(avisoDe(await trocar(linha))).toBe('indisponivel')
    defeito = () => undefined
    const [nova, ...resto] = await novosNoBalde(velhos)
    expect(resto).toEqual([])
    expect(await aFotoDaNoticiaAbre(linha.id)).toBe(linha.foto_arquivo)

    await apagarFotosSemDono(Date.now() + 23 * HORA)
    expect(await nomesNoBalde(servico), 'apagou antes das 24 horas').toContain(nova)
    await apagarFotosSemDono(Date.now() + DIA_SEGUINTE)
    expect(await nomesNoBalde(servico)).not.toContain(nova)
    expect(await aFotoDaNoticiaAbre(linha.id)).toBe(linha.foto_arquivo)
  })

  /* Ajuste 2 do gestor. */
  it('a gravação sem resposta que DEU CERTO: ficam as duas, e um dia depois só a nova, que está em uso', async () => {
    const linha = await comFoto()
    defeito = ({ metodo }) => (metodo === 'PATCH' ? 'perde' : undefined)
    expect(avisoDe(await trocar(linha))).toBe('indisponivel')
    defeito = () => undefined
    const nova = await aFotoDaNoticiaAbre(linha.id)
    expect(nova).not.toBe(linha.foto_arquivo)
    expect(await nomesNoBalde(servico)).toContain(linha.foto_arquivo)

    await apagarFotosSemDono(Date.now() + DIA_SEGUINTE)
    expect(await aFotoDaNoticiaAbre(linha.id)).toBe(nova)
    expect(await nomesNoBalde(servico)).not.toContain(linha.foto_arquivo)
  })

  it('criar, com a gravação que deu certo e não respondeu: a foto em uso continua um dia depois', async () => {
    const velhos = await nomesNoBalde(servico)
    defeito = ({ metodo, caminho }) =>
      metodo === 'POST' && caminho === '/rest/v1/noticias' ? 'perde' : undefined
    const campos = { foto: await foto(), foto_descricao: DESCRICAO }
    expect(avisoDe(await enviar('criarNoticia', campos))).toBe('sem-confirmacao')
    defeito = () => undefined
    const [nova] = await novosNoBalde(velhos)
    await apagarFotosSemDono(Date.now() + DIA_SEGUINTE)
    const { data } = await servico.from('noticias').select('id').eq('foto_arquivo', nova!).single()
    expect(await aFotoDaNoticiaAbre(data!.id)).toBe(nova)
  })

  it('apagar a antiga: a troca vale, a antiga sobra sem dono, e a limpeza a leva um dia depois', async () => {
    const linha = await comFoto()
    defeito = ({ metodo }) => (metodo === 'DELETE' ? recusar(503, 'x') : undefined)
    expect(await trocar(linha)).toBe('/noticias?aviso=alteracoes-salvas')
    expect(registro).toEqual(['[noticias] foto nao apagada'])
    defeito = () => undefined
    const nova = await aFotoDaNoticiaAbre(linha.id)
    expect(await nomesNoBalde(servico)).toContain(linha.foto_arquivo)
    await apagarFotosSemDono(Date.now() + DIA_SEGUINTE)
    expect(await nomesNoBalde(servico)).not.toContain(linha.foto_arquivo)
    expect(await aFotoDaNoticiaAbre(linha.id)).toBe(nova)
  })

  it('apagar a nova, depois do conflito: ela sobra sem dono, e a antiga fica', async () => {
    const linha = await comFoto()
    const velhos = await nomesNoBalde(servico)
    defeito = ({ metodo }) => (metodo === 'DELETE' ? recusar(503, 'x') : undefined)
    const versao = '2031-06-10T12:00:00+00:00'
    const campos = { id: linha.id, versao, foto: await foto(), foto_descricao: 'Outra' }
    expect(avisoDe(await enviar('salvarNoticia', campos))).toBe('conflito')
    defeito = () => undefined
    expect(await novosNoBalde(velhos)).toHaveLength(1)
    expect(registro).toContain('[noticias] foto nao apagada')
    expect(await aFotoDaNoticiaAbre(linha.id)).toBe(linha.foto_arquivo)
  })
})

describe('a limpeza, um dia depois', () => {
  const semDono = async (quantos: number) => {
    const nomes = Array.from({ length: quantos }, nomeDeTeste)
    for (const nome of nomes) {
      const { error } = await servico.storage
        .from(BALDE)
        .upload(nome, Buffer.from('x'), { contentType: 'image/webp' })
      if (error) throw new Error('a preparação não guardou o arquivo')
    }
    return nomes
  }

  it('a foto de rascunho, publicada, tirada do ar e arquivada continua, e o sem dono sai', async () => {
    const usos: ComFoto[] = []
    for (const passos of [[], ['tirar-do-ar'], ['arquivar'], ['arquivar', 'restaurar']] as const) {
      const linha = await comFoto()
      for (const acao of passos) {
        const { alterado_em } = await lerLinha(linha.id)
        expect(await camada.mudarSituacao(acao, linha.id, alterado_em)).toMatchObject({ ok: true })
      }
      usos.push(linha)
    }
    const [orfao] = await semDono(1)
    await apagarFotosSemDono(Date.now() + DIA_SEGUINTE)
    const ficaram = await nomesNoBalde(servico)
    expect(ficaram).not.toContain(orfao)
    for (const { id, foto_arquivo } of usos) {
      expect(ficaram).toContain(foto_arquivo)
      await aFotoDaNoticiaAbre(id)
    }
  })

  it('no máximo 20 de cada vez', async () => {
    await apagarFotosSemDono(Date.now() + DIA_SEGUINTE)
    const cheio = (await nomesNoBalde(servico)).length
    await semDono(22)
    await apagarFotosSemDono(Date.now() + DIA_SEGUINTE)
    expect(await nomesNoBalde(servico)).toHaveLength(cheio + 2)
    await apagarFotosSemDono(Date.now() + DIA_SEGUINTE)
    expect(await nomesNoBalde(servico)).toHaveLength(cheio)
    expect(registro).toEqual([])
  })
})
