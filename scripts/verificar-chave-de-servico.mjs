#!/usr/bin/env node
/*
 * T032 — BARREIRA 3: a chave de servico no PACOTE COMPILADO (FR-014, SC-007).
 *
 * As barreiras 1 e 2 verificam o CODIGO: o nome sem prefixo publico e a zona de
 * lint que restringe a leitura a um arquivo. Esta verifica o ARTEFATO, e e a
 * unica capaz de pegar o caminho indireto — um valor chega ao navegador sem
 * nenhum arquivo de cliente mencionar a variavel, basta um componente de
 * servidor passa-lo como prop. Nesse caso as duas primeiras ficam verdes.
 *
 * ONDE PROCURA CADA COISA, e a distincao importa:
 *
 *   O VALOR e procurado em TODO o resultado do build. Ele nao deveria aparecer
 *   em lugar nenhum: o servidor le a variavel em tempo de execucao, e nada a
 *   grava no disco. Valor no build e vazamento, esteja onde estiver.
 *
 *   O NOME e procurado so no que o navegador recebe — os pacotes de `static/` e
 *   as paginas ja geradas (.html e .rsc). Nos arquivos de servidor o nome
 *   aparece legitimamente, porque e la que servidor.ts le a variavel.
 *
 * TODO ARQUIVO E LIDO, COMO BYTES (papeis-da-diretoria-no-banco-3, D2; LB-10).
 * Antes, so 9 extensoes de texto eram lidas, e o resto do build nem era contado:
 * o corpo de uma pagina ja gerada (.body) ficava de fora. Agora a busca e nos
 * bytes de todo arquivo, de qualquer extensao. Arquivo comprimido nao e
 * descomprimido: os bytes crus sao procurados, mas o que esta dentro da
 * compressao nao e visto, e por isso ele entra numa contagem propria, com o
 * caminho, como "nao lido por inteiro". Arquivo que nem abre entra na mesma
 * contagem, com o motivo.
 *
 * NO CI (Q1 (a) do Portao 1): o job Conferencias compila com um valor de prova,
 * sem segredo, no lugar da chave, e roda esta barreira com o mesmo valor. Assim
 * a busca procura um valor que de fato estava no ambiente do build. O job Chave
 * fora do pacote roda com a chave real sobre um build feito sem ela.
 *
 * NENHUM VALOR DE CHAVE SAI DAQUI. O que se imprime e caminho de arquivo e
 * contagem — nunca o trecho encontrado.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { doAmbienteOuDoArquivo } from './arquivo-de-variaveis/funcoes.mjs'

const BUILD = '.next'
const NOME_DA_CHAVE = 'SUPABASE_SERVICE_ROLE_KEY'

/*
 * Comprimido, pela extensao ou pelos primeiros bytes: gzip, brotli, zstd, zip,
 * as fontes woff e woff2, as imagens que comprimem o conteudo e o cache do
 * Turbopack (.sst, em blocos zstd). Lista que cresce quando o build ganhar um
 * formato novo; o que nao estiver nela e lido como bytes do mesmo jeito.
 */
const COMPRIMIDOS = /\.(gz|br|zst|zip|woff2?|png|webp|avif|jpe?g|gif|ico|sst)$/i
const ASSINATURAS = [
  [0x1f, 0x8b], // gzip
  [0x28, 0xb5, 0x2f, 0xfd], // zstd
  [0x50, 0x4b, 0x03, 0x04], // zip
  [0x77, 0x4f, 0x46, 0x46], // wOFF
  [0x77, 0x4f, 0x46, 0x32], // wOF2
  [0x89, 0x50, 0x4e, 0x47], // png
]

const comprimido = (caminho, bytes) =>
  COMPRIMIDOS.test(caminho) ||
  ASSINATURAS.some((assinatura) => assinatura.every((byte, i) => bytes[i] === byte))

function naoVerificou(motivo) {
  console.error('\n=== NAO VERIFICADO — chave de servico no pacote ===\n')
  console.error('  arquivos varridos: 0 · ocorrencias: nao apurado\n')
  console.error(`  ${motivo}\n`)
  console.error('  Nenhum arquivo foi lido, entao NADA foi provado sobre o pacote.')
  console.error('  Esta e a unica barreira que olha o que foi realmente entregue:')
  console.error('  sem ela, "a chave nao vaza" e uma afirmacao sobre o codigo-fonte.')
  console.error('  Rode `npm run build` antes desta verificacao.\n')
  process.exit(1)
}

/*
 * O valor que o site usaria: o do ambiente do processo, ou o do `.env`, lido pelo leitor
 * único (LB-21). Se o `.env.local` ou outro arquivo do site traz o nome, ou a linha é
 * ambígua, a verificação não acontece: procurar outro texto seria verde falso.
 */
