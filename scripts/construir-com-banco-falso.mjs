#!/usr/bin/env node
/*
 * Compila o site com o endereço do banco falso do e2e, para o job Desempenho do CI (change
 * entrar-no-painel, 5.1, D7): node scripts/construir-com-banco-falso.mjs
 *
 * Por que existe: o Lighthouse com a R2 ligada recusa medir um build que não aponta para o banco
 * falso. Quando tudo rodava num job só, esse build era o que o Playwright deixava. Agora o
 * Desempenho roda à parte e faz o seu, com as mesmas variáveis do servidor `publicado-3000` do
 * playwright.config.ts. No lugar da chave de serviço vai o valor de prova, que não é segredo.
 */
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import {
  VARIAVEIS_DO_BANCO_FALSO,
  buildComProjetoReal,
} from '../tests/e2e/banco-falso/constantes.mjs'
import { NOME, lerValorDeProva } from '../tests/valor-de-prova.mjs'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const next = createRequire(import.meta.url).resolve('next/dist/bin/next')

const { status } = spawnSync(process.execPath, [next, 'build'], {
  cwd: raiz,
  stdio: 'inherit',
  env: {
    ...process.env,
    ...VARIAVEIS_DO_BANCO_FALSO,
    [NOME]: lerValorDeProva(),
    SITE_PUBLICADO: 'true',
    R2_PUBLICADA: 'false',
    PAINEL_PUBLICADO: 'false',
  },
})
if (status !== 0) process.exit(status ?? 1)

const { lidos, comProjetoReal, comBancoFalso } = buildComProjetoReal(raiz)
console.log(
  `build lido: ${lidos} arquivo(s), ${comProjetoReal} com projeto do Supabase, ` +
    `${comBancoFalso} com o banco falso`
)
if (comProjetoReal > 0 || comBancoFalso === 0) {
  console.error('NAO VERIFICADO — o build não aponta só para o banco falso.')
  process.exit(1)
}
