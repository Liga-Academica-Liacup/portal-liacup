import { NO_AR } from '../../playwright.painel.config'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
} from '../../src/features/entrada/conteudo'
import { acaoDoBuild, chamarAcao } from '../acoes-do-painel'
import { problemasDosCabecalhos } from '../dois-enderecos'
import { instalarDetector } from '../e2e/politica'
import type { Pedinte, Resposta } from '../pedido-fora-do-navegador'
import { lerValorDeProva } from '../valor-de-prova.mjs'
import {
  abrirEntrada,
  botaoDeEntrar,
  campoDoEmail,
  digitar,
  entrar,
  ENTRADA,
  enviar,
  esperarAVez,
  esperarRecusa,
  expect,
  NA_PREVIA,
  PAINEL,
  PASTA_DO_SITE,
  test,
} from './apoio'
import { abrirTroca, enviarTroca, esperarNoPainel, PEDIDO, TROCA } from './apoio-da-recuperacao'

/*
 * AS RESPOSTAS DO PAINEL NO AR, COM SESSÃO E SEM ELA (spec entrada-no-painel, "As respostas do painel são
 * só de quem pediu"; LB-34, AS-01). O painel desligado é medido no e2e, em
 * tests/e2e/chave-e-origem-nas-respostas.spec.ts.
 */

const DE_SEGURANCA = [
  'content-security-policy',
  'permissions-policy',
  'referrer-policy',
  'strict-transport-security',
  'x-content-type-options',
]
const DE_OUTRO_SITE = { Origin: 'https://outro-site.invalid' }
const FORMAS: { nome: string; method: string; headers: Record<string, string>; rsc: boolean }[] = [
  { nome: 'documento', method: 'GET', headers: {}, rsc: false },
  { nome: 'troca de página', method: 'GET', headers: { RSC: '1' }, rsc: true },
  {
    nome: 'troca antecipada',
    method: 'GET',
    headers: { RSC: '1', 'Next-Router-Prefetch': '1' },
    rsc: true,
  },
  {
    nome: 'consulta prévia',
    method: 'OPTIONS',
    headers: { 'Access-Control-Request-Method': 'POST' },
    rsc: false,
  },
]

/** Pede cada endereço do painel de cada forma e anota o que cada resposta tem de errado. */
async function prepararConferencia(pedinte: Pedinte) {
  const prova = lerValorDeProva()
  const noServidor = await pedinte.get(`${NO_AR.origem}/__valor-de-prova`, { maxRedirects: 0 })
  expect(await noServidor.text(), 'o processo do site não tem o valor de prova').toBe(
    '{"igual":true}'
  )

  const falhas: string[] = []
  const contagem = { respostas: 0, bytes: 0 }
  const conferir = async (resposta: Resposta, onde: string, daAcao = false) => {
    const corpo = await resposta.text()
    const cabecalhos = resposta.headers()
    contagem.respostas += 1
    contagem.bytes += corpo.length
    if (`${JSON.stringify(cabecalhos)}${corpo}`.includes(prova)) falhas.push(`${onde}: a chave`)
    if (cabecalhos['access-control-allow-origin'] !== undefined)
      falhas.push(`${onde}: libera a leitura por outro site`)
    if (!cabecalhos['cache-control']?.includes('no-store'))
      falhas.push(`${onde}: pode ser guardada`)
    if (!cabecalhos['x-robots-tag']?.includes('noindex')) falhas.push(`${onde}: pode ser indexada`)
    for (const nome of DE_SEGURANCA) if (!cabecalhos[nome]) falhas.push(`${onde}: sem ${nome}`)
    /* Cada um uma vez só, com o valor exato (change painel-em-subdominio, D6). Na resposta de uma
       ação, é o Next que escreve o Cache-Control, sem `private`: fica a conferência do `no-store`. */
    const problemas = problemasDosCabecalhos(resposta)
    for (const problema of problemas)
      if (!daAcao || !problema.startsWith('cache-control é')) falhas.push(`${onde}: ${problema}`)
    return corpo
  }

  /** Devolve quantas respostas do início do painel trazem o texto dado. */
  const pedirTudo = async (texto: string) => {
    let comOTexto = 0
    for (const endereco of [PAINEL, '/nao-existe', ENTRADA, PEDIDO, TROCA, NA_PREVIA.entrada])
      for (const { nome, method, headers, rsc } of FORMAS) {
        const url = NO_AR.origem + endereco
        const opcoes = {
          method,
          headers: { ...DE_OUTRO_SITE, ...headers },
          maxRedirects: 0 as const,
        }
        let resposta = await pedinte.fetch(url, opcoes)
        let corpo = await conferir(resposta, `${endereco}, ${nome}`)
        const destino = resposta.headers()['location']
        /* O Next devolve o pedido sem o `_rsc` para o mesmo endereço com ele, como o navegador pede. */
        if (rsc && destino?.includes('_rsc')) {
          resposta = await pedinte.fetch(new URL(destino, url).href, opcoes)
          corpo = await conferir(resposta, `${endereco}, ${nome}, com _rsc`)
        }
        if (endereco === PAINEL && corpo.includes(texto)) comOTexto += 1
      }
    return comOTexto
  }
  return { falhas, contagem, conferir, pedirTudo }
}

