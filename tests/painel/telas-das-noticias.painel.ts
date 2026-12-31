import type { Page } from '@playwright/test'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  EFEITO_DO_PASSO,
  EXPLICACAO_DA_SITUACAO,
  PASSO_QUE_NAO_VALE,
} from '../../src/features/noticias/conteudo'
import type { SituacaoDaNoticia } from '../../src/features/noticias/tipos'
import type { PassoComConfirmacao } from '../../src/lib/utils/painel-publicado'
import {
  abrirMenu,
  entrar,
  esperarOJavaScript,
  EVENTO_NOVO,
  expect,
  NOTICIA_NOVA,
  NOTICIAS,
  test,
  type Cenario,
} from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import {
  avisoCom,
  botaoDaAcao,
  botaoDeSalvar,
  esperarALista,
  esperarAviso,
  itemDoMenu,
  preencher,
} from './apoio-das-noticias'
import { CONTRASTE_MINIMO, cores, JANELAS, Medicao } from './medir-tela'

/*
 * AS TELAS DAS NOTÍCIAS MEDIDAS (change painel-de-noticias, 4.2; spec entrada-no-painel, "As telas do
 * painel cumprem as medidas das páginas públicas"): axe, rolagem, alvos, campos e foco, nas nove janelas.
 * Uma conta por teste, e a janela muda de tamanho. A lista, em cada estado, está em
 * a-servico-fora.painel.ts, onde ela não depende do banco; o início, em telas.painel.ts.
 */

test('a notícia nova, vazia e com o erro em todos os campos', async ({ page, cenario }) => {
  test.slow()
  const medicao = new Medicao(page, 'notícia nova')
  await entrar(page, await cenario.novaConta('editor'))
  await page.goto(NOTICIA_NOVA)
  await esperarOJavaScript(page.locator('main form'))
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`vazia em ${janela.width}`)
    await medicao.foco(`vazia em ${janela.width}`)
  }
  await preencher(page, {
    data_noticia: '',
    fonte: 'f'.repeat(121),
    link_externo: `http://exemplo.org.br/${'endereco-comprido-'.repeat(8)}`,
  })
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(6)
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`com erro em ${janela.width}`)
  }
  await medicao.foco('com erro')
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(2 * JANELAS.length)
})

test('a edição com o conflito, e a arquivada, que só se lê', async ({ page, cenario }) => {
  test.slow()
  const medicao = new Medicao(page, 'edição')
  const conta = await cenario.novaConta('administrador')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  const nasJanelas = async (estado: string) => {
    for (const janela of JANELAS) {
      await page.setViewportSize(janela)
      await medicao.tela(`${estado} em ${janela.width}`)
    }
    await medicao.foco(estado)
  }

  /* Outra pessoa salva pelo meio. */
  await page.goto(`${NOTICIAS}/${noticia.id}`)
  await preencher(page, { titulo: cenario.tituloNovo('Por cima') })
  await cenario.mudarNoticia(noticia, { resumo: 'O resumo da outra pessoa.' })
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'conflito')
  await nasJanelas('conflito')

  const arquivada = await cenario.novaNoticia(conta, {
    titulo: cenario.tituloNovo('Arquivada').padEnd(200, 'x'),
    arquivado: true,
    link_externo: 'https://exemplo.org.br/'.padEnd(400, 'comprido'),
  })
  await page.goto(`${NOTICIAS}/${arquivada.id}`)
  await expect(page.getByText(EXPLICACAO_DA_SITUACAO.arquivada)).toBeVisible()
  await nasJanelas('arquivada')

  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(2 * JANELAS.length)
})

