import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { test } from './apoio'
import { percorrerAsNoticias } from './caminho-das-noticias'

/* O CAMINHO DE UMA NOTÍCIA, NO CHROMIUM (change painel-de-noticias, 4.1). No WebKit: navegadores.painel.ts. */
for (const [nome, { origem }] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', PREVIA_COM_R2],
] as const)
  for (const javaScriptEnabled of [true, false])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      test(`${nome}, com as páginas da R2 no ar: criar, ver na lista, cancelar, editar e sair`, ({
        page,
        cenario,
      }) => percorrerAsNoticias(page, cenario, origem, javaScriptEnabled))
    })
