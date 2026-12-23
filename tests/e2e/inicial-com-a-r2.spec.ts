import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { ORIGEM_PUBLICADO, ORIGEM_R2_LIGADA } from '../../playwright.config'
import { compor } from './anel-de-foco'
import { esperarAnimacoes } from './apoio'
import { ABRE_EM_NOVA_ABA, LINK_DA_INSCRICAO } from './eventos-de-exemplo'
import {
  AGENDA,
  NORMAL,
  NOTICIAS,
  TODAS_AS_NOTICIAS,
  VER_AGENDA,
  abrirInicial,
  conferirOFoco,
  medirAcessibilidade,
  problemasDaInicial,
} from './inicial-da-r2'
import type { Rgb } from './leitura-da-inicial'
import { contraste, nomeDaCor, razao } from './leitura-da-inicial'
import { contorno, nomeAcessivel, tabAte, violacoesDoAxe } from './r2-ligada'

/*
 * A INICIAL COM A R2 LIGADA (change inicio-com-agenda-e-noticias, tarefas 3.2 e 3.4; design.md
 * D1, D3, D4 e D8). Lê o banco falso no modo normal: três próximos eventos e duas notícias. Os
 * outros números de itens, os estados e a espera trocam o modo, e estão no inicial-estados.ts.
 *
 * O primeiro teste roda nas sete larguras, uma por projeto. O destaque, o contraste e a
 * navegação não mudam entre elas além da coluna: são medidos em 390 e 1280 px.
 *
 * O TAMANHO DOS BOTÕES DO HERO é medido aqui com a R2 desligada E ligada. Ao entrar no pacote
 * a folha dos blocos novos, a ordem das folhas mudou, e o contrato do botão passou a vencer o
 * hero: os botões encolheram na R1, sem nenhuma diferença no HTML nem no retrato da regra A.
 * O que se compara é o estilo calculado, que não muda entre o Linux e o Windows.
 */

const PROJETOS_DO_DESTAQUE = ['largura-390', 'largura-1280']

/* Só a agenda: as borboletas do hero voam sem parar, e esperar o <main> não acabaria. */
const SECAO_DA_AGENDA = `main section:has(h2:text-is("${AGENDA}"))`

const secaoDe = (page: Page, titulo: string) =>
  page
    .getByRole('main')
    .locator('section')
    .filter({ has: page.getByRole('heading', { level: 2, name: titulo, exact: true }) })

test('a inicial com a R2 ligada: blocos na ordem, textos, eventos e notícias certos, colunas, axe, rolagem, alvos, pedidos e a ordem de foco', async ({
  page,
}, informacoes) => {
  const projeto = informacoes.project.name
  const aberta = await abrirInicial(page, ORIGEM_R2_LIGADA)
  const falhas = [...aberta.problemas, ...(await problemasDaInicial(page, NORMAL, aberta.hoje))]
  const listas: number[] = []
  for (const titulo of [AGENDA, NOTICIAS])
    listas.push(await secaoDe(page, titulo).getByRole('list').getByRole('listitem').count())
  if (listas.join() !== '3,2') falhas.push(`itens de lista anunciados: ${listas.join(' e ')}`)
  const medida = await medirAcessibilidade(page)
  falhas.push(...medida.problemas)

  const foco = await conferirOFoco(page)
  falhas.push(...foco.problemas)

  console.log(
    `[${projeto}] inicial, R2 ligada: itens anunciados ${listas.join(' e ')} · ` +
      `violações do axe: ${medida.violacoes} · alvos medidos: ${medida.alvos} · ` +
      `pedidos: ${aberta.pedidos}, ${aberta.externos} externos · focos com anel, na ordem de leitura: ${foco.focos}`
  )
  expect(falhas, `inicial com a R2 ligada, ${projeto}:\n${falhas.join('\n')}`).toEqual([])
})

/* Escritos aqui a partir do protótipo, nos degraus dos tokens: --space-3 e --space-6, 15 px. */
const TAMANHO_DO_BOTAO = 'padding 13.2px 26.4px · letra 15px'

