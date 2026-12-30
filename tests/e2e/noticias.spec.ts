import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { ORIGEM_R2_LIGADA } from '../../playwright.config'
import { paginasNoAr } from '../../src/lib/utils/paginas-publicas'
import { contarPedidos, ehPedidoExterno, esperarAnimacoes, primeiraLinha } from './apoio'
import { conferirAFaixa } from './faixa-sem-foto'
import { TEXTO_DO_BANCO } from './banco-falso/constantes.mjs'
import {
  contorno,
  lerBancoFalso,
  medirAlvos,
  nomeAcessivel,
  rolagemHorizontal,
  tabAte,
  titulosDeNivelUm,
  violacoesDoAxe,
} from './r2-ligada'

/*
 * /NOTICIAS COM A R2 LIGADA (change pagina-noticias, tarefa 3.5; design.md D11).
 *
 * Roda contra o terceiro servidor do e2e (ORIGEM_R2_LIGADA): site publicado, R2_PUBLICADA
 * exatamente `true`, e o banco falso de tests/e2e/banco-falso/ com as notícias [EXEMPLO].
 * Cada largura é um projeto do Playwright. Os estados que dependem do banco (vazio,
 * categoria vazia, indisponível) estão em noticias-estados.spec.ts.
 *
 * Com a R2 ligada, a lista tem 8 páginas: as 6 da R1, /noticias e /eventos (change
 * pagina-eventos). O número e a ordem no menu e no rodapé estão escritos aqui, e não lidos
 * da lista: o teste confere a lista. O que é só de /eventos está em eventos.spec.ts, e o que é
 * só da inicial, em inicial-com-a-r2.spec.ts.
 *
 * Contadores (RP-12): só conta o que foi verificado ATÉ O FIM. Página que falha não conta.
 */

const PAGINAS_COM_R2 = 8
const NOTICIAS = '/noticias'
const PAGINAS_DA_R2 = [NOTICIAS, '/eventos']
/* Na ordem do design.md da pagina-eventos, D10: as duas logo depois de "Sobre". */
const COMECO_DO_MENU = ['Início', 'Sobre', 'Notícias', 'Eventos']
const COLUNA_PORTAL = ['Início', 'Sobre', 'Notícias', 'Eventos']
const ENDERECO_OFICIAL = 'https://liacup.com.br'
const ABRE_EM_NOVA_ABA = '(abre em nova aba)'
const FILTRO = 'Filtrar notícias por categoria'
const OPCOES_DO_FILTRO = [
  { rotulo: 'Todas', busca: null },
  { rotulo: 'Notícias da liga', busca: 'liga' },
  { rotulo: 'Paliativos no geral', busca: 'paliativos' },
] as const
const BOTAO_DE_MENU = 'Abrir menu de navegação'

const paginas = paginasNoAr('true')

async function abrirMenuSeExistir(page: Page): Promise<boolean> {
  const botao = page.getByRole('button', { name: BOTAO_DE_MENU })
  if (!(await botao.isVisible())) return false
  await botao.click()
  await expect(page.locator('dialog[open]')).toBeVisible()
  await page
    .locator('dialog[open]')
    .evaluate((dialogo) =>
      Promise.all(dialogo.getAnimations({ subtree: true }).map((a) => a.finished))
    )
  return true
}

