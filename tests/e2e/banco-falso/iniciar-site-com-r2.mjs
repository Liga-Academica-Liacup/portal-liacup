#!/usr/bin/env node
/*
 * Inicia a versão compilada do site com o site publicado e a R2 ligada, lendo o banco
 * falso (./constantes.mjs), para o e2e de /noticias (playwright.config.ts).
 *
 *   node tests/e2e/banco-falso/iniciar-site-com-r2.mjs <porta>
 *
 * Antes de iniciar, lê o build: se o código de servidor compilado traz o endereço de um
 * projeto do Supabase (o build foi feito com o `.env` de quem roda, e não pelo
 * playwright.config.ts), ele NÃO inicia, e diz por quê. Assim /noticias nunca lê
 * produção nem o projeto de teste a partir do e2e.
 *
 * As variáveis vão explícitas, e o valor do processo vence o do `.env`.
 *
 * Carrega antes do site o relógio de teste (./relogio-de-teste.mjs), para um teste passar pela
 * pausa de 30 s da camada de leitura sem esperar 30 s (change banco-sempre-acordado, D7).
 */
import { spawn } from 'node:child_process'
import { rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { PORTA_DO_RELOGIO, VARIAVEIS_DO_BANCO_FALSO, buildComProjetoReal } from './constantes.mjs'

const raiz = fileURLToPath(new URL('../../..', import.meta.url))
const [porta = '3003'] = process.argv.slice(2)

const leitura = buildComProjetoReal(raiz)
if (leitura.lidos === 0 || leitura.comProjetoReal > 0) {
  console.error(
    `\nNÃO INICIADO — site com a R2 ligada\n\n  ${leitura.lidos} arquivo(s) do build lido(s), ` +
      `${leitura.comProjetoReal} com o endereço de um projeto do Supabase.\n` +
      '  O build precisa ser o do e2e (npx playwright test, sem servidor de pé na 3000).\n'
  )
  process.exit(1)
}
console.log(
  `Build lido: ${leitura.lidos} arquivo(s), 0 com projeto do Supabase, ` +
    `${leitura.comBancoFalso} com o banco falso. Iniciando com a R2 ligada, na porta ${porta}.`
)

/* A chave da resposta guardada não leva o endereço do banco: a de outro banco, guardada numa rodada
   à mão, apareceria no lugar da do banco falso. */
rmSync(new URL('../../../.next/cache/fetch-cache', import.meta.url), {
  recursive: true,
  force: true,
})

const executavelDoNext = createRequire(import.meta.url).resolve('next/dist/bin/next')
const relogio = new URL('./relogio-de-teste.mjs', import.meta.url).href
const argumentos = ['--import', relogio, executavelDoNext, 'start', '-p', porta]
const servidor = spawn(process.execPath, argumentos, {
  stdio: 'inherit',
  env: {
    ...process.env,
    ...VARIAVEIS_DO_BANCO_FALSO,
    SITE_PUBLICADO: 'true',
    R2_PUBLICADA: 'true',
    PORTA_DO_RELOGIO_DE_TESTE: String(PORTA_DO_RELOGIO),
  },
})

servidor.on('exit', (codigo) => process.exit(codigo ?? 0))
for (const sinal of ['SIGINT', 'SIGTERM']) process.on(sinal, () => servidor.kill(sinal))
