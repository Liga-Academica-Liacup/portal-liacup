/*
 * Apoio da 404 de um endereço que escapa do interruptor, /qualquer.png
 * (preparar-lancamento, terceira rodada; Q10 (b) e Q12 (a) do gestor,
 * 16/12/2026; spec cabecalhos-de-seguranca, "Os endereços que escapam do
 * interruptor têm política própria, sem valor de autorização").
 *
 * Não é spec. Usado pelo fora-do-interruptor.spec.ts, nas 7 larguras do
 * Chromium, e pelo navegadores.spec.ts, no WebKit em 390 e 1280 px, para que
 * as duas medições sejam a mesma.
 *
 * /qualquer.png não passa pelo proxy: vem com a política SEM nonce (script só
 * 'self', estilo só pelos hashes). Dela se mede:
 *
 *   1. AS RECUSAS (Q10 (b)). Nenhuma recusa de estilo, nenhuma de outra
 *      diretiva, e as de script são só a exceção decidida: o script embutido do
 *      framework, que não tem nonce ali. O critério escolhido NÃO é a contagem
 *      fixa (3, medida pelo dev-frontend): é "cada recusa de script é de um
 *      script embutido, e há exatamente uma por script embutido do documento".
 *      A contagem fixa quebraria quando o Next mudasse o número de blocos de
 *      dados, sem defeito nenhum; este critério continua dizendo a mesma coisa
 *      (só o framework foi recusado, e todo ele) e ainda acusa um script de
 *      arquivo recusado, uma recusa a mais ou a menos. O número medido sai no
 *      log. No console vale a mesma exceção (limpeza-do-ci-e-processo-2, D8): só
 *      passa a linha com o texto da recusa do script embutido, e nunca em número
 *      maior que o de eventos. Citar "script" não basta.
 *
 *   2. OS CINCO ESTILOS DA 404 DO NEXT, com o site não publicado (Q10 (b)).
 *      Cada hash de src/lib/utils/hashes-da-404-do-next.ts libera um texto; cada
 *      um tem aqui uma propriedade calculada que só existe se ele valeu:
 *        <style>          -> body com margem 0 e o h1 com a linha à direita de 1 px;
 *        bloco de fora    -> display:flex em coluna, centralizado, altura da janela;
 *        h1               -> fonte de 24 px, linha de 49 px, recuo de 23 px à direita;
 *        bloco do texto   -> display:inline-block;
 *        h2               -> fonte de 14 px, linha de 49 px.
 *      E a centralização medida: o centro do conjunto h1 + texto fica no centro
 *      da janela, na horizontal e na vertical, com 2 px de folga.
 *
 *   3. O CORPO ATUAL (Q12 (a)), com o site não publicado: h1 "404", h2 "This
 *      page could not be found.", nenhuma moldura, e o primeiro <title>.
 */
import type { Page } from '@playwright/test'
import { instalarDetector } from './politica'
import type { Detector } from './politica'

export const ENDERECO_FORA_DO_INTERRUPTOR = '/qualquer.png'

/*
 * Q12 (a) do gestor, 16/12/2026: a 404 não publicada leva como PRIMEIRO
 * <title> o do layout raiz, "Portal LIACUP", e só depois o do Next ("404: This
 * page could not be found."); o navegador mostra o primeiro. Na produção de
 * hoje a aba diz "404: This page could not be found.". A diferença de título
 * com a produção foi ACEITA PELO GESTOR (Q12 (a), 16/12/2026), e este valor
 * fixa o corpo atual: se mudar, o teste avisa, e a mudança volta como decisão.
 */
export const PRIMEIRO_TITULO_DA_404_NAO_PUBLICADA = 'Portal LIACUP'
export const H1_DA_404_DO_NEXT = '404'
export const H2_DA_404_DO_NEXT = 'This page could not be found.'

/*
 * A recusa do script embutido no console, com o texto de cada motor, medido em
 * 18/12/2026 no Chromium e no WebKit do Playwright 1.62.1. O `console error: ` é
 * do detector (politica.ts), que guarda os 200 primeiros caracteres. A recusa de
 * um script de arquivo ou de um onclick tem outro texto nos dois motores, e por
 * isso não passa. Motor que mude o texto deixa o teste vermelho, com a linha.
 */
const RECUSAS_DO_EMBUTIDO_NO_CONSOLE = [
  /^console error: Executing inline script violates the following Content Security Policy directive 'script-src /,
  /^console error: Refused to execute a script because its hash, its nonce, or 'unsafe-inline' does not appear in the script-src directive of the Content Security Policy\.$/,
]

