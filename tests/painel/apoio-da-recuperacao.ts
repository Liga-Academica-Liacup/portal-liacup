/*
 * O APOIO DOS TESTES DA RECUPERAÇÃO DA SENHA (change recuperar-a-senha, 4.1 e 4.2). Não é teste.
 *
 * O ENDEREÇO DA TELA DA TROCA TRAZ O CÓDIGO, e a mensagem do Playwright cita o endereço. Por isso ali
 * se confere só o caminho, e abrir a tela troca a mensagem da falha. O scripts/testar-painel.mjs
 * ainda oculta, em toda linha, o que vier depois de `codigo=`.
 */
import type { Page } from '@playwright/test'
import { NO_AR } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { acaoDoBuild, chamarAcao, type FormaDeChamar } from '../acoes-do-painel'
import { abrirPedinte, type Pedinte, type Resposta } from '../pedido-fora-do-navegador'
import {
  botaoDeEntrar,
  CABECALHO_DO_ENDERECO,
  campoDaSenha,
  digitar,
  ENTRADA,
  esperarAVez,
  expect,
  NA_HOSPEDAGEM,
  PASTA_DO_SITE,
  PEDIDO,
  telasEm,
  test,
  TROCA,
  type Conta,
} from './apoio'
import { rodarDocker } from './rodar-docker.mjs'

export { PEDIDO, TROCA } from './apoio'

/** Um teste que só o banco local permite: o título diz isso, e no projeto de teste ele sai como pulado. */
export const soNoBancoLocal = NA_HOSPEDAGEM ? test.skip : test

/** Espera a página chegar a um caminho. Numa falha, mostra só ele. */
export async function esperarNoCaminho(page: Page, caminho: string, oQue: string) {
  await expect.poll(() => new URL(page.url()).pathname, { message: oQue }).toBe(caminho)
}

export async function abrirTroca(page: Page, codigo: string, origem = '') {
  try {
    await page.goto(`${origem}${telasEm(origem).troca}?codigo=${codigo}`)
  } catch {
    throw new Error('a tela da troca não abriu (o endereço não é mostrado)')
  }
}

/** Abre o link como um robô de e-mail: só o pedido, sem navegador. Devolve o código HTTP. */
export async function abrirComoRobo(codigo: string): Promise<number> {
  try {
    const resposta = await abrirPedinte().get(`${NO_AR.origem}${TROCA}?codigo=${codigo}`)
    return resposta.status()
  } catch {
    throw new Error('o link não respondeu (o endereço não é mostrado)')
  }
}

/** Digita a senha nova e envia. `consulta: false` se o envio não chega ao serviço de contas. */
export async function enviarTroca(page: Page, senha: string, { consulta = true } = {}) {
  await digitar(campoDaSenha(page), senha)
  if (consulta) await esperarAVez('link')
  await botaoDeEntrar(page).click()
}

/** Espera a página do painel, já dentro. */
export async function esperarNoPainel(page: Page, conta: Conta, origem = '') {
  await esperarNoCaminho(page, telasEm(origem).inicio, 'não chegou ao painel')
  /* No endereço do painel, `/` é também o endereço da inicial do site: quem diz qual é, é a página. */
  await expect(
    page.getByText(TEXTOS_DA_ENTRADA.entrouComo),
    'a página não é a do painel'
  ).toBeVisible()
  await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
}

type Chamada = { endereco: string; forma?: FormaDeChamar }

const chamar = (
  pedinte: Pedinte,
  nome: string,
  tela: string,
  campos: Record<string, string>,
  { endereco, forma = 'com JavaScript' }: Chamada
) =>
  chamarAcao(pedinte, NO_AR.origem + tela, acaoDoBuild(PASTA_DO_SITE, nome), forma, campos, {
    [CABECALHO_DO_ENDERECO]: endereco,
  })

/** Tenta entrar direto, sem a tela. `naVez` se quem chama já esperou a vez. */
export async function chamarEntrar(
  pedinte: Pedinte,
  campos: { email: string; senha: string },
  { naVez = false, ...chamada }: Chamada & { naVez?: boolean }
) {
  if (!naVez) await esperarAVez()
  return chamar(pedinte, 'entrar', ENTRADA, campos, chamada)
}

