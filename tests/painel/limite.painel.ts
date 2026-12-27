import type { APIRequestContext } from '@playwright/test'
import { NO_AR } from '../../playwright.painel.config'
import { MENSAGENS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { acaoDoBuild, chamarAcao } from '../acoes-do-painel'
import {
  abrirEntrada,
  CABECALHO_DO_ENDERECO,
  ENTRADA,
  entrar,
  enviar,
  esperarAVez,
  esperarRecusa,
  expect,
  PASTA_DO_SITE,
  test,
} from './apoio'

/*
 * O LIMITE DE TENTATIVAS, visto por quem tenta (spec entrada-no-painel, "As tentativas de entrar
 * têm limite por e-mail e por endereço"). As contas exatas da função estão em
 * tests/politicas/contagem-de-tentativas.test.ts; aqui, que a tela a obedece.
 */

const ACAO = acaoDoBuild(PASTA_DO_SITE, 'entrar')
const { limite, recusada } = MENSAGENS_DA_ENTRADA

/** Tenta direto, sem a tela, e diz qual frase veio. */
async function tentar(request: APIRequestContext, email: string, senha: string, endereco: string) {
  await esperarAVez()
  const resposta = await chamarAcao(
    request,
    NO_AR.origem + ENTRADA,
    ACAO,
    'com JavaScript',
    { email, senha },
    { [CABECALHO_DO_ENDERECO]: endereco }
  )
  const corpo = await resposta.text()
  if (corpo.includes(limite)) return 'limite'
  if (corpo.includes(recusada)) return 'recusada'
  return `outra resposta, ${resposta.status()}`
}

test('a sexta tentativa é recusada mesmo com a senha certa, e de outro endereço a conta entra', async ({
  page,
  cenario,
  abrirOutro,
}) => {
  const conta = await cenario.novaConta('administrador')
  await abrirEntrada(page)
  for (let vez = 1; vez <= 5; vez += 1) {
    await enviar(page, conta.email, `errada-${vez}`)
    await esperarRecusa(page, recusada)
  }
  await enviar(page, conta.email, conta.senha, { consulta: false })
  await esperarRecusa(page, limite)
  expect(await cenario.ultimaEntrada(conta), 'o serviço de contas foi consultado').toBeNull()

  await entrar(await abrirOutro({ endereco: cenario.novoEndereco() }), conta)
  expect(await cenario.ultimaEntrada(conta), 'a testemunha não vê a entrada').not.toBeNull()
})

test('com um e-mail sem conta, a sexta tentativa recebe a mesma resposta', async ({
  request,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const respostas: string[] = []
  for (const email of [conta.email, cenario.emailSemConta()]) {
    await cenario.plantarTentativas(cenario.resumos(email).par, 5)
    respostas.push(await tentar(request, email, conta.senha, cenario.endereco))
  }
  expect(respostas).toEqual(['limite', 'limite'])
})

test('dez tentativas juntas: cinco conferidas, cinco recusadas pelo limite', async ({
  request,
  cenario,
}) => {
  const email = cenario.emailSemConta()
  const respostas = await Promise.all(
    Array.from({ length: 10 }, () => tentar(request, email, 'errada', cenario.endereco))
  )
  expect(respostas.sort()).toEqual([...Array(5).fill('limite'), ...Array(5).fill('recusada')])
  expect(await cenario.tentativas(cenario.resumos(email).par), 'tentativas guardadas').toBe(5)
})

test('vinte do mesmo endereço, e trinta do mesmo e-mail: a seguinte é recusada', async ({
  request,
  cenario,
}) => {
  const [daqui, dali, deLa] = [cenario.endereco, cenario.novoEndereco(), cenario.novoEndereco()]
  const [um, dois] = [cenario.emailSemConta(), cenario.emailSemConta()]

  await cenario.plantarTentativas(cenario.resumos(um, daqui).doEndereco, 19)
  expect(await tentar(request, um, 'x', daqui), 'a vigésima do endereço').toBe('recusada')
  expect(await tentar(request, dois, 'x', daqui), 'a seguinte, com outro e-mail').toBe('limite')

  await cenario.plantarTentativas(cenario.resumos(dois).doEmail, 29)
  expect(await tentar(request, dois, 'x', dali), 'a trigésima do e-mail').toBe('recusada')
  expect(await tentar(request, dois, 'x', deLa), 'a seguinte, de outro endereço').toBe('limite')
})

test('passados 15 minutos, a pessoa entra', async ({ page, cenario }) => {
  const conta = await cenario.novaConta('editor')
  const { par } = cenario.resumos(conta.email)
  await cenario.plantarTentativas(par, 5, 14)
  await abrirEntrada(page)
  await enviar(page, conta.email, conta.senha, { consulta: false })
  await esperarRecusa(page, limite)

  await cenario.envelhecerTentativas(par, 16)
  await entrar(page, conta)
})
