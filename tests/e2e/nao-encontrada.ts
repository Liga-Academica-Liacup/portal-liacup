/*
 * Apoio da página de não encontrada (preparar-lancamento, design.md D4; spec
 * navegacao-publica, "Endereço sem página mostra a página de não encontrada
 * com a moldura do site").
 *
 * Não é spec. Usado pelo pagina-nao-encontrada.spec.ts, nas 7 larguras do
 * Chromium, e pelo navegadores.spec.ts, no WebKit em 390 e 1280 px, para que
 * as duas medições sejam a mesma.
 */
import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { ALVO_MINIMO, TAGS_DO_AXE, contarPedidos, esperarAnimacoes } from './apoio'

export const TITULO_DA_404 = 'Página não encontrada'
export const TITULO_DA_ABA_DA_404 = 'Página não encontrada · LIACUP'
export const LINK_PARA_A_INICIAL = 'Voltar para a página inicial'

export type MedidaDaNaoEncontrada = {
  problemas: string[]
  status: number
  axe: number
  regrasDoAxe: number
  rolagem: string
  alvos: number
  alvosPequenos: number
  link: string
  pedidos: number
  externos: number
  menu: string
}

/*
 * Abre a página de não encontrada e mede tudo o que a spec pede: 404 sem
 * redirecionamento, moldura, um h1, o link para a inicial (com a caixa de pelo
 * menos 44 px), título da aba, noindex, nenhum aria-current, axe com o menu
 * fechado e aberto, rolagem horizontal, todo alvo visível e nenhum pedido
 * externo. Os problemas nomeiam o que faltou; quem chama põe a largura.
 */
