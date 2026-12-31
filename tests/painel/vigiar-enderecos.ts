/*
 * O QUE UM CAMINHO PELO PAINEL ANOTA (changes enderecos-do-painel, 4.2, e painel-de-noticias, 4.1): cada
 * endereço pedido, cada desvio e cada link escrito, e o que neles tem a forma do outro lado. Não é teste:
 * usam-no caminho-inteiro.ts, caminho-das-noticias.ts, caminho-dos-eventos.ts, caminho-da-publicacao.ts,
 * caminho-da-publicacao-dos-eventos.ts e caminho-do-edital.ts.
 */
import type { Page } from '@playwright/test'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { expect, telasEm } from './apoio'
import { esperarNoCaminho } from './apoio-da-recuperacao'

const COM_O_PREFIXO = /^\/painel(?![\w-])/
/**
 * A edição de uma notícia ou de um evento e, embaixo dela, a confirmação de cada passo (changes publicar-noticias, D3, e
 * publicar-eventos, D4).
 */
const UM = String.raw`[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}`
const DE_UM_CONTEUDO = new RegExp(
  String.raw`^(/painel)?/(noticias|eventos)/${UM}(/(publicar|tirar-do-ar|arquivar))?$`
)

/** O download do edital, com a sessão (change edital-como-arquivo, D5). */
const DO_DOWNLOAD = new RegExp(String.raw`^(/painel)?/processo-seletivo/arquivo/${UM}$`)

/*
 * QUANTOS DESVIOS SE LEEM NO CABEÇALHO, NO MÍNIMO: o da primeira tela sem sessão, e um de cada ação do
 * caminho. No WebKit, o apoio troca o desvio do navegador por uma página que leva ao destino
 * (`levarPorFora`), e sobram só os das ações com JavaScript. Sem JavaScript, ali, é 0 POR NATUREZA: o
 * destino de cada desvio se confere no pedido seguinte, que o navegador faz.
 */
const desviosEsperados = (page: Page, comJavaScript: boolean, acoes: number) => {
  if (page.context().browser()?.browserType().name() !== 'webkit') return 1 + acoes
  return comJavaScript ? acoes : 0
}

type OpcoesDaVigia = {
  /** Quantas ações o caminho faz, contando entrar e sair. */
  acoes?: number
  /** Os links para fora que o caminho pode mostrar, por extenso: o do cartão de uma notícia. */
  paraFora?: readonly string[]
}

export function vigiarEnderecos(
  page: Page,
  origem: string,
  comJavaScript: boolean,
  { acoes = 4, paraFora = [] }: OpcoesDaVigia = {}
) {
  const minimoDeDesvios = desviosEsperados(page, comJavaScript, acoes)
  const telas = telasEm(origem)
  const naPrevia = telas.inicio !== '/'
  /** Para onde os links do painel podem levar: as telas daqui, as de uma notícia ou de um evento, e o PDF do edital. */
  const ehDestino = (caminho: string) =>
    (Object.values(telas) as string[]).includes(caminho) ||
    ((DE_UM_CONTEUDO.test(caminho) || DO_DOWNLOAD.test(caminho)) &&
      caminho.startsWith('/painel') === naPrevia)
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
    const links = await page
      .getByRole('link')
      .evaluateAll((achados) =>
        achados.map((link) => ({ href: link.getAttribute('href') ?? '', texto: link.textContent }))
      )
    for (const { href, texto } of links) {
      contagem.links += 1
      if (texto === TEXTOS_DA_ENTRADA.voltar) {
        if (href !== (naPrevia ? '/' : 'https://liacup.com.br'))
          falhas.push(`"Voltar ao site" leva a ${href}`)
      } else if (!paraFora.includes(href) && !ehDestino(href.split('?')[0] ?? ''))
        falhas.push(`um link de ${endereco} leva a ${href.split('?')[0]}`)
    }
  }

  /** Diz o que contou, e reprova o que saiu da forma. */
  const terminar = async (nome: string, resto: string) => {
    await Promise.all(olhando)
    console.log(
      `${nome} em ${new URL(origem).hostname}: telas ${contagem.telas} · links escritos ` +
        `${contagem.links} · pedidos ${contagem.pedidos} · desvios ${contagem.desvios} (` +
        `${minimoDeDesvios ? `mínimo ${minimoDeDesvios}` : '0 por natureza: o apoio os troca por páginas'}) · fora da forma ` +
        `${falhas.length} · ${resto}`
    )
    expect(falhas, falhas.join('\n')).toEqual([])
    expect(contagem.pedidos).toBeGreaterThanOrEqual(10)
    const desvios = expect(contagem.desvios, 'desvios lidos no cabeçalho')
    /* Onde é 0 por natureza, exige-se o 0: se mudar, o apoio passou a entregar o desvio, e cabe um mínimo. */
    if (minimoDeDesvios === 0) desvios.toBe(0)
    else desvios.toBeGreaterThanOrEqual(minimoDeDesvios)
  }
  return { telas, falhas, contagem, naTela, terminar }
}
