import type { Page } from '@playwright/test'
import {
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
} from '../../src/features/eventos/conteudo'
import { entrar, esperarOJavaScript, EVENTOS, expect, servico, test } from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { linhaDe } from './apoio-das-noticias'
import { esperarALista } from './apoio-dos-eventos'

/*
 * A BUSCA E O FILTRO DA LISTA DOS EVENTOS (change painel-de-eventos, 4.1). `.sozinho` porque põe mais de cem eventos no
 * banco, e eles empurrariam os dos outros testes para fora dos cem que a lista mostra. O que é igual nas duas listas, como
 * cada sinal e os endereços tortos, está em busca-das-noticias.sozinho.painel.ts: a tela é a mesma.
 */
const campoDaBusca = (page: Page) => page.getByLabel(TEXTOS_DA_BUSCA.rotulo)
const campoDaSituacao = (page: Page) =>
  page.getByLabel(TEXTOS_DA_LISTA.colunas.situacao, { exact: true })
const buscar = (page: Page) =>
  page.getByRole('button', { name: TEXTOS_DA_BUSCA.buscar, exact: true }).click()
const linhas = (page: Page) => page.locator('tbody tr')
const marcaDe = (titulo: string) => /suite-\S+(?=-\d{3}$)/.exec(titulo)?.[0] ?? 'sem marca'

for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })

    test('com 101 eventos depois dele, a busca acha o que ficou fora dos cem, soma a situação e volta à lista inteira', async ({
      page,
      cenario,
    }) => {
      const conta = await cenario.novaConta('editor')
      const antigo = await cenario.novoEvento(conta, {
        titulo: cenario.tituloNovo('Encontro de abertura'),
        data_evento: '2020-01-10T22:00:00Z',
      })
      const { error } = await servico.from('eventos').insert(
        Array.from({ length: 101 }, (_, i) => ({
          titulo: cenario.tituloNovo('Evento'),
          data_evento: '2999-12-30T22:00:00Z',
          autor_id: conta.id,
          arquivado: i % 2 === 0,
        }))
      )
      expect(error, 'pôr os 101').toBeNull()
      await entrar(page, conta)
      await page.goto(EVENTOS)
      await expect(page.getByText(TEXTOS_DA_LISTA.quaisVieram)).toBeVisible()
      await expect(linhas(page)).toHaveCount(100)
      await expect(linhaDe(page, antigo.titulo)).toHaveCount(0)

      const procurar = async (texto: string, situacao: string) => {
        if (javaScriptEnabled) await esperarOJavaScript(page.getByRole('search'))
        await campoDaBusca(page).fill(texto)
        await campoDaSituacao(page).selectOption(situacao)
        await buscar(page)
      }
      await procurar('ENCÔNTRO de abertura', '')
      await expect(linhaDe(page, antigo.titulo)).toHaveCount(1)
      await expect(linhaDe(page, antigo.titulo)).toContainText(TEXTOS_DA_LISTA.lados.anteriores)
      await expect(campoDaBusca(page)).toHaveValue('ENCÔNTRO de abertura')

      const marca = marcaDe(antigo.titulo)
      await procurar(marca, '')
      await expect(
        page.getByText(
          `${TEXTOS_DA_LISTA.encontradas(102)} · ${TEXTOS_DA_LISTA.quaisVieram} ${TEXTOS_DA_LISTA.escrevaMais}`
        )
      ).toBeVisible()
      await expect(linhas(page)).toHaveCount(100)
      await procurar(marca, 'arquivada')
      await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(51), { exact: true })).toBeVisible()
      await expect(linhas(page)).toHaveCount(51)
      await expect(campoDaSituacao(page)).toHaveValue('arquivada')

      await procurar('nada tem este título', '')
      await expect(
        page.getByRole('heading', { name: TEXTOS_DA_LISTA.semResultado.titulo })
      ).toBeVisible()
      await expect(page.getByText(TEXTOS_DA_LISTA.vazia)).toHaveCount(0)
      await page.getByRole('link', { name: TEXTOS_DA_LISTA.verTodos }).click()
      await expect(linhas(page)).toHaveCount(100)
      await expect(page).toHaveURL(EVENTOS)
      await expect(campoDaBusca(page)).toHaveValue('')
      console.log('busca dos eventos com 101 depois: achou 1 fora dos cem · somados 51')
    })
  })

soNoBancoLocal(
  'o filtro de cada situação traz só os dela, e o que se digita aparece escapado (só no banco local)',
  async ({ page, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const daSituacao = {
      rascunho: await cenario.novoEvento(conta),
      publicada: await cenario.novoEvento(conta, { publicado: true }),
      arquivada: await cenario.novoEvento(conta, { publicado: true, arquivado: true }),
    }
    await entrar(page, conta)
    const abrir = (parametros: Record<string, string>) =>
      page.goto(`${EVENTOS}?${new URLSearchParams(parametros)}`)
    for (const [situacao, { titulo }] of Object.entries(daSituacao)) {
      await abrir({ situacao, busca: marcaDe(titulo) })
      await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(1), { exact: true })).toBeVisible()
      await expect(linhaDe(page, titulo)).toContainText(
        ROTULO_DA_SITUACAO[situacao as keyof typeof daSituacao]
      )
    }
    const avisos: string[] = []
    page.on('dialog', (dialogo) => {
      avisos.push(dialogo.message())
      void dialogo.dismiss()
    })
    for (const busca of ['"><img src=x onerror=alert(1)>', '%', '.*', "' or 1=1"]) {
      await abrir({ busca, situacao: 'apagada' })
      await esperarALista(page)
      await expect(campoDaBusca(page)).toHaveValue(busca)
      await expect(linhaDe(page, daSituacao.rascunho.titulo), busca).toHaveCount(0)
      await expect(page.locator('main img')).toHaveCount(0)
    }
    expect(avisos, 'o texto digitado rodou como código').toEqual([])
  }
)