export async function medirNaoEncontrada(
  page: Page,
  url: string,
  comToque = false
): Promise<MedidaDaNaoEncontrada> {
  const medida: MedidaDaNaoEncontrada = {
    problemas: [],
    status: 0,
    axe: 0,
    regrasDoAxe: 0,
    rolagem: 'não medida',
    alvos: 0,
    alvosPequenos: 0,
    link: 'não medido',
    pedidos: 0,
    externos: 0,
    menu: 'sem botão',
  }
  const p = medida.problemas

  const primeira = await page.request.get(url, { maxRedirects: 0 })
  if (primeira.status() !== 404 || primeira.headers()['location'] !== undefined) {
    p.push(
      `primeira resposta ${primeira.status()}, Location ${primeira.headers()['location'] ?? 'ausente'} (esperado 404 sem Location)`
    )
  }

  const pedidos = await contarPedidos(page, async () => {
    const resposta = await page.goto(url, { waitUntil: 'networkidle' })
    medida.status = resposta?.status() ?? 0
    if (medida.status !== 404) p.push(`respondeu ${medida.status}, e não 404`)
    const caminho = new URL(page.url()).pathname
    if (caminho !== new URL(url).pathname) p.push(`terminou em ${caminho}, sem ficar no endereço`)

    for (const [papel, nome] of [
      ['banner', 'cabeçalho'],
      ['contentinfo', 'rodapé'],
      ['main', 'conteúdo principal'],
    ] as const) {
      const quantos = await page.getByRole(papel).count()
      if (quantos !== 1) p.push(`${nome} (papel ${papel}) aparece ${quantos} vezes, e não 1`)
    }

    const titulos = await page.getByRole('heading', { level: 1 }).allInnerTexts()
    if (titulos.length !== 1 || titulos[0]?.trim() !== TITULO_DA_404) {
      p.push(`títulos de nível 1: ${JSON.stringify(titulos)}, esperado um só, "${TITULO_DA_404}"`)
    }

    const cabeca = await page.evaluate(() => ({
      titulo: document.title,
      robots: Array.from(document.querySelectorAll('meta[name="robots"]')).map(
        (meta) => meta.getAttribute('content') ?? ''
      ),
      atuais: Array.from(document.querySelectorAll('[aria-current]')).map(
        (elemento) =>
          `<${elemento.tagName.toLowerCase()}> "${(elemento.textContent ?? '').trim().slice(0, 30)}" aria-current="${elemento.getAttribute('aria-current')}"`
      ),
    }))
    if (cabeca.titulo !== TITULO_DA_ABA_DA_404)
      p.push(`título da aba "${cabeca.titulo}", e não "${TITULO_DA_ABA_DA_404}"`)
    if (!cabeca.robots.some((valor) => /noindex/i.test(valor)))
      p.push(`meta robots sem noindex: ${JSON.stringify(cabeca.robots)}`)
    if (cabeca.atuais.length > 0) p.push(`destino marcado como atual: ${cabeca.atuais.join(' | ')}`)

    const link = page.getByRole('main').getByRole('link', { name: LINK_PARA_A_INICIAL })
    const quantos = await link.count()
    if (quantos !== 1) {
      p.push(`link "${LINK_PARA_A_INICIAL}" para /: ${quantos} na página, e não 1`)
    } else {
      const href = await link.getAttribute('href')
      const caixa = await link.boundingBox()
      const largura = Math.round((caixa?.width ?? 0) * 100) / 100
      const altura = Math.round((caixa?.height ?? 0) * 100) / 100
      medida.link = `href "${href}" · ${largura}x${altura}`
      if (href !== '/') p.push(`link "${LINK_PARA_A_INICIAL}" aponta para "${href}", e não para /`)
      if (largura < ALVO_MINIMO || altura < ALVO_MINIMO)
        p.push(`link "${LINK_PARA_A_INICIAL}" ${largura}x${altura}, abaixo de ${ALVO_MINIMO} px`)
    }

    const axe = await new AxeBuilder({ page }).withTags(TAGS_DO_AXE).analyze()
    medida.axe += axe.violations.length
    medida.regrasDoAxe = axe.passes.length + axe.violations.length
    p.push(
      ...axe.violations.map((v) => `axe, menu fechado: ${v.id} (${v.nodes.length}): ${v.help}`)
    )

    const rolagem = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    medida.rolagem = `scrollWidth ${rolagem.scrollWidth} / clientWidth ${rolagem.clientWidth}`
    if (rolagem.scrollWidth > rolagem.clientWidth) p.push(`rolagem horizontal: ${medida.rolagem}`)

    await medirAlvos(page, 'body', medida)

    const botao = page.getByRole('button', { name: 'Abrir menu de navegação' })
    if (await botao.isVisible()) {
      if (comToque) await botao.tap()
      else await botao.click()
      await expect(page.locator('dialog[open]')).toBeVisible()
      await esperarAnimacoes(page, 'dialog[open]')
      await medirAlvos(page, 'dialog[open]', medida)
      const doMenu = await new AxeBuilder({ page })
        .withTags(TAGS_DO_AXE)
        .include('dialog[open]')
        .analyze()
      medida.axe += doMenu.violations.length
      p.push(...doMenu.violations.map((v) => `axe, menu aberto: ${v.id}: ${v.help}`))
      const fechar = page.getByRole('button', { name: 'Fechar menu' })
      if (comToque) await fechar.tap()
      else await fechar.click()
      await expect(page.locator('dialog[open]')).toHaveCount(0)
      medida.menu = 'abriu, passou no axe e fechou'
    }
  })
  medida.pedidos = pedidos.total
  medida.externos = pedidos.externos.length
  p.push(...pedidos.externos.map((endereco) => `pedido a domínio externo: ${endereco}`))
  return medida
}

/* Todo alvo visível em `escopo`, com o mínimo de 44 px. */
async function medirAlvos(page: Page, escopo: string, medida: MedidaDaNaoEncontrada) {
  const alvos = await page.evaluate(
    ({ escopo, minimo }) => {
      const raiz = document.querySelector(escopo)
      if (!raiz) return []
      const seletor =
        'a[href], button, input, select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])'
      return Array.from(raiz.querySelectorAll<HTMLElement>(seletor))
        .filter((elemento) => {
          const caixa = elemento.getBoundingClientRect()
          return (
            elemento.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
            caixa.width > 0 &&
            caixa.height > 0
          )
        })
        .map((elemento) => {
          const caixa = elemento.getBoundingClientRect()
          const nome = (elemento.getAttribute('aria-label') ?? elemento.textContent ?? '').trim()
          return {
            descricao: `<${elemento.tagName.toLowerCase()}> "${nome.slice(0, 40)}" ${Math.round(caixa.width)}x${Math.round(caixa.height)}`,
            pequeno: caixa.width < minimo || caixa.height < minimo,
          }
        })
    },
    { escopo, minimo: ALVO_MINIMO }
  )
  medida.alvos += alvos.length
  for (const alvo of alvos.filter((a) => a.pequeno)) {
    medida.alvosPequenos += 1
    medida.problemas.push(`alvo abaixo de ${ALVO_MINIMO} px (${escopo}): ${alvo.descricao}`)
  }
}

