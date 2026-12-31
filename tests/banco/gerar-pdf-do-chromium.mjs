/*
 * Refaz o `pdf-do-chromium.pdf`, o PDF de um programa de verdade que a conferência do edital aceita (change
 * edital-como-arquivo, D4): texto, link e imagem, pelo Chromium da suíte. Só se roda à mão, quando a suíte trocar de
 * Chromium: `node tests/banco/gerar-pdf-do-chromium.mjs`. O conteúdo é fictício, e nele não há nome de pessoa, de
 * usuário nem caminho da máquina.
 */
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const DESENHO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><circle cx="40" cy="40" r="30" fill="teal"/></svg>'
  )
const PAGINA = `<!doctype html><html lang="pt-BR"><title>Edital de teste</title>
<h1>Edital 00/2026, de teste</h1>
<p>Conteúdo fictício. <a href="https://example.com/JavaScript">Um link comum</a>.</p>
<img alt="Um círculo" width="80" height="80">`

const navegador = await chromium.launch()
try {
  const pagina = await navegador.newPage()
  await pagina.setContent(PAGINA)
  /* Desenhada na página, a imagem entra no PDF como pontos, e não como traços. */
  await pagina.evaluate(async (desenho) => {
    const origem = new Image()
    origem.src = desenho
    await origem.decode()
    const tela = Object.assign(document.createElement('canvas'), { width: 80, height: 80 })
    tela.getContext('2d').drawImage(origem, 0, 0)
    const imagem = document.querySelector('img')
    imagem.src = tela.toDataURL('image/png')
    await imagem.decode()
  }, DESENHO)
  const pdf = await pagina.pdf({ format: 'A4' })
  writeFileSync(new URL('./pdf-do-chromium.pdf', import.meta.url), pdf)
  console.log(`pdf-do-chromium.pdf: ${pdf.length} bytes, Chromium ${navegador.version()}`)
} finally {
  await navegador.close()
}
