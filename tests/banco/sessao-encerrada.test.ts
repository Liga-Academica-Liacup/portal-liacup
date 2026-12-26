/*
 * A SESSÃO ENCERRADA TAMBÉM FECHA O BANCO (change recuperar-a-senha, D5-A; Q5 (a), migração 0022).
 *
 * Alguém copiou o token de acesso de um aparelho e fala direto com a API do banco, sem passar pelo
 * portal. A pessoa sai, ou troca a senha pelo link, pelos caminhos do portal, e o token copiado deixa
 * de ler `mensagens` e de gravar em `noticias` na hora, sem esperar o vencimento, que é de 1 hora.
 * As outras tabelas estão em tests/politicas/papel-recusa.test.ts.
 *
 * NENHUM TOKEN VAI A UM `expect`: a falha do teste mostraria o valor.
 */
import { randomBytes, randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { trocarSenhaPeloLink } from '@/lib/supabase/recuperar-senha'
import { criarSessao, encerrarSessoesDaConta } from '@/lib/supabase/sessao'
import { rodarDocker } from '../painel/rodar-docker.mjs'
import { exigir } from '../politicas/ambiente'
import {
  apagarContas,
  clienteComToken,
  clienteDeServico,
  criarConta,
  type Cliente,
} from '../politicas/clientes'
import { linhaMinima, MARCA } from '../politicas/colecoes'
import { linhaMarcada, naoAltera, naoCria, naoLe, permitiu } from '../politicas/matriz'
import { limpar, semear } from '../politicas/preparo'
import { navegador } from './navegador-falso'

vi.mock('next/headers', async () => (await import('./navegador-falso')).cabecalhosDoNext)
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

let servico: Cliente
let mensagem: string
let noticia: string

beforeAll(async () => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  servico = clienteDeServico()
  await limpar(servico, ['noticias', 'mensagens'])
  noticia = (await semear(servico, 'noticias')).rascunho
  const { data, error } = await servico
    .from('mensagens')
    .insert({ nome: MARCA, email: 'contato@example.com', texto: MARCA })
    .select('id')
    .single()
  if (error) throw new Error(`preparação falhou (${error.code})`)
  mensagem = data.id
})
afterAll(async () => {
  vi.unstubAllEnvs()
  await apagarContas()
  await limpar(servico, ['noticias', 'mensagens'])
})

/** O token de acesso que o portal guardou no cookie do aparelho em uso. */
function tokenDoAparelho(): string {
  const partes = [...navegador.aparelho].sort(([a], [b]) => a.localeCompare(b, 'en'))
  const valor = partes.map(([, parte]) => parte).join('')
  const sessao = JSON.parse(Buffer.from(valor.slice('base64-'.length), 'base64url').toString())
  if (typeof sessao.access_token !== 'string') throw new Error('o aparelho não tem sessão')
  return sessao.access_token
}

/** Entra pelo portal num aparelho novo, que passa a ser o que está em uso. */
async function entrar(email: string, senha: string): Promise<void> {
  navegador.aparelho = new Map()
  const { situacao } = await criarSessao(email, senha)
  expect(situacao).toBe('entrou')
}

/** As três operações dão certo: lê a mensagem, cria e altera uma notícia. */
async function abreOBanco(cliente: Cliente, quem: string): Promise<void> {
  const lida = await cliente.from('mensagens').select('id').eq('id', mensagem)
  permitiu(lida, `mensagens: ${quem} lê`)
  expect(lida.data).toHaveLength(1)

  const { linha, achar } = linhaMarcada('noticias', linhaMinima('noticias'))
  permitiu(await cliente.from('noticias').insert(linha as never), `noticias: ${quem} cria`)
  expect((await achar(servico)).data).toHaveLength(1)

  const titulo = `${MARCA} ${randomUUID()}`
  permitiu(
    await cliente.from('noticias').update({ titulo }).eq('id', noticia),
    `noticias: ${quem} altera`
  )
  const { data } = await servico.from('noticias').select('titulo').eq('id', noticia).single()
  expect(data?.titulo).toBe(titulo)
}

/** Sai em todos os aparelhos, pelo "Sair" de outro aparelho, e entra de novo. */
async function sair(email: string, senha: string): Promise<void> {
  await entrar(email, senha)
  expect(await encerrarSessoesDaConta()).toBe(true)
  await entrar(email, senha)
}