/*
 * EMENDA 1 DA PREPARAR-LANCAMENTO (decisão do Gabriel, 16/12/2026; spec
 * navegacao-publica, os quatro cenários "(Emenda 1)"). Mede, na 404 publicada
 * já aberta e com o menu fechado, o que a emenda acrescentou: o "404" visível,
 * o parágrafo literal, a arte decorativa fora do leitor de tela e a composição.
 *
 * EMENDA 2 (decisão do Gabriel, 17/12/2026): até 1024 px, uma coluna só com o
 * texto e o botão; a arte fica no DOM, oculta e sem ocupar espaço. Acima de
 * 1024 px, a arte visível, à direita do texto, lado a lado.
 *
 * Não repete o que o medirNaoEncontrada já mede (h1 único, link e alvo, axe,
 * rolagem, pedidos externos). A arte é achada pela estrutura, e não pela
 * classe nem pelo aria-hidden: o h1 mora na coluna do texto, e a arte é a
 * outra filha da grade. Assim, a arte sem aria-hidden continua achada, e a
 * falha diz o que faltou.
 */
export const NUMERO_DA_404 = '404'
export const PARAGRAFO_DA_404 =
  'Não encontramos o que você procurava. O link pode estar errado ou desatualizado, ou a página foi removida.'

/* Acima desta largura, texto e arte lado a lado; até ela, arte oculta (Emenda 2). */
export const LIMITE_DE_UMA_COLUNA = 1024

/* O que o leitor de tela anuncia no conteúdo principal, e nada mais. */
const ANUNCIADOS_NO_PRINCIPAL = [
  `region "${TITULO_DA_404}"`,
  `heading "${TITULO_DA_404}" [level=1]`,
  `paragraph: "${NUMERO_DA_404}"`,
  `paragraph: ${PARAGRAFO_DA_404}`,
  `link "${LINK_PARA_A_INICIAL}"`,
]

export type MedidaDaEmenda = {
  problemas: string[]
  composicao: string
  anunciados: number
  arte: string
  /* null quando a arte não foi achada. */
  arteVisivel: boolean | null
}

