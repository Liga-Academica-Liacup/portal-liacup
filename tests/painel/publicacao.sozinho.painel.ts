import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import {
  AVISOS_DA_LISTA,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_LISTA,
} from '../../src/features/noticias/conteudo'
import { entrar, expect, NOTICIAS, test } from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { avisoCom, esperarALista, iconeDe, linhaDe } from './apoio-das-noticias'
import { publicarEDesfazer } from './caminho-da-publicacao'

/*
 * PUBLICAR, VISTO NO SITE, NO CHROMIUM (change publicar-noticias, 4.1). O caminho, e por que é um de cada
 * vez e só no banco local, estão em caminho-da-publicacao.ts.
 */
for (const [nome, lugar] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem }],
] as const)
  for (const javaScriptEnabled of [true, false])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      soNoBancoLocal(
        `${nome}: revisar, publicar, corrigir, tirar do ar, arquivar e restaurar, e o site a cada passo (só no banco local)`,
        async ({ page, abrirOutro, cenario }) => {
          test.slow()
          const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
          await publicarEDesfazer(page, visita, cenario, lugar, javaScriptEnabled)
        }
      )
    })

/* Arquivada antes da regra de hoje, pode ter ficado marcada como publicada no banco. */
soNoBancoLocal(
  'uma arquivada antiga, ainda marcada como publicada, volta como rascunho, e o site não a mostra (só no banco local)',
  async ({ page, pedinte, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const antiga = await cenario.novaNoticia(conta, {
      publicado: true,
      arquivado: true,
      data_noticia: '2999-12-31',
    })
    const { origem, origemDoSite } = R2_LIGADA
    await entrar(page, conta, origem)
    await page.goto(origem + NOTICIAS)
    await expect(linhaDe(page, antiga.titulo)).toContainText(ROTULO_DA_SITUACAO.arquivada)
    await expect(page.getByRole('link', { name: `${TEXTOS_DA_LISTA.abrir}: ` })).toHaveCount(1)
    await iconeDe(page, 'restaurar', antiga.titulo).click()
    await expect(avisoCom(page, AVISOS_DA_LISTA.restaurada)).toBeVisible()
    await esperarALista(page, origem)
    await expect(linhaDe(page, antiga.titulo)).toContainText(ROTULO_DA_SITUACAO.rascunho)
    const [depois] = await cenario.noticias()
    expect(depois).toMatchObject({ publicado: false, arquivado: false, titulo: antiga.titulo })
    let lidas = 0
    for (const endereco of ['/', NOTICIAS]) {
      const resposta = await pedinte.get(origemDoSite + endereco)
      expect(resposta.status()).toBe(200)
      expect((await resposta.text()).includes(antiga.titulo), `${endereco} a mostra`).toBe(false)
      lidas += 1
    }
    console.log(
      `arquivada antiga restaurada: publicada no banco 0 · páginas do site lidas ${lidas}`
    )
  }
)
