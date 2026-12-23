import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { ORIGEM_R2_LIGADA } from '../../playwright.config'
import { ALVO_MINIMO, contarPedidos, esperarAnimacoes } from './apoio'
import { TEXTO_DO_BANCO } from './banco-falso/constantes.mjs'
import {
  ABRE_EM_NOVA_ABA,
  ANTERIORES,
  INSCRICAO,
  LINK_DA_INSCRICAO,
  PROXIMOS,
  hojeEmBrasilia,
  quandoEsperado,
} from './eventos-de-exemplo'
import {
  contorno,
  medirAlvos,
  nomeAcessivel,
  rolagemHorizontal,
  tabAte,
  titulosDeNivelUm,
  violacoesDoAxe,
} from './r2-ligada'

/*
 * /EVENTOS COM A R2 LIGADA (change pagina-eventos, tarefas 3.4 e 3.5; design.md D1 a D4, D8).
 *
 * Roda contra o servidor da R2 ligada, que lê o banco falso (tests/e2e/banco-falso/), nas
 * sete larguras. Os estados, o banco lento, o sinal de espera e a contagem de consultas
 * trocam o modo do banco falso, e por isso estão em eventos-estados.spec.ts.
 *
 * As datas do banco falso são relativas ao dia de Brasília. O que a tela deve mostrar é
 * calculado aqui, por uma conta que não é a do site (src/features/eventos/regras.ts).
 *
 * O EVENTO DO DIA, nos dois lados da meia-noite de Brasília: o de hoje às 00h00 tem de estar
 * em "Próximos", e o de ontem às 22h00, que já é hoje no horário universal, em "Anteriores".
 * Com a fronteira no horário universal, um dos dois troca de aba a qualquer hora do dia.
 */

const EVENTOS = '/eventos'
const ABAS = 'Escolher entre próximos e anteriores'
/* Até esta largura, as abas dividem o controle por igual (inicio-com-agenda-e-noticias, D7). */
const LARGURA_DAS_ABAS_IGUAIS = 480

const LISTAS = [
  { endereco: EVENTOS, aba: 'Próximos', esperados: PROXIMOS },
  { endereco: `${EVENTOS}?lista=anteriores`, aba: 'Anteriores', esperados: ANTERIORES },
  { endereco: `${EVENTOS}?lista=nao-existe`, aba: 'Próximos', esperados: PROXIMOS },
] as const

/*
 * Abre a página e devolve o dia de Brasília em que ela foi montada. Status diferente de 200
 * para aqui, com o endereço e o status: sem a página, os links para ela não deixam a rede
 * parar, e o teste só diria que o tempo acabou. Se a meia-noite passar durante a abertura,
 * abre de novo: a página e a conta têm de ser do mesmo dia.
 */
async function abrir(page: Page, endereco: string): Promise<string> {
  for (;;) {
    const hoje = hojeEmBrasilia()
    const resposta = await page.goto(`${ORIGEM_R2_LIGADA}${endereco}`, { waitUntil: 'load' })
    if (resposta?.status() !== 200)
      throw new Error(`${endereco} respondeu ${resposta?.status()}, e não 200`)
    await page.waitForLoadState('networkidle')
    if (hojeEmBrasilia() === hoje) return hoje
  }
}

type CartaoLido = {
  titulo: string
  dia: string
  mes: string
  porExtenso: string
  iso: string
  paragrafos: string[]
  vazios: number
  icones: string
  interativos: number
}

/*
 * As duas abas: até 480 px, metade do controle cada uma, sem vão à direita; acima, a largura
 * é a do texto de cada uma, como antes da inicio-com-agenda-e-noticias.
 */
