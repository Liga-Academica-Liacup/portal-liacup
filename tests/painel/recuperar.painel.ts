import { randomBytes } from 'node:crypto'
import type { Page } from '@playwright/test'
import { NO_AR } from '../../playwright.painel.config'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO,
} from '../../src/features/entrada/conteudo'
import type { Pedinte } from '../pedido-fora-do-navegador'
import {
  abrirEntrada,
  botaoDeEntrar,
  campoDoEmail,
  cookiesDaSessao,
  digitar,
  entrar,
  ENTRADA,
  enviar,
  esperarRecusa,
  esperarSemAcesso,
  expect,
  NA_HOSPEDAGEM,
  test,
  type Cenario,
  type Conta,
} from './apoio'
import {
  abrirComoRobo,
  abrirTroca,
  chamarPedido,
  chamarTroca,
  envelhecerPedido,
  enviarTroca,
  esperarLink,
  esperarNoCaminho,
  esperarNoPainel,
  lerCaixa,
  PEDIDO,
  soNoBancoLocal,
  TROCA,
} from './apoio-da-recuperacao'

/*
 * A RECUPERAÇÃO DA SENHA, com contas de verdade (change recuperar-a-senha, 4.1; spec
 * entrada-no-painel).
 *
 * O ENVIO DO E-MAIL SÓ SE PROVA NO BANCO LOCAL, que captura o que seria mandado. No projeto de teste,
 * o mesmo caminho começa num link gerado pela administração, e a saída o diz. Ali, nenhum link se pede
 * para e-mail com conta: a conferência está no Cenario.encerrar, em apoio.ts.
 */

const { linkVencido, respostaUnica } = MENSAGENS_DA_RECUPERACAO

/** O pedido, pela tela, desde "Esqueci minha senha". */
async function pedirPelaTela(page: Page, email: string) {
  await abrirEntrada(page)
  await page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }).click()
  await expect(page).toHaveURL(PEDIDO)
  await digitar(campoDoEmail(page), email)
  await botaoDeEntrar(page).click()
  await expect(page.getByText(respostaUnica)).toBeFocused()
}

/** Pede o link e o lê do e-mail capturado. No projeto de teste, só o gera. */
async function conseguirLink(page: Page, cenario: Cenario, conta: Conta) {
  if (NA_HOSPEDAGEM) {
    console.log(
      'SÓ NO BANCO LOCAL, não provado aqui: o e-mail mandado e lido da caixa. ' +
        'O link deste teste foi gerado pela administração.'
    )
    return cenario.novoCodigo(conta)
  }
  const semConta = cenario.emailSemConta()
  await pedirPelaTela(page, semConta)
  await pedirPelaTela(page, conta.email)
  const { codigo, destino, assunto } = await esperarLink(conta.email)
  cenario.vigiar(codigo)
  /* O endereço é o da configuração do banco local, e não o deste servidor: só a origem se troca. */
  expect(destino).toBe(`http://painel.localhost:3000${TROCA}`)
  expect(assunto).toBe('Troca de senha do painel LIACUP')
  /* O e-mail da conta, pedido depois, já chegou: o de quem não tem conta não vem mais. */
  expect((await lerCaixa(semConta)).quantos, 'e-mails a quem não tem conta').toBe(0)
  console.log('link lido do e-mail capturado: 1 e-mail à conta, 0 ao endereço sem conta')
  return codigo
}

test('do pedido ao painel: o link aberto não se gasta, troca a senha uma vez, e o outro aparelho sai', async ({
  page,
  cenario,
  abrirOutro,
}) => {
  const conta = await cenario.novaConta('editor')
  const outroAparelho = await abrirOutro({ endereco: cenario.novoEndereco() })
  await entrar(outroAparelho, conta)
  const codigo = await conseguirLink(page, cenario, conta)
  const nova = { ...conta, senha: cenario.senhaNova() }

  for (const vez of [1, 2]) expect(await abrirComoRobo(codigo), `robô, ${vez}`).toBe(200)
  await abrirTroca(page, codigo)
  await abrirTroca(page, codigo)
  await enviarTroca(page, nova.senha)
  await esperarNoPainel(page, conta)
  await esperarSemAcesso(outroAparelho, conta)

  /* O mesmo link, em outro aparelho: a frase, o caminho para pedir outro, e a senha não muda. */
  await abrirTroca(outroAparelho, codigo)
  await enviarTroca(outroAparelho, cenario.senhaNova())
  await expect(outroAparelho.getByRole('alert').filter({ hasText: linkVencido })).toBeVisible()
  await expect(
    outroAparelho.getByRole('link', { name: TEXTOS_DA_RECUPERACAO.pedirOutro })
  ).toBeFocused()
  expect(await cookiesDaSessao(outroAparelho), 'cookies depois do link usado').toEqual([])

  await abrirEntrada(outroAparelho)
  await enviar(outroAparelho, conta.email, conta.senha)
  await esperarRecusa(outroAparelho, MENSAGENS_DA_ENTRADA.recusada)
  await entrar(outroAparelho, nova)
})

