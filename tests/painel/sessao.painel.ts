import type { Page } from '@playwright/test'
import { NO_AR } from '../../playwright.painel.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import {
  cookiesDaSessao,
  entrar,
  esperarAVez,
  ENTRADA,
  esperarSemAcesso,
  expect,
  NA_PREVIA,
  NOME_DO_COOKIE,
  PAINEL,
  test,
} from './apoio'

/*
 * O COOKIE DA SESSÃO, no navegador de verdade, e as 12 horas sem uso (spec entrada-no-painel, "A
 * sessão fica fora do alcance dos scripts e vence sem uso").
 */

const DOZE_HORAS = 12 * 60 * 60
const agora = () => Date.now() / 1000

const lerCookies = async (page: Page) =>
  (await page.context().cookies(NO_AR.origem + PAINEL)).filter(({ name }) =>
    name.startsWith(NOME_DO_COOKIE)
  )

/** Muda a sessão guardada no cookie, sem mudar o token de acesso. */
async function mudarSessao(page: Page, mudanca: Record<string, unknown>) {
  const [cookie, ...outros] = await lerCookies(page)
  if (!cookie || outros.length > 0)
    throw new Error(`cookies da sessão: ${outros.length + 1}, e não 1`)
  const sessao = JSON.parse(
    Buffer.from(cookie.value.slice('base64-'.length), 'base64url').toString()
  )
  const value = `base64-${Buffer.from(JSON.stringify({ ...sessao, ...mudanca })).toString('base64url')}`
  await page.context().addCookies([{ ...cookie, value }])
  return value
}

test('o cookie: nenhum script o lê, só conexão segura, só no painel, e 12 horas', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  const cookies = await lerCookies(page)
  expect(cookies.length, 'cookies da sessão').toBeGreaterThan(0)
  for (const { name, httpOnly, secure, sameSite, path, domain, expires } of cookies) {
    expect(name.replace(/\.\d+$/, '')).toBe(NOME_DO_COOKIE)
    expect(domain, `${name}: vale fora do endereço do painel`).toBe('painel.localhost')
    expect({ httpOnly, secure, sameSite, path }, name).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      /* O `__Host-` exige a raiz. Quem o segura no painel é não ter `Domain` (o ponto no começo). */
      path: '/',
    })
    expect(
      Math.abs(expires - agora() - DOZE_HORAS),
      `${name}: segundos fora das 12 h`
    ).toBeLessThan(60)
  }
  const peloScript = await page.evaluate(() => document.cookie)
  expect(peloScript.includes(NOME_DO_COOKIE), 'um script lê o cookie').toBe(false)
  const guardados = await page.evaluate(() => localStorage.length + sessionStorage.length)
  expect(guardados, 'itens no armazenamento do navegador').toBe(0)
})

test('as páginas públicas não recebem o cookie, e o formulário de outro site também não', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  const comCookie: string[] = []
  let pedidos = 0
  const olhar = async (url: string, acao: () => Promise<unknown>) => {
    const [pedido] = await Promise.all([page.waitForRequest((p) => p.url() === url), acao()])
    const { cookie = '' } = await pedido.allHeaders()
    pedidos += 1
    if (cookie.includes(NOME_DO_COOKIE)) comCookie.push(`${pedido.method()} ${pedido.url()}`)
  }
  /* As do site, no endereço dele e em `www`: o cookie não sai do endereço do painel. */
  const publicas = [NO_AR.origemDoSite, `http://www.localhost:${NO_AR.porta}`].flatMap((origem) =>
    [
      ...PAGINAS_PUBLICAS.map(({ endereco }) => endereco),
      ENTRADA,
      NA_PREVIA.inicio,
      NA_PREVIA.entrada,
    ].map((e) => origem + e)
  )
  for (const url of publicas) await olhar(url, () => page.goto(url))
  expect(comCookie, 'páginas públicas que receberam a sessão').toEqual([])

  /* Outro site, com um formulário que envia para o painel, e um link para o painel. */
  const painel = NO_AR.origem + PAINEL
  await page.route('http://outro-site.example/', (rota) =>
    rota.fulfill({
      contentType: 'text/html',
      body: `<form method="post" action="${painel}"><button>enviar</button></form><a href="${painel}">abrir</a>`,
    })
  )
  await page.goto('http://outro-site.example/')
  await olhar(painel, () => page.getByRole('button').click())
  expect(comCookie, 'o formulário de outro site levou a sessão').toEqual([])

  /* O que daria um falso 0: pelo link, o mesmo cookie vai, e aqui se vê. */
  await page.goto('http://outro-site.example/')
  await olhar(painel, () => page.getByRole('link').click())
  expect(comCookie, 'a testemunha não vê o cookie').toEqual([`GET ${painel}`])
  console.log(`pedidos com o cookie procurado: ${pedidos} · com ele: 1, o da testemunha`)
})

test('cada visita estende as 12 horas, e depois delas é preciso entrar de novo', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  await entrar(page, conta)
  const contexto = page.context()
  const faltando = async (segundos: number) =>
    contexto.addCookies(
      (await lerCookies(page)).map((c) => ({ ...c, expires: agora() + segundos }))
    )

  /* Como se faltasse um minuto: a visita vale, e o prazo volta a ser de 12 horas. */
  await faltando(60)
  await page.goto(PAINEL)
  await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
  for (const { expires } of await lerCookies(page))
    expect(expires - agora(), 'segundos até vencer, depois da visita').toBeGreaterThan(
      DOZE_HORAS - 60
    )

  /* Passadas as 12 horas, o navegador já não tem o cookie. */
  await faltando(1)
  await expect.poll(() => cookiesDaSessao(page), { timeout: 5_000 }).toEqual([])
  await esperarSemAcesso(page, conta)
})

test('o token vencido se renova sozinho, e com a renovação que não vale é preciso entrar de novo', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const vencida = { expires_at: Math.floor(agora()) - 60 }

  await esperarAVez()
  const antes = await mudarSessao(page, vencida)
  await page.goto(PAINEL)
  await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
  const [depois] = await lerCookies(page)
  expect(depois?.value !== antes, 'o token não foi renovado').toBe(true)
  await page.reload()
  await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()

  await esperarAVez()
  await mudarSessao(page, { ...vencida, refresh_token: 'nao-vale' })
  await esperarSemAcesso(page, conta)
})