/** Troca a senha pelo link, noutro aparelho, que fica com a sessão que a troca abre. */
async function trocarASenha(email: string): Promise<void> {
  const { data, error } = await servico.auth.admin.generateLink({ type: 'recovery', email })
  if (error) throw new Error('não foi possível criar o código de teste')
  navegador.aparelho = new Map()
  const nova = randomBytes(18).toString('base64url')
  expect(await trocarSenhaPeloLink(data.properties.hashed_token, nova)).toEqual({
    situacao: 'trocou',
    outrosEncerrados: true,
  })
}

describe.each([
  ['saiu em todos os aparelhos', 'saiu', sair],
  ['trocou a senha pelo link', 'trocou', trocarASenha],
] as const)('%s, e alguém guardou o token de acesso', (_nome, apelido, encerrar) => {
  let guardado: Cliente
  let novo: Cliente

  beforeAll(async () => {
    const email = `${apelido}.teste@example.com`
    const { senha } = await criarConta(email, 'editor')
    await entrar(email, senha)
    guardado = clienteComToken(tokenDoAparelho())
    await abreOBanco(guardado, 'o token guardado, com a sessão aberta,')
    await encerrar(email, senha)
    novo = clienteComToken(tokenDoAparelho())
  })

  it('o token guardado NÃO lê mensagens', async () => {
    await naoLe(guardado, servico, 'mensagens', [mensagem], `mensagens: ${apelido}, lê`)
  })
  it('o token guardado NÃO cria notícia', async () => {
    const linha = linhaMinima('noticias')
    await naoCria(guardado, servico, 'noticias', linha, `noticias: ${apelido}, cria`)
  })
  it('o token guardado NÃO altera notícia', async () => {
    const mudanca = { titulo: `${MARCA} alterado depois de encerrar` }
    await naoAltera(guardado, servico, 'noticias', noticia, mudanca, `noticias: ${apelido}, altera`)
  })
  it('a sessão nova lê, cria e altera', async () => {
    await abreOBanco(novo, 'a sessão nova')
  })
})

/*
 * DUAS CONDIÇÕES DA FUNÇÃO QUE NENHUM TOKEN DE VERDADE ALCANÇA: a sessão ser daquela conta, e o token
 * dizer qual é. O serviço de contas nunca assina um token assim, e por isso elas se provam por dentro
 * do banco, com o papel da API e as mesmas declarações que ela passaria. Só no banco local, pelo `psql`
 * do contêiner: na hospedagem, o verificador de acesso prova que o corpo da função é o mesmo.
 */
const noBancoLocal = /^http:\/\/(127\.0\.0\.1|localhost):/.test(exigir('SUPABASE_TESTE_URL'))

function abreComAsDeclaracoes(declaracoes: Record<string, unknown>): string {
  const texto = JSON.stringify({ role: 'authenticated', ...declaracoes }).replaceAll("'", "''")
  const { codigo, saida } = rodarDocker(
    [
      ...['exec', '-i', 'supabase_db_portal-liacup', 'psql', '-U', 'postgres', '-d', 'postgres'],
      ...['-w', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1'],
    ],
    `begin;
      set local role authenticated;
      set local request.jwt.claims = '${texto}';
      select coalesce(privado.abre_o_banco()::text, 'nulo');
      rollback;`
  )
  return codigo === 0 ? saida.trim() : 'a consulta falhou'
}

it.runIf(noBancoLocal)(
  'a sessão tem de ser daquela conta, e o token tem de dizer qual é',
  async () => {
    const declaracoesDe = async (nome: string) => {
      const { cliente } = await criarConta(`${nome}.teste@example.com`, 'editor')
      const token = (await cliente.auth.getSession()).data.session?.access_token ?? ''
      const { sub, session_id } = JSON.parse(
        Buffer.from(token.split('.')[1] ?? '', 'base64url').toString()
      ) as { sub: string; session_id: string }
      return { sub, session_id }
    }
    const uma = await declaracoesDe('dona-da-sessao')
    const outra = await declaracoesDe('dona-de-outra')
    const respostas = {
      'a própria sessão': abreComAsDeclaracoes(uma),
      'a sessão de outra conta': abreComAsDeclaracoes({ ...uma, session_id: outra.session_id }),
      'uma sessão que não existe': abreComAsDeclaracoes({ ...uma, session_id: randomUUID() }),
      'a sessão nula': abreComAsDeclaracoes({ ...uma, session_id: null }),
      'sem dizer a sessão': abreComAsDeclaracoes({ sub: uma.sub }),
    }
    expect(respostas).toEqual({
      'a própria sessão': 'true',
      'a sessão de outra conta': 'false',
      'uma sessão que não existe': 'false',
      'a sessão nula': 'false',
      'sem dizer a sessão': 'false',
    })
  }
)
