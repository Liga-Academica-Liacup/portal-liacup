#!/usr/bin/env node
/*
 * Tira o print de página inteira de cada página da lista única de páginas
 * públicas (src/lib/utils/paginas-publicas.json), com o site PUBLICADO, em 390 e
 * 1280 px. Roda com `npm run prints:site`, depois de `npm run build`.
 *
 * Por que existe: quem confere o Portão 2 olha a tela sem rodar comando. O CI
 * guarda estes prints como anexo de cada execução (design.md da
 * completar-ci-do-novo-fluxo, D5). Página que entra na lista ganha print sem
 * ninguém editar este arquivo.
 *
 *   - sobe o `next start` no modo publicado por scripts/iniciar-servidor.mjs,
 *     como o Lighthouse, numa porta só dele (3002), e sempre o derruba no fim;
 *   - antes, confere que ninguém atende nessa porta: senão, fotografaria o que
 *     estivesse respondendo ali (limpeza-do-ci-e-processo-2, C-R1-12);
 *   - 390 × 844 e 1280 × 800, as medidas dos prints do protótipo;
 *   - movimento reduzido, e o print só com as fontes e as imagens carregadas. Antes, rola a página
 *     até o fim e volta ao topo: o navegador só pede a imagem que está longe quando a tela chega
 *     perto dela. Imagem que não carrega nem assim é falha, e a página é nomeada;
 *   - grava em test-results/prints-do-site/<pagina>-<largura>.png, com `inicio`
 *     para `/`. A pasta já é ignorada, e é apagada no começo.
 *
 * A R2 (change pagina-noticias, D11): a página marcada com `"release": "R2"` só ganha print
 * com R2_PUBLICADA exatamente `true` no processo que roda este script; desligada, ficam as 6
 * da R1, e o servidor sobe com R2_PUBLICADA=false explícito. Ligada, o servidor sobe com a
 * R2 ligada e lendo o banco falso do e2e (tests/e2e/banco-falso/), e o script recusa se o
 * build traz o endereço de um projeto do Supabase.
 *
 * O contador (RP-12): `páginas: P · larguras: 2 · prints: N`. Página com status
 * diferente de 200 dá código 1 e é nomeada. Lista vazia, porta ocupada, ou N
 * diferente de P × 2, é NÃO VERIFICADO, também com código 1.
 */
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { connect } from 'node:net'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { prepararR2, subirBancoFalso } from '../tests/e2e/banco-falso/subir.mjs'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const r2 = prepararR2()
const PORTA = '3002'
const ORIGEM = `http://localhost:${PORTA}`
const PASTA = join(raiz, 'test-results', 'prints-do-site')
const LARGURAS = [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]
const PRINT = { fullPage: true, animations: 'disabled' }
const ESPERA_DO_SERVIDOR = 60_000
const ESPERA_DA_PORTA = 2_000
// Os dois endereços de `localhost`, e os erros que dizem que ninguém atende neles:
// conexão recusada, ou máquina sem aquele endereço (sem IPv6).
const ENDERECOS_LOCAIS = ['127.0.0.1', '::1']
const NINGUEM_ATENDE = new Set(['ECONNREFUSED', 'EADDRNOTAVAIL', 'EAFNOSUPPORT', 'ENETUNREACH'])

function naoVerificou(motivo) {
  console.error(`\nNÃO VERIFICADO — prints das páginas\n\n  ${motivo}\n`)
  return 1
}

/** `/` vira `inicio`; `/processo-seletivo` vira `processo-seletivo`. */
const nomeDaPagina = (endereco) =>
  endereco.replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'inicio'

function lerPaginas() {
  const lista = JSON.parse(readFileSync(join(raiz, 'src/lib/utils/paginas-publicas.json'), 'utf8'))
  return Array.isArray(lista) ? r2.filtrar(lista).map(({ endereco }) => endereco) : []
}

/** Diz se a porta está livre num endereço. Na dúvida (outro erro, ou silêncio), não está. */
function portaLivre(endereco) {
  return new Promise((pronto) => {
    const conexao = connect({ host: endereco, port: Number(PORTA) })
    const responder = (livre) => {
      conexao.destroy()
      pronto(livre)
    }
    conexao.setTimeout(ESPERA_DA_PORTA, () => responder(false))
    conexao.once('connect', () => responder(false))
    conexao.once('error', (erro) => responder(NINGUEM_ATENDE.has(erro.code)))
  })
}

/** Espera o servidor responder. Se ele terminar antes, ou o tempo acabar, devolve o motivo. */
async function esperarServidor(servidor) {
  const limite = Date.now() + ESPERA_DO_SERVIDOR
  while (Date.now() < limite) {
    if (servidor.exitCode !== null) return `o servidor terminou com código ${servidor.exitCode}`
    try {
      await fetch(`${ORIGEM}/`, { redirect: 'manual' })
      return null
    } catch {
      await new Promise((pronto) => setTimeout(pronto, 500))
    }
  }
  return `o servidor não respondeu em ${ESPERA_DO_SERVIDOR / 1000} s`
}