async function medirAbas(page: Page, largura: number) {
  const { abas, controle, crescem } = await page
    .getByRole('navigation', { name: ABAS })
    .evaluate((navegacao) => {
      const links = Array.from(navegacao.querySelectorAll('a'))
      const lista = navegacao.querySelector('ul') as HTMLElement
      return {
        abas: links.map((link) => {
          const { left, right, width, height } = link.getBoundingClientRect()
          return { left, right, width, height }
        }),
        controle: { largura: lista.clientWidth, direita: lista.getBoundingClientRect().right },
        crescem: links.map((link) => getComputedStyle(link.parentElement as Element).flexGrow),
      }
    })
  const [a, b] = abas
  if (!a || !b) return { texto: 'sem as duas abas', problemas: ['sem as duas abas para medir'] }
  const diferenca = Math.abs(a.width - b.width)
  const vao = controle.direita - b.right
  const problemas = abas
    .filter(({ width, height }) => width < ALVO_MINIMO || height < ALVO_MINIMO)
    .map(({ width, height }) => `aba de ${width}x${height} px, abaixo de ${ALVO_MINIMO}`)
  if (largura <= LARGURA_DAS_ABAS_IGUAIS) {
    if (diferenca > 1) problemas.push(`abas de ${a.width} e ${b.width} px, e não iguais`)
    if (vao > 2 || a.width + b.width < controle.largura - 2)
      problemas.push(`as abas deixam ${vao} px à direita do controle`)
  } else if (crescem.join() !== '0,0' || diferenca <= 1)
    problemas.push(`acima de ${LARGURA_DAS_ABAS_IGUAIS} px, as abas mudaram de largura`)
  return {
    texto: `abas de ${a.width.toFixed(1)} e ${b.width.toFixed(1)} px`,
    problemas,
  }
}

async function lerCartoes(page: Page): Promise<CartaoLido[]> {
  return page.locator('main article').evaluateAll((artigos) =>
    artigos.map((artigo) => {
      const texto = (elemento: Element | null | undefined) =>
        (elemento?.textContent ?? '(ausente)').replace(/\s+/g, ' ').trim()
      const data = artigo.querySelector('time')
      const [dia, mes, porExtenso] = Array.from(data?.children ?? [])
      const escondidos =
        dia?.getAttribute('aria-hidden') === 'true' && mes?.getAttribute('aria-hidden') === 'true'
      return {
        titulo: texto(artigo.querySelector('h2')),
        dia: escondidos ? texto(dia) : '(o dia chega solto ao leitor de tela)',
        mes: texto(mes),
        porExtenso: porExtenso?.hasAttribute('aria-hidden') ? '(escondida)' : texto(porExtenso),
        iso: data?.getAttribute('datetime') ?? '(ausente)',
        paragrafos: Array.from(artigo.querySelectorAll('p')).map(texto),
        vazios: Array.from(artigo.querySelectorAll('p, div, span, h2')).filter(
          (elemento) => (elemento.textContent ?? '').trim() === '' && !elemento.querySelector('svg')
        ).length,
        /* O ícone de link externo: à vista, fora do leitor de tela e ao lado do título. */
        icones: Array.from(artigo.querySelectorAll('img, svg, picture'))
          .map((imagem) => {
            const caixa = imagem.getBoundingClientRect()
            const rotulo = imagem.closest('h2')?.querySelector('a > span')
            const titulo = rotulo?.getBoundingClientRect()
            if (caixa.width === 0 || !imagem.checkVisibility({ checkOpacity: true }))
              return 'escondido'
            if (!imagem.closest('[aria-hidden="true"]')) return 'lido pelo leitor de tela'
            if (!titulo) return 'fora do título'
            return caixa.left >= titulo.right && caixa.top < titulo.bottom
              ? 'ao lado do título'
              : 'longe do título'
          })
          .join(', '),
        interativos: artigo.querySelectorAll('a, button, input, [tabindex]').length,
      }
    })
  )
}

/* Uma coluna, com a data em cima, até 768 px; acima, data, texto e detalhes lado a lado. */
async function problemasDeColunas(page: Page, largura: number): Promise<string[]> {
  return page.locator('main article').evaluateAll((artigos, emColunas) => {
    const problemas: string[] = []
    artigos.forEach((artigo, i) => {
      const partes = Array.from(artigo.children).map((parte) => parte.getBoundingClientRect())
      if (artigo.getBoundingClientRect().width > 1000)
        problemas.push(`cartão ${i + 1} com mais de 1000 px`)
      for (let j = 1; j < partes.length; j += 1) {
        const antes = partes[j - 1] as DOMRect
        const depois = partes[j] as DOMRect
        const certo = emColunas ? depois.left >= antes.right : depois.top >= antes.bottom
        if (!certo)
          problemas.push(
            `cartão ${i + 1}: a parte ${j + 1} não está ${emColunas ? 'ao lado' : 'abaixo'} da ${j}`
          )
      }
    })
    return problemas
  }, largura > 768)
}

