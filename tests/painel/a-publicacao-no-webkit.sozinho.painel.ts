import { devices } from '@playwright/test'
import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { levarPorFora } from '../pedido-fora-do-navegador'
import { test } from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { publicarEDesfazer } from './caminho-da-publicacao'

/*
 * PUBLICAR, VISTO NO SITE, NO MOTOR DO IPHONE (change publicar-noticias, 4.1). Quem leva o cookie é o
 * apoio, como em navegadores.painel.ts. A ordem dos casos está em publicacao.sozinho.painel.ts.
 *
 * O NOME COMEÇA POR "a" DE PROPÓSITO: o aparelho muda o navegador, e o Playwright junta os arquivos por
 * navegador, na ordem em que aparecem. Se este viesse depois de um do Chromium, rodaria por último, e
 * depois de ultima-conferencia.sozinho.painel.ts, que tem de ser o último.
 */
test.use({ ...devices['iPhone 14'] })

for (const [nome, lugar] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem }],
] as const)
  for (const javaScriptEnabled of [false, true])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      soNoBancoLocal(
        `WebKit, ${nome}: revisar, publicar, corrigir, tirar do ar, arquivar e restaurar, e o site a cada passo (só no banco local)`,
        async ({ page, abrirOutro, cenario }) => {
          test.slow()
          const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
          await levarPorFora(page, lugar.origem)
          await publicarEDesfazer(page, visita, cenario, lugar, javaScriptEnabled)
        }
      )
    })
