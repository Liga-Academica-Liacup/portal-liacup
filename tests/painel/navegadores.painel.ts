import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
} from '../../src/features/entrada/conteudo'
import {
  abrirEntrada,
  botaoDeEntrar,
  campoDaSenha,
  campoDoEmail,
  cookiesDaSessao,
  digitar,
  ENTRADA,
  entrar,
  enviar,
  esperarRecusa,
  expect,
  test,
} from './apoio'
import { abrirTroca, enviarTroca, esperarNoPainel, PEDIDO } from './apoio-da-recuperacao'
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

test('pedir o link e trocar a senha, com as telas medidas', async ({ page, cenario }) => {
  const medicao = new Medicao(page, 'recuperação, WebKit, 390')
  const conta = await cenario.novaConta('editor')
  await page.goto(PEDIDO)
  await expect(botaoDeEntrar(page)).toBeVisible()
  await medicao.tela('pedido vazio')
  await digitar(campoDoEmail(page), cenario.emailSemConta())
  await botaoDeEntrar(page).click()
  await expect(page.getByText(MENSAGENS_DA_RECUPERACAO.respostaUnica)).toBeFocused()
  await medicao.tela('resposta')

  await abrirTroca(page, await cenario.novoCodigo(conta))
  await expect(page.getByRole('button', { name: TEXTOS_DA_ENTRADA.mostrar })).toBeVisible()
  await medicao.tela('troca vazia')
  await enviarTroca(page, 'curta', { consulta: false })
  await expect(campoDaSenha(page)).toBeFocused()
  await medicao.tela('erro no campo')
  await enviarTroca(page, cenario.senhaNova())
  await esperarNoPainel(page, conta)
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(4)
})
