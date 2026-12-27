/*
 * A TROCA DA SENHA CONTRA O SERVIÇO DE CONTAS DE VERDADE (change recuperar-a-senha, D5): cada linha
 * do quadro que não depende de o serviço cair. O falso dos testes de unidade responde o que se supõe;
 * aqui se vê o que ele responde de fato.
 *
 * O código nasce pela administração, sem mandar e-mail: no projeto de teste, o envio não se prova.
 * As contas nascem e morrem aqui, com senha sorteada. O `cookies()` do Next é imitado.
 */
import { createHash, randomBytes } from 'node:crypto'
import { afterAll, afterEach, beforeEach, expect, it, vi } from 'vitest'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { trocarSenhaPeloLink } from '@/lib/supabase/recuperar-senha'
import { criarSessao } from '@/lib/supabase/sessao'
import { codigoTemForma } from '@/features/entrada/regras'
import { exigir } from '../politicas/ambiente'
import { clienteDeServico } from '../politicas/clientes'
import { navegador } from './navegador-falso'

let registro: string[]

vi.mock('next/headers', async () => (await import('./navegador-falso')).cabecalhosDoNext)
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

const admin = () => clienteDeServico().auth.admin
const sortear = () => randomBytes(18).toString('base64url')
const criadas: string[] = []
let recusas = 0

/** Quantos números tem o código de que o link é calculado: 10, o máximo do serviço de contas. */
const NUMEROS_DO_CODIGO = 10
const noBancoLocal = () => /^http:\/\/(127\.0\.0\.1|localhost):/.test(exigir('SUPABASE_TESTE_URL'))

async function novaConta(papel?: string) {
  const email = `painel.${randomBytes(6).toString('hex')}@example.com`
  const senha = sortear()
  const { data, error } = await admin().createUser({
    email,
    password: senha,
    email_confirm: true,
    app_metadata: papel ? { papel } : {},
  })
  if (error) throw new Error('não foi possível criar a conta de teste')
  criadas.push(data.user.id)
  return { id: data.user.id, email, senha }
}

/** O código que iria no e-mail. */
async function novoCodigo(email: string): Promise<string> {
  const { data, error } = await admin().generateLink({ type: 'recovery', email })
  if (error) throw new Error('não foi possível criar o código de teste')
  return data.properties.hashed_token
}

/** Entra num aparelho novo, sem mexer neste, e devolve os cookies dele. */
async function outroAparelho(email: string, senha: string) {
  const este = navegador.aparelho
  navegador.aparelho = new Map()
  const { situacao } = await criarSessao(email, senha)
  const dele = navegador.aparelho
  navegador.aparelho = este
  return { situacao, dele }
}

/** Se aquele aparelho ainda abre o painel. */
async function abreOPainel(cookies: Map<string, string>) {
  const este = navegador.aparelho
  navegador.aparelho = cookies
  try {
    await exigirPapelDaDiretoria()
    return true
  } catch (erro) {
    if (!String((erro as { digest?: string }).digest).includes(';/painel/entrar;')) throw erro
    return false
  } finally {
    navegador.aparelho = este
  }
}

async function mudar(pedido: PromiseLike<{ error: unknown }>) {
  expect((await pedido).error).toBeNull()
}

beforeEach(() => {
  navegador.aparelho = new Map()
  registro = []
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  vi.spyOn(console, 'error').mockImplementation((...partes) => {
    registro.push(partes.map(String).join(' '))
  })
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})
afterAll(async () => {
  for (const id of criadas) await admin().deleteUser(id)
  let sobraram = 0
  for (const id of criadas) if ((await admin().getUserById(id)).data.user) sobraram += 1
  process.stdout.write(
    `Troca da senha no banco: ${criadas.length} contas criadas, ${sobraram} sobraram, ` +
      `${recusas} trocas recusadas\n`
  )
  expect(sobraram).toBe(0)
})