test('o tamanho dos botões do hero e da 404, e a borboleta pequena, iguais com a R2 desligada e ligada', async ({
  page,
}, informacoes) => {
  const projeto = informacoes.project.name
  const largura = page.viewportSize()?.width ?? 0
  const falhas: string[] = []
  const lidos: string[] = []
  const medir = (botoes: Locator) =>
    botoes.evaluateAll((elementos) =>
      elementos.map((elemento) => {
        const { paddingTop, paddingRight, paddingBottom, paddingLeft, fontSize } =
          getComputedStyle(elemento)
        const iguais = paddingTop === paddingBottom && paddingLeft === paddingRight
        return {
          tamanho: `padding ${iguais ? `${paddingTop} ${paddingLeft}` : 'desigual'} · letra ${fontSize}`,
          altura: elemento.getBoundingClientRect().height,
        }
      })
    )
  let botoesMedidos = 0
  for (const [modo, origem] of [
    ['R2 desligada', ORIGEM_PUBLICADO],
    ['R2 ligada', ORIGEM_R2_LIGADA],
  ] as const) {
    /* A altura: a linha de 18 px, ou o ícone na 404, mais os preenchimentos e as bordas. */
    for (const [onde, endereco, quantos, alturaCerta] of [
      ['hero', '/', 2, 46.4],
      ['404', '/endereco-que-nao-existe', 1, 48.4],
    ] as const) {
      await page.goto(`${origem}${endereco}`, { waitUntil: 'load' })
      const escopo = page
        .getByRole('main')
        .locator(onde === 'hero' ? 'section:has(h1) a' : 'a:has-text("inicial")')
      const botoes = await medir(escopo)
      if (botoes.length !== quantos)
        falhas.push(`${modo}, ${onde}: ${botoes.length} botões, e não ${quantos}`)
      for (const { tamanho, altura } of botoes) {
        botoesMedidos += 1
        lidos.push(`${modo}, ${onde}: ${tamanho} · ${altura.toFixed(1)} px de altura`)
        if (tamanho !== TAMANHO_DO_BOTAO || Math.abs(altura - alturaCerta) > 0.5)
          falhas.push(
            `${modo}, ${onde}: ${tamanho} e ${altura} px, e não ${TAMANHO_DO_BOTAO} e ${alturaCerta} px`
          )
      }
      if (onde !== 'hero') continue
      const borboletas = await page
        .getByRole('main')
        .locator('section:has(h1) > :not(:has(h1))')
        .evaluateAll(
          (elementos) => elementos.filter((e) => getComputedStyle(e).display !== 'none').length
        )
      const esperadas = largura > 1024 ? 2 : 1
      lidos.push(`${modo}: ${borboletas} borboletas em volta do hero`)
      if (borboletas !== esperadas)
        falhas.push(`${modo}: ${borboletas} borboletas em volta do hero, e não ${esperadas}`)
    }
  }
  console.log(`[${projeto}] botões medidos: ${botoesMedidos} de 6\n  ${lidos.join('\n  ')}`)
  expect(falhas, `tamanho dos botões, ${projeto}:\n${falhas.join('\n')}`).toEqual([])
  expect(botoesMedidos).toBe(6)
})