test('/eventos: as duas abas com os eventos certos, na ordem, com data e hora de Brasília, axe, rolagem, alvos e pedidos', async ({
  page,
}, informacoes) => {
  test.setTimeout(120_000)
  const projeto = informacoes.project.name
  const largura = page.viewportSize()?.width ?? 0
  const falhas: string[] = []
  const linhas: string[] = []
  let conferidas = 0
  let cartoesConferidos = 0

  for (const { endereco, aba, esperados } of LISTAS) {
    const problemas: string[] = []
    let hoje = ''
    const pedidos = await contarPedidos(page, async () => {
      hoje = await abrir(page, endereco)
    })
    problemas.push(...pedidos.externos.map((url) => `pedido a domínio externo: ${url}`))

    const main = page.getByRole('main')
    if (!(await main.getByText('Eventos', { exact: true }).isVisible()))
      problemas.push('sem o sobretítulo "Eventos"')
    const nivelUm = await page.getByRole('heading', { level: 1 }).allInnerTexts()
    if (nivelUm.join(' | ') !== 'Agenda da Liga')
      problemas.push(`títulos de nível 1 [${nivelUm.join(' | ')}], e não só "Agenda da Liga"`)

    const abas = page.getByRole('navigation', { name: ABAS })
    const rotulos = await abas.getByRole('link').allInnerTexts()
    if (rotulos.join(' | ') !== 'Próximos | Anteriores')
      problemas.push(`abas [${rotulos.join(' | ')}]`)
    const atuais = await abas.locator('a[aria-current="page"]').allInnerTexts()
    if (atuais.join(' | ') !== aba)
      problemas.push(`aba atual [${atuais.join(' | ')}], e não ${aba}`)
    const tracos = await abas
      .getByRole('link')
      .evaluateAll((links) => links.map((link) => getComputedStyle(link).textDecorationLine))
    const tracosEsperados = aba === 'Próximos' ? 'underline none' : 'none underline'
    if (tracos.join(' ') !== tracosEsperados)
      problemas.push(`traço das abas "${tracos.join(' ')}", e não "${tracosEsperados}"`)

    const cartoes = await lerCartoes(page)
    const titulosEsperados = esperados.map(({ titulo, link }) =>
      link ? `${titulo} ${ABRE_EM_NOVA_ABA}` : titulo
    )
    if (cartoes.map(({ titulo }) => titulo).join('\n') !== titulosEsperados.join('\n'))
      problemas.push(`cartões [${cartoes.map(({ titulo }) => titulo).join(' | ')}]`)
    else
      for (const [i, esperado] of esperados.entries()) {
        const lido = cartoes[i] as CartaoLido
        const quando = quandoEsperado(hoje, esperado.dias)
        const paragrafos = [
          esperado.descricao,
          esperado.local,
          esperado.hora,
          esperado.link ? INSCRICAO : null,
        ].filter((linha) => linha !== null)
        const doCartao = [
          [`${lido.dia} ${lido.mes}`, `${quando.dia} ${quando.mes}`],
          [lido.porExtenso, quando.porExtenso],
          [lido.iso, quando.iso],
          [lido.paragrafos.join(' | '), paragrafos.join(' | ')],
          [`${lido.vazios} vazios`, '0 vazios'],
          [`ícone ${lido.icones}`, `ícone ${esperado.link ? 'ao lado do título' : ''}`],
          [`${lido.interativos} interativos`, `${esperado.link ? 1 : 0} interativos`],
        ].filter(([agora, certo]) => agora !== certo)
        problemas.push(
          ...doCartao.map(([agora, certo]) => `"${esperado.titulo}": "${agora}", e não "${certo}"`)
        )
        if (doCartao.length === 0) cartoesConferidos += 1
      }
    problemas.push(...(await problemasDeColunas(page, largura)))
    const medidaDasAbas = await medirAbas(page, largura)
    problemas.push(...medidaDasAbas.problemas)
    if ((await page.content()).includes(TEXTO_DO_BANCO))
      problemas.push('a página mostra texto interno do banco')

    const doAxe = await violacoesDoAxe(page)
    problemas.push(...doAxe.map((v) => `axe: ${v}`))
    const rolagem = await rolagemHorizontal(page)
    if (rolagem.rola) problemas.push(`rolagem horizontal: ${rolagem.texto}`)
    const alvos = await medirAlvos(page)
    problemas.push(...alvos.abaixo)
    if (problemas.length === 0) conferidas += 1
    linhas.push(
      `${endereco}: ${cartoes.length} cartões · ${medidaDasAbas.texto} · axe ${doAxe.length} · ${rolagem.texto} · ` +
        `alvos ${alvos.medidos}, ${alvos.abaixo.length} abaixo · pedidos ${pedidos.total}, ` +
        `${pedidos.externos.length} externos`
    )
    falhas.push(...problemas.map((problema) => `${endereco}: ${problema}`))
  }

  console.log(
    `[${projeto}] /eventos: endereços conferidos: ${conferidas} de ${LISTAS.length} · ` +
      `cartões conferidos: ${cartoesConferidos} · ${largura > 768 ? 'três colunas' : 'uma coluna'}\n  ` +
      linhas.join('\n  ')
  )
  expect(falhas, `/eventos, ${projeto}:\n${falhas.join('\n')}`).toEqual([])
  expect(conferidas).toBe(LISTAS.length)
  expect(cartoesConferidos).toBe(2 * PROXIMOS.length + ANTERIORES.length)
})

