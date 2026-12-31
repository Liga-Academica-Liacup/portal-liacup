import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { test } from './apoio'
import { percorrerOsEventos } from './caminho-dos-eventos'

/* O CAMINHO DE UM EVENTO, NO CHROMIUM (change painel-de-eventos, 4.1). No WebKit: navegadores.painel.ts. */
for (const [nome, { origem }] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', PREVIA_COM_R2],
] as const)
  for (const javaScriptEnabled of [true, false])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      test(`${nome}, com as páginas da R2 no ar: criar, ver na lista, buscar, filtrar, abrir o arquivado, editar e sair`, ({
        page,
        cenario,
      }) => percorrerOsEventos(page, cenario, origem, javaScriptEnabled))
    })
