/*
 * A FAIXA DE COR DA NOTÍCIA SEM FOTO (Emenda 1 da imagem-das-noticias; spec pagina-noticias, "O cartão reserva o lugar
 * da foto"). Não é spec: usam-no noticias.spec.ts, no Chromium e nas sete larguras, e navegadores.spec.ts, no motor do
 * iPhone. O banco falso, no modo normal, tem uma notícia com foto e uma sem, na mesma linha.
 *
 * O VÃO ANTES DA DATA se mede do fim do texto de cima até ela. O cartão do lado pode ser mais alto só por ter mais
 * texto: por isso o vão se compara com o de quando nenhum dos dois tem nada no alto. A mesma régua, só sem a faixa, tem
 * de ver o vão que havia antes da emenda.
 */
import { expect, type Page } from '@playwright/test'

/** --color-accent-300, #dcc5e8, uma cor da liga que já existia. */
const COR = 'rgb(220, 197, 232)'
/** Até aqui, os cartões ficam um embaixo do outro. */
const COLUNA_UNICA = 768

const lerCartoes = (page: Page) =>
  page.evaluate(() => {
    /* Na inicial, o evento também é um <article>: os das notícias são os da lista em que há foto. */
    const comFoto = document.querySelector('main article img')?.closest('article')
    const artigos = [...(comFoto?.closest('ul')?.querySelectorAll('article') ?? [])]
    const semFoto = artigos.find((artigo) => !artigo.querySelector('img'))
    const foto = comFoto?.firstElementChild as HTMLElement | null | undefined
    const faixa = semFoto?.firstElementChild as HTMLElement | null | undefined
    if (!comFoto || !semFoto || !foto || !faixa) return null
    const caixa = (elemento: Element) => {
      const { x, y, width, height } = elemento.getBoundingClientRect()
      return { x, y, width, height }
    }
    const vao = () => {
      const data = semFoto.querySelector('p:last-of-type')
      const texto = data?.previousElementSibling
      if (!data || !texto) return NaN
      const trecho = document.createRange()
      trecho.selectNodeContents(texto)
      return data.getBoundingClientRect().top - trecho.getBoundingClientRect().bottom
    }
    const estilo = getComputedStyle(faixa)
    const lido = {
      artigos: artigos.length,
      foto: caixa(foto),
      faixa: caixa(faixa),
      cor: estilo.backgroundColor,
      desenho: `${estilo.backgroundImage} ${getComputedStyle(faixa, '::before').content} ${getComputedStyle(faixa, '::after').content}`,
      vazia: faixa.childNodes.length === 0,
      escondida: faixa.getAttribute('aria-hidden'),
      vao: vao(),
      vaoSemNada: NaN,
      vaoSemAFaixa: NaN,
    }
    faixa.style.display = 'none'
    lido.vaoSemAFaixa = vao()
    foto.style.display = 'none'
    lido.vaoSemNada = vao()
    foto.style.display = faixa.style.display = ''
    return lido
  })

/** Mede a página já aberta. `faltas` vazio e uma linha de registro com os números. */
export async function medirAFaixa(page: Page, onde: string) {
  const largura = page.viewportSize()?.width ?? 0
  const lido = await lerCartoes(page)
  if (!lido) return { faltas: [`${onde}: sem um cartão com foto e um sem`], registro: '' }
  const { foto, faixa, vao, vaoSemNada, vaoSemAFaixa } = lido
  const faltas: string[] = []
  const falta = (oQue: string) => faltas.push(`${onde}, ${largura} px: ${oQue}`)
  const perto = (a: number, b: number) => Math.abs(a - b) <= 0.5

  if (largura > COLUNA_UNICA) {
    if (!perto(faixa.width, foto.width) || !perto(faixa.height, foto.height))
      falta(
        `a faixa tem ${faixa.width} × ${faixa.height} px, e a foto, ${foto.width} × ${foto.height}`
      )
    if (faixa.height < 100) falta(`a faixa tem só ${faixa.height} px de altura`)
    if (!perto(faixa.y, foto.y)) falta('a faixa não está na linha da foto')
    if (lido.cor !== COR) falta(`a cor da faixa é ${lido.cor}`)
    if (!(vaoSemAFaixa - vaoSemNada > 100)) falta('a régua não vê o vão que a faixa tira')
  } else if (faixa.width > 0 || faixa.height > 0)
    falta(`em coluna única, há uma faixa de ${faixa.width} × ${faixa.height} px`)
  if (!perto(vao, vaoSemNada)) falta(`${vao} px antes da data, e ${vaoSemNada} sem a foto do lado`)
  if (!lido.vazia || lido.desenho !== 'none none none')
    falta(`a faixa tem desenho ou texto: ${lido.desenho}`)
  if (lido.escondida !== 'true') falta('a faixa não está fora do leitor de tela')
  const daLista = page
    .getByRole('list')
    .filter({ has: page.locator('article img') })
    .last()
  const semFoto = daLista.locator('article').filter({ hasNot: page.locator('img') })
  const falado = await semFoto.first().ariaSnapshot()
  if (/\b(img|image|presentation|figure)\b/.test(falado)) falta(`o leitor de tela lê: ${falado}`)

  const px = (valor: number) => Math.round(valor * 10) / 10
  return {
    faltas,
    registro:
      `${onde}, ${largura} px: cartões ${lido.artigos} · foto ${px(foto.width)} × ${px(foto.height)} · faixa ` +
      `${px(faixa.width)} × ${px(faixa.height)} · antes da data ${px(vao)} px, sem foto nenhuma ${px(vaoSemNada)}, ` +
      `e sem a faixa seriam ${px(vaoSemAFaixa)}`,
  }
}

/** Em /noticias e na inicial, na largura da janela. */
export async function conferirAFaixa(page: Page, origem: string) {
  const faltas: string[] = []
  const registros: string[] = []
  for (const caminho of ['/noticias', '/']) {
    await page.goto(origem + caminho, { waitUntil: 'networkidle' })
    const medida = await medirAFaixa(page, caminho)
    faltas.push(...medida.faltas)
    registros.push(medida.registro)
  }
  console.log(`a faixa da notícia sem foto:\n  ${registros.join('\n  ')}`)
  expect(faltas.join('\n')).toBe('')
  expect(registros.filter(Boolean)).toHaveLength(2)
}