test('R2 ligada: as 8 páginas respondem 200 e passam no axe, na rolagem, nos alvos e nos pedidos, com /noticias e /eventos no menu, no rodapé e no mapa', async ({
  page,
  request,
}, informacoes) => {
  test.setTimeout(180_000)
  const largura = informacoes.project.name
  const falhas: string[] = []
  let verificadas = 0
  let alvosMedidos = 0
  let violacoes = 0
  let pedidos = 0
  let externos = 0
  let comR2NoMenu = 0
  const canonicos: string[] = []
  const rolagens: string[] = []

  if (paginas.length !== PAGINAS_COM_R2)
    falhas.push(`a lista com a R2 ligada tem ${paginas.length} páginas, e não ${PAGINAS_COM_R2}`)
  for (const daR2 of PAGINAS_DA_R2)
    if (!paginas.some((pagina) => pagina.endereco === daR2))
      falhas.push(`${daR2} fora das páginas no ar com a R2 ligada`)

  /* Antes de abrir qualquer uma no navegador: com uma página da lista fora do ar, os links
     para ela não deixam a rede parar, e a falha seria só o tempo esgotado, sem dizer qual. */
  const foraDoAr: string[] = []
  for (const { endereco } of paginas) {
    const { status, location } = await request
      .get(`${ORIGEM_R2_LIGADA}${endereco}`, { maxRedirects: 0 })
      .then((resposta) => ({ status: resposta.status(), location: resposta.headers()['location'] }))
    if (status !== 200 || location !== undefined)
      foraDoAr.push(
        `${endereco}: primeira resposta ${status}, Location ${location ?? 'ausente'} ` +
          '(esperado 200 sem redirecionamento)'
      )
  }
  const antes = [...falhas, ...foraDoAr]
  expect(antes, `R2 ligada, ${largura}:\n${antes.join('\n')}`).toEqual([])

  for (const { endereco } of paginas) {
    const problemas: string[] = []
    try {
      let alvosDaPagina = 0
      const contagem = await contarPedidos(page, async () => {
        await page.goto(`${ORIGEM_R2_LIGADA}${endereco}`, { waitUntil: 'networkidle' })
        const doAxe = await violacoesDoAxe(page)
        violacoes += doAxe.length
        problemas.push(...doAxe.map((v) => `axe, menu fechado: ${v}`))
        const rolagem = await rolagemHorizontal(page)
        if (rolagem.rola) problemas.push(`rolagem horizontal: ${rolagem.texto}`)
        else rolagens.push(rolagem.texto)
        const alvos = await medirAlvos(page)
        alvosDaPagina += alvos.medidos
        problemas.push(...alvos.abaixo)

        canonicos.push(
          (await page.locator('head link[rel="canonical"]').getAttribute('href')) ??
            '(sem canônico)'
        )
        const colunaPortal = await page
          .getByRole('contentinfo')
          .getByRole('navigation', { name: 'Portal' })
          .getByRole('link')
          .allInnerTexts()
        if (colunaPortal.join(' | ') !== COLUNA_PORTAL.join(' | '))
          problemas.push(
            `coluna "Portal" do rodapé [${colunaPortal.join(' | ')}], e não [${COLUNA_PORTAL.join(' | ')}]`
          )
        for (const daR2 of PAGINAS_DA_R2) {
          const noRodape = await page.getByRole('contentinfo').locator(`a[href="${daR2}"]`).count()
          if (noRodape !== 1) problemas.push(`${noRodape} links para ${daR2} no rodapé, e não 1`)
        }
        /* Só o que está à vista: o menu lateral fechado também mora no cabeçalho. */
        let doMenu = page.getByRole('banner').locator('nav a').filter({ visible: true })
        let textosDoMenu = await doMenu.allInnerTexts()
        let destinosDoMenu = await doMenu.evaluateAll((links) =>
          links.map((link) => link.getAttribute('href'))
        )
        if (await abrirMenuSeExistir(page)) {
          doMenu = page.locator('dialog[open] nav a')
          textosDoMenu = await doMenu.allInnerTexts()
          destinosDoMenu = await doMenu.evaluateAll((links) =>
            links.map((link) => link.getAttribute('href'))
          )
          const comMenu = await medirAlvos(page, 'dialog[open]')
          alvosDaPagina += comMenu.medidos
          problemas.push(...comMenu.abaixo)
          const doAxeComMenu = await violacoesDoAxe(page, 'dialog[open]')
          violacoes += doAxeComMenu.length
          problemas.push(...doAxeComMenu.map((v) => `axe, menu aberto: ${v}`))
          await page.keyboard.press('Escape')
        }
        const comeco = textosDoMenu.slice(0, COMECO_DO_MENU.length).map((texto) => texto.trim())
        const vezes = PAGINAS_DA_R2.map(
          (daR2) => destinosDoMenu.filter((destino) => destino === daR2).length
        )
        if (vezes.some((vez) => vez !== 1))
          problemas.push(`links no menu para ${PAGINAS_DA_R2.join(' e ')}: ${vezes.join(' e ')}`)
        else if (comeco.join(' | ') !== COMECO_DO_MENU.join(' | '))
          problemas.push(
            `o menu começa em [${comeco.join(' | ')}], e não em [${COMECO_DO_MENU.join(' | ')}]`
          )
        else comR2NoMenu += 1
      })
      pedidos += contagem.total
      externos += contagem.externos.length
      problemas.push(...contagem.externos.map((url) => `pedido a domínio externo: ${url}`))
      if (problemas.length === 0) {
        verificadas += 1
        alvosMedidos += alvosDaPagina
      } else falhas.push(...problemas.map((problema) => `${endereco}: ${problema}`))
    } catch (erro) {
      falhas.push(`${endereco}: ${primeiraLinha(erro)}`)
    }
  }

  /* O mapa do site com a R2 ligada: as 8, cada uma pelo canônico que a própria página declara. */
  const mapa = await request.get(`${ORIGEM_R2_LIGADA}/sitemap.xml`, { maxRedirects: 0 })
  const corpo = mapa.status() === 200 ? await mapa.text() : ''
  const locs = [...corpo.matchAll(/<loc>([^<]*)<\/loc>/g)].map((achado) => achado[1] as string)
  if (mapa.status() !== 200) falhas.push(`/sitemap.xml respondeu ${mapa.status()}`)
  if (locs.length !== PAGINAS_COM_R2)
    falhas.push(`o mapa do site tem ${locs.length} endereços, e não ${PAGINAS_COM_R2}`)
  for (const daR2 of PAGINAS_DA_R2)
    if (!locs.includes(`${ENDERECO_OFICIAL}${daR2}`))
      falhas.push(`o mapa do site não tem ${ENDERECO_OFICIAL}${daR2}`)
  /* A raiz pode vir com a barra final num e sem ela no outro: é o mesmo endereço. */
  const semBarra = (endereco: string) => endereco.replace(/\/$/, '')
  const canonicosNoMapa = canonicos.filter((canonico) =>
    locs.some((loc) => semBarra(loc) === semBarra(canonico))
  ).length
  if (canonicosNoMapa !== PAGINAS_COM_R2)
    falhas.push(`${canonicosNoMapa} canônicos no mapa do site, e não ${PAGINAS_COM_R2}`)

  console.log(
    `[${largura}] R2 ligada (${ORIGEM_R2_LIGADA}): páginas verificadas: ${verificadas} de ${paginas.length}\n` +
      `  /noticias e /eventos no menu, na ordem: ${comR2NoMenu} de ${paginas.length} páginas · ` +
      `mapa do site: ${locs.length} endereços, ${canonicosNoMapa} iguais ao canônico\n` +
      `  violações do axe: ${violacoes} · alvos medidos: ${alvosMedidos} · ` +
      `pedidos: ${pedidos}, ${externos} a domínio externo · sem rolagem: ${rolagens.length} de ${paginas.length}`
  )
  expect(falhas, `R2 ligada, ${largura}:\n${falhas.join('\n')}`).toEqual([])
  expect(verificadas).toBe(PAGINAS_COM_R2)
  expect(alvosMedidos).toBeGreaterThan(0)
  expect(pedidos).toBeGreaterThan(0)
})

