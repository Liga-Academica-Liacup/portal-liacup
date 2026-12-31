import { NO_AR, PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
} from '../../src/features/entrada/conteudo'
import {
  ERROS_DA_FOTO,
  EXPLICACAO_DA_SITUACAO,
  ROTULO_DA_SITUACAO,
} from '../../src/features/noticias/conteudo'
import { lisa, SVG } from '../banco/fotos-geradas'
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
  NOTICIAS,
  test,
} from './apoio'
import {
  campoDaDescricao,
  campoDaFoto,
  erroDe,
  escolher,
  esperarAFoto,
  naPorta,
  porFoto,
} from './apoio-da-foto'
import { abrirTroca, enviarTroca, esperarNoPainel, PEDIDO } from './apoio-da-recuperacao'
import {
  botaoDeSalvar,
  conferirQueNaoHaAviso,
  esperarALista,
  esperarAviso,
  itemDoMenu,
  linhaDe,
  linkDaEdicao,
} from './apoio-das-noticias'
import { percorrerAsNoticias } from './caminho-das-noticias'
import { percorrerOsEventos } from './caminho-dos-eventos'
import { percorrer } from './caminho-inteiro'
import { Medicao } from './medir-tela'
import { conferirNaoUsar } from './nao-usar-esta-foto'
import { boa, DESCRICAO } from './recusas-da-foto'
import { conferirMotivoAVista } from './motivo-a-vista'
import { conferirSalvarAVista, conferirUmControleSo } from './salvar-e-o-controle-da-foto'
import { salvarSemAFuncaoNova } from './sem-a-funcao-nova'
import { conferirSalvarDoEvento, TELAS_DOS_EVENTOS } from './telas-dos-eventos'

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
  await conferirQueNaoHaAviso(page)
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

/*
 * O FORMULÁRIO DA NOTÍCIA NO IPHONE, SEM FOTO, COM ELA E COM UMA RECUSA (change imagem-das-noticias, 4.4). As nove
 * janelas e as outras recusas são medidas no Chromium: telas-da-foto.painel.ts.
 */
test('o formulário sem foto, com a guardada, com a escolhida e com uma recusa: axe, alvos e foco', async ({
  page,
  cenario,
}) => {
  test.slow()
  const medicao = new Medicao(page, 'formulário da foto, WebKit, 390')
  const conta = await cenario.novaConta('editor')
  const foto_arquivo = await cenario.novaFoto(await lisa(800, 500).webp().toBuffer())
  const { id } = await cenario.novaNoticia(conta, { foto_arquivo, foto_descricao: DESCRICAO })
  const medir = async (estado: string) => {
    await medicao.tela(estado)
    await medicao.foco(estado)
  }
  await entrar(page, conta)
  await page.goto(NOTICIA_NOVA)
  await esperarOJavaScript(page.locator('main form'))
  await medir('sem foto')

  await escolher(page, SVG)
  await campoDaDescricao(page).fill(DESCRICAO)
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  expect(await erroDe(campoDaFoto(page))).toBe(ERROS_DA_FOTO['nao-e-foto'])
  await medir('com uma recusa')

  await page.goto(`${NOTICIAS}/${id}`)
  await esperarOJavaScript(page.locator('main form'))
  await esperarAFoto(page.getByRole('main'), naPorta(foto_arquivo), DESCRICAO)
  await medir('com a guardada')
  await porFoto(page, await boa(), DESCRICAO, true)
  await medir('com a escolhida')
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(4)
})

/* A ordem mudou por decisão do Gabriel (31/12/2026 03:01): era a foto depois de "Salvar". */
test('"Salvar" inteiro na primeira tela, em 1280 por 720, e a foto antes dele no teclado e no celular', ({
  page,
  cenario,
}) => conferirSalvarAVista(page, cenario))

test('com um campo recusado, ele e o motivo ficam à vista, no computador e no celular', ({
  page,
  cenario,
}) => {
  test.slow()
  return conferirMotivoAVista(page, cenario)
})

test('"Não usar esta foto": esvazia o campo, apaga o erro, devolve o foco e não mexe na foto guardada', ({
  page,
  cenario,
}) => conferirNaoUsar(page, cenario))

/* Os eventos, nas nove janelas também neste motor (change painel-de-eventos, 4.2). */
for (const [nome, medir] of Object.entries(TELAS_DOS_EVENTOS))
  test(`os eventos, medidos nas nove janelas: ${nome}`, ({ page, cenario }) => {
    test.slow()
    return medir(page, cenario)
  })

test('os eventos: "Salvar" inteiro na primeira tela, em 1280 por 720', ({ page, cenario }) =>
  conferirSalvarDoEvento(page, cenario))

test('num iPhone sem `Promise.withResolvers`: a prévia aparece, e a foto e o texto são salvos', ({
  page,
  cenario,
}) => salvarSemAFuncaoNova(page, cenario))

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
    test('um controle só para a foto, com o nome do arquivo escolhido à vista', ({
      page,
      cenario,
    }) => conferirUmControleSo(page, cenario, javaScriptEnabled))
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
    for (const [nome, { origem }] of [
      ['no endereço do painel', R2_LIGADA],
      ['na prévia', PREVIA_COM_R2],
    ] as const)
      test(`os eventos ${nome}: criar, ver na lista, buscar, filtrar, abrir o arquivado, editar e sair`, async ({
        page,
        cenario,
      }) => {
        test.slow()
        await levarPorFora(page, origem)
        await percorrerOsEventos(page, cenario, origem, javaScriptEnabled)
      })
  })
