import { devices } from '@playwright/test'
import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { levarPorFora } from '../pedido-fora-do-navegador'
import { esperarOSiteSemEdital, soNoBancoLocal, test } from './apoio-do-edital'
import { levarOEditalAoSite } from './caminho-do-edital'

/*
 * O EDITAL, DO ARQUIVO AO SITE, NO MOTOR DO IPHONE (change edital-como-arquivo, 4.1). O nome começa por "a" pelo motivo
 * escrito em a-publicacao-no-webkit.sozinho.painel.ts.
 *
 * SÓ DOIS DOS QUATRO CAMINHOS (D11): a prévia sem JavaScript, e o endereço do painel com ele. Os outros dois NÃO SÃO FEITOS
 * NO WEBKIT: no Chromium, os quatro estão em a-edital.painel.ts.
 */
test.use({ ...devices['iPhone 14'] })

for (const [nome, lugar, javaScriptEnabled] of [
  ['na prévia', { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem }, false],
  ['no endereço do painel', R2_LIGADA, true],
] as const)
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })
    soNoBancoLocal(
      `WebKit, o edital, ${nome}: enviar, cancelar, publicar, baixar, trocar, descartar e tirar do ar, e o site a cada passo (só no banco local)`,
      async ({ page, abrirOutro, cenario, edital }) => {
        test.slow()
        const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
        await levarPorFora(page, lugar.origem)
        await esperarOSiteSemEdital(visita, lugar.origemDoSite)
        await levarOEditalAoSite(page, visita, cenario, edital, lugar, javaScriptEnabled)
      }
    )
  })
