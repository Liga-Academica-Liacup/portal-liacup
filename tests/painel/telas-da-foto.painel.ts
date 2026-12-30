import type { Page } from '@playwright/test'
import { R2_LIGADA } from '../../playwright.painel.config'
import {
  CONTEUDO_DAS_NOTICIAS,
  EFEITO_DO_PASSO,
  EXPLICACAO_DA_SITUACAO,
} from '../../src/features/noticias/conteudo'
import { tratarFoto } from '../../src/lib/utils/tratar-foto'
import { comoJpg, fotoDeMuitoDetalhe, lisa } from '../banco/fotos-geradas'
import { derrubarFotos, esperarADescricao, faltasDoSalto, medirOSalto } from '../e2e/salto-da-foto'
import { entrar, esperarOJavaScript, expect, NOTICIA_NOVA, NOTICIAS, test } from './apoio'
import {
  campoDaDescricao,
  campoDaFoto,
  erroDe,
  escolher,
  esperarAFoto,
  naPorta,
  porFoto,
} from './apoio-da-foto'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { botaoDeSalvar, esperarAviso, preencher, seisCampos } from './apoio-das-noticias'
import { JANELAS, Medicao } from './medir-tela'
import { publicarATestemunha } from './no-site'
import { boa, RECUSAS } from './recusas-da-foto'

/*
 * AS TELAS DO PAINEL COM FOTO, MEDIDAS (change imagem-das-noticias, 4.2): axe, rolagem, alvos, campos e foco nas nove
 * janelas, no formulário com a foto, com a escolhida e com cada recusa, na confirmação e na arquivada; e a foto que
 * não carrega. O formulário sem foto está em telas-das-noticias.painel.ts, e /noticias, em tests/e2e/.
 */

/** A maior que cabe, com uma palavra que não quebra. */
const COMPRIDA = `Uma mancha azul, com acentuação. ${'palavra-comprida-'.repeat(12)}`.slice(0, 200)
/** Do tamanho em que o portal guarda: 800 px de largura (Emenda 1, Q24). */
const guardada = () => lisa(800, 500).webp().toBuffer()

/** Nas nove janelas, e o foco no computador e no celular. */
async function medirNasJanelas(page: Page, medicao: Medicao, estado: string) {
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`${estado} em ${janela.width}`)
  }
  await medicao.foco(estado)
  await page.setViewportSize({ width: 390, height: 900 })
  await medicao.foco(`${estado}, em 390`)
}

function conferir(medicao: Medicao, estados: number) {
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(estados * JANELAS.length)
}

test('o formulário com a foto guardada, com a que não carrega e com a escolhida agora', async ({
  page,
  cenario,
}) => {
  test.slow()
  const medicao = new Medicao(page, 'formulário com foto')
  const conta = await cenario.novaConta('editor')
  const foto_arquivo = await cenario.novaFoto(await guardada())
  const { id } = await cenario.novaNoticia(conta, { foto_arquivo, foto_descricao: COMPRIDA })
  await entrar(page, conta)
  await page.goto(`${NOTICIAS}/${id}`)
  await esperarOJavaScript(page.locator('main form'))
  await esperarAFoto(page.getByRole('main'), naPorta(foto_arquivo), COMPRIDA)
  await medirNasJanelas(page, medicao, 'com a guardada')

  await porFoto(page, await boa(), COMPRIDA, true)
  await medirNasJanelas(page, medicao, 'com a escolhida')

  const caiu = await derrubarFotos(page)
  await page.goto(`${NOTICIAS}/${id}`)
  await esperarADescricao(page)
  expect(caiu(), 'fotos que falharam').toBe(1)
  await medirNasJanelas(page, medicao, 'com a que não carrega')
  conferir(medicao, 3)
})

