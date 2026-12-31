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
import { conferirOsTitulos, publicarATestemunha } from './no-site'

/*
 * PUBLICAR, VISTO NO SITE, NO CHROMIUM (change publicar-noticias, 4.1). O caminho, e por que é um de cada
 * vez e só no banco local, estão em caminho-da-publicacao.ts. Sem JavaScript vem primeiro, pelo motivo escrito em
 * publicacao-dos-eventos.sozinho.painel.ts (change edital-como-arquivo, 4.1).
 */
for (const [nome, lugar] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem }],
] as const)
  for (const javaScriptEnabled of [false, true])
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
    const testemunha = await publicarATestemunha(page, cenario, conta, origem, '2999-12-30')
    await page.goto(origem + NOTICIAS)
    await expect(linhaDe(page, antiga.titulo)).toContainText(ROTULO_DA_SITUACAO.arquivada)
    await expect(page.getByRole('link', { name: `${TEXTOS_DA_LISTA.abrir}: ` })).toHaveCount(1)
    await iconeDe(page, 'restaurar', antiga.titulo).click()
    await expect(avisoCom(page, AVISOS_DA_LISTA.restaurada)).toBeVisible()
    await esperarALista(page, origem)
    await expect(linhaDe(page, antiga.titulo)).toContainText(ROTULO_DA_SITUACAO.rascunho)
    const depois = (await cenario.noticias()).find(({ id }) => id === antiga.id)
    expect(depois).toMatchObject({ publicado: false, arquivado: false, titulo: antiga.titulo })
    let lidas = 0
    for (const endereco of ['/', NOTICIAS]) {
      const resposta = await pedinte.get(origemDoSite + endereco)
      expect(resposta.status()).toBe(200)
      conferirOsTitulos(await resposta.text(), endereco, {
        testemunha: testemunha.titulo,
        naoAparecem: [antiga.titulo],
      })
      lidas += 1
    }
    console.log(
      `arquivada antiga restaurada: publicada no banco 0 · páginas do site lidas ${lidas}`
    )
  }
)
