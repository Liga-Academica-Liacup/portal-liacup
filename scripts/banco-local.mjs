#!/usr/bin/env node
/*
 * A SUÍTE DE BANCO NUM BANCO LOCAL, CRIADO NA HORA (change papeis-da-diretoria-no-banco-2,
 * D8; LB-09).
 *
 * Uso: npm run test:banco:local (roda também no job Banco e painel do CI). Pede o Docker
 * ligado. Na primeira vez, a CLI do Supabase baixa as imagens, na versão que ela fixa.
 *
 * O que faz, nesta ordem: apaga o banco local de uma execução anterior e sobe um novo, com
 * as migrações; carrega os dados de exemplo duas vezes e compara as contagens; roda a suíte
 * de políticas e de banco e o verificador de acesso; e apaga o banco, mesmo se algo falhar.
 *
 * NENHUM SEGREDO ENTRA E NENHUMA CHAVE SAI. O `.env` não é lido aqui, as chaves do banco
 * local vão só ao ambiente da suíte, e o que a CLI escreve só aparece, mascarado, quando
 * ela falha.
 *
 * TRÊS CÓDIGOS DE SAÍDA (RP-12): 0, tudo passou; 1, algo rodou e falhou; 2, a suíte não
 * rodou. As regras estão em ./banco-local/funcoes.mjs.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { executar, SAIDA } from './banco-local/funcoes.mjs'
import {
  apagarPasta,
  ARQUIVOS_DA_CONFIG,
  criarPasta,
  montarAmbiente,
  rodarCli,
  rodarPrograma,
} from './cli-do-supabase/funcoes.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const env = montarAmbiente(process.env)
const rodarNode = (argumentos, acrescentar) =>
  rodarPrograma(process.execPath, argumentos, {
    pasta: RAIZ,
    env: montarAmbiente(process.env, { acrescentar }),
  })

try {
  process.exitCode = executar({
    config: readFileSync(join(RAIZ, 'supabase/config.toml'), 'utf8'),
    seed: readFileSync(join(RAIZ, 'supabase/dados-de-exemplo.sql'), 'utf8'),
    migracoes: readdirSync(join(RAIZ, 'supabase/migrations')).filter((a) => a.endsWith('.sql')),
    criarPasta: () => criarPasta(RAIZ, [...ARQUIVOS_DA_CONFIG, 'supabase/migrations']),
    apagarPasta,
    rodarCli: (argumentos, pasta) => rodarCli(RAIZ, argumentos, { pasta, env }),
    rodarDocker: (argumentos, entrada) =>
      rodarPrograma('docker', argumentos, { pasta: RAIZ, env, entrada }),
    rodarSuite: (variaveis) =>
      rodarNode(
        ['node_modules/vitest/vitest.mjs', 'run', '--config', 'vitest.banco.config.mts'],
        variaveis
      ),
    rodarVerificador: () => rodarNode(['scripts/verificar-rls.mjs', '--local'], {}),
    imprimir: (linha) => console.log(linha),
  })
} catch {
  // A mensagem do erro não é mostrada: ela pode citar uma chave.
  console.log('=== NAO EXECUTADO — banco local ===')
  console.log('  O comando parou por um erro que ele não previu. Nada foi provado sobre o banco.')
  process.exitCode = SAIDA.NAO_EXECUTADO
}
