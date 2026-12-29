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
  botaoDeEntrar,
  campoDaSenha,
  campoDoEmail,
  cookiesDaSessao,
  digitar,
  entrar,
  expect,
  NA_HOSPEDAGEM,
  telasEm,
  type Cenario,
} from './apoio'
import {
  abrirTroca,
  enviarTroca,
  esperarLink,
  esperarNoCaminho,
  esperarNoPainel,
} from './apoio-da-recuperacao'

const COM_O_PREFIXO = /^\/painel(?![\w-])/

/*
 * QUANTOS DESVIOS SE LEEM NO CABEÇALHO, NO MÍNIMO: o do início sem sessão, e os das quatro ações (entrar,
 * sair, trocar a senha e sair). No WebKit, o apoio troca o desvio do navegador por uma página que leva ao
 * destino (`levarPorFora`), e sobram só os das ações com JavaScript. Sem JavaScript, ali, é 0 POR NATUREZA:
 * o destino de cada desvio se confere no pedido seguinte, que o navegador faz.
 */
const desviosEsperados = (page: Page, comJavaScript: boolean) => {
  if (page.context().browser()?.browserType().name() !== 'webkit') return 5
  return comJavaScript ? 4 : 0
}

export async function percorrer(
  page: Page,
  cenario: Cenario,
  origem: string,
  comJavaScript: boolean
) {
  const minimoDeDesvios = desviosEsperados(page, comJavaScript)
  const telas = telasEm(origem)
  const naPrevia = telas.inicio !== '/'
  const falhas: string[] = []
  const contagem = { pedidos: 0, desvios: 0, links: 0, telas: 0 }
  /** Diz se um endereço da origem é do painel, e com a forma daquele lado. */
  const conferir = (escrito: string, onde: string, desteLado = true) => {
    const { origin, pathname } = new URL(escrito, origem)
    if (origin !== origem) return
    const temPrefixo = COM_O_PREFIXO.test(pathname)
    if (naPrevia ? desteLado && !temPrefixo : temPrefixo) falhas.push(`${onde}: ${pathname}`)
  }
  const olhando: Promise<void>[] = []
  page.on('request', (pedido) => {
    const { origin, pathname } = new URL(pedido.url())
    if (origin !== origem || pathname.startsWith('/_next/')) return
    contagem.pedidos += 1
    /* Na prévia, a tela de entrada também chama a raiz do site e a imagem da aba. */
    conferir(pedido.url(), `${pedido.method()}`, pedido.isNavigationRequest())
  })
  page.on('response', (resposta) => {
    const { origin, pathname } = new URL(resposta.url())
    if (origin !== origem || pathname.startsWith('/_next/')) return
    if (resposta.request().isNavigationRequest() && resposta.status() >= 400)
      falhas.push(`${pathname}: ${resposta.status()}`)
    olhando.push(
      resposta.allHeaders().then((cabecalhos) => {
        for (const nome of ['location', 'x-action-redirect']) {
          const destino = cabecalhos[nome]?.split(';')[0]
          if (!destino) continue
          contagem.desvios += 1
          conferir(destino, `${nome} de ${pathname}`)
        }
      })
    )
  })

  /** A tela que está à vista: o que só ela tem, e cada link escrito nela. */
  const naTela = async (endereco: string, oQueSoElaTem: ReturnType<Page['getByText']>) => {
    await expect(oQueSoElaTem, `a tela de ${endereco}`).toBeVisible()
    await esperarNoCaminho(page, endereco, `o endereço da tela de ${endereco}`)
    await expect(page.getByRole('contentinfo'), 'o rodapé do site').toHaveCount(0)
    contagem.telas += 1
    for (const link of await page.getByRole('link').all()) {
      const href = (await link.getAttribute('href')) ?? ''
      const voltaAoSite = (await link.textContent()) === TEXTOS_DA_ENTRADA.voltar
      contagem.links += 1
      if (voltaAoSite) {
        if (href !== (naPrevia ? '/' : 'https://liacup.com.br'))
          falhas.push(`"Voltar ao site" leva a ${href}`)
      } else if (!Object.values(telas).includes(href.split('?')[0] ?? ''))
        falhas.push(`um link de ${endereco} leva a ${href.split('?')[0]}`)
    }
  }
  const tocar = (name: string) => page.getByRole('link', { name }).click()
  const naEntrada = () =>
    naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  const noPedido = () =>
    naTela(telas.pedido, page.getByRole('heading', { name: TEXTOS_DA_RECUPERACAO.tituloDoPedido }))
  const noInicio = () => naTela(telas.inicio, page.getByText(TEXTOS_DA_ENTRADA.entrouComo))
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
  await Promise.all(olhando)

  console.log(
    `o caminho inteiro em ${new URL(origem).hostname}: telas ${contagem.telas} · links escritos ` +
      `${contagem.links} · pedidos ${contagem.pedidos} · desvios ${contagem.desvios} (` +
      `${minimoDeDesvios ? `mínimo ${minimoDeDesvios}` : '0 por natureza: o apoio os troca por páginas'}) · fora da forma ` +
      `${falhas.length} · o e-mail ${NA_HOSPEDAGEM ? 'NÃO lido: só no banco local' : 'lido da captura'}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(contagem.telas).toBe(12)
  expect(contagem.links).toBe(15)
  expect(contagem.pedidos).toBeGreaterThanOrEqual(10)
  const desvios = expect(contagem.desvios, 'desvios lidos no cabeçalho')
  /* Onde é 0 por natureza, exige-se o 0: se mudar, o apoio passou a entregar o desvio, e cabe um mínimo. */
  if (minimoDeDesvios === 0) desvios.toBe(0)
  else desvios.toBeGreaterThanOrEqual(minimoDeDesvios)
}
