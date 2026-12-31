import { devices } from '@playwright/test'
import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { levarPorFora } from '../pedido-fora-do-navegador'
import { test } from './apoio'
import { sessaoSemPapel } from './apoio-da-foto'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { levarAFotoAoSite } from './caminho-da-foto'

/*
 * A FOTO, DO FORMULÁRIO AO SITE, NO MOTOR DO IPHONE (change imagem-das-noticias, 4.1). Quem leva o cookie é o
 * apoio, e o nome começa por "a", pelos motivos de a-publicacao-no-webkit.sozinho.painel.ts.
 */
test.use({ ...devices['iPhone 14'] })

for (const [nome, lugar] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem }],
] as const)
  for (const javaScriptEnabled of [true, false])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      soNoBancoLocal(
        `WebKit, ${nome}: a foto posta, publicada, trocada, tirada, fora do ar, arquivada e restaurada, com as duas portas a cada passo (só no banco local)`,
        async ({ page, abrirOutro, cenario }) => {
          test.slow()
          const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
          const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
          for (const daDiretoria of [page, outra]) await levarPorFora(daDiretoria, lugar.origem)
          const semPapel = await sessaoSemPapel(outra, cenario, lugar.origem)
          await levarAFotoAoSite({ page, visita, semPapel }, cenario, lugar, javaScriptEnabled)
        }
      )
    })