export async function medirEmendaDaNaoEncontrada(
  page: Page,
  largura: number
): Promise<MedidaDaEmenda> {
  const p: string[] = []
  const principal = page.getByRole('main')

  const numero = principal.getByText(NUMERO_DA_404, { exact: true })
  const numeros = await numero.count()
  if (numeros !== 1) p.push(`"${NUMERO_DA_404}" no conteúdo principal: ${numeros}, e não 1`)
  else if (!(await numero.isVisible())) p.push(`"${NUMERO_DA_404}" existe, mas não está visível`)

  const paragrafo = principal.locator('p').filter({ hasText: PARAGRAFO_DA_404 })
  const paragrafos = await paragrafo.count()
  const textosDosParagrafos = (await principal.locator('p').allInnerTexts()).map((t) => t.trim())
  if (paragrafos !== 1 || !textosDosParagrafos.includes(PARAGRAFO_DA_404)) {
    p.push(
      `parágrafo literal ausente: ${paragrafos} <p> com o texto; os <p> do conteúdo principal são ${JSON.stringify(textosDosParagrafos)}`
    )
  }

  /* A arvore de acessibilidade do <main>: só o título, o "404", o parágrafo e o link. */
  const arvore = (await principal.ariaSnapshot())
    .split('\n')
    .map((linha) => linha.trim().replace(/^- /, '').replace(/:$/, ''))
    .filter((linha) => linha !== '' && linha !== 'main' && !linha.startsWith('/url'))
  const anunciados = arvore.length
  const sobra = arvore.filter((linha) => !ANUNCIADOS_NO_PRINCIPAL.includes(linha))
  const faltam = ANUNCIADOS_NO_PRINCIPAL.filter((linha) => !arvore.includes(linha))
  if (sobra.length > 0)
    p.push(`anunciado no conteúdo principal além do esperado: ${sobra.join(' | ')}`)
  if (faltam.length > 0) p.push(`não anunciado no conteúdo principal: ${faltam.join(' | ')}`)

  /*
   * A composição não depende do texto literal (que tem a conferência dele,
   * acima): o parágrafo é o <p> da coluna do texto que não é o "404". Assim um
   * texto trocado não esconde uma composição errada.
   */
  const leitura = await page.evaluate((numeroDaPagina) => {
    const h1 = document.querySelector('main h1')
    const coluna = h1?.parentElement ?? null
    const grade = coluna?.parentElement ?? null
    const outras = grade ? Array.from(grade.children).filter((filho) => filho !== coluna) : []
    const arte = outras.length === 1 ? (outras[0] as HTMLElement) : null
    const caixa = (elemento: Element | null | undefined) => {
      if (!elemento) return null
      const r = elemento.getBoundingClientRect()
      return { esquerda: r.left, direita: r.right, topo: r.top, base: r.bottom }
    }
    const paragrafo = Array.from(coluna?.querySelectorAll('p') ?? []).find(
      (el) => (el.textContent ?? '').trim() !== numeroDaPagina
    )
    if (!arte) return { arte: null, filhosDaGrade: outras.length + (coluna ? 1 : 0) }
    const imagens = Array.from(arte.querySelectorAll('img'))
    const logos = imagens.filter((img) =>
      decodeURIComponent(img.getAttribute('src') ?? '').includes('logo-liacup')
    )
    const comNome = Array.from(arte.querySelectorAll('*'))
      .concat(arte)
      .filter(
        (el) =>
          ['aria-label', 'aria-labelledby', 'title'].some(
            (atributo) => (el.getAttribute(atributo) ?? '').trim() !== ''
          ) ||
          (el.tagName === 'IMG' && (el.getAttribute('alt') ?? '').trim() !== '')
      )
      .map((el) => `<${el.tagName.toLowerCase()}>`)
    const focaveis = arte.querySelectorAll(
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ).length
    return {
      arte: {
        ariaHidden: arte.getAttribute('aria-hidden'),
        texto: (arte.textContent ?? '').trim(),
        imagens: imagens.length,
        logos: logos.length,
        altDasLogos: logos.map((img) => (img.hasAttribute('alt') ? img.getAttribute('alt') : null)),
        comNome,
        focaveis,
        visivel: arte.checkVisibility(),
      },
      filhosDaGrade: outras.length + 1,
      caixas: {
        h1: caixa(h1),
        paragrafo: caixa(paragrafo),
        link: caixa(coluna?.querySelector('a[href]')),
        coluna: caixa(coluna),
        arte: caixa(arte),
      },
    }
  }, NUMERO_DA_404)

  let composicao = 'não medida'
  let resumoDaArte = 'não achada'
  let arteVisivel: boolean | null = null
  if (!leitura.arte || !('caixas' in leitura) || !leitura.caixas) {
    p.push(
      `arte não achada: a grade do h1 tem ${leitura.filhosDaGrade} filho(s), e não 2 (a coluna do texto e a arte)`
    )
  } else {
    const a = leitura.arte
    resumoDaArte =
      `aria-hidden "${a.ariaHidden}" · texto ${a.texto.length} caracteres · imagens ${a.imagens}` +
      ` · logo ${a.logos} com alt ${JSON.stringify(a.altDasLogos)} · nomes ${a.comNome.length} · focáveis ${a.focaveis}`
    if (a.ariaHidden !== 'true')
      p.push(`arte sem aria-hidden="true" (aria-hidden ${JSON.stringify(a.ariaHidden)})`)
    if (a.texto !== '') p.push(`arte com texto: "${a.texto.slice(0, 60)}"`)
    if (a.comNome.length > 0) p.push(`arte com nome acessível em: ${a.comNome.join(', ')}`)
    if (a.focaveis > 0) p.push(`arte com ${a.focaveis} elemento(s) focável(is)`)
    if (a.logos !== 1) p.push(`arte com ${a.logos} imagem(ns) da logo, e não 1`)
    if (a.altDasLogos.some((alt) => alt !== ''))
      p.push(`logo da arte com alt ${JSON.stringify(a.altDasLogos)}, e não ""`)
    const { h1, paragrafo, link, coluna, arte } = leitura.caixas
    const r = (n: number) => Math.round(n)
    if (largura <= LIMITE_DE_UMA_COLUNA) {
      /*
       * Emenda 2: em uma coluna, a arte continua no DOM, mas oculta e sem
       * ocupar espaço; o conteúdo principal mostra o título, o "404", o
       * parágrafo e o link.
       */
      arteVisivel = a.visivel
      const ocupa = arte
        ? `${r(arte.direita - arte.esquerda)}x${r(arte.base - arte.topo)}`
        : 'sem caixa'
      composicao = `uma coluna, arte oculta: visível ${a.visivel ? 'sim' : 'não'} · ocupa ${ocupa}`
      if (a.visivel)
        p.push(
          `até ${LIMITE_DE_UMA_COLUNA} px, a arte está visível, e devia estar oculta (Emenda 2)`
        )
      if (arte && (arte.direita - arte.esquerda > 0 || arte.base - arte.topo > 0))
        p.push(
          `até ${LIMITE_DE_UMA_COLUNA} px, a arte ocupa ${ocupa} px, e devia não ocupar espaço (Emenda 2)`
        )
      const faltando = Object.entries({ h1, paragrafo, link })
        .filter(([, c]) => !c || c.direita - c.esquerda <= 0 || c.base - c.topo <= 0)
        .map(([n]) => n)
      if (faltando.length > 0)
        p.push(`até ${LIMITE_DE_UMA_COLUNA} px, sem caixa visível no texto: ${faltando.join(', ')}`)
    } else {
      arteVisivel = a.visivel
      if (!a.visivel)
        p.push(
          `acima de ${LIMITE_DE_UMA_COLUNA} px, a arte não está visível, e devia estar (Emenda 2)`
        )
      if (!h1 || !paragrafo || !link || !coluna || !arte) {
        p.push(
          `composição sem caixa de: ${Object.entries(leitura.caixas)
            .filter(([, c]) => !c)
            .map(([n]) => n)
            .join(', ')}`
        )
      } else {
        composicao =
          `lado a lado: texto x ${r(coluna.esquerda)}-${r(coluna.direita)} · arte x ${r(arte.esquerda)}-${r(arte.direita)}` +
          ` · texto y ${r(coluna.topo)}-${r(coluna.base)}, arte y ${r(arte.topo)}-${r(arte.base)}`
        if (arte.direita - arte.esquerda <= 0 || arte.base - arte.topo <= 0)
          p.push(
            `acima de ${LIMITE_DE_UMA_COLUNA} px, a arte não ocupa espaço (${r(arte.direita - arte.esquerda)}x${r(arte.base - arte.topo)})`
          )
        if (arte.esquerda < coluna.direita)
          p.push(
            `acima de ${LIMITE_DE_UMA_COLUNA} px, a arte (x ${r(arte.esquerda)}) não fica à direita do texto (fim em x ${r(coluna.direita)})`
          )
        if (arte.topo >= coluna.base || arte.base <= coluna.topo)
          p.push(
            `acima de ${LIMITE_DE_UMA_COLUNA} px, texto (y ${r(coluna.topo)}-${r(coluna.base)}) e arte (y ${r(arte.topo)}-${r(arte.base)}) não ficam lado a lado`
          )
      }
    }
  }
  return { problemas: p, composicao, anunciados, arte: resumoDaArte, arteVisivel }
}
