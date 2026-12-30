import { NO_AR, PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
} from '../../src/features/entrada/conteudo'
import { EXPLICACAO_DA_SITUACAO, ROTULO_DA_SITUACAO } from '../../src/features/noticias/conteudo'
import { LINK_PARA_A_INICIAL, TITULO_DA_404 } from '../e2e/nao-encontrada'
import { levarPorFora } from '../pedido-fora-do-navegador'
import {
  abrirEntrada,
  abrirMenu,
  botaoDeEntrar,
  campoDaSenha,
  campoDoEmail,
  cookiesDaSessao,
  digitar,
  ENTRADA,
  entrar,
  enviar,
  esperarRecusa,
  esperarOJavaScript,
  expect,
  NOTICIA_NOVA,
  test,
} from './apoio'
import { abrirTroca, enviarTroca, esperarNoPainel, PEDIDO } from './apoio-da-recuperacao'
import {
  botaoDeSalvar,
  esperarALista,
  esperarAviso,
  itemDoMenu,
  linhaDe,
  linkDaEdicao,
} from './apoio-das-noticias'
import { percorrerAsNoticias } from './caminho-das-noticias'
import { percorrer } from './caminho-inteiro'
import { Medicao } from './medir-tela'

/*
 * O MOTOR DO IPHONE, de onde vem a maioria das visitas: o caminho inteiro e as medidas.
 *
 * QUEM LEVA O COOKIE AQUI É O APOIO. O WebKit guarda o cookie `Secure` e não o manda por http (o
 * Chromium manda, na própria máquina), e a suíte não tem https. Então os pedidos ao endereço do painel
 * saem por tests/pedido-fora-do-navegador.ts, que o manda. O cookie em si é provado no Chromium
 * (sessao.painel.ts).
 */
test.beforeEach(({ page }) => levarPorFora(page, NO_AR.origem))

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
  await abrirMenu(page)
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

/* No projeto de teste a lista tem o que lá estiver: no banco local, só o que a suíte pôs. */
test('as notícias: a lista em cartões, o menu aberto, a notícia nova, com erro, e a edição, medidas', async ({
  page,
  cenario,
}) => {
  test.slow()
  const medicao = new Medicao(page, 'notícias, WebKit, 390')
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta, { fonte: 'Comunicação da UnB' })
  await entrar(page, conta)
  await esperarOJavaScript(page.getByRole('button', { name: 'Abrir menu' }))
  await abrirMenu(page)
  await medicao.tela('menu aberto', [], '#menu-do-painel')
  await itemDoMenu(page, 'noticias').click()
  await esperarALista(page)
  await expect(linhaDe(page, noticia.titulo)).toContainText(ROTULO_DA_SITUACAO.rascunho)
  await medicao.tela('lista')
  await linkDaEdicao(page, noticia.titulo).click()
  await expect(page.getByText(EXPLICACAO_DA_SITUACAO.rascunho)).toBeVisible()
  await medicao.tela('edição')
  await page.goto(NOTICIA_NOVA)
  await esperarOJavaScript(page.locator('main form'))
  await medicao.tela('nova')
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  await medicao.tela('com erro')
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(5)
})

test('a página não encontrada do painel, com a tela medida', async ({ page }) => {
  const medicao = new Medicao(page, '404 do painel, WebKit, 390')
  const resposta = await page.goto('/endereco-que-nao-existe')
  expect(resposta?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1, name: TITULO_DA_404 })).toBeVisible()
  await expect(page.getByRole('link')).toHaveCount(1)
  await expect(page.getByRole('link', { name: LINK_PARA_A_INICIAL })).toHaveAttribute('href', '/')
  await medicao.tela('404')
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
})

/* O mesmo do caminho-inteiro.painel.ts. Só no endereço do painel: a prévia é medida no Chromium. */
for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })
    test('o caminho inteiro no endereço do painel, nada com /painel', ({ page, cenario }) =>
      percorrer(page, cenario, NO_AR.origem, javaScriptEnabled))
    /* O das notícias, nos dois endereços, com as páginas da R2 no ar: caminho-das-noticias.painel.ts. */
    for (const [nome, { origem }] of [
      ['no endereço do painel', R2_LIGADA],
      ['na prévia', PREVIA_COM_R2],
    ] as const)
      test(`as notícias ${nome}: criar, ver na lista, cancelar, editar e sair`, async ({
        page,
        cenario,
      }) => {
        /* O WebKit, com a máquina cheia, chega perto do limite de 30 s. */
        test.slow()
        await levarPorFora(page, origem)
        await percorrerAsNoticias(page, cenario, origem, javaScriptEnabled)
      })
  })
