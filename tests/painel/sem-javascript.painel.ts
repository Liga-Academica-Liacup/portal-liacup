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

/* A ENTRADA E A RECUPERAÇÃO SEM JAVASCRIPT (spec entrada-no-painel, "As telas do painel cumprem as medidas"). */

test.use({ javaScriptEnabled: false })

test('sem JavaScript: o erro, a recusa, a entrada e a saída funcionam', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  await abrirEntrada(page)
  await enviar(page, 'sem-arroba', '', { consulta: false })
  await expect(page.getByText(MENSAGENS_DA_ENTRADA.emailInvalido)).toBeVisible()
  await expect(page.getByText(MENSAGENS_DA_ENTRADA.semSenha)).toBeVisible()

  await enviar(page, conta.email, 'errada')
  await esperarRecusa(page, MENSAGENS_DA_ENTRADA.recusada)
  await expect(campoDoEmail(page)).toHaveValue(conta.email)
  await expect(campoDaSenha(page)).toHaveValue('')

  await entrar(page, conta)
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await expect(page).toHaveURL(ENTRADA)
  expect(await cookiesDaSessao(page), 'cookies depois de sair').toEqual([])
})

test('sem JavaScript: pedir o link, errar a senha nova e trocar funcionam, e o olho não existe', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const { respostaUnica, senhaCurta } = MENSAGENS_DA_RECUPERACAO
  await page.goto(PEDIDO)
  await digitar(campoDoEmail(page), 'sem-arroba')
  await botaoDeEntrar(page).click()
  await expect(page.getByText(MENSAGENS_DA_ENTRADA.emailInvalido)).toBeVisible()
  await digitar(campoDoEmail(page), cenario.emailSemConta())
  await botaoDeEntrar(page).click()
  await expect(page.getByText(respostaUnica)).toBeVisible()

  await abrirTroca(page, await cenario.novoCodigo(conta))
  await expect(page.getByRole('button', { name: TEXTOS_DA_ENTRADA.mostrar })).toHaveCount(0)
  await enviarTroca(page, 'curta', { consulta: false })
  await expect(page.getByText(senhaCurta)).toBeVisible()
  await enviarTroca(page, cenario.senhaNova())
  await esperarNoPainel(page, conta)
})