/* Com JavaScript, as nove recusas têm sete frases: uma tela por frase. */
const FRASES = [
  ...new Map(
    RECUSAS.filter(({ soSemJavaScript }) => !soSemJavaScript).map((recusa) => [
      `${recusa.erroDaFoto ?? ''}/${recusa.erroDaDescricao ?? ''}`,
      recusa,
    ])
  ).values(),
]
for (const [parte, recusas] of [
  ['a primeira metade', FRASES.slice(0, 4)],
  ['a segunda', FRASES.slice(4)],
] as const)
  test(`o formulário com cada recusa da foto, ${parte}`, async ({ page, cenario }) => {
    test.setTimeout(test.info().timeout * 4)
    const medicao = new Medicao(page, 'recusa da foto')
    await entrar(page, await cenario.novaConta('editor'))
    for (const { caso, arquivo, descricao, erroDaFoto = '', erroDaDescricao = '' } of recusas) {
      await page.goto(NOTICIA_NOVA)
      await preencher(page, seisCampos(cenario.tituloNovo('Recusada')))
      if (arquivo) await escolher(page, await arquivo())
      await campoDaDescricao(page).fill(descricao)
      await botaoDeSalvar(page).click()
      await esperarAviso(page, 'invalida')
      expect([await erroDe(campoDaFoto(page)), await erroDe(campoDaDescricao(page))], caso).toEqual(
        [erroDaFoto, erroDaDescricao]
      )
      await medirNasJanelas(page, medicao, caso)
    }
    conferir(medicao, recusas.length)
    expect(FRASES).toHaveLength(7)
  })

test('a confirmação e a arquivada com a foto, e com a que não carrega', async ({
  page,
  cenario,
}) => {
  test.setTimeout(test.info().timeout * 4)
  const medicao = new Medicao(page, 'confirmação e arquivada')
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const nova = async (arquivado: boolean) => {
    const foto_arquivo = await cenario.novaFoto(await guardada())
    const foto = { foto_arquivo, foto_descricao: COMPRIDA }
    return { ...(await cenario.novaNoticia(conta, { arquivado, ...foto })), foto_arquivo }
  }
  const [rascunho, arquivada] = [await nova(false), await nova(true)]
  const telas = [
    ['publicar', `${rascunho.id}/publicar`, EFEITO_DO_PASSO.publicar.rascunho, rascunho],
    ['arquivada', arquivada.id, EXPLICACAO_DA_SITUACAO.arquivada, arquivada],
  ] as const
  const abrir = async (caminho: string, frase: string | undefined) => {
    await page.goto(`${NOTICIAS}/${caminho}`)
    await expect(page.getByText(frase ?? 'sem frase')).toBeVisible()
  }
  for (const [nome, caminho, frase, { foto_arquivo }] of telas) {
    await abrir(caminho, frase)
    await esperarAFoto(page.getByRole('main'), naPorta(foto_arquivo), COMPRIDA)
    await medirNasJanelas(page, medicao, nome)
  }
  const caiu = await derrubarFotos(page)
  for (const [nome, caminho, frase] of telas) {
    await abrir(caminho, frase)
    await esperarADescricao(page)
    await medirNasJanelas(page, medicao, `${nome}, sem a foto carregar`)
  }
  expect(caiu(), 'fotos que falharam').toBe(2)
  conferir(medicao, 4)
})

test('a foto chega ou falha depois da página: na edição, na confirmação e na arquivada, nada muda de lugar', async ({
  page,
  cenario,
}) => {
  test.slow()
  const conta = await cenario.novaConta('editor')
  const foto = async () => ({
    foto_arquivo: await cenario.novaFoto(await guardada()),
    foto_descricao: COMPRIDA,
  })
  const rascunho = await cenario.novaNoticia(conta, await foto())
  const arquivada = await cenario.novaNoticia(conta, { arquivado: true, ...(await foto()) })
  await entrar(page, conta)
  const faltas: string[] = []
  let visitas = 0
  let caixas = 0
  const semReserva: number[] = []
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const caminho of [rascunho.id, `${rascunho.id}/publicar`, arquivada.id]) {
      for (const destino of ['chega', 'falha'] as const) {
        const salto = await medirOSalto(page, `${NOTICIAS}/${caminho}`, destino)
        faltas.push(...faltasDoSalto(`tela ${visitas}, a foto ${destino}, em ${width}`, salto))
        visitas += 1
        caixas += salto.caixas
      }
      const controle = await medirOSalto(page, `${NOTICIAS}/${caminho}`, 'chega', {
        semReserva: true,
      })
      semReserva.push(controle.mudaram.length)
    }
  }
  console.log(
    `salto da foto no painel: visitas ${visitas} · elementos comparados ${caixas} · mudaram ${faltas.length} · ` +
      `sem o lugar guardado, mudaram ${semReserva.join(', ')}`
  )
  expect(faltas.join('\n')).toBe('')
  expect(visitas).toBe(12)
  for (const quantos of semReserva) expect(quantos, 'a régua não vê o salto').toBeGreaterThan(0)
})

