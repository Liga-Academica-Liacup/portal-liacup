import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { EXPLICACAO_DA_SITUACAO } from '../../src/features/noticias/conteudo'
import {
  abrirMenu,
  entrar,
  esperarOJavaScript,
  expect,
  NOTICIA_NOVA,
  NOTICIAS,
  test,
} from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import {
  botaoDeSalvar,
  campo,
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
 * servico-fora.painel.ts, onde ela não depende do banco; o início, em telas.painel.ts.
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

test('o menu aberto, nas janelas em que ele se abre, e o contraste do item atual', async ({
  page,
  cenario,
}) => {
  const medicao = new Medicao(page, 'menu aberto')
  await entrar(page, await cenario.novaConta('editor'))
  await page.goto(NOTICIA_NOVA)
  await expect(campo(page, 'titulo')).toBeVisible()
  const sair = page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair })
  const doMenu = '#menu-do-painel'
  let abertos = 0
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    const seAbre = !(await sair.isVisible())
    if (!seAbre) continue
    await esperarOJavaScript(page.locator('main form'))
    await abrirMenu(page)
    await medicao.tela(`em ${janela.width}`, [], doMenu)
    await medicao.foco(`em ${janela.width}`, doMenu)
    await page.keyboard.press('Escape')
    await expect(sair).toBeHidden()
    abertos += 1
  }
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(abertos, 'janelas em que o menu se abre').toBe(JANELAS.length - 1)

  /* O item atual e o outro, no computador, onde o menu está à vista, e no celular. */
  let lidas = 0
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await abrirMenu(page)
    await expect(itemDoMenu(page, 'noticias')).toHaveAttribute('aria-current', 'page')
    await expect(itemDoMenu(page, 'inicio')).not.toHaveAttribute('aria-current')
    for (const item of ['noticias', 'inicio'] as const) {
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
  expect(lidas).toBe(4)
})