/* O contraste entre o anel de foco e o fundo da própria opção, porque o anel fica por dentro. */
async function contrasteDoAnel(alvo: Locator): Promise<number> {
  return alvo.evaluate((elemento) => {
    const ler = (cor: string) => (cor.match(/[\d.]+/g) ?? []).map(Number)
    const luz = ([r = 0, g = 0, b = 0]: number[]) => {
      const canal = (valor: number) => {
        const v = valor / 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b)
    }
    let fundo: number[] = []
    for (let no: Element | null = elemento; no; no = no.parentElement) {
      fundo = ler(getComputedStyle(no).backgroundColor)
      if ((fundo[3] ?? 1) === 1) break
    }
    const a = luz(ler(getComputedStyle(elemento).outlineColor))
    const b = luz(fundo)
    return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100
  })
}

test('/eventos: as abas pelo teclado, com foco visível, 44 px, Enter e aria-current', async ({
  page,
}, informacoes) => {
  const projeto = informacoes.project.name
  const falhas: string[] = []
  const lidas: string[] = []
  let conferidas = 0
  await abrir(page, EVENTOS)
  const abas = page.getByRole('navigation', { name: ABAS })

  for (const { endereco, aba, esperados } of [LISTAS[1], LISTAS[0]]) {
    const antes = falhas.length
    const opcao = abas.getByRole('link', { name: aba, exact: true })
    if ((await tabAte(page, opcao)) === null) {
      falhas.push(`"${aba}" não recebe o foco pelo Tab`)
      continue
    }
    const comFoco = await contorno(opcao)
    const contraste = await contrasteDoAnel(opcao)
    const caixa = await opcao.boundingBox()
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await opcao.hover()
    const soComPonteiro = await contorno(opcao)
    if (comFoco === 'sem contorno' || comFoco === soComPonteiro)
      falhas.push(`"${aba}": foco "${comFoco}" não se distingue do ponteiro "${soComPonteiro}"`)
    if (contraste < 3) falhas.push(`"${aba}": anel de foco com contraste ${contraste}:1`)
    if (!caixa || caixa.width < ALVO_MINIMO || caixa.height < ALVO_MINIMO)
      falhas.push(`"${aba}": ${caixa?.width}x${caixa?.height} px, abaixo de ${ALVO_MINIMO}`)
    lidas.push(
      `"${aba}" ${Math.round(caixa?.width ?? 0)}x${Math.round(caixa?.height ?? 0)} px, foco ${comFoco}, ` +
        `${contraste}:1 · hover ${soComPonteiro}`
    )

    await tabAte(page, opcao)
    await page.keyboard.press('Enter')
    await page.waitForURL((url) => `${url.pathname}${url.search}` === endereco)
    await expect(abas.locator('a[aria-current="page"]'))
      .toHaveText([aba], { timeout: 10_000 })
      .catch(() => falhas.push(`depois do Enter, "${aba}" não é a única atual`))
    const cartoes = await page.locator('main article').count()
    if (cartoes !== esperados.length)
      falhas.push(`em "${aba}", ${cartoes} cartões, e não ${esperados.length}`)
    if ((await titulosDeNivelUm(page)) !== 1) falhas.push(`em "${aba}", não há um só nível 1`)

    /* Já escolhida, a aba tem outro fundo, e o anel, outra cor. */
    await tabAte(page, opcao)
    const focoNaAtual = await contorno(opcao)
    const contrasteNaAtual = await contrasteDoAnel(opcao)
    if (focoNaAtual === 'sem contorno' || contrasteNaAtual < 3)
      falhas.push(`"${aba}" atual: foco "${focoNaAtual}", contraste ${contrasteNaAtual}:1`)
    lidas.push(`"${aba}" já atual: foco ${focoNaAtual}, ${contrasteNaAtual}:1`)
    if (falhas.length === antes) conferidas += 1
  }
  console.log(
    `[${projeto}] /eventos, abas pelo teclado: ${conferidas} de 2\n  ${lidas.join('\n  ')}`
  )
  expect(falhas, `abas pelo teclado, ${projeto}:\n${falhas.join('\n')}`).toEqual([])
  expect(conferidas).toBe(2)
})

