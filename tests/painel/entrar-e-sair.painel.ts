import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  cookiesDaSessao,
  entrar,
  ENTRADA,
  esperarOJavaScript,
  esperarSemAcesso,
  expect,
  PAINEL,
  test,
} from './apoio'

/*
 * ENTRAR E SAIR, com contas de verdade (spec entrada-no-painel, "Só conta com papel da diretoria
 * entra no painel" e "Sair encerra a sessão").
 */

for (const papel of ['administrador', 'editor']) {
  test(`${papel} entra e chega ao painel, que mostra o e-mail e "Sair"`, async ({
    page,
    cenario,
  }) => {
    const conta = await cenario.novaConta(papel)
    await entrar(page, conta)
    await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
    await expect(page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair })).toBeVisible()
    expect((await cookiesDaSessao(page)).length, 'cookies da sessão').toBeGreaterThan(0)

    /* Outra visita, com a página recarregada: a sessão continua. */
    await page.goto(PAINEL)
    await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
  })
}

test('sair leva à entrada e apaga o cookie, e voltar pelo navegador não mostra o painel', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await expect(page).toHaveURL(ENTRADA)
  expect(await cookiesDaSessao(page), 'cookies depois de sair').toEqual([])

  await page.goBack()
  await expect(page).toHaveURL(ENTRADA)
  await expect(page.getByText(conta.email)).toHaveCount(0)
  await esperarSemAcesso(page, conta)
})

/* Com o serviço de contas fora, em vez da internet: a-servico-fora.painel.ts. */
test('sair sem internet: a tela diz que ainda não saiu, e com a internet de volta sai', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const botao = page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair })
  /* Sem a internet, um toque antes de o JavaScript assumir mostra a página de erro do navegador: quem
     escreve a frase é ele. A sessão continua do mesmo jeito. */
  await esperarOJavaScript(botao)
  await page.context().setOffline(true)
  await botao.click()
  await expect(
    page.getByRole('alert').filter({ hasText: MENSAGENS_DA_RECUPERACAO.aindaNaoSaiu })
  ).toBeVisible()
  await expect(page).toHaveURL(PAINEL)
  await expect(botao).toBeFocused()
  expect((await cookiesDaSessao(page)).length, 'cookies da sessão').toBeGreaterThan(0)

  await page.context().setOffline(false)
  await botao.click()
  await expect(page).toHaveURL(ENTRADA)
  await esperarSemAcesso(page, conta)
})

test('sair encerra também o outro aparelho, no pedido seguinte dele', async ({
  page,
  cenario,
  abrirOutro,
}) => {
  const conta = await cenario.novaConta('administrador')
  const outroAparelho = await abrirOutro({ endereco: cenario.novoEndereco() })
  await entrar(page, conta)
  await entrar(outroAparelho, conta)

  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await expect(page).toHaveURL(ENTRADA)
  await esperarSemAcesso(outroAparelho, conta)
})
