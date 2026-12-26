import { MENSAGENS_DA_ENTRADA, TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  abrirEntrada,
  campoDaSenha,
  campoDoEmail,
  cookiesDaSessao,
  ENTRADA,
  entrar,
  enviar,
  esperarRecusa,
  expect,
  test,
} from './apoio'

/* A ENTRADA SEM JAVASCRIPT (spec entrada-no-painel, "As telas do painel cumprem as medidas"). */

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