test('/noticias: um título de nível 1, o link do título abre em nova aba, e o filtro funciona pelo teclado com aria-current', async ({
  page,
}, informacoes) => {
  test.setTimeout(120_000)
  const largura = informacoes.project.name
  const falhas: string[] = []
  const pedidosExternos: string[] = []
  page.on('request', (pedido) => {
    if (ehPedidoExterno(pedido)) pedidosExternos.push(pedido.url())
  })
  const bancoAntes = await lerBancoFalso()

  const resposta = await page.goto(`${ORIGEM_R2_LIGADA}${NOTICIAS}`, { waitUntil: 'networkidle' })
  if (resposta?.status() !== 200) falhas.push(`/noticias respondeu ${resposta?.status()}`)
  const titulos = await titulosDeNivelUm(page)
  if (titulos !== 1) falhas.push(`${titulos} títulos de nível 1, e não 1`)
  const html = await page.content()
  if (html.includes(TEXTO_DO_BANCO)) falhas.push('a página mostra texto interno do banco')

  /* O link do título: outra aba, rel, e o nome acessível que avisa. */
  const cartoes = page.locator('main article')
  const totalDeCartoes = await cartoes.count()
  if (totalDeCartoes !== 2) falhas.push(`${totalDeCartoes} cartões, e não 2 (as publicadas)`)
  const links = page.locator('main article h2 a')
  const totalDeLinks = await links.count()
  let linksConferidos = 0
  for (let i = 0; i < totalDeLinks; i += 1) {
    const link = links.nth(i)
    const antes = falhas.length
    const alvo = await link.getAttribute('target')
    const rel = (await link.getAttribute('rel'))?.split(/\s+/) ?? []
    if (alvo !== '_blank') falhas.push(`link ${i + 1}: target "${alvo}", e não "_blank"`)
    for (const parte of ['noopener', 'noreferrer'])
      if (!rel.includes(parte)) falhas.push(`link ${i + 1}: rel "${rel.join(' ')}" sem ${parte}`)
    const nome = await nomeAcessivel(link)
    const titulo = (await link.locator('xpath=ancestor::h2').innerText()).trim()
    if (!nome.endsWith(ABRE_EM_NOVA_ABA))
      falhas.push(`link ${i + 1}: nome acessível "${nome}" não termina em "${ABRE_EM_NOVA_ABA}"`)
    if (
      !nome.startsWith('[EXEMPLO]') ||
      !titulo.startsWith(nome.replace(ABRE_EM_NOVA_ABA, '').trim())
    )
      falhas.push(`link ${i + 1}: nome acessível "${nome}" sem o título "${titulo}"`)
    if (falhas.length === antes) linksConferidos += 1
  }
  if (totalDeLinks !== 1)
    falhas.push(`${totalDeLinks} links de título, e não 1 (só a 301 tem link)`)

  /* O filtro: alcançado pelo Tab, escolhido pelo Enter, e aria-current só na escolhida. */
  const filtro = page.getByRole('navigation', { name: FILTRO })
  let opcoesPeloTeclado = 0
  let focoVisivel = 0
  const contornos: string[] = []
  for (const { rotulo, busca } of [OPCOES_DO_FILTRO[1], OPCOES_DO_FILTRO[2], OPCOES_DO_FILTRO[0]]) {
    const opcao = filtro.getByRole('link', { name: rotulo, exact: true })
    if ((await opcao.count()) !== 1) {
      falhas.push(`a opção "${rotulo}" do filtro aparece ${await opcao.count()} vez(es), e não 1`)
      continue
    }
    const teclas = await tabAte(page, opcao)
    if (teclas === null) {
      falhas.push(`a opção "${rotulo}" não recebe o foco pelo Tab`)
      continue
    }
    const comFoco = await contorno(opcao)
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await opcao.hover()
    const soComPonteiro = await contorno(opcao)
    if (comFoco === 'sem contorno' || comFoco === soComPonteiro)
      falhas.push(
        `"${rotulo}": foco "${comFoco}" não se distingue do ponteiro em cima "${soComPonteiro}"`
      )
    else {
      focoVisivel += 1
      contornos.push(`"${rotulo}" foco ${comFoco} · hover ${soComPonteiro}`)
    }
    await tabAte(page, opcao)
    await page.keyboard.press('Enter')
    const esperado = busca ? `${NOTICIAS}?categoria=${busca}` : NOTICIAS
    await page.waitForURL((url) => `${url.pathname}${url.search}` === esperado)
    const esperadoDeCartoes = busca ? 1 : 2
    /* A troca é navegação do lado do cliente, com o "carregando" no meio: espera o
       resultado chegar (até 10 s) antes de ler, e lê o que estiver lá se não chegar. */
    await expect(filtro.locator('a[aria-current="page"]'))
      .toHaveText([rotulo], { timeout: 10_000 })
      .catch(() => undefined)
    await expect(page.locator('main article'))
      .toHaveCount(esperadoDeCartoes, { timeout: 10_000 })
      .catch(() => undefined)
    const atuais = await filtro.locator('a[aria-current="page"]').allInnerTexts()
    const cartoesDaCategoria = await page.locator('main article').count()
    const antes = falhas.length
    if (atuais.length !== 1 || atuais[0]?.trim() !== rotulo)
      falhas.push(`depois de "${rotulo}", aria-current em [${atuais.join(', ')}], e não só nela`)
    if (cartoesDaCategoria !== esperadoDeCartoes)
      falhas.push(`em "${rotulo}", ${cartoesDaCategoria} cartões, e não ${esperadoDeCartoes}`)
    if ((await titulosDeNivelUm(page)) !== 1)
      falhas.push(`em "${rotulo}", mais de um título de nível 1`)
    if (falhas.length === antes) opcoesPeloTeclado += 1
  }

  const bancoDepois = await lerBancoFalso()
  const consultas = bancoDepois.consultas - bancoAntes.consultas
  if (consultas < 1) falhas.push('a página não consultou o banco falso')
  if (bancoDepois.recusadas > 0 || bancoDepois.desconhecidas > 0)
    falhas.push(
      `banco falso: ${bancoDepois.recusadas} recusadas, ${bancoDepois.desconhecidas} desconhecidas`
    )
  falhas.push(...pedidosExternos.map((url) => `pedido a domínio externo: ${url}`))

  console.log(
    `[${largura}] /noticias: títulos de nível 1: ${titulos} · cartões: ${totalDeCartoes}\n` +
      `  links de título conferidos (outra aba, rel, "${ABRE_EM_NOVA_ABA}"): ${linksConferidos} de ${totalDeLinks}\n` +
      `  opções do filtro pelo teclado com aria-current: ${opcoesPeloTeclado} de ${OPCOES_DO_FILTRO.length} · ` +
      `foco distinto do hover: ${focoVisivel} de ${OPCOES_DO_FILTRO.length} (${contornos[0] ?? '-'})\n` +
      `  consultas ao banco falso: ${consultas} · pedidos externos: ${pedidosExternos.length}`
  )
  expect(falhas, `/noticias, ${largura}:\n${falhas.join('\n')}`).toEqual([])
  expect(linksConferidos).toBe(1)
  expect(opcoesPeloTeclado).toBe(OPCOES_DO_FILTRO.length)
  expect(focoVisivel).toBe(OPCOES_DO_FILTRO.length)
})

