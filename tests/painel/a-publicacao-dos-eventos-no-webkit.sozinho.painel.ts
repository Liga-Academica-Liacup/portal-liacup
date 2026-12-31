import { devices } from '@playwright/test'
import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { levarPorFora } from '../pedido-fora-do-navegador'
import { test } from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { publicarEDesfazerOEvento } from './caminho-da-publicacao-dos-eventos'

/*
 * PUBLICAR UM EVENTO, VISTO NO SITE, NO MOTOR DO IPHONE (change publicar-eventos, 4.1). O nome começa por "a" pelo motivo
 * escrito em a-publicacao-no-webkit.sozinho.painel.ts, e a ordem dos casos, em publicacao-dos-eventos.sozinho.painel.ts.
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
        `WebKit, eventos, ${nome}: revisar, publicar, corrigir, tirar do ar, mudar a data, arquivar e restaurar, e o site a cada passo (só no banco local)`,
        async ({ page, abrirOutro, cenario }) => {
          test.slow()
          const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
          await levarPorFora(page, lugar.origem)
          await publicarEDesfazerOEvento(page, visita, cenario, lugar, javaScriptEnabled)
        }
      )
    })
