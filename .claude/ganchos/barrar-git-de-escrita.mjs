#!/usr/bin/env node
/*
 * A BARREIRA DO GIT — camada 1 (change autonomia-dos-agentes, design D2; nasceu na
 * endurecer-agentes-e-git-local, D1 e D2).
 *
 * Este gancho roda antes de toda chamada das ferramentas que rodam comando (Bash,
 * PowerShell e mcp__terminal__run_in_terminal), inclusive as dos subagentes. A decisão
 * mora em ./decisao-do-git.mjs, que só tem funções; este arquivo só lê a entrada, lê a
 * branch atual e sai. O que a decisão libera segue o acordo de autonomia de 16/12/2026,
 * seção 3, com as decisões Q1 (a) e Q3 (a) do Portão 1.
 *
 * COMO O CLAUDE CODE O CHAMA: a entrada é um JSON no stdin, com o comando em
 * `tool_input.command`, a pasta em `cwd` e, quando a chamada vem de subagente, `agent_id`
 * e `agent_type`. Sair com 0, sem nada no stdout, deixa passar. Sair com 2 recusa, e o
 * erro padrão vai ao Claude. QUALQUER outro código diferente de 0 é erro não bloqueante,
 * que deixa o comando rodar: por isso todo erro, inclusive o de carregar o módulo da
 * decisão, é capturado e sai com 2 (falha fechada).
 *
 * A BRANCH ATUAL (Q1 (a)): o texto de .git/HEAD da raiz do repositório, achada pela
 * posição deste arquivo (duas pastas acima), e não pelo `cwd` da entrada, que muda com
 * `cd`. Nenhum Git roda. Arquivo ausente, ilegível, `.git` que não é pasta ou HEAD
 * destacado dão `branchAtual: null`, e a decisão recusa toda escrita que depende dela.
 * Erro nessa leitura não é erro do gancho.
 *
 * A RAIZ DO REPOSITÓRIO: a mesma base, duas pastas acima deste arquivo, calculada por
 * raizDoRepositorioPelaPosicao com o endereço deste gancho. A decisão só libera a escrita
 * do líder técnico com o `cwd` da entrada igual a ela.
 *
 * QUEM CHAMA (Q3 (a)): é subagente quando `agent_id` ou `agent_type` vem preenchido. Na
 * dúvida, subagente: valor que não é texto também conta, e só a falta dos dois campos,
 * ou o texto vazio, dá ao comando as formas do líder técnico.
 *
 * SEMPRE DECIDE: não há teste de "fui chamado direto?". Achado 2 do revisor da
 * endurecer-agentes-e-git-local: com esse teste, um argv[1] diferente do caminho do
 * arquivo fazia o gancho sair com 0 sem decidir nada.
 */
import { readFileSync } from 'node:fs'

// O campo veio, e não é vazio? `null`, `undefined` e '' são "não veio".
function veio(campo) {
  return campo !== undefined && campo !== null && campo !== ''
}

// O texto de .git/HEAD, ou `null` se não der para ler.
function lerTextoDoHead() {
  try {
    return readFileSync(new URL('../../.git/HEAD', import.meta.url), 'utf8')
  } catch {
    return null
  }
}

try {
  const { decidir, mensagemDeRecusa, branchDoHead, raizDoRepositorioPelaPosicao } =
    await import('./decisao-do-git.mjs')
  const entrada = JSON.parse(readFileSync(0, 'utf8'))
  const decisao = decidir(entrada?.tool_input?.command, {
    cwd: entrada?.cwd,
    branchAtual: branchDoHead(lerTextoDoHead()),
    ehSubagente: veio(entrada?.agent_id) || veio(entrada?.agent_type),
    raizDoRepositorio: raizDoRepositorioPelaPosicao(import.meta.url),
  })
  if (decisao.permitido) {
    process.exitCode = 0
  } else {
    process.stderr.write(mensagemDeRecusa(decisao))
    process.exitCode = 2
  }
} catch (erro) {
  process.stderr.write(
    'Recusado pela barreira do Git: o gancho não conseguiu decidir, e na dúvida recusa.\n' +
      `Motivo: ${erro?.message}.\n`
  )
  process.exitCode = 2
}
