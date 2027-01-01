import { devices } from '@playwright/test'
import { R2_LIGADA } from '../../playwright.painel.config'
import { levarPorFora } from '../pedido-fora-do-navegador'
import { soNoBancoLocal, test } from './apoio-das-inscricoes'
import { levarAsInscricoesAoSite } from './caminho-das-inscricoes'

/*
 * ABRIR E FECHAR AS INSCRIÇÕES NO MOTOR DO IPHONE (change estado-das-inscricoes, 4.1). O nome começa por "a" pelo motivo
 * escrito em a-publicacao-no-webkit.sozinho.painel.ts.
 *
 * SÓ O CAMINHO CURTO, no endereço do painel e com JavaScript (D11). O resto NÃO É FEITO NO WEBKIT: está, no Chromium, em
 * inscricoes.sozinho.painel.ts.
 */
test.use({ ...devices['iPhone 14'] })

soNoBancoLocal(
  'WebKit, as inscrições, no endereço do painel: errar, salvar, publicar e tirar do ar, e o site a cada passo (só no banco local)',
  async ({ page, abrirOutro, cenario, inscricoes }) => {
    test.slow()
    const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
    await levarPorFora(page, R2_LIGADA.origem)
    await levarAsInscricoesAoSite(page, visita, cenario, inscricoes, R2_LIGADA, {
      comJavaScript: true,
      curto: true,
    })
  }
)
