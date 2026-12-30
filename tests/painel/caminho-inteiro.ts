/*
 * O CAMINHO INTEIRO DE UMA PESSOA NO PAINEL (change enderecos-do-painel, 4.2; spec publicacao-do-site,
 * "O caminho inteiro" e "Os links do painel na prévia"). Não é teste: usam-no caminho-inteiro.painel.ts,
 * no Chromium, e navegadores.painel.ts, no motor do iPhone.
 *
 * Abre o início sem sessão, passa por cada link das telas, entra, sai, pede o link, lê o e-mail, troca a
 * senha e sai de novo. No caminho, anota cada endereço pedido, cada desvio e cada link escrito.
 */
import type { Page } from '@playwright/test'
import {
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO,
} from '../../src/features/entrada/conteudo'
import {
  abrirMenu,
  botaoDeEntrar,
  campoDaSenha,
  campoDoEmail,
  cookiesDaSessao,
  digitar,
  entrar,
  expect,
  NA_HOSPEDAGEM,
  type Cenario,
} from './apoio'
import { abrirTroca, enviarTroca, esperarLink, esperarNoPainel } from './apoio-da-recuperacao'
import { vigiarEnderecos } from './vigiar-enderecos'

export async function percorrer(
  page: Page,
  cenario: Cenario,
  origem: string,
  comJavaScript: boolean
) {
  const { telas, contagem, naTela, terminar } = vigiarEnderecos(page, origem, comJavaScript)
  const tocar = (name: string) => page.getByRole('link', { name }).click()
  const naEntrada = () =>
    naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  const noPedido = () =>
    naTela(telas.pedido, page.getByRole('heading', { name: TEXTOS_DA_RECUPERACAO.tituloDoPedido }))
  /* No celular, com o menu aberto: é onde estão os links e o "Sair". */
  const noInicio = async () => {
    await expect(page.getByText(TEXTOS_DA_ENTRADA.entrouComo)).toBeVisible()
    await abrirMenu(page)
    await naTela(telas.inicio, page.getByText(TEXTOS_DA_ENTRADA.entrouComo))
  }
  const sair = async () => {
    await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
    await naEntrada()
    expect(await cookiesDaSessao(page, origem), 'cookies depois de sair').toEqual([])
  }

  /* O início sem sessão, e cada link das telas. */
  await page.goto(origem + telas.inicio)
  await naEntrada()
  await tocar(TEXTOS_DA_ENTRADA.esqueci)
  await noPedido()
  await tocar(TEXTOS_DA_RECUPERACAO.voltarParaEntrada)
  await naEntrada()
  await page.goto(origem + telas.troca)
  await naTela(telas.troca, page.getByText(MENSAGENS_DA_RECUPERACAO.linkVencido))
  await tocar(TEXTOS_DA_RECUPERACAO.pedirOutro)
  await noPedido()

  /* Entrar e sair. */
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta, origem)
  await noInicio()
  await sair()

  /* Pedir o link e lê-lo do e-mail. No projeto de teste, nenhum e-mail sai: o código é gerado. */
  await tocar(TEXTOS_DA_ENTRADA.esqueci)
  await noPedido()
  await digitar(campoDoEmail(page), NA_HOSPEDAGEM ? cenario.emailSemConta() : conta.email)
  await botaoDeEntrar(page).click()
  await expect(page.getByText(MENSAGENS_DA_RECUPERACAO.respostaUnica)).toBeVisible()
  await noPedido()
  let codigo: string
  if (NA_HOSPEDAGEM) codigo = await cenario.novoCodigo(conta)
  else {
    const link = await esperarLink(conta.email)
    codigo = cenario.vigiar(link.codigo)
    /* Também na prévia ele leva ao endereço do painel, que é o da configuração (D5). */
    expect(link.destino, 'o link do e-mail').toBe('http://painel.localhost:3000/nova-senha')
  }

  /* Trocar a senha, e sair. */
  await abrirTroca(page, codigo, origem)
  await naTela(telas.troca, campoDaSenha(page))
  await enviarTroca(page, cenario.senhaNova())
  await esperarNoPainel(page, conta, origem)
  await noInicio()
  await sair()

  await terminar(
    'o caminho inteiro',
    `o e-mail ${NA_HOSPEDAGEM ? 'NÃO lido: só no banco local' : 'lido da captura'}`
  )
  expect(contagem.telas).toBe(12)
  /* Os 15 das telas de antes da sessão, e os 3 do menu em cada uma das duas vezes no início. */
  expect(contagem.links).toBe(21)
}