type LeituraDoCartao = {
  fundo: string
  transformacao: string
  sombra: string
  altura: number
  cores: string[]
  sublinhado: string
}

async function lerCartao(artigo: Locator): Promise<LeituraDoCartao> {
  return artigo.evaluate((elemento) => {
    const estilo = getComputedStyle(elemento)
    const link = elemento.querySelector('h2 a')
    return {
      fundo: estilo.backgroundColor,
      transformacao: estilo.transform,
      sombra: estilo.boxShadow,
      altura: (elemento as HTMLElement).offsetHeight,
      cores: Array.from(elemento.querySelectorAll('p')).map((p) => getComputedStyle(p).color),
      sublinhado: link ? getComputedStyle(link).textDecorationLine : '-',
    }
  })
}

const NEUTRO_700 = 'rgb(100, 92, 80)'
const NEUTRO_800 = 'rgb(71, 66, 56)'
const ROXO_700 = 'rgb(104, 63, 116)'
const ROXO_800 = 'rgb(78, 50, 96)'
/* Descrição, local, hora e "Inscrição prévia", nessa ordem. */
const CORES_PARADO = [NEUTRO_700, NEUTRO_700, NEUTRO_700, ROXO_700]
const CORES_EM_DESTAQUE = [NEUTRO_800, NEUTRO_800, NEUTRO_800, ROXO_800]

