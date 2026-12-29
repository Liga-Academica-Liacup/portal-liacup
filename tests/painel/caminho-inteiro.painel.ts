import { NO_AR, PREVIA } from '../../playwright.painel.config'
import { test } from './apoio'
import { percorrer } from './caminho-inteiro'

/*
 * O CAMINHO INTEIRO, NO CHROMIUM (change enderecos-do-painel, D1, D3 e D6): no endereço do painel, nada
 * passa por `/painel`; na prévia, tudo passa. Depois de entrar e de trocar a senha, a página é a do
 * painel, e não a inicial do site, que tem o mesmo endereço `/`.
 */
for (const [nome, { origem }] of [
  ['no endereço do painel, nada com /painel', NO_AR],
  ['na prévia, tudo com /painel', PREVIA],
] as const)
  for (const javaScriptEnabled of [true, false])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      test(`o caminho inteiro ${nome}`, ({ page, cenario }) =>
        percorrer(page, cenario, origem, javaScriptEnabled))
    })
