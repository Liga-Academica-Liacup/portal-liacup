import type { Page } from '@playwright/test'
import { NO_AR } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { acaoDoBuild } from '../acoes-do-painel'
import { abrirComoOficial } from '../pedido-fora-do-navegador'
import {
  entrar,
  ENTRADA,
  expect,
  NOME_DO_COOKIE,
  PAINEL,
  PASTA_DO_SITE,
  test,
  type Conta,
} from './apoio'

/*
 * UM FORMULÁRIO DE OUTRO ENDEREÇO DO MESMO DOMÍNIO QUE ENVIA AO PAINEL, com a sessão aberta (change
 * painel-em-subdominio, D3; spec entrada-no-painel, "Um formulário do site que envia ao painel").
 *
 * Quem recusa é a conferência de origem do Next. O teste roda duas vezes porque só a segunda a prova:
 *
 *   `www.localhost`      o Chromium trata cada nome acabado em `localhost` como outro site, e o cookie
 *                        nem vai no envio;
 *   `www.liacup.com.br`  é o mesmo site que o painel, como em produção, e o cookie vai. Os nomes são
 *                        os oficiais, mas quem responde é o servidor de teste.
 *
 * O formulário é o que o próprio Next escreve para quem não tem JavaScript, com a ação "Sair".
 */
const FRASE = 'página de outro endereço'

async function enviarDe(page: Page, outro: string, painel: string, conta: Conta) {
  const { id } = acaoDoBuild(PASTA_DO_SITE, 'sair')
  await page.route(`${outro}/**`, (rota) =>
    rota.fulfill({
      contentType: 'text/html; charset=utf-8',
      body:
        `<p>${FRASE}</p><form method="post" enctype="multipart/form-data" action="${painel}${PAINEL}">` +
        `<input type="hidden" name="$ACTION_ID_${id}"><button>enviar</button></form>`,
    })
  )
  await page.goto(`${outro}/`)
  await expect(page.getByText(FRASE)).toBeVisible()
  const [pedido] = await Promise.all([
    page.waitForRequest((p) => p.method() === 'POST' && p.url() === painel + PAINEL),
    page.getByRole('button').click(),
  ])
  const resposta = await pedido.response()
  const { cookie = '', origin } = await pedido.allHeaders()
  expect(origin, 'a origem do envio').toBe(outro)
  const status = resposta?.status() ?? 0
  const gravou = 'set-cookie' in ((await resposta?.allHeaders()) ?? {})

  await page.goto(painel + PAINEL)
  await expect(
    page.getByRole('main').getByText(conta.email),
    'a sessão caiu com o envio'
  ).toBeVisible()
  return { status, gravou, levouOCookie: cookie.includes(NOME_DO_COOKIE) }
}

test('um formulário em www.localhost envia "Sair" ao painel: a ação não acontece, e a sessão continua', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const lido = await enviarDe(page, `http://www.localhost:${NO_AR.porta}`, NO_AR.origem, conta)
  console.log(`formulário de www.localhost: ${JSON.stringify(lido)} · a sessão continua`)
  expect(lido.gravou, 'gravou cookie').toBe(false)
})

test('o mesmo em www.liacup.com.br, onde o cookie vai: a ação não acontece, e a sessão continua', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  const painel = 'https://painel.liacup.com.br'
  await abrirComoOficial(page, painel, NO_AR.origemDoSite)
  await entrar(page, conta, painel)
  const lido = await enviarDe(page, 'https://www.liacup.com.br', painel, conta)
  console.log(`formulário de www.liacup.com.br: ${JSON.stringify(lido)} · a sessão continua`)
  expect(lido.levouOCookie, 'sem o cookie, este teste não prova nada').toBe(true)
  expect(lido.gravou, 'gravou cookie').toBe(false)

  /* O que daria um falso verde: tocado no próprio painel, o mesmo botão sai. */
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await expect(page).toHaveURL(`${painel}${ENTRADA}`)
})
