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
