import { MENSAGENS_DA_ENTRADA, TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  abrirEntrada,
  cookiesDaSessao,
  ENTRADA,
  entrar,
  enviar,
  esperarRecusa,
  expect,
  test,
} from './apoio'
import { Medicao } from './medir-tela'

/*
 * O MOTOR DO IPHONE, de onde vem a maioria das visitas: o caminho inteiro e as medidas.
 *
 * QUEM LEVA O COOKIE AQUI É O PLAYWRIGHT. O WebKit guarda o cookie `Secure` e não o manda por http,
 * nem em localhost (o Chromium manda), e a suíte não tem https. Então os pedidos do painel passam
 * pelo Playwright, que o manda. O cookie em si é provado no Chromium (sessao.painel.ts).
 */
test.beforeEach(({ page }) =>
  page.route('**/painel**', async (rota) =>
    rota.fulfill({ response: await rota.fetch({ maxRedirects: 0 }) })
  )
)

test('errar, entrar e sair, com as telas medidas', async ({ page, cenario }) => {
  const medicao = new Medicao(page, 'WebKit, 390')
  const conta = await cenario.novaConta('administrador')
  await abrirEntrada(page)
  await medicao.tela('entrada vazia')
  await enviar(page, conta.email, 'errada')
  await esperarRecusa(page, MENSAGENS_DA_ENTRADA.recusada)
  await medicao.tela('recusada')
  await entrar(page, conta)
  await medicao.tela('painel')
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await expect(page).toHaveURL(ENTRADA)
  expect(await cookiesDaSessao(page), 'cookies depois de sair').toEqual([])
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
})
