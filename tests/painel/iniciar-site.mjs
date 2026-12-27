#!/usr/bin/env node
/*
 * Inicia a cópia compilada do site para a suíte do painel (playwright.painel.config.ts), e guarda
 * num arquivo tudo o que ela escreve, para os testes lerem: o registro não pode trazer e-mail,
 * senha nem endereço de ninguém. Se o site parar sozinho, mostra as últimas linhas.
 *
 *   node tests/painel/iniciar-site.mjs <nome> <porta>
 */
import { spawn } from 'node:child_process'
import { openSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const [nome, porta] = process.argv.slice(2)
const pasta = process.env.SUITE_DO_PAINEL_PASTA
const registro = join(pasta, `registro-${nome}.txt`)
const saida = openSync(registro, 'w')
const next = createRequire(import.meta.url).resolve('next/dist/bin/next')

const site = spawn(process.execPath, [next, 'start', join(pasta, 'site'), '-p', porta], {
  stdio: ['ignore', saida, saida],
})
site.on('exit', (codigo) => {
  if (codigo) console.log(readFileSync(registro, 'utf8').split('\n').slice(-20).join('\n'))
  process.exit(codigo ?? 0)
})
for (const sinal of ['SIGINT', 'SIGTERM']) process.on(sinal, () => site.kill(sinal))
