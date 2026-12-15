#!/usr/bin/env node
/*
 * Antes de rodar o teste de ponta a ponta, confere se os navegadores do
 * Playwright estao baixados. Sem isto, quem clona o projeto recebe um erro cru
 * do Playwright que nao diz o que fazer — e caso de borda registrado na spec da
 * F00.
 *
 * Sao dois motores: o Chromium, que roda as sete larguras, e o WebKit, o motor
 * de todo navegador do iPhone, que roda em 390 e 1280 px (homologacao-r1, Q1
 * (c), design.md D4). A conferencia de cada um roda num processo proprio, como
 * antes, e a mensagem nomeia o que falta.
 */
import { execFileSync } from 'node:child_process'

const NAVEGADORES = [
  { nome: 'Chromium', chave: 'chromium' },
  { nome: 'WebKit', chave: 'webkit' },
]

const faltando = NAVEGADORES.filter(({ chave }) => {
  try {
    execFileSync(
      process.execPath,
      [
        '-e',
        `const n=require('@playwright/test')[${JSON.stringify(chave)}];require('node:fs').accessSync(n.executablePath())`,
      ],
      { stdio: 'ignore' }
    )
    return false
  } catch {
    return true
  }
})

if (faltando.length > 0) {
  console.error(
    `\nNavegadores conferidos: ${NAVEGADORES.length}. ` +
      `Falta nesta maquina: ${faltando.map(({ nome }) => nome).join(' e ')}.\n\n` +
      'Rode uma vez:\n\n' +
      '  npx playwright install chromium webkit\n\n' +
      'No Linux, acrescente --with-deps depois de install. Depois repita o comando.\n' +
      'Ver README.md, secao "quando uma verificacao falha".\n'
  )
  process.exit(1)
}

console.log(
  `Navegadores conferidos: ${NAVEGADORES.length} de ${NAVEGADORES.length} (Chromium e WebKit).`
)