test('/eventos: o cartão com inscrição em destaque no mouse, no foco e pressionado, sem subir com movimento reduzido, e os sem link parados', async ({
  page,
}, informacoes) => {
  test.setTimeout(120_000)
  const projeto = informacoes.project.name
  const falhas: string[] = []
  const lidos: string[] = []
  let violacoes = 0
  let estadosConferidos = 0
  let paradosConferidos = 0
  await abrir(page, EVENTOS)
  const comLink = page.locator('main article').filter({ has: page.locator('h2 a') })
  await expect(comLink).toHaveCount(1)
  const link = comLink.locator('h2 a')
  const sair = async () => {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await page.mouse.move(0, 0)
    await esperarAnimacoes(page, 'main')
  }

  for (const movimento of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion: movimento })
    await sair()
    const parado = await lerCartao(comLink)
    if (parado.transformacao !== 'none' || parado.cores.join() !== CORES_PARADO.join())
      falhas.push(`parado: ${parado.transformacao}, cores ${parado.cores.join(' ')}`)
    const estados: Array<[string, () => Promise<void>]> = [
      ['mouse', () => comLink.hover()],
      [
        'foco',
        async () => {
          if ((await tabAte(page, link)) === null) falhas.push('o link não recebe o foco pelo Tab')
        },
      ],
      [
        'pressionado',
        async () => {
          await comLink.hover()
          await page.mouse.down()
        },
      ],
    ]
    for (const [nome, entrar] of estados) {
      const onde = movimento === 'reduce' ? `${nome}, movimento reduzido` : nome
      const antes = falhas.length
      await entrar()
      await esperarAnimacoes(page, 'main')
      const lido = await lerCartao(comLink)
      const subiu = lido.transformacao !== 'none'
      if (subiu !== (movimento === 'no-preference'))
        falhas.push(`${onde}: o cartão ${subiu ? 'subiu' : 'não subiu'} (${lido.transformacao})`)
      if (lido.fundo === parado.fundo) falhas.push(`${onde}: o fundo não mudou (${lido.fundo})`)
      if (lido.cores.join() !== CORES_EM_DESTAQUE.join())
        falhas.push(`${onde}: cores do texto ${lido.cores.join(' ')}`)
      if (lido.altura !== parado.altura)
        falhas.push(`${onde}: a altura mudou de ${parado.altura} para ${lido.altura} px`)
      if (lido.sublinhado !== 'none') falhas.push(`${onde}: o título ficou sublinhado`)
      if (nome === 'foco') {
        const anel = await link.evaluate((elemento) => {
          const estilo = getComputedStyle(elemento, '::after')
          return `${estilo.outlineStyle} ${estilo.outlineWidth}`
        })
        if (anel.startsWith('none') || anel.endsWith(' 0px'))
          falhas.push(`${onde}: sem anel em volta do cartão (${anel})`)
      }
      const doAxe = await violacoesDoAxe(page, 'main')
      violacoes += doAxe.length
      falhas.push(...doAxe.map((v) => `axe, ${onde}: ${v}`))
      if (nome === 'pressionado') {
        /* Solta fora do cartão: não é um clique. */
        await page.mouse.move(0, 0)
        await page.mouse.up()
      }
      await sair()
      if (falhas.length === antes) estadosConferidos += 1
      lidos.push(`${onde}: ${lido.transformacao}, fundo ${lido.fundo}, altura ${lido.altura} px`)
    }
  }

  /* Os sem link: os dois outros próximos e os dois anteriores, um deles com link gravado. */
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const endereco of [EVENTOS, `${EVENTOS}?lista=anteriores`]) {
    await abrir(page, endereco)
    const semLink = page.locator('main article').filter({ hasNot: page.locator('a') })
    for (const artigo of await semLink.all()) {
      const titulo = await artigo.locator('h2').innerText()
      await sair()
      const parado = JSON.stringify(await lerCartao(artigo))
      await artigo.hover()
      await esperarAnimacoes(page, 'main')
      if (JSON.stringify(await lerCartao(artigo)) !== parado)
        falhas.push(`"${titulo}", sem link, mudou com o mouse em cima`)
      else if ((await artigo.innerText()).includes(INSCRICAO))
        falhas.push(`"${titulo}", sem link, mostra "${INSCRICAO}"`)
      else paradosConferidos += 1
    }
  }

  console.log(
    `[${projeto}] /eventos, destaque do cartão: estados conferidos: ${estadosConferidos} de 6 · ` +
      `sem link e parados: ${paradosConferidos} de 4 · axe nos estados: ${violacoes}\n  ${lidos.join('\n  ')}`
  )
  expect(falhas, `destaque do cartão, ${projeto}:\n${falhas.join('\n')}`).toEqual([])
  expect(estadosConferidos).toBe(6)
  expect(paradosConferidos).toBe(4)
})