/*
 * O PESO NO CELULAR (spec pagina-noticias): dez notícias com foto, e só as de perto são pedidas ao abrir. As fotos
 * são o pior caso, ruído, tratadas pelo código do portal: passam dos 90 KB também no piso da qualidade, e uma foto de
 * verdade pesa menos. As daqui são as mais velhas da lista: se outros testes puseram mais notícias no ar, elas só
 * aparecem depois de "Mostrar mais".
 */
soNoBancoLocal(
  '/noticias no celular com dez fotos: ao abrir, só as de perto são pedidas, e as outras quando a pessoa chega (só no banco local)',
  async ({ page, abrirOutro, cenario }) => {
    test.slow()
    const conta = await cenario.novaConta('editor')
    const { origem, origemDoSite } = R2_LIGADA
    await entrar(page, conta, origem)
    const tratada = await tratarFoto(comoJpg(await fotoDeMuitoDetalhe()))
    if (!tratada.ok) throw new Error('o tratamento recusou a foto gerada')
    const minhas: string[] = []
    for (let i = 0; i < 10; i += 1) {
      const foto_arquivo = await cenario.novaFoto(tratada.webp)
      minhas.push(naPorta(foto_arquivo))
      await cenario.novaNoticia(conta, {
        publicado: true,
        data_noticia: `2001-01-${10 + i}`,
        resumo: 'Um resumo de duas linhas, do tamanho dos que a liga escreve. '.repeat(2).trim(),
        foto_arquivo,
        foto_descricao: `Ruído ${i}.`,
      })
    }
    const testemunha = await publicarATestemunha(page, cenario, conta, origem, '2001-01-31')

    const visita = await abrirOutro({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    })
    const pedidas = new Set<string>()
    let deFotos = 0
    let doResto = 0
    visita.on('requestfinished', async (pedido) => {
      const { pathname } = new URL(pedido.url())
      const { responseBodySize } = await pedido.sizes()
      if (minhas.includes(pathname)) {
        pedidas.add(pathname)
        deFotos += responseBodySize
      } else doResto += responseBodySize
    })
    await visita.goto(`${origemDoSite}/noticias`, { waitUntil: 'networkidle' })
    await expect(visita.getByText(testemunha.titulo)).toBeAttached()
    /* Outros testes também publicam fotos: só valem as daqui. */
    const asMinhas = visita.locator(minhas.map((foto) => `main img[src="${foto}"]`).join(', '))
    await expect(asMinhas).toHaveCount(10)
    const aoAbrir = { fotos: pedidas.size, deFotos, doResto }
    expect(aoAbrir.fotos, 'todas foram pedidas ao abrir').toBeLessThan(10)

    const mostrarMais = visita.getByRole('button', {
      name: CONTEUDO_DAS_NOTICIAS.mostrarMais.rotulo,
    })
    while (await mostrarMais.isVisible()) await mostrarMais.click()
    await expect(visita.getByText(testemunha.titulo)).toBeVisible()
    await expect(asMinhas.filter({ visible: true })).toHaveCount(10)
    for (const foto of await asMinhas.all()) await foto.scrollIntoViewIfNeeded()
    await expect.poll(() => pedidas.size, { message: 'fotos pedidas no fim' }).toBe(10)
    const kb = (bytes: number) => Math.round(bytes / 1024)
    console.log(
      `/noticias no celular: ao abrir, fotos ${aoAbrir.fotos} de 10 · ${kb(aoAbrir.deFotos)} KB de fotos e ` +
        `${kb(aoAbrir.doResto)} KB do resto · cada foto ${kb(tratada.webp.length)} KB · no fim, ${kb(deFotos)} KB de fotos`
    )
  }
)