test('a notícia sem foto: uma faixa lisa do tamanho da foto do lado, sem vão antes da data, e nenhuma em coluna única', ({
  page,
}) => conferirAFaixa(page, ORIGEM_R2_LIGADA))

/*
 * O DESTAQUE DO CARTÃO (rodada 5, nota de design D9 e D10; pedidos do Gabriel de 21/12/2026).
 * O cartão com destino, no mouse e no foco de teclado: sobe, o fundo muda, o resumo e
 * "data · fonte" escurecem para --color-neutral-800 (#474238), o título fica sem
 * sublinhado, e a altura do cartão não muda. O cartão sem destino fica parado. Axe 0 em
 * cada estado.
 */
type LeituraDoCartao = {
  fundo: string
  transformacao: string
  altura: number
  resumo: string
  data: string
  sublinhado: string
}

async function lerCartao(artigo: Locator): Promise<LeituraDoCartao> {
  return artigo.evaluate((elemento) => {
    const paragrafos = elemento.querySelectorAll('p')
    const ultimo = paragrafos[paragrafos.length - 1]
    const link = elemento.querySelector('h2 a')
    return {
      fundo: getComputedStyle(elemento).backgroundColor,
      transformacao: getComputedStyle(elemento).transform,
      altura: (elemento as HTMLElement).offsetHeight,
      resumo: paragrafos.length > 1 ? getComputedStyle(paragrafos[0] as Element).color : '-',
      data: ultimo ? getComputedStyle(ultimo).color : '-',
      sublinhado: link ? getComputedStyle(link).textDecorationLine : '-',
    }
  })
}

