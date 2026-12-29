import { QUE_CAI } from '../../playwright.painel.config'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO,
} from '../../src/features/entrada/conteudo'
import {
  acoesDoBuild,
  chamarAcao,
  FORMAS_DE_CHAMAR,
  ENDERECOS_SEM_INTERRUPTOR,
} from '../acoes-do-painel'
import { NOMES } from '../dois-enderecos'
import {
  avisoGeral,
  cookiesDaSessao,
  entrar,
  ENTRADA,
  esperarAVez,
  esperarSemAcesso,
  expect,
  NA_PREVIA,
  PAINEL,
  PASTA_DO_SITE,
  test,
} from './apoio'
import {
  abrirTroca,
  enviarTroca,
  esperarNoCaminho,
  esperarNoPainel,
  PEDIDO,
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

/*
 * CADA AÇÃO PELO ENDEREÇO DO SITE, COM O PAINEL NO AR (change painel-em-subdominio, D3). Mora aqui
 * porque é o intermediário que conta os pedidos ao serviço de contas. A conta, a senha, o código do
 * link e a sessão são de verdade, e o `Origin` é o do próprio nome: se algo deixasse a ação começar,
 * ela aconteceria.
 */
test('cada ação do painel, chamada pelo endereço do site, das duas formas: nenhuma acontece', async ({
  page,
  pedinte,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  await entrar(page, conta)
  const entrou = await cenario.ultimaEntrada(conta)
  const sessao = await page.context().cookies(QUE_CAI.origem + PAINEL)
  const cookie = sessao.map(({ name, value }) => `${name}=${value}`).join('; ')
  const codigo = await cenario.novoCodigo(conta)
  const campos = { email: conta.email, senha: cenario.senhaNova(), codigo }
  const contados = [
    cenario.resumos(conta.email).doEmail,
    cenario.resumos(conta.email, cenario.endereco, 'recuperar').doEmail,
    cenario.resumoDaTroca(),
  ]
  const contar = () => Promise.all(contados.map((resumo) => cenario.tentativas(resumo)))
  const antes = await contar()
  const pedidosAntes = servico.recebidos()

  const acoes = acoesDoBuild(PASTA_DO_SITE)
  const nomes = NOMES.site(String(QUE_CAI.porta))
  const enderecos = [
    '/',
    '/sobre',
    ENTRADA,
    PEDIDO,
    TROCA,
    ...Object.values(NA_PREVIA),
    ...ENDERECOS_SEM_INTERRUPTOR,
  ]
  const frases = [MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO].flatMap((m) => Object.values(m))
  const falhas: string[] = []
  let chamadas = 0
  const todas = nomes.flatMap((host) =>
    acoes.flatMap((acao) =>
      enderecos.flatMap((endereco) =>
        FORMAS_DE_CHAMAR.map((forma) => ({ host, acao, endereco, forma }))
      )
    )
  )
  for (const { host, acao, endereco, forma } of todas) {
    /* Com um defeito, cada chamada demora: dez falhas já dizem qual é. */
    if (falhas.length >= 10) break
    const headers = { host, Origin: `http://${host}`, ...(cookie && { cookie }) }
    const url = QUE_CAI.origemDoSite + endereco
    const resposta = await chamarAcao(pedinte, url, acao, forma, campos, headers)
    const corpo = await resposta.text()
    const onde = `${acao.nome} em ${host}${endereco}, ${forma}`
    chamadas += 1
    for (const nome of ['set-cookie', 'location', 'x-action-redirect'])
      if (nome in resposta.headers()) falhas.push(`${onde}: trouxe ${nome}`)
    if (/"(situacao|erros?|aviso)":/.test(corpo) || frases.some((f) => corpo.includes(f)))
      falhas.push(`${onde}: a ação respondeu`)
  }
  /* O e-mail do link sai depois da resposta: a folga é para um pedido atrasado ser contado. */
  await new Promise((pronto) => setTimeout(pronto, 1000))
  const pedidos = servico.recebidos() - pedidosAntes
  console.log(
    `ações pelo endereço do site: ações ${acoes.length} · nomes ${nomes.length} · endereços ` +
      `${enderecos.length} · formas ${FORMAS_DE_CHAMAR.length} · chamadas ${chamadas} · pedidos ao ` +
      `serviço de contas ${pedidos} · com efeito ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(pedidos, 'pedidos ao serviço de contas').toBe(0)
  expect(chamadas).toBe(todas.length)
  expect(await contar(), 'tentativas contadas').toEqual(antes)
  expect(await cenario.ultimaEntrada(conta), 'a conta entrou').toBe(entrou)
  await page.goto(PAINEL)
  await expect(page.getByText(conta.email), 'a sessão caiu').toBeVisible()

  /* O que daria um falso 0: pelo endereço do painel, a mesma chamada entra, e se conta. */
  const daEntrada = acoes.find(({ nome }) => nome === 'entrar')
  if (!daEntrada) throw new Error('a ação de entrar não está no build')
  const certos = { ...campos, senha: conta.senha }
  for (const [i, forma] of FORMAS_DE_CHAMAR.entries()) {
    const ate = servico.recebidos()
    await esperarAVez()
    const resposta = await chamarAcao(pedinte, QUE_CAI.origem + ENTRADA, daEntrada, forma, certos)
    expect('set-cookie' in resposta.headers(), `a testemunha não entra, ${forma}`).toBe(true)
    expect(servico.recebidos() - ate, `a testemunha ${i + 1} não conta`).toBeGreaterThan(0)
  }
})