/* As camadas de fundo atrás do elemento, da opaca até ele, e o que ele desenha. */
async function lerCores(alvo: Locator) {
  return alvo.evaluate((elemento) => {
    const fundos: string[] = []
    let opacidade = 1
    for (let no: Element | null = elemento; no; no = no.parentElement) {
      const estilo = getComputedStyle(no)
      opacidade *= parseFloat(estilo.opacity)
      fundos.unshift(estilo.backgroundColor)
      if (/^rgb\(/.test(estilo.backgroundColor)) break
    }
    const estilo = getComputedStyle(elemento)
    const depois = getComputedStyle(elemento, '::after')
    return {
      fundos,
      opacidade,
      cor: estilo.color,
      borda: estilo.borderTopColor,
      anel:
        depois.outlineStyle !== 'none' && depois.content !== 'none'
          ? depois.outlineColor
          : estilo.outlineColor,
    }
  })
}

test('a linha com inscrição e o botão da agenda, no mouse, no foco e pressionados: destaque, contraste e axe; a linha sem link, parada', async ({
  page,
}, informacoes) => {
  const projeto = informacoes.project.name
  test.skip(!PROJETOS_DO_DESTAQUE.includes(projeto), 'medido em 390 e 1280 px')
  test.setTimeout(90_000)
  const falhas: string[] = []
  const contrastes: string[] = []
  let estados = 0
  let violacoes = 0
  await abrirInicial(page, ORIGEM_R2_LIGADA)
  const agenda = secaoDe(page, AGENDA)
  const linha = agenda.locator('article').filter({ has: page.locator('a') })
  const link = linha.locator('a')
  const botao = agenda.getByRole('link', { name: VER_AGENDA, exact: true })
  const corDaSecao = await compor(page, (await lerCores(agenda)).fundos)

  const par = (onde: string, cor: Rgb, fundo: Rgb, minimo: number) => {
    const valor = contraste(cor, fundo)
    contrastes.push(`${onde}: ${nomeDaCor(cor)} sobre ${nomeDaCor(fundo)} ${razao(valor)}`)
    if (valor < minimo) falhas.push(`${onde}: ${razao(valor)}, abaixo de ${minimo}:1`)
  }
  const texto = async (onde: string, alvo: Locator, minimo = 4.5) => {
    const { fundos, cor, opacidade } = await lerCores(alvo)
    const fundo = await compor(page, fundos)
    const cheia = await compor(page, [...fundos, cor])
    const vista = cheia.map(
      (canal, i) => (fundo[i] ?? 0) + (canal - (fundo[i] ?? 0)) * opacidade
    ) as unknown as Rgb
    par(onde, vista, fundo, minimo)
  }
  const sair = async () => {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await page.mouse.move(0, 0)
    await esperarAnimacoes(page, SECAO_DA_AGENDA)
  }
  const lerLinha = (artigo: Locator) =>
    artigo.evaluate((elemento) => {
      const { transform, boxShadow, backgroundColor } = getComputedStyle(elemento)
      return {
        subida: transform,
        sombra: boxShadow,
        fundo: backgroundColor,
        altura: (elemento as HTMLElement).offsetHeight,
      }
    })
  const entradas = (alvo: Locator, focavel: Locator) =>
    [
      ['parado', async () => undefined],
      ['mouse', () => alvo.hover()],
      [
        'foco',
        async () => {
          if ((await tabAte(page, focavel)) === null) falhas.push('o Tab não chega ao link')
        },
      ],
      [
        'pressionado',
        async () => {
          await alvo.hover()
          await page.mouse.down()
        },
      ],
    ] as const
  const soltar = async () => {
    /* Solta fora do alvo: não é um clique. */
    await page.mouse.move(0, 0)
    await page.mouse.up()
  }

  await sair()
  await texto('sobretítulo', agenda.getByText('Agenda', { exact: true }))
  await texto('título', agenda.getByRole('heading', { level: 2 }))
  await texto('apoio', agenda.locator('h2 + p'))

  for (const movimento of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion: movimento })
    await sair()
    const parada = await lerLinha(linha)
    for (const [nome, entrar] of entradas(linha, link)) {
      const onde = `linha, ${nome}${movimento === 'reduce' ? ', movimento reduzido' : ''}`
      const antes = falhas.length
      await entrar()
      await esperarAnimacoes(page, SECAO_DA_AGENDA)
      const lida = await lerLinha(linha)
      const destacada = nome !== 'parado'
      if ((lida.subida !== 'none') !== (destacada && movimento === 'no-preference'))
        falhas.push(`${onde}: transform ${lida.subida}`)
      if ((lida.fundo !== parada.fundo) !== destacada || (lida.sombra !== 'none') !== destacada)
        falhas.push(`${onde}: fundo ${lida.fundo}, sombra ${lida.sombra}`)
      if (lida.altura !== parada.altura) falhas.push(`${onde}: a altura mudou`)
      if (movimento === 'no-preference') {
        await texto(`${onde}, título`, link.locator('> span').first())
        await texto(`${onde}, dia`, linha.locator('time > span').nth(0))
        await texto(`${onde}, mês`, linha.locator('time > span').nth(1))
        await texto(`${onde}, local e hora`, linha.locator('h3 + p'))
        await texto(`${onde}, etiqueta`, linha.locator('p > span'))
        await texto(`${onde}, ícone`, link.locator('svg'), 3)
        if (nome === 'foco') {
          const { anel } = await lerCores(link)
          par(`${onde}, anel`, await compor(page, [anel]), corDaSecao, 3)
        }
      }
      const doAxe = await violacoesDoAxe(page, 'main')
      violacoes += doAxe.length
      falhas.push(...doAxe.map((v) => `axe, ${onde}: ${v}`))
      if (nome === 'pressionado') await soltar()
      await sair()
      if (falhas.length === antes) estados += 1
    }
  }

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const contornos: string[] = []
  for (const [nome, entrar] of entradas(botao, botao)) {
    const antes = falhas.length
    await entrar()
    await esperarAnimacoes(page, SECAO_DA_AGENDA)
    await texto(`botão, ${nome}`, botao)
    const { fundos, borda, anel } = await lerCores(botao)
    const corDaBorda = await compor(page, [...fundos, borda])
    par(`botão, ${nome}, borda contra a seção`, corDaBorda, corDaSecao, 3)
    par(`botão, ${nome}, borda contra o botão`, corDaBorda, await compor(page, fundos), 3)
    contornos.push(await contorno(botao))
    if (nome === 'foco') par('botão, anel', await compor(page, [anel]), corDaSecao, 3)
    if (nome === 'pressionado') await soltar()
    await sair()
    if (falhas.length === antes) estados += 1
  }
  if (contornos[2] === 'sem contorno' || contornos[2] === contornos[1])
    falhas.push(`botão: o foco "${contornos[2]}" não se distingue do mouse "${contornos[1]}"`)

  let paradas = 0
  for (const artigo of await agenda.locator('article:not(:has(a))').all()) {
    await sair()
    const antes = JSON.stringify(await lerLinha(artigo))
    await artigo.hover()
    await esperarAnimacoes(page, SECAO_DA_AGENDA)
    if (JSON.stringify(await lerLinha(artigo)) === antes) paradas += 1
    else falhas.push('uma linha sem link mudou com o mouse em cima')
  }
  console.log(
    `[${projeto}] agenda da inicial: estados conferidos: ${estados} de 12 · linhas sem link, paradas: ${paradas} de 2 · ` +
      `axe nos estados: ${violacoes} · contrastes medidos: ${contrastes.length}\n  ${contrastes.join('\n  ')}`
  )
  expect(falhas, `agenda da inicial, ${projeto}:\n${falhas.join('\n')}`).toEqual([])
  expect(estados).toBe(12)
  expect(paradas).toBe(2)
})

