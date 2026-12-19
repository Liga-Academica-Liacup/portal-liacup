#!/usr/bin/env node
/*
 * A ROTINA QUE MANTÉM O BANCO ACORDADO (change banco-acordado-e-tipos, D5 e D6).
 *
 * Uso: node scripts/manter-banco-acordado.mjs
 *
 * O Supabase do plano gratuito pausa o projeto que fica sem uso. Esta rotina faz 3
 * leituras no banco de produção pela chave pública, uma depois da outra: cada uma pede
 * só o `id` de, no máximo, uma linha publicada das perguntas frequentes. Nada é
 * escrito. Roda todo dia pelo fluxo agendado (.github/workflows/banco-acordado.yml) e,
 * à mão, na máquina de quem mantém, com as mesmas leituras e o mesmo resultado. Não foi
 * medido que a leitura evita a pausa: se o projeto pausar mesmo assim, a rotina fica
 * vermelha, e o README diz como retomá-lo.
 *
 * Roda com o `node` direto, e nunca por `npm run`: não usa dependência nenhuma, só o
 * `fetch` do Node 22 e módulos nativos, e o fluxo agendado nem instala o projeto.
 *
 * DE ONDE VÊM O ENDEREÇO E A CHAVE: do ambiente do processo, pelos dois nomes fixos
 * (é assim que o fluxo agendado os passa); na máquina, na falta deles, da linha de cada
 * um no `.env`, sem usar nenhuma outra linha do arquivo. Nenhum outro nome do ambiente
 * é lido, e o ambiente não é percorrido nem repassado a processo nenhum.
 *
 * TRÊS RESULTADOS, TRÊS CÓDIGOS DE SAÍDA (RP-12): EXECUTADA (0), FALHOU (1) e NAO
 * EXECUTADA (2). Só o primeiro é verde. A saída traz, por leitura, o código da resposta
 * e a contagem de linhas, e termina em `leituras: n · com sucesso: n`. Nunca traz a
 * chave nem o que o banco respondeu. As leituras, os resultados e o mascaramento estão
 * em ./manter-banco-acordado/funcoes.mjs, que o teste usa com uma leitura falsa. Um
 * erro que a rotina não previu também sai como NAO EXECUTADA, com a mensagem mascarada
 * e os contadores ditos como não apurados.
 *
 * SEMPRE EXECUTA: não há teste de "fui chamado direto?" (achado 2 do revisor na
 * conferência do ambiente).
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  executar,
  mascarar,
  NOME_DA_CHAVE,
  NOME_DO_ENDERECO,
  SAIDA,
  valorDaLinha,
} from './manter-banco-acordado/funcoes.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// O texto do `.env`, ou '' quando ele não existe, como no fluxo agendado.
function textoDoEnv() {
  try {
    return readFileSync(join(RAIZ, '.env'), 'utf8')
  } catch {
    return ''
  }
}

// Ambiente primeiro; `.env` depois, e só para o valor que faltou.
function lerEnderecoEChave() {
  let endereco = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim()
  let chave = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim()
  if (endereco === '' || chave === '') {
    const texto = textoDoEnv()
    if (endereco === '') endereco = valorDaLinha(texto, NOME_DO_ENDERECO)
    if (chave === '') chave = valorDaLinha(texto, NOME_DA_CHAVE)
  }
  return { endereco, chave }
}

const { endereco, chave } = lerEnderecoEChave()

try {
  process.exitCode = await executar({
    endereco,
    chave,
    ler: (enderecoDoPedido, opcoes) => fetch(enderecoDoPedido, opcoes),
    imprimir: (linha) => console.log(linha),
  })
} catch (erro) {
  /*
   * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: este ramo não é a NAO EXECUTADA da
   * spec, que é só a falta do endereço ou da chave, sem nenhum pedido feito. É o erro que
   * executar() não captura, e ele pode vir DEPOIS de pedidos feitos ao banco: por isso a
   * saída não diz "nenhum pedido" e os contadores saem como "não apurados". O título e o
   * código 2 são os da NAO EXECUTADA só para a execução ficar vermelha. O caso de teste
   * deste ramo é o grupo marcado de tests/barreiras/banco-acordado.test.mjs:975; muda junto.
   */
  console.log('=== NAO EXECUTADA — rotina do banco ===')
  console.log(`  A rotina parou por um erro que ela não previu: ${mascarar(erro?.message, chave)}`)
  console.log('  Não dá para dizer que o banco foi lido. Rode de novo e, se repetir, avise.')
  console.log('  leituras: não apuradas · com sucesso: não apurado')
  process.exitCode = SAIDA.NAO_EXECUTADA
}