/*
 * No Windows, matar o processo do iniciar-servidor.mjs não alcança o `next
 * start` que ele abriu, e a porta ficaria presa: o `taskkill /T` derruba a
 * árvore. No Linux, o SIGTERM chega ao script, que o repassa ao Next.
 */
async function derrubarServidor(servidor) {
  if (servidor.exitCode !== null) return
  const terminou = new Promise((pronto) => servidor.once('exit', pronto))
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(servidor.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    servidor.kill('SIGTERM')
  }
  await Promise.race([terminou, new Promise((pronto) => setTimeout(pronto, 10_000))])
}

/** Rola até o fim, uma tela de cada vez, e volta ao topo, sem animação. */
async function rolarAtravesDaPagina(aba) {
  await aba.evaluate(async () => {
    const proximoQuadro = () => new Promise((pronto) => requestAnimationFrame(pronto))
    const irPara = async (top) => {
      window.scrollTo({ top, behavior: 'instant' })
      await proximoQuadro()
    }
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
      await irPara(y)
    }
    await irPara(document.documentElement.scrollHeight)
    await irPara(0)
  })
  await aba.waitForFunction(() => window.scrollY === 0)
}

/** Espera todas as imagens. A que terminou sem nada para mostrar não carregou. */
async function esperarImagens(aba) {
  await aba.waitForFunction(() => [...document.images].every((imagem) => imagem.complete))
  const quebradas = await aba.evaluate(() =>
    [...document.images].filter((i) => i.naturalWidth === 0).map((i) => i.currentSrc || i.src)
  )
  if (quebradas.length > 0) throw new Error(`imagem que não carrega: ${quebradas.join(', ')}`)
}

async function tirarPrints(enderecos) {
  const falhas = []
  let prints = 0
  const navegador = await chromium.launch()
  try {
    for (const tamanho of LARGURAS) {
      const contexto = await navegador.newContext({
        viewport: tamanho,
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
      })
      const aba = await contexto.newPage()
      for (const endereco of enderecos) {
        const arquivo = `${nomeDaPagina(endereco)}-${tamanho.width}.png`
        try {
          const resposta = await aba.goto(`${ORIGEM}${endereco}`, { waitUntil: 'load' })
          const status = resposta?.status() ?? 'sem resposta'
          if (status !== 200) {
            falhas.push(`${endereco} em ${tamanho.width} px: status ${status}`)
            continue
          }
          await aba.evaluate(() => document.fonts.ready.then(() => true))
          await rolarAtravesDaPagina(aba)
          await esperarImagens(aba)
          await aba.screenshot({ ...PRINT, path: join(PASTA, arquivo) })
          prints += 1
          console.log(`ok     ${arquivo}`)
        } catch (erro) {
          falhas.push(`${endereco} em ${tamanho.width} px: ${String(erro?.message).split('\n')[0]}`)
        }
      }
      await contexto.close()
    }
  } finally {
    await navegador.close()
  }
  return { prints, falhas }
}

async function principal() {
  const enderecos = lerPaginas()
  if (enderecos.length === 0) return naoVerificou('A lista única de páginas públicas está vazia.')

  rmSync(PASTA, { recursive: true, force: true })
  mkdirSync(PASTA, { recursive: true })

  const livres = await Promise.all(ENDERECOS_LOCAIS.map(portaLivre))
  if (livres.includes(false)) {
    return naoVerificou(
      `A porta ${PORTA} já está em uso. Feche o programa que a usa e rode de novo.`
    )
  }

  const banco = r2.ligada ? await subirBancoFalso(raiz) : null
  if (banco?.motivo) return naoVerificou(`R2 ligada: ${banco.motivo}`)
  console.log(`R2 ligada: ${r2.ligada ? 'sim' : 'não'} (R2_PUBLICADA)`)

  const servidor = spawn(process.execPath, ['scripts/iniciar-servidor.mjs', 'publicado', PORTA], {
    cwd: raiz,
    stdio: ['ignore', 'ignore', 'inherit'],
    env: { ...process.env, ...r2.variaveis },
  })
  try {
    const motivo = await esperarServidor(servidor)
    if (motivo) return naoVerificou(`O site não subiu: ${motivo}. Rode \`npm run build\` antes.`)

    const { prints, falhas } = await tirarPrints(enderecos)
    console.log(`\npáginas: ${enderecos.length} · larguras: ${LARGURAS.length} · prints: ${prints}`)
    for (const falha of falhas) console.error(`  falhou: ${falha}`)
    if (falhas.length > 0) return 1
    const esperados = enderecos.length * LARGURAS.length
    if (prints !== esperados) return naoVerificou(`Esperava ${esperados} prints; saíram ${prints}.`)
    return 0
  } finally {
    await derrubarServidor(servidor)
    banco?.parar()
  }
}

process.exit(await principal())