/* Ao mudar a senha, o próprio serviço de contas encerra as outras sessões. Com a mesma, não: aqui, quem
   as encerra é só o site. */
test('a senha nova igual à antiga: a pessoa entra, e o outro aparelho sai do mesmo jeito', async ({
  page,
  cenario,
  abrirOutro,
}) => {
  const conta = await cenario.novaConta('administrador')
  const outroAparelho = await abrirOutro({ endereco: cenario.novoEndereco() })
  await entrar(outroAparelho, conta)
  await abrirTroca(page, await cenario.novoCodigo(conta))
  await enviarTroca(page, conta.senha)
  await esperarNoPainel(page, conta)
  await esperarSemAcesso(outroAparelho, conta)
})

soNoBancoLocal(
  'SÓ NO BANCO LOCAL: o link de 61 minutos não vale, e o de 59 vale',
  async ({ page, cenario }) => {
    const conta = await cenario.novaConta('administrador')
    for (const [minutos, vale] of [
      [61, false],
      [59, true],
    ] as const) {
      const codigo = await cenario.novoCodigo(conta)
      envelhecerPedido(conta, minutos)
      await abrirTroca(page, codigo)
      await enviarTroca(page, cenario.senhaNova())
      if (vale) await esperarNoPainel(page, conta)
      else {
        await expect(page.getByRole('alert').filter({ hasText: linkVencido })).toBeVisible()
        expect(await cookiesDaSessao(page), 'cookies depois do link vencido').toEqual([])
        expect(await cenario.ultimaEntrada(conta), 'o link vencido abriu uma sessão').toBeNull()
      }
    }
  }
)

