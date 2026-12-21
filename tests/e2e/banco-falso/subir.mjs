/*
 * Sobe e derruba o banco falso (./servidor.mjs) para os scripts que medem o site com a R2
 * ligada fora do Playwright: scripts/medir-desempenho.mjs e scripts/prints-do-site.mjs.
 * No e2e, quem o sobe é o playwright.config.ts.
 *
 * `prepararR2(raiz)` devolve:
 *   - `ligada`: a R2_PUBLICADA do processo que roda o script é exatamente `true` (a mesma
 *     regra de src/lib/utils/r2-publicada.ts);
 *   - `variaveis`: o que o servidor do site precisa receber, sempre com a R2_PUBLICADA
 *     explícita, para o `.env` de quem roda não trocar o valor;
 *   - `filtrar(paginas)`: as páginas da lista que estão no ar com esse valor.
 */
import { spawn, spawnSync } from 'node:child_process'
import { connect } from 'node:net'
import { join } from 'node:path'
import {
  ORIGEM_DO_BANCO_FALSO,
  PORTA_DO_BANCO_FALSO,
  VARIAVEIS_DO_BANCO_FALSO,
  buildComProjetoReal,
} from './constantes.mjs'

export function prepararR2(processoEnv = process.env) {
  const ligada = processoEnv.R2_PUBLICADA === 'true'
  return {
    ligada,
    variaveis: ligada
      ? { ...VARIAVEIS_DO_BANCO_FALSO, R2_PUBLICADA: 'true' }
      : { R2_PUBLICADA: 'false' },
    filtrar: (paginas) => paginas.filter((pagina) => pagina.release === undefined || ligada),
  }
}

function portaOcupada() {
  return new Promise((pronto) => {
    const conexao = connect({ host: '127.0.0.1', port: PORTA_DO_BANCO_FALSO })
    const responder = (ocupada) => {
      conexao.destroy()
      pronto(ocupada)
    }
    conexao.setTimeout(2_000, () => responder(true))
    conexao.once('connect', () => responder(true))
    conexao.once('error', (erro) => responder(erro.code !== 'ECONNREFUSED'))
  })
}

/**
 * Confere o build e sobe o banco falso. Devolve `{ parar }`, ou `{ motivo }` quando não
 * pode medir: build com o endereço de um projeto do Supabase, build ausente, porta ocupada
 * ou banco que não respondeu.
 */
export async function subirBancoFalso(raiz) {
  const leitura = buildComProjetoReal(raiz)
  if (leitura.lidos === 0) return { motivo: 'não há build (.next/server). Rode o build antes.' }
  if (leitura.comProjetoReal > 0)
    return {
      motivo:
        `o build traz o endereço de um projeto do Supabase (${leitura.comProjetoReal} de ` +
        `${leitura.lidos} arquivos). Com a R2 ligada, /noticias leria esse projeto. Compile ` +
        'pelo e2e (npx playwright test), que aponta o build para o banco falso.',
    }
  if (await portaOcupada())
    return { motivo: `a porta ${PORTA_DO_BANCO_FALSO} do banco falso já está em uso.` }

  const banco = spawn(process.execPath, [join(raiz, 'tests/e2e/banco-falso/servidor.mjs')], {
    cwd: raiz,
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  const parar = () => {
    if (banco.exitCode !== null) return
    if (process.platform === 'win32')
      spawnSync('taskkill', ['/pid', String(banco.pid), '/T', '/F'], { stdio: 'ignore' })
    else banco.kill('SIGTERM')
  }
  const limite = Date.now() + 10_000
  while (Date.now() < limite) {
    try {
      const resposta = await fetch(`${ORIGEM_DO_BANCO_FALSO}/__estado`)
      if (resposta.ok) {
        console.log(
          `banco falso de pé em ${ORIGEM_DO_BANCO_FALSO} · build lido: ${leitura.lidos} ` +
            `arquivo(s), 0 com projeto do Supabase, ${leitura.comBancoFalso} com o banco falso`
        )
        return { parar }
      }
    } catch {
      await new Promise((pronto) => setTimeout(pronto, 300))
    }
  }
  parar()
  return { motivo: 'o banco falso não respondeu em 10 s.' }
}