it('troca, encerra o outro aparelho, abre este, e só a senha nova entra', async () => {
  const conta = await novaConta('editor')
  const { dele } = await outroAparelho(conta.email, conta.senha)
  expect(await abreOPainel(dele)).toBe(true)
  const codigo = await novoCodigo(conta.email)
  expect(codigoTemForma(codigo)).toBe(true)

  const nova = sortear()
  expect(await trocarSenhaPeloLink(codigo, nova)).toEqual({
    situacao: 'trocou',
    outrosEncerrados: true,
  })
  expect(await abreOPainel(navegador.aparelho)).toBe(true)
  expect(await abreOPainel(dele)).toBe(false)
  expect((await outroAparelho(conta.email, conta.senha)).situacao).toBe('recusada')
  expect((await outroAparelho(conta.email, nova)).situacao).toBe('entrou')

  /* O mesmo código, de novo: não vale, e a senha continua a primeira. */
  expect(await trocarSenhaPeloLink(codigo, sortear())).toEqual({ situacao: 'vencido' })
  recusas += 1
  expect((await outroAparelho(conta.email, nova)).situacao).toBe('entrou')
  expect(registro).toEqual([])
})

it('a senha de sempre: o mesmo resultado, e o outro aparelho sai', async () => {
  const conta = await novaConta('administrador')
  const { dele } = await outroAparelho(conta.email, conta.senha)
  const codigo = await novoCodigo(conta.email)
  expect(await trocarSenhaPeloLink(codigo, conta.senha)).toEqual({
    situacao: 'trocou',
    outrosEncerrados: true,
  })
  expect(await abreOPainel(navegador.aparelho)).toBe(true)
  expect(await abreOPainel(dele)).toBe(false)
})

it('inventado, trocado por um mais novo, de conta banida e de apagada: a mesma resposta', async () => {
  const [pedeDuasVezes, banida, apagada] = [
    await novaConta('editor'),
    await novaConta('editor'),
    await novaConta('editor'),
  ]
  const codigos = [randomBytes(28).toString('hex')]
  for (const { email } of [pedeDuasVezes, banida, apagada]) codigos.push(await novoCodigo(email))
  await novoCodigo(pedeDuasVezes.email)
  await mudar(admin().updateUserById(banida.id, { ban_duration: '24h' }))
  await mudar(admin().deleteUser(apagada.id, true))
  for (const codigo of codigos) {
    expect(await trocarSenhaPeloLink(codigo, sortear())).toEqual({ situacao: 'vencido' })
    recusas += 1
  }
  expect(navegador.aparelho.size).toBe(0)
  await mudar(admin().updateUserById(banida.id, { ban_duration: 'none' }))
  expect((await outroAparelho(banida.email, banida.senha)).situacao).toBe('entrou')
  expect(registro).toEqual([])
})

it.each([undefined, 'colaborador'])('papel %s: a senha não muda, e nada se abre', async (papel) => {
  const conta = await novaConta(papel)
  const nova = sortear()
  expect(await trocarSenhaPeloLink(await novoCodigo(conta.email), nova)).toEqual({
    situacao: 'sem-acesso',
  })
  recusas += 1
  expect(navegador.aparelho.size).toBe(0)
  /* `sem-acesso` é de quem acertou a senha: a antiga vale, e a nova não. */
  expect((await outroAparelho(conta.email, conta.senha)).situacao).toBe('sem-acesso')
  expect((await outroAparelho(conta.email, nova)).situacao).toBe('recusada')
  expect(registro).toEqual([])
})

/*
 * O link é calculado do e-mail e de um código de números: quem sabe o e-mail só não o adivinha se o
 * código for grande. No banco local, o tamanho vem do config.toml, e errado é vermelho. No projeto de
 * teste, ele é do painel, que só o Gabriel muda: a saída diz quantos números encontrou.
 *
 * Só se comparam tamanhos e sim ou não: nem na falha aparece o código, o link ou o e-mail.
 */
it('o código do link tem 10 números, e o link é calculado dele e do e-mail', async () => {
  const { email } = await novaConta('editor')
  const { data, error } = await admin().generateLink({ type: 'recovery', email })
  if (error) throw new Error('não foi possível criar o código de teste')
  const { email_otp: codigo, hashed_token: link } = data.properties
  expect(/^[0-9]+$/.test(codigo), 'o código é só de números').toBe(true)
  const calculado = createHash('sha224').update(`${email}${codigo}`).digest('hex')
  expect(calculado === link, 'o link é o sha224 do e-mail e do código').toBe(true)

  const falta =
    codigo.length === NUMEROS_DO_CODIGO
      ? ''
      : `; FALTAM OS ${NUMEROS_DO_CODIGO}, escolhidos no ${noBancoLocal() ? 'config.toml' : 'painel do projeto'}`
  process.stdout.write(`Código do link da troca: ${codigo.length} números${falta}\n`)
  if (noBancoLocal()) expect(codigo.length).toBe(NUMEROS_DO_CODIGO)
})