/* No projeto de teste, uma notícia publicada apareceria nas prévias enquanto o teste a mede. */
soNoBancoLocal(
  'a edição de uma publicada, que diz que ela está no site (só no banco local)',
  async ({ page, cenario }) => {
    const medicao = new Medicao(page, 'edição da publicada')
    const conta = await cenario.novaConta('editor')
    const { id } = await cenario.novaNoticia(conta, { publicado: true, fonte: 'Setor' })
    await entrar(page, conta)
    await page.goto(`${NOTICIAS}/${id}`)
    await expect(page.getByText(EXPLICACAO_DA_SITUACAO.publicada)).toBeVisible()
    for (const janela of JANELAS) {
      await page.setViewportSize(janela)
      await medicao.tela(`em ${janela.width}`)
    }
    await medicao.foco('na última')
    console.log(medicao.registro())
    expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
    expect(medicao.estados).toHaveLength(JANELAS.length)

    /* Salvar não a tira do ar. */
    await preencher(page, { resumo: 'Mudado com ela no site.' })
    await botaoDeSalvar(page).click()
    await esperarALista(page)
    expect((await cenario.noticias())[0]).toMatchObject({
      publicado: true,
      resumo: 'Mudado com ela no site.',
    })
  }
)

/*
 * A CONFIRMAÇÃO DE CADA PASSO, e a do que não vale mais (change publicar-noticias, 4.2; spec
 * painel-de-noticias, "As telas das notícias cumprem as medidas"). O título tem 200 caracteres, uma palavra
 * que não quebra, e o cartão tem o link, que é o caso mais apertado.
 */
type Confirmacao = readonly [
  passo: PassoComConfirmacao,
  situacao: SituacaoDaNoticia,
  marcas: { publicado: boolean; arquivado: boolean },
]
const confirmacoesMedidas = (confirmacoes: readonly Confirmacao[]) =>
  async function ({ page, cenario }: { page: Page; cenario: Cenario }) {
    test.slow()
    const medicao = new Medicao(page, 'confirmação')
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    for (const [passo, situacao, marcas] of confirmacoes) {
      const { id } = await cenario.novaNoticia(conta, {
        ...marcas,
        titulo: `${cenario.tituloNovo('Comprida')} ${'palavra-comprida-'.repeat(20)}`.slice(0, 200),
        resumo: 'Um resumo comprido, com acentuação. '.repeat(14).slice(0, 500).trim(),
        fonte: 'Setor com o nome comprido '.repeat(5).slice(0, 120).trim(),
        link_externo: 'https://exemplo.org.br/noticia',
      })
      await page.goto(`${NOTICIAS}/${id}/${passo}`)
      const efeito = EFEITO_DO_PASSO[passo][situacao]
      await expect(page.getByText(efeito ?? PASSO_QUE_NAO_VALE)).toBeVisible()
      await expect(botaoDaAcao(page, passo)).toHaveCount(efeito ? 1 : 0)
      for (const janela of JANELAS) {
        await page.setViewportSize(janela)
        await medicao.tela(`${passo} de ${situacao} em ${janela.width}`)
      }
      await medicao.foco(`${passo} de ${situacao}`)
      await page.setViewportSize({ width: 390, height: 900 })
      await medicao.foco(`${passo} de ${situacao}, em 390`)
      if (!efeito || passo !== 'arquivar') continue
      /* Sem internet, com o aviso acima dos botões. */
      await esperarOJavaScript(botaoDaAcao(page, passo))
      await page.context().setOffline(true)
      await botaoDaAcao(page, passo).click()
      await expect(avisoCom(page, AVISOS_DA_LISTA['sem-confirmacao'])).toBeVisible()
      for (const janela of JANELAS) {
        await page.setViewportSize(janela)
        await medicao.tela(`${passo} de ${situacao}, com o aviso, em ${janela.width}`)
      }
      await page.context().setOffline(false)
    }
    console.log(medicao.registro())
    expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
    const comAviso = confirmacoes.filter(
      ([passo, situacao]) => passo === 'arquivar' && EFEITO_DO_PASSO[passo][situacao]
    ).length
    expect(medicao.estados).toHaveLength((confirmacoes.length + comAviso) * JANELAS.length)
  }
const RASCUNHO = { publicado: false, arquivado: false }
const PUBLICADA = { publicado: true, arquivado: false }
const ARQUIVADA = { publicado: false, arquivado: true }