test('/eventos: qualquer ponto do cartão com inscrição abre a inscrição em outra aba, sem acesso à de origem', async ({
  page,
  context,
}, informacoes) => {
  const projeto = informacoes.project.name
  const falhas: string[] = []
  const comReferer: string[] = []
  /* O domínio não existe: a resposta é daqui, e nenhum pedido sai da máquina. */
  await context.route('https://exemplo.invalid/**', async (rota) => {
    const referer = (await rota.request().allHeaders())['referer']
    if (referer) comReferer.push(referer)
    await rota.fulfill({ contentType: 'text/html', body: '<title>inscrição</title>' })
  })
  await abrir(page, EVENTOS)
  const artigo = page.locator('main article').filter({ has: page.locator('h2 a') })
  const link = artigo.locator('h2 a')
  const nome = await nomeAcessivel(link)
  if (nome !== `${PROXIMOS[1]?.titulo} ${ABRE_EM_NOVA_ABA}`) falhas.push(`nome acessível "${nome}"`)
  const atributos = `${await link.getAttribute('target')} ${await link.getAttribute('rel')}`
  if (atributos !== '_blank noopener noreferrer') falhas.push(`target e rel "${atributos}"`)

  const { width, height } = (await artigo.boundingBox()) ?? { width: 0, height: 0 }
  /* Pelo mouse, e não pelo locator: quem recebe o clique é a camada do link, por cima. */
  const clicarEm = async (x: number, y: number) => {
    await artigo.scrollIntoViewIfNeeded()
    const caixa = await artigo.boundingBox()
    await page.mouse.click((caixa?.x ?? 0) + x, (caixa?.y ?? 0) + y)
  }
  const pontos: Array<[string, () => Promise<void>]> = [
    ['título', () => link.click()],
    ['quadro da data', () => clicarEm(width / 2, 40)],
    ['canto de baixo', () => clicarEm(width - 30, height - 12)],
    ['borda esquerda', () => clicarEm(12, height / 2)],
    [
      'Enter',
      async () => {
        await tabAte(page, link)
        await page.keyboard.press('Enter')
      },
    ],
  ]
  let abriram = 0
  for (const [ponto, acionar] of pontos) {
    const nova = page.waitForEvent('popup', { timeout: 5_000 }).catch(() => null)
    await acionar()
    const aberta = await nova
    if (!aberta) {
      falhas.push(`${ponto}: não abriu outra aba`)
      continue
    }
    await aberta.waitForLoadState()
    const lida = await aberta.evaluate(() => ({
      temOrigem: window.opener !== null,
      referrer: document.referrer,
    }))
    if (aberta.url() !== LINK_DA_INSCRICAO) falhas.push(`${ponto}: abriu ${aberta.url()}`)
    else if (lida.temOrigem || lida.referrer !== '')
      falhas.push(`${ponto}: a página aberta alcança a de origem (${JSON.stringify(lida)})`)
    else abriram += 1
    await aberta.close()
  }
  falhas.push(
    ...comReferer.map((referer) => `a inscrição recebeu o endereço de origem: ${referer}`)
  )
  if (new URL(page.url()).pathname !== EVENTOS) falhas.push(`a aba de origem foi a ${page.url()}`)
  console.log(
    `[${projeto}] /eventos, inscrição: ${abriram} de ${pontos.length} jeitos abrem outra aba ` +
      `(${pontos.map(([ponto]) => ponto).join(', ')}) · nome "${nome}" · com referer: ${comReferer.length}`
  )
  expect(falhas, `inscrição, ${projeto}:\n${falhas.join('\n')}`).toEqual([])
  expect(abriram).toBe(pontos.length)
})

test('/eventos: título da aba, descrição, canônico e compartilhamento, iguais nas duas abas', async ({
  page,
}, informacoes) => {
  const lerCabeca = () =>
    page.evaluate(() => {
      const meta = (seletor: string) =>
        document.head.querySelector(seletor)?.getAttribute('content') ?? '(ausente)'
      return {
        titulo: document.title,
        canonico:
          document.head.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '(ausente)',
        descricao: meta('meta[name="description"]'),
        ogTitulo: meta('meta[property="og:title"]'),
        ogDescricao: meta('meta[property="og:description"]'),
        ogEndereco: meta('meta[property="og:url"]'),
        ogImagem: meta('meta[property="og:image"]'),
      }
    })
  await page.goto(`${ORIGEM_R2_LIGADA}/sobre`)
  const { ogImagem } = await lerCabeca()
  expect(ogImagem, 'a imagem de compartilhamento de /sobre').toMatch(/^https?:\/\//)
  const descricao =
    'Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de artigos.'
  let conferidos = 0
  for (const { endereco } of LISTAS) {
    await page.goto(`${ORIGEM_R2_LIGADA}${endereco}`)
    expect(await lerCabeca(), endereco).toEqual({
      titulo: 'Eventos · LIACUP',
      canonico: 'https://liacup.com.br/eventos',
      descricao,
      ogTitulo: 'Eventos · LIACUP',
      ogDescricao: descricao,
      ogEndereco: 'https://liacup.com.br/eventos',
      ogImagem,
    })
    conferidos += 1
  }
  console.log(
    `[${informacoes.project.name}] /eventos, cabeça da página: ${conferidos} de ${LISTAS.length} endereços, 7 itens em cada`
  )
  expect(conferidos).toBe(LISTAS.length)
})