/*
 * As linhas que o teste planta no console, para provar a cada execução que o
 * detector as acusa. `acusa` é o trecho do problema esperado.
 */
export const LINHAS_PLANTADAS = [
  {
    nome: 'cita script, e não é a recusa do embutido',
    texto:
      "Refused to load the script 'https://exemplo.invalid/a.js' because it violates the " +
      'Content Security Policy.',
    acusa: 'recusa de script no console que não é a do script embutido',
  },
  {
    nome: 'uma recusa do embutido a mais que os eventos',
    texto:
      "Refused to execute a script because its hash, its nonce, or 'unsafe-inline' does not " +
      'appear in the script-src directive of the Content Security Policy.',
    acusa: 'recusa(s) de script embutido no console para',
  },
] as const

/* Folga da centralização, em px (arredondamento de fonte entre motores). */
const FOLGA = 2

export type Recusas = {
  problemas: string[]
  eventos: number
  console: number
  script: number
  estilo: number
  outras: number
  scriptsEmbutidos: number
  scriptsDeArquivo: number
  linhas: string[]
}

/* O detector, posto antes da navegação. */
export async function prepararDetector(page: Page): Promise<Detector> {
  return instalarDetector(page)
}

/*
 * Abre o endereço e classifica as recusas da política. `onde` vai em cada
 * problema (motor, largura, modo).
 */
export async function medirRecusas(
  page: Page,
  detector: Detector,
  url: string,
  onde: string
): Promise<Recusas> {
  const r: Recusas = {
    problemas: [],
    eventos: 0,
    console: 0,
    script: 0,
    estilo: 0,
    outras: 0,
    scriptsEmbutidos: 0,
    scriptsDeArquivo: 0,
    linhas: [],
  }
  const resposta = await page.goto(url, { waitUntil: 'networkidle' })
  if (resposta?.status() !== 404)
    r.problemas.push(`${onde}: respondeu ${resposta?.status()}, e não 404`)

  const scripts = await page.evaluate(() => {
    const todos = Array.from(document.querySelectorAll('script'))
    return {
      embutidos: todos.filter((s) => !s.src && (s.textContent ?? '').trim() !== '').length,
      deArquivo: todos.filter((s) => !!s.src && !s.noModule).length,
    }
  })
  r.scriptsEmbutidos = scripts.embutidos
  r.scriptsDeArquivo = scripts.deArquivo

  const { eventos, console: doConsole } = await detector.ler()
  r.eventos = eventos.length
  r.console = doConsole.length
  r.linhas = [...eventos, ...doConsole]

  /* O evento é "<diretiva> barrou <endereço ou inline>". */
  const recusasDeScriptEmbutido: string[] = []
  for (const linha of eventos) {
    const [diretiva = '', , bloqueado = ''] = linha.split(' ')
    if (diretiva.startsWith('style-src')) {
      r.estilo += 1
      r.problemas.push(`${onde}: recusa de estilo: ${linha}`)
    } else if (diretiva.startsWith('script-src')) {
      r.script += 1
      if (bloqueado === 'inline' || bloqueado === '(embutido)') recusasDeScriptEmbutido.push(linha)
      else r.problemas.push(`${onde}: recusa de script que não é o embutido do framework: ${linha}`)
    } else {
      r.outras += 1
      r.problemas.push(`${onde}: recusa de outra diretiva: ${linha}`)
    }
  }
  /* O console repete o evento, com o texto do motor: só a recusa do script embutido é aceita. */
  let embutidosNoConsole = 0
  for (const linha of doConsole) {
    if (RECUSAS_DO_EMBUTIDO_NO_CONSOLE.some((texto) => texto.test(linha))) {
      embutidosNoConsole += 1
    } else if (/style/i.test(linha)) {
      r.estilo += 1
      r.problemas.push(`${onde}: recusa de estilo no console: ${linha}`)
    } else if (/script/i.test(linha)) {
      r.problemas.push(
        `${onde}: recusa de script no console que não é a do script embutido: ${linha}`
      )
    } else {
      r.outras += 1
      r.problemas.push(`${onde}: recusa no console que não é de script: ${linha}`)
    }
  }

  if (embutidosNoConsole > recusasDeScriptEmbutido.length) {
    r.problemas.push(
      `${onde}: ${embutidosNoConsole} recusa(s) de script embutido no console para ` +
        `${recusasDeScriptEmbutido.length} evento(s)`
    )
  }

  if (r.scriptsEmbutidos === 0)
    r.problemas.push(`${onde}: nenhum script embutido no documento; nada a recusar foi medido`)
  if (recusasDeScriptEmbutido.length !== r.scriptsEmbutidos) {
    r.problemas.push(
      `${onde}: ${recusasDeScriptEmbutido.length} recusa(s) de script embutido para ` +
        `${r.scriptsEmbutidos} script(s) embutido(s) no documento (a exceção decidida é recusar todos, e só eles)`
    )
  }
  return r
}