test(
  'a confirmação de publicar e de arquivar um rascunho, com e sem o aviso, e a dos passos que não valem',
  confirmacoesMedidas([
    ['publicar', 'rascunho', RASCUNHO],
    ['arquivar', 'rascunho', RASCUNHO],
    ['publicar', 'arquivada', ARQUIVADA],
    ['tirar-do-ar', 'rascunho', RASCUNHO],
    ['arquivar', 'arquivada', ARQUIVADA],
  ])
)
soNoBancoLocal(
  'a confirmação de tirar do ar e de arquivar uma publicada, e a de publicar o que já está no site (só no banco local)',
  confirmacoesMedidas([
    ['tirar-do-ar', 'publicada', PUBLICADA],
    ['arquivar', 'publicada', PUBLICADA],
    ['publicar', 'publicada', PUBLICADA],
  ])
)

test('o menu aberto, nas janelas em que ele se abre, e o contraste do item atual', async ({
  page,
  cenario,
}) => {
  test.slow()
  const medicao = new Medicao(page, 'menu aberto')
  const conta = await cenario.novaConta('editor')
  const { id } = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  const sair = page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair })
  const doMenu = '#menu-do-painel'
  let abertos = 0
  /* Em quatro telas com o menu (changes publicar-noticias, 4.2, e painel-de-eventos), que é o mesmo: o foco, só na primeira. */
  const telas = [NOTICIA_NOVA, NOTICIAS, `${NOTICIAS}/${id}/publicar`, EVENTO_NOVO]
  for (const tela of telas) {
    await page.goto(tela)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    for (const janela of JANELAS) {
      await page.setViewportSize(janela)
      const seAbre = !(await sair.isVisible())
      if (!seAbre) continue
      await esperarOJavaScript(page.locator('main form').first())
      await abrirMenu(page)
      const onde = `em ${janela.width}, tela ${telas.indexOf(tela) + 1}`
      await medicao.tela(onde, [], doMenu)
      if (tela === NOTICIA_NOVA) await medicao.foco(onde, doMenu)
      await page.keyboard.press('Escape')
      await expect(sair).toBeHidden()
      abertos += 1
    }
  }
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(abertos, 'janelas em que o menu se abre').toBe(telas.length * (JANELAS.length - 1))

  /* O item atual e os outros, no computador, onde o menu está à vista, e no celular. */
  await page.goto(NOTICIAS)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  let lidas = 0
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await abrirMenu(page)
    await expect(itemDoMenu(page, 'noticias')).toHaveAttribute('aria-current', 'page')
    await expect(itemDoMenu(page, 'inicio')).not.toHaveAttribute('aria-current')
    await expect(itemDoMenu(page, 'eventos')).not.toHaveAttribute('aria-current')
    for (const item of ['noticias', 'inicio', 'eventos'] as const) {
      const { cor, superficie, contraste } = await cores(itemDoMenu(page, item))
      const qual = item === 'noticias' ? 'item atual do menu' : 'outro item do menu'
      console.log(`${qual}, ${width} px: ${cor} sobre ${superficie} · ${contraste.toFixed(2)}:1`)
      expect(contraste, `${qual}, ${width} px`).toBeGreaterThanOrEqual(CONTRASTE_MINIMO)
      lidas += 1
    }
    /* A cor não é o único sinal (RP-09). */
    const sinal = (item: 'noticias' | 'inicio') =>
      itemDoMenu(page, item).evaluate((e) => {
        const { textDecorationLine, borderBottomWidth, fontWeight, boxShadow } = getComputedStyle(e)
        return [textDecorationLine, borderBottomWidth, fontWeight, boxShadow].join(' / ')
      })
    expect(await sinal('noticias'), 'o item atual só difere pela cor').not.toBe(
      await sinal('inicio')
    )
    await page.keyboard.press('Escape')
  }
  expect(lidas).toBe(6)
})