test('usado, inventado, de conta banida e de apagada: a mesma resposta', async ({
  pedinte,
  cenario,
}) => {
  const { endereco } = cenario
  const [usada, banida, apagada] = await Promise.all([
    cenario.novaConta('editor'),
    cenario.novaConta('editor'),
    cenario.novaConta('administrador'),
  ])
  const casos = [
    { caso: 'inventado', codigo: cenario.codigoInventado() },
    { caso: 'usado', codigo: await cenario.novoCodigo(usada) },
    { caso: 'de conta banida', codigo: await cenario.novoCodigo(banida) },
    { caso: 'de conta apagada', codigo: await cenario.novoCodigo(apagada) },
  ]
  await Promise.all([cenario.banir(banida), cenario.apagar(apagada)])
  const usado = casos[1]?.codigo
  const primeira = await chamarTroca(
    pedinte,
    { codigo: usado, senha: cenario.senhaNova() },
    { endereco }
  )
  expect(primeira.situacao, 'a testemunha não troca').toBe('foi para /painel')

  const respostas = []
  for (const { caso, codigo } of casos) {
    const r = await chamarTroca(pedinte, { codigo, senha: cenario.senhaNova() }, { endereco })
    expect(r.situacao, caso).toBe('vencido')
    expect(r.gravouCookie, `${caso}: gravou cookie`).toBe(false)
    expect(r.corpo.includes(codigo), `${caso}: o código na resposta`).toBe(false)
    const corpo = r.corpo.replace(/nonce(-|=\\?"|\\?":\\?")[\w+/=-]+/g, 'nonce')
    respostas.push({ caso, texto: `${r.resposta.status()}\n${corpo}` })
  }
  const [modelo, ...outras] = respostas
  for (const { caso, texto } of outras)
    expect(texto === modelo?.texto, `o link ${caso} responde diferente do inventado`).toBe(true)
  console.log(`links que não valem: ${casos.length} · respostas iguais: ${respostas.length}`)
})

for (const papel of [undefined, 'colaborador'])
  test(`link de conta ${papel ? `com o papel "${papel}"` : 'sem papel'}: sem acesso, a senha não muda, e nenhuma sessão fica`, async ({
    page,
    cenario,
  }) => {
    const conta = await cenario.novaConta(papel)
    const nova = cenario.senhaNova()
    await abrirTroca(page, await cenario.novoCodigo(conta))
    await enviarTroca(page, nova)
    await expect(
      page.getByRole('alert').filter({ hasText: MENSAGENS_DA_ENTRADA.semAcesso })
    ).toBeVisible()
    /* Outra senha com o mesmo link não resolveria: sai o formulário (painel-em-subdominio, D8). */
    await expect(page.getByRole('link', { name: TEXTOS_DA_RECUPERACAO.pedirOutro })).toBeFocused()
    await expect(botaoDeEntrar(page)).toHaveCount(0)
    await esperarSemAcesso(page, conta)

    /* "Sem acesso" é de quem acertou a senha: a antiga vale, e a nova não. */
    await enviar(page, conta.email, conta.senha)
    await esperarRecusa(page, MENSAGENS_DA_ENTRADA.semAcesso)
    await enviar(page, conta.email, nova)
    await esperarRecusa(page, MENSAGENS_DA_ENTRADA.recusada)
  })

test('senha curta ou longa, e código sem forma: nada se conta nem se gasta, e uma frase comum serve', async ({
  pedinte,
  cenario,
}) => {
  const { endereco } = cenario
  const { senhaCurta, senhaLonga } = MENSAGENS_DA_RECUPERACAO
  const conta = await cenario.novaConta('editor')
  const codigo = await cenario.novoCodigo(conta)
  const senha = cenario.senhaNova()
  const casos = [
    { campos: { codigo, senha: '' }, situacao: 'inicio', erro: senhaCurta },
    { campos: { codigo, senha: cenario.senhaNova(11) }, situacao: 'inicio', erro: senhaCurta },
    { campos: { codigo, senha: 'ã'.repeat(37) }, situacao: 'inicio', erro: senhaLonga },
    { campos: { senha }, situacao: 'vencido', erro: null },
    { campos: { codigo: '../x', senha }, situacao: 'vencido', erro: null },
  ]
  for (const [i, { campos, situacao, erro }] of casos.entries()) {
    const r = await chamarTroca(pedinte, campos, { endereco, consulta: false })
    expect({ situacao: r.situacao, erro: r.erro }, `caso ${i + 1}`).toEqual({ situacao, erro })
  }
  expect(await cenario.tentativas(cenario.resumoDaTroca()), 'envios contados').toBe(0)

  /* Doze caracteres, só letras e espaços: o mesmo link ainda vale. */
  const letras = [...randomBytes(10)].map((n) => String.fromCharCode(97 + (n % 26))).join('')
  const frase = cenario.vigiar(`${letras.slice(0, 5)} ${letras.slice(5, 8)} ${letras.slice(8)}`)
  expect(frase.length, 'caracteres da frase').toBe(12)
  const certa = await chamarTroca(pedinte, { codigo, senha: frase }, { endereco })
  expect(certa.situacao).toBe('foi para /painel')
  expect(await cenario.tentativas(cenario.resumoDaTroca()), 'a testemunha não conta').toBe(1)
  console.log(`envios fora da forma: ${casos.length} · contados 0 · o link valeu depois deles`)
})

test('dez envios do mesmo endereço em 1 hora: o seguinte espera, e o link dele não se gasta', async ({
  pedinte,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  const codigo = await cenario.novoCodigo(conta)
  const senha = cenario.senhaNova()
  const { endereco } = cenario
  await cenario.plantarTentativas(cenario.resumoDaTroca(), 9, 50)
  const decimo = await chamarTroca(
    pedinte,
    { codigo: cenario.codigoInventado(), senha },
    { endereco }
  )
  expect(decimo.situacao, 'o décimo').toBe('vencido')
  const seguinte = await chamarTroca(pedinte, { codigo, senha }, { endereco, consulta: false })
  expect(seguinte.situacao, 'o décimo primeiro').toBe('limite')
  expect(await cenario.ultimaEntrada(conta), 'o serviço de contas foi consultado').toBeNull()

  const deOutro = await chamarTroca(
    pedinte,
    { codigo, senha },
    { endereco: cenario.novoEndereco() }
  )
  expect(deOutro.situacao, 'de outro endereço, o mesmo link').toBe('foi para /painel')
})

/** Pede das duas formas, de um endereço só, para cada e-mail, e confere que as respostas são iguais. */
async function compararPedidos(
  pedinte: Pedinte,
  endereco: string,
  casos: { caso: string; email: string }[]
) {
  let comparadas = 0
  for (const forma of ['com JavaScript', 'pelo formulário'] as const) {
    const respostas = await Promise.all(
      casos.map(async ({ email }) => {
        const resposta = await chamarPedido(pedinte, email, { endereco, forma })
        expect('set-cookie' in resposta.headers(), `${forma}: gravou cookie`).toBe(false)
        const corpo = (await resposta.text()).replaceAll(email, '<e-mail>')
        return `${resposta.status()}\n${corpo.replace(/nonce(-|=\\?"|\\?":\\?")[\w+/=-]+/g, 'nonce')}`
      })
    )
    if (forma === 'com JavaScript')
      expect(respostas[0]?.includes('"situacao":"pedido"'), 'a resposta única').toBe(true)
    expect(
      respostas.map((resposta) => resposta === respostas[0]),
      `${forma}: ${casos.map(({ caso }) => caso).join(', ')}`
    ).toEqual(casos.map(() => true))
    comparadas += respostas.length
  }
  return comparadas
}

/** Uma conta com os três pedidos de link da hora já gastos. */
async function contaNoLimite(cenario: Cenario) {
  const conta = await cenario.novaConta('administrador')
  const { doEmail } = cenario.resumos(conta.email, cenario.endereco, 'recuperar')
  await cenario.plantarTentativas(doEmail, 3, 50)
  return conta.email
}

test('o pedido do link: a mesma resposta sem conta e no limite, e o campo errado não conta', async ({
  pedinte,
  cenario,
}) => {
  const { endereco } = cenario
  const semConta = cenario.emailSemConta()
  const noLimite = await contaNoLimite(cenario)
  const { doEndereco } = cenario.resumos(semConta, endereco, 'recuperar')
  const invalido = await chamarPedido(pedinte, 'sem-arroba', { endereco })
  expect((await invalido.text()).includes(MENSAGENS_DA_ENTRADA.emailInvalido)).toBe(true)
  expect(await cenario.tentativas(doEndereco), 'pedidos contados').toBe(0)

  const comparadas = await compararPedidos(pedinte, endereco, [
    { caso: 'sem conta', email: semConta },
    { caso: 'no limite', email: noLimite },
  ])
  expect(await cenario.tentativas(doEndereco), 'dois sem conta; o limite não conta').toBe(2)
  console.log(`respostas do pedido comparadas, sem conta e no limite: ${comparadas}`)
})

soNoBancoLocal(
  'SÓ NO BANCO LOCAL: o pedido do link com conta responde como os outros dois, e só ela recebe o e-mail',
  async ({ pedinte, cenario }) => {
    const { endereco } = cenario
    const comConta = (await cenario.novaConta('editor')).email
    const casos = [
      { caso: 'sem conta', email: cenario.emailSemConta() },
      { caso: 'no limite', email: await contaNoLimite(cenario) },
      { caso: 'com conta', email: comConta },
    ]
    const comparadas = await compararPedidos(pedinte, endereco, casos)
    expect(
      await cenario.tentativas(cenario.resumos(comConta, endereco, 'recuperar').doEndereco),
      'dois com conta e dois sem; o limite não conta'
    ).toBe(4)
    await esperarLink(comConta)
    const naCaixa = await Promise.all(
      casos.map(async ({ email }) => (await lerCaixa(email)).quantos)
    )
    expect(naCaixa, 'e-mails: sem conta, no limite e com conta').toEqual([0, 0, 1])
    console.log(`respostas do pedido comparadas: ${comparadas} · e-mails: ${naCaixa.join(', ')}`)
  }
)

test('trinta erros e os três pedidos gastos: o link da caixa ainda deixa a pessoa entrar', async ({
  page,
  pedinte,
  cenario,
  abrirOutro,
}) => {
  const conta = await cenario.novaConta('administrador')
  /* No banco local, o link é o do terceiro pedido, lido da caixa mais abaixo. */
  const gerado = NA_HOSPEDAGEM ? await cenario.novoCodigo(conta) : ''
  const doPedido = cenario.resumos(conta.email, cenario.endereco, 'recuperar').doEmail
  await cenario.plantarTentativas(cenario.resumos(conta.email).doEmail, 29)
  await cenario.plantarTentativas(doPedido, 2)

  /* O trigésimo erro é de verdade, de quem ataca. A dona, com a senha certa, já não entra. */
  const deQuemAtaca = await abrirOutro({ endereco: cenario.novoEndereco() })
  await abrirEntrada(deQuemAtaca)
  await enviar(deQuemAtaca, conta.email, 'errada')
  await esperarRecusa(deQuemAtaca, MENSAGENS_DA_ENTRADA.recusada)
  await abrirEntrada(page)
  await enviar(page, conta.email, conta.senha, { consulta: false })
  await esperarRecusa(page, MENSAGENS_DA_ENTRADA.limite)
  const erros = await cenario.tentativas(cenario.resumos(conta.email).doEmail)
  const saida = (await pedinte.get(PEDIDO)).status()
  console.log(
    `pessoa trancada: ${erros} erros, e a senha certa recusada pelo limite · tela do pedido: ${saida}`
  )
  expect(saida, 'a pessoa trancada não tem por onde entrar').toBe(200)

  /* O terceiro pedido também é de quem ataca, e o quarto, da dona, já não conta nem manda nada. */
  if (NA_HOSPEDAGEM) await cenario.plantarTentativas(doPedido, 1)
  else await chamarPedido(pedinte, conta.email, { endereco: cenario.novoEndereco() })
  const pedidos = await cenario.tentativas(doPedido)
  await chamarPedido(pedinte, conta.email, { endereco: cenario.endereco })
  const pedidosDepois = await cenario.tentativas(doPedido)
  expect([erros, pedidos, pedidosDepois], 'erros, pedidos e pedidos depois').toEqual([30, 3, 3])

  await abrirTroca(page, gerado || cenario.vigiar((await esperarLink(conta.email)).codigo))
  const nova = cenario.senhaNova()
  await enviarTroca(page, nova)
  await esperarNoPainel(page, conta)

  /* O limite da entrada continua fechado: ela entrou pelo link, e não porque ele abriu. */
  await abrirEntrada(deQuemAtaca)
  await enviar(deQuemAtaca, conta.email, nova, { consulta: false })
  await esperarRecusa(deQuemAtaca, MENSAGENS_DA_ENTRADA.limite)
  console.log(
    `pessoa trancada: ${pedidos} pedidos de link gastos · entrou pelo link · entrada ainda fechada`
  )
})

test('saindo da tela da troca para outro site, o código não vai junto', async ({
  page,
  cenario,
}) => {
  const codigo = cenario.codigoInventado()
  const deFora: string[] = []
  const comOCodigo: string[] = []
  let pedidos = 0
  const olhando: Promise<void>[] = []
  page.on('request', (pedido) => {
    olhando.push(
      pedido.allHeaders().then(({ referer = '' }) => {
        const url = new URL(pedido.url())
        pedidos += 1
        if (url.origin === NO_AR.origem) return
        deFora.push(referer.replaceAll(codigo, '<código>'))
        if (`${referer}${pedido.url()}`.includes(codigo)) comOCodigo.push(url.origin)
      })
    )
  })
  await page.route('http://outro-site.example/**', (rota) =>
    rota.fulfill({ contentType: 'text/html', body: '<p>outro site</p>' })
  )
  for (const jeito of ['pelo link', 'pelo endereço'] as const) {
    await abrirTroca(page, codigo)
    await expect(botaoDeEntrar(page)).toBeVisible()
    expect(await Promise.all(olhando).then(() => deFora.length), 'a tela falou com fora').toBe(
      jeito === 'pelo link' ? 0 : 1
    )
    await page.evaluate((porLink) => {
      const destino = 'http://outro-site.example/'
      if (!porLink) return void location.assign(destino)
      const link = Object.assign(document.createElement('a'), { href: destino, id: 'para-fora' })
      link.textContent = 'sair'
      document.body.prepend(link)
      link.click()
    }, jeito === 'pelo link')
    await expect(page.getByText('outro site')).toBeVisible()
  }
  await Promise.all(olhando)
  console.log(
    `pedidos olhados: ${pedidos} · a outro site: ${deFora.length}, com a referência ` +
      `"${[...new Set(deFora)].join(', ')}" · com o código: ${comOCodigo.length}`
  )
  expect(comOCodigo, 'o outro site recebeu o código').toEqual([])
  /* Nem a origem: o Referrer-Policy do painel é `same-origin` (change painel-em-subdominio, D6). */
  expect(deFora, 'a referência que o outro site recebeu').toEqual(['', ''])

  /* O que daria um falso 0: dentro do site, o código vai na referência, e aqui se vê. */
  await abrirTroca(page, codigo)
  const [dentro] = await Promise.all([
    page.waitForRequest((pedido) => new URL(pedido.url()).pathname === ENTRADA),
    page.evaluate((destino) => location.assign(destino), ENTRADA),
  ])
  const { referer = '' } = await dentro.allHeaders()
  expect(referer.includes(codigo), 'a testemunha não vê a referência').toBe(true)
  await esperarNoCaminho(page, ENTRADA, 'a entrada não abriu')
})