test('qualquer ponto da linha com inscrição abre a inscrição em outra aba, sem acesso à de origem, e os dois links dos blocos levam às páginas', async ({
  page,
  context,
}, informacoes) => {
  const projeto = informacoes.project.name
  test.skip(!PROJETOS_DO_DESTAQUE.includes(projeto), 'medido em 390 e 1280 px')
  const falhas: string[] = []
  const comReferer: string[] = []
  /* O domínio não existe: a resposta é daqui, e nenhum pedido sai da máquina. */
  await context.route('https://exemplo.invalid/**', async (rota) => {
    const referer = (await rota.request().allHeaders())['referer']
    if (referer) comReferer.push(referer)
    await rota.fulfill({ contentType: 'text/html', body: '<title>inscrição</title>' })
  })
  await abrirInicial(page, ORIGEM_R2_LIGADA)
  const linha = secaoDe(page, AGENDA)
    .locator('article')
    .filter({ has: page.locator('a') })
  const link = linha.locator('a')
  const nomes = [
    await nomeAcessivel(link),
    await nomeAcessivel(secaoDe(page, NOTICIAS).locator('article a')),
  ]
  for (const nome of nomes)
    if (!nome.startsWith('[EXEMPLO]') || !nome.endsWith(` ${ABRE_EM_NOVA_ABA}`))
      falhas.push(`nome acessível "${nome}"`)

  const clicarEm = async (x: number, y: number) => {
    await linha.scrollIntoViewIfNeeded()
    const caixa = await linha.boundingBox()
    await page.mouse.click(
      (caixa?.x ?? 0) + x * (caixa?.width ?? 0),
      (caixa?.y ?? 0) + y * (caixa?.height ?? 0)
    )
  }
  let abriram = 0
  const jeitos: Array<[string, () => Promise<void>]> = [
    ['data', () => clicarEm(0.05, 0.3)],
    ['canto de baixo', () => clicarEm(0.98, 0.95)],
    [
      'Enter',
      async () => {
        await tabAte(page, link)
        await page.keyboard.press('Enter')
      },
    ],
  ]
  for (const [jeito, acionar] of jeitos) {
    const nova = page.waitForEvent('popup', { timeout: 5_000 }).catch(() => null)
    await acionar()
    const aberta = await nova
    if (!aberta) {
      falhas.push(`${jeito}: não abriu outra aba`)
      continue
    }
    await aberta.waitForLoadState()
    const temOrigem = await aberta.evaluate(
      () => window.opener !== null || document.referrer !== ''
    )
    if (aberta.url() !== LINK_DA_INSCRICAO || temOrigem)
      falhas.push(`${jeito}: ${aberta.url()}, com acesso à de origem: ${temOrigem}`)
    else abriram += 1
    await aberta.close()
  }
  falhas.push(...comReferer.map((referer) => `a inscrição recebeu a origem: ${referer}`))

  let seguidos = 0
  for (const [titulo, rotulo, destino, itens] of [
    [AGENDA, VER_AGENDA, '/eventos', 3],
    [NOTICIAS, TODAS_AS_NOTICIAS, '/noticias', 2],
  ] as const) {
    await abrirInicial(page, ORIGEM_R2_LIGADA)
    await secaoDe(page, titulo).getByRole('link', { name: rotulo, exact: true }).click()
    await page.waitForURL((url) => url.pathname === destino)
    await expect(page.locator('main article h2'), `os cartões de ${destino}`).toHaveCount(itens)
    seguidos += 1
  }
  console.log(
    `[${projeto}] linha com inscrição: ${abriram} de ${jeitos.length} jeitos abrem outra aba · ` +
      `com referer: ${comReferer.length} · links dos blocos seguidos: ${seguidos} de 2 · nomes: "${nomes.join('", "')}"`
  )
  expect(falhas, `inscrição, ${projeto}:\n${falhas.join('\n')}`).toEqual([])
  expect(abriram).toBe(jeitos.length)
})
