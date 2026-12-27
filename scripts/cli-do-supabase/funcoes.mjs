/*
 * COMO OS SCRIPTS DO PROJETO CHAMAM A CLI DO SUPABASE (change
 * papeis-da-diretoria-no-banco-2, D2, D7 e D8). Usam este arquivo o
 * scripts/escrever-no-banco.mjs e o scripts/banco-local.mjs.
 *
 * Sem efeito ao ser importado. Três cuidados:
 *   - PASTA DE TRABALHO TEMPORÁRIA, só com os arquivos pedidos. A CLI não acha projeto
 *     ligado (`supabase/.temp/`) nem o `.env` da raiz, que ela leria sozinha;
 *   - SEM SHELL: o Node roda o lançador do pacote, e cada argumento chega inteiro;
 *   - AMBIENTE POR LISTA: o processo filho recebe só os nomes abaixo. O token de acesso só
 *     vai a quem fala com a hospedagem, e as chaves do banco, a ninguém. Ficam de fora as
 *     variáveis que mudariam o alvo da CLI (SUPABASE_PROJECT_ID, SUPABASE_WORKDIR,
 *     SUPABASE_PROFILE) e a senha do banco (SUPABASE_DB_PASSWORD).
 */
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

export const NOME_DO_TOKEN = 'SUPABASE_ACCESS_TOKEN'

/*
 * O config.toml e o que ele cita: a CLI lê o modelo do e-mail da troca de senha em todo comando que
 * lê a configuração (change recuperar-a-senha, D9).
 */
export const ARQUIVOS_DA_CONFIG = ['supabase/config.toml', 'supabase/modelos']

// O que o sistema, o Docker e o cofre de credenciais da máquina precisam para funcionar.
export const NOMES_DO_SISTEMA = [
  'PATH',
  'PATHEXT',
  'COMSPEC',
  'SYSTEMROOT',
  'SYSTEMDRIVE',
  'PROGRAMDATA',
  'PROGRAMFILES',
  'USERPROFILE',
  'USERNAME',
  'HOMEDRIVE',
  'HOMEPATH',
  'APPDATA',
  'LOCALAPPDATA',
  'TEMP',
  'TMP',
  'TMPDIR',
  'HOME',
  'USER',
  'LANG',
  'XDG_RUNTIME_DIR',
  'DBUS_SESSION_BUS_ADDRESS',
  'CI',
]

// O ambiente do processo filho: só os nomes da lista que existem, e o que for acrescentado.
export function montarAmbiente(ambiente, { comToken = false, acrescentar = {} } = {}) {
  const nomes = comToken ? [...NOMES_DO_SISTEMA, NOME_DO_TOKEN] : NOMES_DO_SISTEMA
  const lidos = nomes.filter((nome) => ambiente[nome]).map((nome) => [nome, ambiente[nome]])
  return { ...Object.fromEntries(lidos), ...acrescentar }
}

/*
 * Cria a pasta temporária com os caminhos pedidos, copiados da raiz do repositório. Se uma
 * cópia falhar, a pasta já sai apagada. Quem chama apaga com apagarPasta().
 */
export function criarPasta(raiz, caminhos) {
  const pasta = mkdtempSync(join(tmpdir(), 'liacup-supabase-'))
  try {
    for (const caminho of caminhos) {
      mkdirSync(dirname(join(pasta, caminho)), { recursive: true })
      cpSync(join(raiz, caminho), join(pasta, caminho), { recursive: true })
    }
  } catch (erro) {
    apagarPasta(pasta)
    throw erro
  }
  return pasta
}

// No Windows, o processo que acabou de sair ainda pode segurar um arquivo: tenta de novo.
export const apagarPasta = (pasta) =>
  rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })

/*
 * Roda um programa, sem shell. Devolve { codigo, saida, erro }: `codigo` é null quando ele
 * não começou ou não terminou sozinho. Nada é impresso aqui: a saída pode trazer chave, e
 * quem chama decide o que mostrar, mascarado.
 */
export function rodarPrograma(programa, argumentos, { pasta, env, entrada }) {
  const r = spawnSync(programa, argumentos, {
    cwd: pasta,
    env,
    encoding: 'utf8',
    shell: false,
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
    ...(entrada === undefined
      ? { stdio: ['ignore', 'pipe', 'pipe'] }
      : { input: entrada, stdio: ['pipe', 'pipe', 'pipe'] }),
  })
  const motivo = r.error === undefined ? '' : `${r.error.code ?? 'erro'} ao rodar o programa`
  return { codigo: r.status, saida: r.stdout ?? '', erro: [r.stderr, motivo].join('\n') }
}

// Roda a CLI instalada no projeto, com a pasta dada como pasta de trabalho.
export const rodarCli = (raiz, argumentos, { pasta, env }) =>
  rodarPrograma(
    process.execPath,
    [
      join(raiz, 'node_modules', 'supabase', 'dist', 'supabase.js'),
      ...argumentos,
      '--workdir',
      pasta,
    ],
    { pasta, env }
  )

// As últimas linhas não vazias de um texto, sem as sequências de cor do terminal.
const COR = new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[ -/]*[@-~]`, 'g')
export const ultimasLinhas = (texto, quantas) =>
  texto
    .replace(COR, '')
    .split(/\r\n|\r|\n/)
    .map((linha) => linha.trimEnd())
    .filter((linha) => linha !== '')
    .slice(-quantas)