const NEUTRO_700 = 'rgb(100, 92, 80)'
const NEUTRO_800 = 'rgb(71, 66, 56)'

test('/noticias: o cartão com destino em destaque no mouse e no foco, sem mudar de altura, e o sem destino parado', async ({
  page,
}, informacoes) => {
  test.setTimeout(120_000)
  const largura = informacoes.project.name
  const falhas: string[] = []
  await page.goto(`${ORIGEM_R2_LIGADA}${NOTICIAS}`, { waitUntil: 'networkidle' })
  const comDestino = page.locator('main article').filter({ has: page.locator('h2 a') })
  const semDestino = page.locator('main article').filter({ hasNot: page.locator('h2 a') })
  if ((await comDestino.count()) !== 1 || (await semDestino.count()) !== 1) {
    falhas.push(
      `${await comDestino.count()} cartões com destino e ${await semDestino.count()} sem, e não 1 e 1`
    )
  } else {
    await page.mouse.move(0, 0)
    const parado = await lerCartao(comDestino)
    const semDestinoParado = await lerCartao(semDestino)
    if (parado.resumo !== NEUTRO_700 || parado.data !== NEUTRO_700)
      falhas.push(`parado: resumo ${parado.resumo} e data ${parado.data}, e não ${NEUTRO_700}`)

    const estados: Array<[string, () => Promise<void>]> = [
      ['mouse', () => comDestino.hover()],
      [
        'foco',
        async () => {
          await page.mouse.move(0, 0)
          if ((await tabAte(page, comDestino.locator('h2 a'))) === null)
            falhas.push('o link do cartão não recebe o foco pelo Tab')
        },
      ],
    ]
    let violacoes = 0
    const lidos: string[] = []
    for (const [nome, entrar] of estados) {
      await entrar()
      await esperarAnimacoes(page, 'main')
      const lido = await lerCartao(comDestino)
      lidos.push(`${nome}: fundo ${lido.fundo}, ${lido.transformacao}, altura ${lido.altura} px`)
      if (lido.fundo === parado.fundo) falhas.push(`${nome}: o fundo não mudou (${lido.fundo})`)
      if (lido.transformacao === 'none') falhas.push(`${nome}: o cartão não subiu`)
      if (lido.resumo !== NEUTRO_800 || lido.data !== NEUTRO_800)
        falhas.push(`${nome}: resumo ${lido.resumo} e data ${lido.data}, e não ${NEUTRO_800}`)
      if (lido.sublinhado !== 'none')
        falhas.push(`${nome}: o título sublinhado (${lido.sublinhado})`)
      if (lido.altura !== parado.altura)
        falhas.push(`${nome}: a altura mudou de ${parado.altura} para ${lido.altura} px`)
      const doAxe = await violacoesDoAxe(page, 'main')
      violacoes += doAxe.length
      falhas.push(...doAxe.map((v) => `axe, ${nome}: ${v}`))
    }

    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await semDestino.hover()
    await esperarAnimacoes(page, 'main')
    const semDestinoNoMouse = await lerCartao(semDestino)
    if (JSON.stringify(semDestinoNoMouse) !== JSON.stringify(semDestinoParado))
      falhas.push('o cartão sem destino mudou com o mouse em cima')

    console.log(
      `[${largura}] destaque do cartão: parado fundo ${parado.fundo}, altura ${parado.altura} px\n  ` +
        `${lidos.join('\n  ')}\n  violações do axe no mouse e no foco: ${violacoes}`
    )
  }
  expect(falhas, `destaque do cartão, ${largura}:\n${falhas.join('\n')}`).toEqual([])
})