/*
 * Planta cada linha de LINHAS_PLANTADAS no console, numa página nova, e devolve
 * o que o detector disse dela. O certo é um problema só, o da linha plantada.
 * O `addInitScript` escreve por fora da página: a política não o barra.
 */
export async function medirLinhasPlantadas(page: Page, url: string, onde: string) {
  const medidas: { nome: string; acusa: string; problemas: string[] }[] = []
  for (const { nome, texto, acusa } of LINHAS_PLANTADAS) {
    const aba = await page.context().newPage()
    const detector = await prepararDetector(aba)
    await aba.addInitScript((linha) => console.error(linha), texto)
    const { problemas } = await medirRecusas(aba, detector, url, onde)
    medidas.push({ nome, acusa, problemas })
    await aba.close()
  }
  return medidas
}

export type MedidaDaNaoPublicada = {
  problemas: string[]
  centro: string
  estilos: number
  titulos: string
  bytes: number
}

/* A 404 não publicada, já aberta na página: os cinco estilos, a centralização e o corpo. */
export async function medirNaoPublicada(
  page: Page,
  url: string,
  onde: string
): Promise<MedidaDaNaoPublicada> {
  const m: MedidaDaNaoPublicada = {
    problemas: [],
    centro: 'não medido',
    estilos: 0,
    titulos: '',
    bytes: 0,
  }
  const p = m.problemas

  const lido = await page.evaluate(() => {
    const h1s = Array.from(document.querySelectorAll('h1'))
    const h2s = Array.from(document.querySelectorAll('h2'))
    const h1 = h1s[0] ?? null
    const desc = (h2s[0]?.parentElement ?? null) as HTMLElement | null
    const fora = (h1?.parentElement?.parentElement ?? null) as HTMLElement | null
    const calc = (e: Element | null) => (e ? window.getComputedStyle(e) : null)
    const cFora = calc(fora)
    const cH1 = calc(h1)
    const cDesc = calc(desc)
    const cH2 = calc(h2s[0] ?? null)
    const cBody = calc(document.body)
    const caixaH1 = h1?.getBoundingClientRect()
    const caixaDesc = desc?.getBoundingClientRect()
    return {
      h1: h1s.map((e) => (e.textContent ?? '').trim()),
      h2: h2s.map((e) => (e.textContent ?? '').trim()),
      moldura: {
        header: document.querySelectorAll('header, [role="banner"]').length,
        footer: document.querySelectorAll('footer, [role="contentinfo"]').length,
        nav: document.querySelectorAll('nav, [role="navigation"]').length,
        dialog: document.querySelectorAll('dialog').length,
        links: document.querySelectorAll('a[href]').length,
      },
      titulo: document.title,
      janela: { largura: document.documentElement.clientWidth, altura: window.innerHeight },
      rolagem: {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      },
      body: cBody ? { margem: cBody.marginTop + ' ' + cBody.marginLeft } : null,
      fora: cFora
        ? {
            display: cFora.display,
            direcao: cFora.flexDirection,
            alinhamento: cFora.alignItems,
            justificacao: cFora.justifyContent,
            altura: fora!.getBoundingClientRect().height,
          }
        : null,
      h1Estilo: cH1
        ? {
            fonte: cH1.fontSize,
            linha: cH1.lineHeight,
            recuo: cH1.paddingRight,
            borda: cH1.borderRightWidth + ' ' + cH1.borderRightStyle,
          }
        : null,
      descEstilo: cDesc ? { display: cDesc.display } : null,
      h2Estilo: cH2 ? { fonte: cH2.fontSize, linha: cH2.lineHeight } : null,
      conjunto:
        caixaH1 && caixaDesc
          ? {
              esquerda: Math.min(caixaH1.left, caixaDesc.left),
              direita: Math.max(caixaH1.right, caixaDesc.right),
              topo: Math.min(caixaH1.top, caixaDesc.top),
              base: Math.max(caixaH1.bottom, caixaDesc.bottom),
              h1x: caixaH1.left,
              h1y: caixaH1.top,
            }
          : null,
    }
  })

  /* Q12 (a): o corpo atual. */
  if (lido.h1.length !== 1 || lido.h1[0] !== H1_DA_404_DO_NEXT)
    p.push(`${onde}: h1 ${JSON.stringify(lido.h1)}, esperado um só, "${H1_DA_404_DO_NEXT}"`)
  if (lido.h2.length !== 1 || lido.h2[0] !== H2_DA_404_DO_NEXT)
    p.push(`${onde}: h2 ${JSON.stringify(lido.h2)}, esperado um só, "${H2_DA_404_DO_NEXT}"`)
  const moldura = Object.entries(lido.moldura).filter(([, n]) => n > 0)
  if (moldura.length > 0)
    p.push(
      `${onde}: moldura na 404 não publicada: ${moldura.map(([k, n]) => `${k} ${n}`).join(', ')}`
    )
  if (lido.titulo !== PRIMEIRO_TITULO_DA_404_NAO_PUBLICADA)
    p.push(
      `${onde}: título da aba "${lido.titulo}", e não "${PRIMEIRO_TITULO_DA_404_NAO_PUBLICADA}"`
    )

  /* O primeiro <title> do HTML servido, lido como texto, sem navegador. */
  const resposta = await page.request.get(url, { maxRedirects: 0 })
  const html = await resposta.text()
  m.bytes = Buffer.byteLength(html)
  const titulos = [...html.matchAll(/<title>([^<]*)<\/title>/g)].map((t) => t[1] ?? '')
  m.titulos = titulos.map((t) => `"${t}"`).join(', ')
  if (titulos[0] !== PRIMEIRO_TITULO_DA_404_NAO_PUBLICADA)
    p.push(
      `${onde}: primeiro <title> do HTML "${titulos[0] ?? 'ausente'}", e não "${PRIMEIRO_TITULO_DA_404_NAO_PUBLICADA}"`
    )

  /* Q10 (b): cada um dos cinco estilos valeu. */
  const confere = (nome: string, ok: boolean, visto: unknown) => {
    if (ok) m.estilos += 1
    else p.push(`${onde}: estilo da 404 do Next não aplicado (${nome}): ${JSON.stringify(visto)}`)
  }
  confere(
    '<style>: body margem 0 e linha de 1 px à direita do h1',
    lido.body?.margem === '0px 0px' && lido.h1Estilo?.borda === '1px solid',
    { body: lido.body, borda: lido.h1Estilo?.borda }
  )
  confere(
    'bloco de fora: flex em coluna, centralizado, altura da janela',
    lido.fora?.display === 'flex' &&
      lido.fora.direcao === 'column' &&
      lido.fora.alinhamento === 'center' &&
      lido.fora.justificacao === 'center' &&
      Math.abs(lido.fora.altura - lido.janela.altura) <= FOLGA,
    { fora: lido.fora, janela: lido.janela }
  )
  confere(
    'h1: 24 px, linha 49 px, recuo 23 px',
    lido.h1Estilo?.fonte === '24px' &&
      lido.h1Estilo.linha === '49px' &&
      lido.h1Estilo.recuo === '23px',
    lido.h1Estilo
  )
  confere(
    'bloco do texto: inline-block',
    lido.descEstilo?.display === 'inline-block',
    lido.descEstilo
  )
  confere(
    'h2: 14 px, linha 49 px',
    lido.h2Estilo?.fonte === '14px' && lido.h2Estilo.linha === '49px',
    lido.h2Estilo
  )

  /* A centralização medida. */
  if (!lido.conjunto) {
    p.push(`${onde}: h1 ou bloco do texto ausente; centralização não medida`)
  } else {
    const c = lido.conjunto
    const dx = (c.esquerda + c.direita) / 2 - lido.janela.largura / 2
    const dy = (c.topo + c.base) / 2 - lido.janela.altura / 2
    m.centro =
      `h1 em x ${Math.round(c.h1x)} / y ${Math.round(c.h1y)} · desvio do centro ` +
      `${dx.toFixed(1)} px na horizontal, ${dy.toFixed(1)} px na vertical (janela ${lido.janela.largura}x${lido.janela.altura})`
    if (Math.abs(dx) > FOLGA || Math.abs(dy) > FOLGA)
      p.push(`${onde}: página fora do centro: ${m.centro}`)
  }

  /* RP-05. */
  if (lido.rolagem.scrollWidth > lido.rolagem.clientWidth)
    p.push(
      `${onde}: rolagem horizontal: scrollWidth ${lido.rolagem.scrollWidth} / clientWidth ${lido.rolagem.clientWidth}`
    )
  return m
}
