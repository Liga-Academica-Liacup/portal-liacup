import { QUE_CAI } from '../../playwright.painel.config'
import {
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO,
} from '../../src/features/entrada/conteudo'
import {
  avisoGeral,
  cookiesDaSessao,
  entrar,
  ENTRADA,
  esperarSemAcesso,
  expect,
  PAINEL,
  test,
} from './apoio'
import {
  abrirTroca,
  enviarTroca,
  esperarNoCaminho,
  esperarNoPainel,
  TROCA,
} from './apoio-da-recuperacao'
import { abrirIntermediario } from './intermediario'

/*
 * O SERVIÇO DE CONTAS CAI NO MEIO (change recuperar-a-senha, 4.1; spec entrada-no-painel, "O serviço
 * de contas não responde ao sair", "O serviço cai no meio" e "Os outros aparelhos não foram
 * encerrados"). Quem cai é o intermediário do servidor `que-cai`, que é um só: por isso estes testes
 * rodam um de cada vez.
 */
test.describe.configure({ mode: 'default' })
test.use({ baseURL: QUE_CAI.origem })

let servico: Awaited<ReturnType<typeof abrirIntermediario>>
test.beforeAll(async () => {
  servico = await abrirIntermediario()
})
test.afterEach(() => servico.barrar(null))
test.afterAll(() => servico.fechar())

const sair = { name: TEXTOS_DA_ENTRADA.sair }

for (const javaScriptEnabled of [true, false])
  test(`"Sair" com o serviço fora, ${javaScriptEnabled ? 'com' : 'sem'} JavaScript: sai deste aparelho e avisa dos outros, que continuam abertos`, async ({
    cenario,
    abrirOutro,
  }) => {
    const conta = await cenario.novaConta('editor')
    const este = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
    const outro = await abrirOutro({ endereco: cenario.novoEndereco() })
    await entrar(este, conta)
    await entrar(outro, conta)

    servico.barrar(/ \/auth\//)
    await este.getByRole('button', sair).click()
    await expect(este.getByText(MENSAGENS_DA_RECUPERACAO.saiuMasOutros)).toBeVisible()
    await esperarNoCaminho(este, ENTRADA, 'não chegou à entrada')
    expect(await cookiesDaSessao(este), 'cookies depois de sair').toEqual([])
    expect(servico.barrados(), 'pedidos ao serviço que caíram').toBeGreaterThan(0)

    /* O aviso diz a verdade: o outro continua dentro. E, com o serviço de volta, sair o alcança. */
    servico.barrar(null)
    await outro.goto(PAINEL)
    await expect(outro.getByText(conta.email)).toBeVisible()
    await entrar(este, conta)
    await este.getByRole('button', sair).click()
    await expect(este).toHaveURL(ENTRADA)
    await esperarSemAcesso(outro, conta)
  })

test('o serviço cai antes de gravar a senha: a tela diz, oferece outro link, e nada muda', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  await abrirTroca(page, await cenario.novoCodigo(conta))
  servico.barrar(/^PUT \/auth\/v1\/user/)
  await enviarTroca(page, cenario.senhaNova())
  await expect(avisoGeral(page)).toContainText(MENSAGENS_DA_RECUPERACAO.trocaIndisponivel)
  await esperarNoCaminho(page, TROCA, 'saiu da tela da troca')
  await expect(page.getByRole('link', { name: TEXTOS_DA_RECUPERACAO.pedirOutro })).toBeVisible()
  expect(await cookiesDaSessao(page), 'cookies depois da falha').toEqual([])
  expect(servico.barrados(), 'pedidos que caíram').toBeGreaterThan(0)
  servico.barrar(null)
  await entrar(page, conta)
})

/* Se o outro aparelho ficou mesmo aberto não se confere: o próprio serviço de contas encerra os outros
   ao mudar a senha, e o aviso só diz que eles podem continuar. */
test('a senha muda, e o fim das outras sessões não se confirma: a pessoa entra, com o aviso', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await abrirTroca(page, await cenario.novoCodigo(conta))
  servico.barrar(/^POST \/auth\/v1\/logout/)
  await enviarTroca(page, cenario.senhaNova())
  await esperarNoPainel(page, conta)
  await expect(page.getByText(MENSAGENS_DA_RECUPERACAO.trocouMasOutros)).toBeVisible()
  expect(servico.barrados(), 'pedidos que caíram').toBeGreaterThan(0)
})
