import type { Page } from '@playwright/test'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO,
} from '../../src/features/entrada/conteudo'
import { AVISO_DOS_OUTROS_APARELHOS } from '../../src/lib/utils/painel-publicado'
import {
  botaoDeEntrar,
  campoDaSenha,
  cookiesDaSessao,
  entrar,
  ENTRADA,
  expect,
  PAINEL,
  test,
} from './apoio'
import { abrirTroca, enviarTroca, esperarNoCaminho, PEDIDO, TROCA } from './apoio-da-recuperacao'
import { JANELAS, Medicao } from './medir-tela'

/*
 * OS ACABAMENTOS DAS TELAS DA ENTRADA (change painel-em-subdominio, D8; spec entrada-no-painel, "As
 * telas da entrada dizem cada coisa uma vez e têm saída"). O caminho para a entrada em cada estado da
 * recuperação é conferido junto das medidas, em telas-da-recuperacao.painel.ts.
 */

const { pedirOutro, voltarParaEntrada } = TEXTOS_DA_RECUPERACAO
const { saiuMasOutros, trocouMasOutros } = MENSAGENS_DA_RECUPERACAO
const COM_AVISO = `?aviso=${AVISO_DOS_OUTROS_APARELHOS}`

/** O aviso aparece, fica, é anunciado, e some do endereço sem novo pedido ao servidor. */
async function chegarComAviso(page: Page, tela: string, frase: string) {
  const pedidos: string[] = []
  const olhar = (pedido: { url: () => string }) => pedidos.push(pedido.url())
  await page.goto(tela + COM_AVISO)
  page.on('request', olhar)
  const aviso = page.getByRole('alert').filter({ hasText: frase })
  await expect(aviso).toBeVisible()
  await expect(page, 'o aviso continua no endereço').toHaveURL(tela)
  await page.waitForTimeout(500)
  await expect(aviso, 'o aviso não ficou na tela').toBeVisible()
  page.off('request', olhar)
  expect(
    pedidos.filter((url) => new URL(url).pathname === tela),
    'pedidos a mais'
  ).toEqual([])
}

test('o aviso na entrada: uma vez só, também ao recarregar, voltar e avançar', async ({ page }) => {
  const aviso = page.getByText(saiuMasOutros)
  await chegarComAviso(page, ENTRADA, saiuMasOutros)

  /* Por um link dali, e de volta: o navegador guarda a página como ela chegou. */
  await page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }).click()
  await expect(page).toHaveURL(PEDIDO)
  await page.goBack()
  await expect(page).toHaveURL(ENTRADA)
  await expect(botaoDeEntrar(page)).toBeVisible()
  await expect(aviso, 'ao voltar').toHaveCount(0)
  await page.goForward()
  await expect(page).toHaveURL(PEDIDO)
  await page.goBack()
  await expect(botaoDeEntrar(page)).toBeVisible()
  await expect(aviso, 'ao avançar e voltar').toHaveCount(0)

  /* Um aviso novo aparece: o que não volta é o já mostrado. */
  await chegarComAviso(page, ENTRADA, saiuMasOutros)
  await page.reload()
  await expect(botaoDeEntrar(page)).toBeVisible()
  await expect(aviso, 'ao recarregar').toHaveCount(0)

  /*
   * Saindo por uma troca de documento, e de volta: a página é pedida de novo, e vem sem o aviso.
   *
   * LIMITE: o Playwright abre o Chromium com `--disable-back-forward-cache`. O Chrome e o Edge de
   * uso comum congelam a página ao sair e a devolvem como estava. Quem tira o aviso ali é o
   * `pageshow` do AvisoDaChegada.tsx, provado no teste dele, e não aqui.
   */
  await chegarComAviso(page, ENTRADA, saiuMasOutros)
  await page.goto(PEDIDO)
  await page.goBack()
  await expect(botaoDeEntrar(page)).toBeVisible()
  await expect(page).toHaveURL(ENTRADA)
  await expect(aviso, 'ao voltar de outro documento').toHaveCount(0)
})

test('o aviso no painel: uma vez só, também ao recarregar, voltar e avançar', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  await entrar(page, conta)
  const aviso = page.getByText(trocouMasOutros)
  await chegarComAviso(page, PAINEL, trocouMasOutros)
  await page.reload()
  await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
  await expect(aviso, 'ao recarregar').toHaveCount(0)
  await page.goto(PEDIDO)
  await page.goBack()
  await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
  await expect(aviso, 'ao voltar').toHaveCount(0)
  await page.goForward()
  await expect(page).toHaveURL(PEDIDO)
  await page.goBack()
  await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
  await expect(aviso, 'ao avançar e voltar').toHaveCount(0)
})

test('"Voltar para a entrada" leva à entrada, e mostrá-lo não encerra a sessão aberta', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const antes = await cookiesDaSessao(page)
  const naEntrada: string[] = []
  page.on('request', (pedido) => {
    if (new URL(pedido.url()).pathname === ENTRADA) naEntrada.push(pedido.method())
  })
  const voltar = page.getByRole('link', { name: voltarParaEntrada })
  const telas = [PEDIDO, TROCA, `${TROCA}?codigo=${cenario.codigoInventado()}`]
  for (const tela of telas) {
    await page.goto(tela).catch(() => {
      throw new Error('a tela não abriu (o endereço não é mostrado)')
    })
    await expect(voltar).toBeVisible()
    /* O Next pede antes o que está à vista e o que tem o ponteiro em cima. */
    await voltar.hover()
    await page.waitForTimeout(700)
  }
  expect(naEntrada, 'pedidos antecipados à tela de entrada').toEqual([])
  expect(await cookiesDaSessao(page)).toEqual(antes)
  await page.goto(PAINEL)
  await expect(page.getByRole('main').getByText(conta.email), 'a sessão caiu').toBeVisible()

  /* O que daria um falso 0: tocado, ele leva à entrada, e o pedido se vê. */
  await page.goto(TROCA)
  await voltar.click()
  await expect(page).toHaveURL(ENTRADA)
  await expect(botaoDeEntrar(page)).toBeVisible()
  expect(naEntrada.length, 'a testemunha não vê o pedido').toBeGreaterThan(0)
  console.log(`telas com "Voltar para a entrada" e a sessão aberta: ${telas.length} · caíram 0`)
})

test('nas nove janelas: "sem acesso" na troca, sem o formulário e com o foco em "Pedir outro link"', async ({
  page,
  cenario,
}) => {
  const medicao = new Medicao(page, `troca sem acesso, ${JANELAS.length} janelas`)
  const conta = await cenario.novaConta()
  await abrirTroca(page, await cenario.novoCodigo(conta))
  await enviarTroca(page, cenario.senhaNova())
  await expect(
    page.getByRole('alert').filter({ hasText: MENSAGENS_DA_ENTRADA.semAcesso })
  ).toBeVisible()
  await expect(page.getByRole('link', { name: pedirOutro })).toBeFocused()
  await expect(campoDaSenha(page)).toHaveCount(0)
  await expect(botaoDeEntrar(page)).toHaveCount(0)
  await expect(page.getByRole('link', { name: voltarParaEntrada })).toBeVisible()
  await esperarNoCaminho(page, TROCA, 'saiu da tela da troca')
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`sem acesso em ${janela.width}`)
    await medicao.foco(`sem acesso em ${janela.width}`)
  }
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(JANELAS.length)
})