function valorDaChave() {
  const { valor, falta } = doAmbienteOuDoArquivo(NOME_DA_CHAVE, { raiz: process.cwd() })
  if (falta !== null) naoVerificou(falta)
  return valor || null
}

function* arquivos(pasta) {
  let entradas
  try {
    entradas = readdirSync(pasta, { withFileTypes: true })
  } catch {
    return
  }
  for (const entrada of entradas) {
    const caminho = join(pasta, entrada.name)
    if (entrada.isDirectory()) yield* arquivos(caminho)
    else yield caminho
  }
}

/* O que o navegador recebe: os pacotes servidos e as paginas ja geradas. */
const vaiParaONavegador = (caminho) => {
  const p = relative(BUILD, caminho).split(sep).join('/')
  return p.startsWith('static/') || /\.(html|rsc)$/i.test(p)
}

try {
  if (!statSync(BUILD).isDirectory()) throw new Error('nao e pasta')
} catch {
  naoVerificou(`Nao existe a pasta ${BUILD}: o projeto nao foi compilado.`)
}

const chave = valorDaChave()
const bytesDaChave = chave ? Buffer.from(chave, 'utf8') : null
const bytesDoNome = Buffer.from(NOME_DA_CHAVE, 'utf8')
const achadosDeValor = []
const achadosDeNome = []
const naoLidos = []
let varridos = 0
let doNavegador = 0

for (const caminho of arquivos(BUILD)) {
  varridos += 1
  const paraONavegador = vaiParaONavegador(caminho)
  if (paraONavegador) doNavegador += 1

  let bytes
  try {
    bytes = readFileSync(caminho)
  } catch (erro) {
    naoLidos.push(`nao abriu (${erro.code ?? 'erro'}): ${caminho}`)
    continue
  }
  if (comprimido(caminho, bytes)) naoLidos.push(`comprimido: ${caminho}`)
  if (bytesDaChave && bytes.includes(bytesDaChave)) achadosDeValor.push(caminho)
  if (paraONavegador && bytes.includes(bytesDoNome)) achadosDeNome.push(caminho)
}

console.log('\nChave de servico no pacote compilado\n')
console.log(`  arquivos varridos: ${varridos}`)
console.log(`  arquivos lidos por inteiro: ${varridos - naoLidos.length}`)
console.log(`  nao lidos por inteiro: ${naoLidos.length}`)
for (const linha of naoLidos) console.log(`    ${linha}`)
console.log(`  destes, entregues ao navegador: ${doNavegador}`)
console.log(`  ocorrencias do VALOR (em todo o build): ${achadosDeValor.length}`)
console.log(`  ocorrencias do NOME (so no que vai ao navegador): ${achadosDeNome.length}`)

/*
 * Varrer zero arquivo e "nao achei a chave" produzem a mesma saida verde se o
 * contador nao existir — e a segunda e um build que nem rodou (RP-12).
 */
if (varridos === 0 || doNavegador === 0) {
  naoVerificou(
    `A varredura encontrou ${varridos} arquivo(s), sendo ${doNavegador} entregues ao ` +
      'navegador. Sem arquivo de navegador nao ha o que verificar.'
  )
}

/*
 * Sem o valor em maos, a verificacao do NOME continua valendo, mas a do VALOR
 * nao aconteceu — e dizer isso e diferente de dizer que nao achou nada.
 */
if (!chave) {
  console.error(`\n=== PARCIALMENTE VERIFICADO ===\n`)
  console.error(`  A ${NOME_DA_CHAVE} nao esta no ambiente nem no .env, entao a busca pelo`)
  console.error('  VALOR nao foi feita — so a busca pelo nome. E a busca pelo valor que pega')
  console.error('  o vazamento por prop, que e o caso que esta barreira existe para achar.\n')
  process.exit(1)
}

if (achadosDeValor.length > 0 || achadosDeNome.length > 0) {
  console.error('\n=== FALHA — chave de servico no pacote ===\n')
  for (const caminho of achadosDeValor) {
    console.error(`  VALOR da chave em: ${caminho}`)
  }
  for (const caminho of achadosDeNome) {
    console.error(`  NOME da chave em arquivo de navegador: ${caminho}`)
  }
  console.error('\n  A chave de servico ignora todas as politicas de acesso. No navegador,')
  console.error('  nao ha como despublicar o que ja foi baixado: a unica reacao possivel e')
  console.error('  ROTACIONAR A CHAVE no painel do Supabase, agora, antes de investigar.\n')
  process.exit(1)
}

console.log('\n=== VERIFICADO — chave de servico no pacote ===\n')
console.log(`  ${varridos} arquivo(s) varridos, ${doNavegador} deles entregues ao navegador,`)
console.log(
  `  ${varridos - naoLidos.length} lidos por inteiro e ${naoLidos.length} nao lidos por inteiro:`
)
console.log('  nenhuma ocorrencia do valor nem do nome da chave de servico.\n')