test('com sessão, nenhuma resposta traz a chave, libera outro site, se guarda ou se indexa', async ({
  page,
  pedinteDaPagina: pedinte,
  cenario,
}) => {
  const { falhas, contagem, conferir, pedirTudo } = await prepararConferencia(pedinte)
  const conta = await cenario.novaConta('administrador')
  await entrar(page, conta)
  const comAPagina = await pedirTudo(conta.email)

  const acao = acaoDoBuild(PASTA_DO_SITE, 'entrar')
  const campos = { email: cenario.emailSemConta(), senha: 'x' }
  for (const forma of ['com JavaScript', 'pelo formulário'] as const) {
    await esperarAVez()
    await conferir(
      await chamarAcao(pedinte, NO_AR.origem + ENTRADA, acao, forma, campos),
      `a recusa, ${forma}`,
      true
    )
  }

  console.log(
    `respostas do painel com sessão: ${contagem.respostas} · com a página de quem entrou: ${comAPagina} · ` +
      `bytes ${contagem.bytes} · falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  /* Documento e troca de página trazem o conteúdo; a antecipada pode trazer só a moldura. */
  expect(comAPagina, 'respostas com a página de quem entrou').toBeGreaterThanOrEqual(2)
})

test('sem sessão, o mesmo, e nenhuma resposta traz a página do painel', async ({ pedinte }) => {
  const { falhas, contagem, pedirTudo } = await prepararConferencia(pedinte)
  const comAPagina = await pedirTudo(TEXTOS_DA_ENTRADA.entrouComo)
  console.log(
    `respostas do painel sem sessão: ${contagem.respostas} · com a página de quem entrou: ` +
      `${comAPagina} · bytes ${contagem.bytes} · falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(comAPagina, 'respostas com a página de quem entrou').toBe(0)
  /* Seis endereços, de quatro formas cada; as trocas de página podem somar o segundo pedido. */
  expect(contagem.respostas).toBeGreaterThanOrEqual(24)
})

test('do erro à saída, o navegador só fala com o site, e a política não barra nada', async ({
  page,
  cenario,
}) => {
  const detector = await instalarDetector(page)
  const deFora: string[] = []
  let pedidos = 0
  let violacoes: string[] = []
  page.on('request', (pedido) => {
    pedidos += 1
    if (new URL(pedido.url()).origin !== NO_AR.origem) deFora.push(new URL(pedido.url()).origin)
  })
  const ler = async () => {
    const { eventos, console: doConsole } = await detector.ler()
    violacoes = [...violacoes, ...eventos, ...doConsole]
  }
  const conta = await cenario.novaConta('editor')
  await abrirEntrada(page)
  await enviar(page, conta.email, 'errada')
  await esperarRecusa(page, MENSAGENS_DA_ENTRADA.recusada)
  await enviar(page, conta.email, conta.senha)
  await expect(page).toHaveURL(PAINEL)
  await ler()
  await page.reload()
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await expect(page).toHaveURL(ENTRADA)
  await ler()

  /* O pedido do link, a troca, a saída e a página não encontrada (change painel-em-subdominio). */
  await page.goto(PEDIDO)
  await digitar(campoDoEmail(page), cenario.emailSemConta())
  await botaoDeEntrar(page).click()
  await expect(page.getByText(MENSAGENS_DA_RECUPERACAO.respostaUnica)).toBeFocused()
  await ler()
  await abrirTroca(page, await cenario.novoCodigo(conta))
  await enviarTroca(page, cenario.senhaNova())
  await esperarNoPainel(page, conta)
  await ler()
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await expect(page).toHaveURL(ENTRADA)
  await page.goto('/endereco-que-nao-existe')
  await ler()
  console.log(
    `pedidos do navegador: ${pedidos} · fora do site: ${deFora.length} · violações: ${violacoes.length}`
  )
  expect(deFora).toEqual([])
  expect(violacoes).toEqual([])
  expect(pedidos).toBeGreaterThan(0)
})
