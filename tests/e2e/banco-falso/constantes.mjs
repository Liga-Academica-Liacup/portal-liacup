/*
 * O BANCO FALSO DO E2E (change pagina-noticias, tarefa 3.5).
 *
 * Para quem não programa: a página Notícias lê o banco. No teste de ponta a ponta, ela não
 * lê banco nenhum de verdade, nem o de produção, nem o projeto de teste: lê um servidor
 * pequeno, nesta pasta, que responde como o banco responderia, com as notícias marcadas
 * [EXEMPLO] de supabase/dados-de-exemplo.sql e, desde a change pagina-eventos, com eventos
 * [EXEMPLO] de data relativa ao dia de Brasília. Ele só atende na própria máquina
 * (127.0.0.1).
 *
 * Por que não o banco local do `npm run test:banco:local`: aquele script sobe o banco,
 * roda a suíte e APAGA o banco no fim, mesmo quando tudo passa (scripts/banco-local.mjs).
 * Mantê-lo de pé durante o e2e exigiria mudar o script e a ordem dos passos do CI, e o
 * e2e passaria a precisar do Docker. O banco falso não precisa de nada além do Node.
 *
 * O endereço do banco é COMPILADO dentro do site: o Next escreve o valor de toda variável
 * NEXT_PUBLIC_ no código do servidor na hora do `next build`. Por isso o build do e2e
 * (playwright.config.ts) recebe o endereço e a chave daqui, e todo servidor que mostra
 * /noticias confere antes que o build não traz o endereço de um projeto do Supabase
 * (`buildComProjetoReal`).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

export const PORTA_DO_BANCO_FALSO = 3990

export const ORIGEM_DO_BANCO_FALSO = `http://127.0.0.1:${PORTA_DO_BANCO_FALSO}`

/* O relógio de teste do site da 3003 (./relogio-de-teste.mjs). */
export const PORTA_DO_RELOGIO = 3991

/* Não é segredo: é o texto que o banco falso espera no cabeçalho `apikey`. */
export const CHAVE_DO_BANCO_FALSO = 'chave-do-banco-falso-do-e2e-nao-e-segredo'

/* O que o banco falso põe na resposta de erro. A página nunca pode mostrar este texto. */
export const TEXTO_DO_BANCO = 'MENSAGEM-INTERNA-DO-BANCO-FALSO relation noticias 42P01'

/* O atraso do modo lento, em milissegundos: menos que os 5 s da camada de leitura. Mora aqui
   porque o e2e confere que a resposta da página demorou pelo menos isto. */
export const ATRASO_DO_MODO_LENTO = 3000

/* O atraso do modo lento-curto: menos que o 1,5 s que a inicial espera (change
   inicio-com-agenda-e-noticias, D2 e D8). O do modo lento é mais que isso. */
export const ATRASO_DO_MODO_LENTO_CURTO = 1000

/* As variáveis que apontam o site para o banco falso. */
export const VARIAVEIS_DO_BANCO_FALSO = {
  NEXT_PUBLIC_SUPABASE_URL: ORIGEM_DO_BANCO_FALSO,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: CHAVE_DO_BANCO_FALSO,
}

/* O endereço de um projeto do Supabase: 20 letras e números antes de .supabase.co. */
const PROJETO_DO_SUPABASE = /https:\/\/[a-z0-9]{20}\.supabase\.(co|in)/

function arquivosDe(pasta) {
  const saida = []
  for (const entrada of readdirSync(pasta, { withFileTypes: true })) {
    const caminho = join(pasta, entrada.name)
    if (entrada.isDirectory()) saida.push(...arquivosDe(caminho))
    else if (/\.(js|mjs|cjs|json|html|rsc|body)$/.test(entrada.name)) saida.push(caminho)
  }
  return saida
}

/**
 * Lê o código de servidor compilado (.next/server) e diz quantos arquivos leu, em quantos
 * achou o endereço de um projeto do Supabase e em quantos achou o banco falso. O endereço
 * achado nunca é devolvido nem impresso.
 */
export function buildComProjetoReal(raiz) {
  const pasta = join(raiz, '.next', 'server')
  let lidos = 0
  let comProjetoReal = 0
  let comBancoFalso = 0
  try {
    statSync(pasta)
  } catch {
    return { lidos, comProjetoReal, comBancoFalso }
  }
  for (const arquivo of arquivosDe(pasta)) {
    const texto = readFileSync(arquivo, 'utf8')
    lidos += 1
    if (PROJETO_DO_SUPABASE.test(texto)) comProjetoReal += 1
    if (texto.includes(ORIGEM_DO_BANCO_FALSO)) comBancoFalso += 1
  }
  return { lidos, comProjetoReal, comBancoFalso }
}