/** Pede o link direto, sem a tela. */
export const chamarPedido = (pedinte: Pedinte, email: string, chamada: Chamada) =>
  chamar(pedinte, 'pedirLink', PEDIDO, { email }, chamada)

/** Envia a senha nova direto, sem a tela, e diz o que aconteceu. */
export async function chamarTroca(
  pedinte: Pedinte,
  campos: { codigo?: string; senha?: string },
  { consulta = true, ...chamada }: Chamada & { consulta?: boolean }
) {
  if (consulta) await esperarAVez('link')
  const resposta = await chamar(pedinte, 'trocarSenha', TROCA, campos, chamada)
  return { resposta, ...(await lerTroca(resposta)) }
}

async function lerTroca(resposta: Resposta) {
  const corpo = await resposta.text()
  const destino = resposta.headers()['x-action-redirect'] ?? resposta.headers()['location']
  const [, situacao = 'outra', erro = 'null'] =
    /"situacao":"([a-z-]+)","erro":(null|"[^"]*")/.exec(corpo) ?? []
  return {
    corpo,
    situacao: destino ? `foi para ${destino.split(/[;?]/)[0]}` : situacao,
    erro: JSON.parse(erro) as string | null,
    gravouCookie: 'set-cookie' in resposta.headers(),
  }
}

/* DAQUI PARA BAIXO, SÓ NO BANCO LOCAL. */

const CAIXA = 'http://127.0.0.1:24324/api/v1'

const NAO_PROVADO = 'O ENVIO DO E-MAIL NÃO FOI PROVADO'

async function lerDaCaptura<T>(caminho: string): Promise<T> {
  const resposta = await fetch(CAIXA + caminho).catch(() => null)
  if (!resposta?.ok) throw new Error(`${NAO_PROVADO}: a captura não respondeu`)
  return (await resposta.json()) as T
}

/** Quantos e-mails a captura guardou para um endereço, e o texto do mais novo. */
export async function lerCaixa(email: string) {
  const { messages } = await lerDaCaptura<{ messages: { ID: string; Subject: string }[] }>(
    `/search?query=${encodeURIComponent(`to:"${email}"`)}`
  )
  const [nova] = messages
  if (!nova) return { quantos: 0, assunto: '', html: '' }
  const { HTML } = await lerDaCaptura<{ HTML: string }>(`/message/${nova.ID}`)
  return { quantos: messages.length, assunto: nova.Subject, html: HTML }
}

/** Espera o e-mail chegar e devolve para onde o link dele aponta, sem o código, e o código. */
export async function esperarLink(email: string) {
  await expect
    .poll(async () => (await lerCaixa(email)).quantos, {
      message: `${NAO_PROVADO}: a captura tinha de ter 1 e-mail para a conta, dentro do prazo`,
    })
    .toBe(1)
  const { html, assunto } = await lerCaixa(email)
  const [, endereco = ''] = /href="([^"]+)"/.exec(html) ?? []
  if (!URL.canParse(endereco))
    throw new Error(`${NAO_PROVADO}: o e-mail capturado não traz um link (não mostrado)`)
  const { origin, pathname, searchParams } = new URL(endereco)
  return { assunto, destino: origin + pathname, codigo: searchParams.get('codigo') ?? '' }
}

/** Faz o pedido do link de uma conta ter acontecido há tantos minutos. */
export function envelhecerPedido({ id }: Conta, minutos: number) {
  if (NA_HOSPEDAGEM || !/^[0-9a-f-]{36}$/.test(id)) throw new Error('só no banco local')
  const psql = [
    'psql',
    '-h',
    '127.0.0.1',
    '-U',
    'postgres',
    '-d',
    'postgres',
    '-w',
    '-q',
    '-A',
    '-t',
  ]
  const sql = `with mudou as (update auth.users set recovery_sent_at = now() - interval '${minutos} minutes'
    where id = '${id}' and recovery_sent_at is not null returning 1) select count(*) from mudou;`
  const { codigo, saida } = rodarDocker(
    ['exec', '-i', '-e', 'PGPASSWORD=postgres', 'supabase_db_portal-liacup', ...psql],
    sql
  )
  if (codigo !== 0 || saida.trim() !== '1')
    throw new Error(`a preparação do teste falhou: envelhecer o pedido (código ${codigo})`)
}
