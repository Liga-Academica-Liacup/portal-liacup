/*
 * O SITE À PARTE (change banco-sempre-acordado, D7): o site compilado, numa cópia do build, com
 * cache próprio e com o relógio de teste. Existe porque a resposta guardada só se mede com o
 * banco respondendo 200, e no servidor da 3003 ela ficaria guardada para os outros testes. Não é
 * spec: quem o sobe, por último e em série, é o banco-com-falha.spec.ts.
 *
 * A cópia fica em test-results/, fora do versionamento, e `parar` a apaga. Dentro da pasta do
 * projeto, ela usa as dependências dele.
 */
import { spawn } from 'node:child_process'
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { connect } from 'node:net'
import { dirname, join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import { VARIAVEIS_DO_BANCO_FALSO, buildComProjetoReal } from './banco-falso/constantes.mjs'

const RAIZ = process.cwd()
const PASTA = join(RAIZ, 'test-results', 'site-a-parte')
const PORTA = 3005
export const ORIGEM_A_PARTE = `http://localhost:${PORTA}`
export const PORTA_DO_RELOGIO_A_PARTE = 3992

const apagarACopia = () =>
  rmSync(PASTA, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })

/*
 * Copia o build. O Next põe nele um atalho para a pasta de cada biblioteca com parte nativa, como a
 * `sharp`, e o `cpSync` faz um atalho comum, que o Windows recusa a quem não é administrador (EPERM).
 * Aqui cada um é refeito à parte, como junção, que ele aceita. Fora do Windows, o tipo não conta, e sai o
 * mesmo atalho de antes. Os dois levam à mesma pasta: um atalho partido faz falhar, e não é pulado.
 */
function copiarOBuild(doBuild: string, copia: string) {
  const deFora = ['cache', 'dev', 'diagnostics', 'types'].map((nome) => join(doBuild, nome))
  const atalhos: string[] = []
  cpSync(doBuild, copia, {
    recursive: true,
    filter: (caminho) => {
      if (deFora.includes(caminho)) return false
      if (!lstatSync(caminho).isSymbolicLink()) return true
      atalhos.push(caminho)
      return false
    },
  })
  for (const atalho of atalhos) {
    const novo = join(copia, relative(doBuild, atalho))
    mkdirSync(dirname(novo), { recursive: true })
    symlinkSync(realpathSync(atalho), novo, 'junction')
  }
}

/* Pergunta conectando, nos dois endereços de `localhost` (IPv4 e IPv6). */
const portaOcupada = (porta: number) =>
  new Promise<boolean>((pronto) => {
    const conexao = connect({ host: 'localhost', port: porta })
    const responder = (ocupada: boolean) => {
      conexao.destroy()
      pronto(ocupada)
    }
    conexao.once('connect', () => responder(true))
    conexao.once('error', () => responder(false))
  })

export type SiteAParte = {
  /** Tudo o que o site escreveu até agora, nas duas saídas. */
  saida: () => string
  /** Encerra o site, apaga a cópia e diz se ela sumiu. */
  parar: () => Promise<boolean>
}

export async function subirSiteAParte(): Promise<SiteAParte> {
  const build = buildComProjetoReal(RAIZ)
  if (build.comProjetoReal > 0 || build.comBancoFalso === 0)
    throw new Error('o build não é o do banco falso: o site à parte não sobe')
  /* Sem isto, a espera do fim aceitaria a resposta de um servidor alheio. */
  for (const porta of [PORTA, PORTA_DO_RELOGIO_A_PARTE])
    if (await portaOcupada(porta))
      throw new Error(`a porta ${porta} já está ocupada: o site à parte não sobe`)
  apagarACopia()
  copiarOBuild(join(RAIZ, '.next'), join(PASTA, '.next'))
  cpSync(join(RAIZ, 'public'), join(PASTA, 'public'), { recursive: true })
  cpSync(join(RAIZ, 'package.json'), join(PASTA, 'package.json'))
  /* Sem uma dele, o Next procura a configuração nas pastas de cima. O que ela decide, os
     cabeçalhos, já está no build. */
  writeFileSync(join(PASTA, 'next.config.mjs'), 'export default {}\n')

  const relogio = pathToFileURL(join(RAIZ, 'tests/e2e/banco-falso/relogio-de-teste.mjs')).href
  const next = createRequire(join(RAIZ, 'package.json')).resolve('next/dist/bin/next')
  const site = spawn(process.execPath, ['--import', relogio, next, 'start', '-p', String(PORTA)], {
    cwd: PASTA,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      ...VARIAVEIS_DO_BANCO_FALSO,
      SITE_PUBLICADO: 'true',
      R2_PUBLICADA: 'true',
      PORTA_DO_RELOGIO_DE_TESTE: String(PORTA_DO_RELOGIO_A_PARTE),
    },
  })
  const pedacos: string[] = []
  for (const fluxo of [site.stdout, site.stderr])
    fluxo.setEncoding('utf8').on('data', (pedaco: string) => void pedacos.push(pedaco))
  const saida = () => pedacos.join('')
  const parar = async () => {
    if (site.exitCode === null && site.signalCode === null) {
      const fim = new Promise((pronto) => site.once('exit', pronto))
      site.kill()
      await fim
    }
    apagarACopia()
    return !existsSync(PASTA)
  }

  /* Uma página da R1, que não lê o banco: a primeira leitura é a do teste. */
  const limite = performance.now() + 60_000
  while (performance.now() < limite && site.exitCode === null) {
    const pronta = await fetch(`${ORIGEM_A_PARTE}/contato`).then(
      (resposta) => resposta.ok,
      () => false
    )
    if (pronta) return { saida, parar }
    await new Promise((pronto) => setTimeout(pronto, 200))
  }
  const escrito = saida()
  await parar()
  throw new Error(`o site à parte não subiu:\n${escrito}`)
}
