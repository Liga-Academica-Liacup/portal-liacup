#!/usr/bin/env node
/*
 * Compila a cópia do site que a suíte do painel usa (change entrar-no-painel, 4.1). Quem chama é o
 * ../testar-painel.mjs, que espera o `construcao.json` com o código de saída.
 *
 *   node scripts/testar-painel/construir.mjs <pasta>
 *
 * POR QUE UMA CÓPIA, e não o `.next`: a suíte roda junto do e2e, e nenhum `.env` da raiz chega ao
 * site. Dentro do projeto, a cópia usa as dependências dele.
 *
 * SEM O ENDEREÇO DO BANCO: o Next escreve no código compilado o valor das variáveis NEXT_PUBLIC_ que
 * existirem na hora. Sem nenhuma, o código do servidor as lê ao rodar, e cada servidor da suíte
 * recebe o banco dele. Por isso a compilação não espera o banco subir.
 */
import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { NOME, lerValorDeProva } from '../../tests/valor-de-prova.mjs'
import { apagarPasta, montarAmbiente, rodarPrograma } from '../cli-do-supabase/funcoes.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const [pasta] = process.argv.slice(2)
const site = join(pasta, 'site')
const DO_SITE = ['src', 'public', 'assets', 'next.config.ts', 'package.json', 'tsconfig.json']
const TESTE = /\.(test|spec)\.[cm]?[jt]sx?$/

let codigo = 1
try {
  apagarPasta(site)
  mkdirSync(site, { recursive: true })
  for (const caminho of DO_SITE)
    cpSync(join(RAIZ, caminho), join(site, caminho), {
      recursive: true,
      filter: (origem) => !TESTE.test(origem),
    })
  const r = rodarPrograma(
    process.execPath,
    [join(RAIZ, 'node_modules/next/dist/bin/next'), 'build'],
    {
      pasta: site,
      env: montarAmbiente(process.env, { acrescentar: { [NOME]: lerValorDeProva() } }),
    }
  )
  console.log(r.saida + r.erro)
  codigo = r.codigo ?? 1
} catch (erro) {
  console.log(`a cópia do site falhou: ${erro.code ?? erro.name}`)
}
writeFileSync(join(pasta, 'construcao.json'), JSON.stringify({ codigo }))
