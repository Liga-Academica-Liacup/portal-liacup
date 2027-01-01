/*
 * AS FUNÇÕES DO AVISO SEMANAL DE DEPENDÊNCIAS (change aviso-semanal-de-dependencias, D2 a D4).
 *
 * Só decidem, sem efeito ao ser importadas: nenhuma lê disco, ambiente nem rede. Quem lê o
 * `package-lock.json` e chama o npm é o scripts/avisar-dependencias.mjs, e o teste
 * (tests/barreiras/aviso-de-dependencias.test.mjs) passa um npm falso para cada caso (RP-12).
 *
 * QUEM DECIDE É O RELATÓRIO, e nunca o código de saída do npm: ele sai com 1 tanto com aviso
 * quanto com o serviço fora (medido em 01/01/2027, npm 10.9.7). Na dúvida, NAO CONFERIDO.
 *
 * TEXTO DO NPM É DADO. Título e mensagem nunca saem. O nome do pacote e o endereço do aviso
 * só saem no formato fixo daqui: no GitHub, uma linha que começa por `::` é um comando.
 */

export const SAIDA = { SEM_AVISO: 0, COM_AVISO: 1, NAO_CONFERIDO: 2 }

export const REGISTRO = 'https://registry.npmjs.org/'
export const TENTATIVAS = 2
// Duas tentativas inteiras cabem nos 5 minutos do fluxo.
export const TEMPO_LIMITE_MS = 60_000
export const LIMITE_DA_SAIDA = 16 * 1024 * 1024

// As cinco gravidades do npm. Só as duas últimas deixam a rotina vermelha.
const GRAVIDADES = {
  info: 'informativa',
  low: 'baixa',
  moderate: 'moderada',
  high: 'alta',
  critical: 'crítica',
}
const MENORES = ['moderate', 'low', 'info']
const VERMELHAS = ['critical', 'high']

const FORMATO_DO_NOME = /^(?:@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/i
const TAMANHO_DO_NOME = 214
const FORMATO_DO_ENDERECO = /^https:\/\/github\.com\/advisories\/GHSA(?:-[a-z0-9]{4}){3}$/

/*
 * A PROVA DA CONSULTA: a linha que o npm escreve na saída de erro, com `--loglevel=http`, quando
 * a consulta principal responde. Sem ela, o relatório não basta. Medido em 01/01/2027: o npm
 * 10.9.7 troca sozinho a consulta que falha por uma antiga, que só leva os pacotes diretos, e,
 * com `offline=true`, as duas versões não perguntam nada. Nos dois casos, termina sem aviso.
 */
const CONSULTA = `${REGISTRO}-/npm/v1/security/advisories/bulk`
const PEDIDO_DO_NPM = 'npm http fetch POST '
const FORMATO_DA_PROVA = new RegExp(
  `^${PEDIDO_DO_NPM}200 ${CONSULTA.replaceAll('.', '\\.')} \\d+ms$`
)

export const MOTIVO = {
  SEM_LISTA: 'O package-lock.json, a lista dos pacotes do projeto, falta ou não se lê.',
  SEM_NPM: 'O npm não foi achado ao lado do Node.',
  SEM_RESPOSTA: 'O npm não terminou: não começou, passou do tempo ou respondeu demais.',
  SEM_RELATORIO: 'O npm não devolveu um relatório que se leia. O serviço dele pode estar fora.',
  ZERO_PACOTES: 'O relatório do npm não conta nenhum pacote conferido.',
  GRAVIDADE: 'O relatório do npm traz uma gravidade que esta rotina não conhece.',
  CONTAS: 'As contas do relatório do npm não batem com os avisos que ele lista.',
  SEM_PROVA:
    'Não há prova de que o npm consultou a lista certa de avisos. Se repetir, o texto dele pode ter mudado.',
  ERRO: 'A rotina parou por um erro que ela não previu.',
}

// O que o sistema e o npm precisam para funcionar. O script só entrega estes nomes; no Windows, o
// próprio sistema pode acrescentar alguns dele (como USERNAME e HOMEDRIVE), nenhum deles chave.
export const NOMES_DO_SISTEMA = [
  'PATH',
  'SYSTEMROOT',
  'SYSTEMDRIVE',
  'USERPROFILE',
  'APPDATA',
  'LOCALAPPDATA',
  'TEMP',
  'TMP',
  'TMPDIR',
  'HOME',
  'LANG',
]

export const montarAmbiente = (ambiente) =>
  Object.fromEntries(
    NOMES_DO_SISTEMA.filter((nome) => ambiente[nome]).map((nome) => [nome, ambiente[nome]])
  )

/*
 * O npm que vem com o Node: no Windows, ao lado do `node.exe`; no Linux, em `lib`, ao lado do
 * `bin`. No Windows o `npm.cmd` só roda com shell, e por isso quem roda é o próprio Node, com
 * o `npm-cli.js`. `caminho` é o node:path, e `existe`, o existsSync. Sem achar, null.
 */
export function acharNpm({ executavel, caminho, existe }) {
  const pasta = caminho.dirname(executavel)
  const final = ['node_modules', 'npm', 'bin', 'npm-cli.js']
  const lugares = [caminho.join(pasta, ...final), caminho.join(pasta, '..', 'lib', ...final)]
  return lugares.find((lugar) => existe(lugar)) ?? null
}

/*
 * Os argumentos e as opções do processo filho. O registro oficial vai no comando, que vence
 * todo `.npmrc`. Os da pessoa e da máquina são trocados por dois que não existem: um
 * `offline=true` ou um `omit=dev` faria o npm conferir nada, ou menos, e terminar sem aviso. O
 * do projeto fica de fora pela pasta à parte, e o `--prefix` prende o npm a ela: sem ele, o npm
 * sobe pelas pastas de cima, e um `package.json` com `workspaces` que case com esta viraria o
 * projeto, com o `.npmrc` e a lista de lá. O embutido na instalação do npm CONTINUA VALENDO.
 */
export function montarPedido({ npm, pasta, ambiente, caminho }) {
  return {
    argumentos: [
      npm,
      'audit',
      '--json',
      '--package-lock-only',
      '--loglevel=http',
      '--color=false',
      `--prefix=${pasta}`,
      `--registry=${REGISTRO}`,
      `--userconfig=${caminho.join(pasta, 'sem-configuracao-da-pessoa')}`,
      `--globalconfig=${caminho.join(pasta, 'sem-configuracao-da-maquina')}`,
      `--cache=${caminho.join(pasta, 'cache')}`,
      '--update-notifier=false',
    ],
    opcoes: {
      cwd: pasta,
      env: montarAmbiente(ambiente),
      encoding: 'utf8',
      shell: false,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: TEMPO_LIMITE_MS,
      killSignal: 'SIGKILL',
      maxBuffer: LIMITE_DA_SAIDA,
    },
  }
}

/*
 * Todo pedido de consulta que o npm fez (os `POST`) foi o principal, com código 200, e houve pelo
 * menos um. Uma consulta antiga depois da principal também recusa: é dela que viria a resposta.
 * O texto é só comparado, e nunca sai daqui.
 */
function temProva(saidaDeErro) {
  const pedidos = saidaDeErro.split(/\r?\n/).filter((linha) => linha.startsWith(PEDIDO_DO_NPM))
  return pedidos.length > 0 && pedidos.every((linha) => FORMATO_DA_PROVA.test(linha))
}

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)

function lerJson(texto) {
  try {
    return JSON.parse(texto)
  } catch {
    // A mensagem do erro cita um trecho do texto: nunca sai.
    return undefined
  }
}

// Os pacotes do `package-lock.json`, por caminho, ou null quando a lista não serve.
export function lerPacotes(textoDaLista) {
  const pacotes = lerJson(textoDaLista)?.packages
  const serve = ehObjeto(pacotes) && Object.keys(pacotes).some((caminho) => caminho !== '')
  return serve ? pacotes : null
}

/*
 * Onde o pacote chega. Com mais de um caminho, vale o que mais alcança: o site, depois não
 * saber, depois "ou opcional no site", e por último só desenvolvimento.
 */
export function ondeChega(caminhos, pacotes) {
  const lugares = (Array.isArray(caminhos) ? caminhos : []).map((caminho) => {
    const pacote = Object.hasOwn(pacotes, caminho) ? pacotes[caminho] : null
    if (!ehObjeto(pacote)) return 'desconhecido'
    if (pacote.devOptional === true) return 'opcional'
    return pacote.dev === true ? 'desenvolvimento' : 'site'
  })
  if (lugares.includes('site')) return 'chega ao site'
  if (lugares.length === 0 || lugares.includes('desconhecido')) {
    return 'não deu para saber se chega ao site'
  }
  if (lugares.includes('opcional')) return 'de desenvolvimento, ou opcional no site'
  return 'só de desenvolvimento'
}

// A linha de um pacote. Nada do relatório entra nela sem passar por um formato fixo.
export function descreverPacote(aviso, pacotes) {
  const { name: nome, severity, fixAvailable, nodes, via } = aviso
  const nomeServe =
    typeof nome === 'string' && nome.length <= TAMANHO_DO_NOME && FORMATO_DO_NOME.test(nome)
  const enderecos = (Array.isArray(via) ? via : [])
    .map((origem) => origem?.url)
    .filter((url) => typeof url === 'string' && FORMATO_DO_ENDERECO.test(url))
  return [
    nomeServe ? nome : 'nome fora do formato',
    `gravidade ${GRAVIDADES[severity]}`,
    ondeChega(nodes, pacotes),
    fixAvailable === true || ehObjeto(fixAvailable)
      ? 'há versão corrigida, diz o npm'
      : 'ainda não há versão corrigida',
    ...new Set(enderecos),
  ].join(' · ')
}

/*
 * Lê o relatório do npm. Devolve { motivo } quando não deu para conferir, ou
 * { total, avisos, contagem }, com o número de pacotes conferidos e o de avisos por gravidade.
 */
export function lerRelatorio(texto) {
  const relatorio = lerJson(texto)
  if (relatorio?.auditReportVersion !== 2 || !ehObjeto(relatorio.vulnerabilities)) {
    return { motivo: MOTIVO.SEM_RELATORIO }
  }
  const total = relatorio.metadata?.dependencies?.total
  if (!Number.isInteger(total) || total <= 0) return { motivo: MOTIVO.ZERO_PACOTES }

  const avisos = Object.values(relatorio.vulnerabilities)
  const contagem = Object.fromEntries(Object.keys(GRAVIDADES).map((gravidade) => [gravidade, 0]))
  for (const aviso of avisos) {
    const gravidade = aviso?.severity
    if (typeof gravidade !== 'string' || !Object.hasOwn(GRAVIDADES, gravidade)) {
      return { motivo: MOTIVO.GRAVIDADE }
    }
    contagem[gravidade] += 1
  }
  const contas = relatorio.metadata.vulnerabilities
  const batem =
    contas?.total === avisos.length &&
    Object.keys(contagem).every((gravidade) => contas[gravidade] === contagem[gravidade])
  return batem ? { total, avisos, contagem } : { motivo: MOTIVO.CONTAS }
}

const titulo = (resultado) => `=== ${resultado} — pacotes do projeto ===`

export const linhasDeNaoConferido = (motivo) => [
  titulo('NAO CONFERIDO'),
  `  ${motivo}`,
  '  Isto não é um aviso de segurança: a conferência não aconteceu, e não dá para dizer',
  '  se há falha conhecida. O site não sai do ar por isso.',
  '  Rode de novo mais tarde. Se repetir, peça ajuda: o README diz a quem.',
  'NAO CONFERIDO · pacotes conferidos: nenhum · não é aviso de segurança',
]

function linhasDoRelatorio({ total, avisos, contagem }, pacotes) {
  const vermelhos = VERMELHAS.flatMap((gravidade) =>
    avisos.filter((aviso) => aviso.severity === gravidade)
  )
  const resultado = vermelhos.length > 0 ? 'COM AVISO' : 'SEM AVISO'
  const menores = MENORES.map((gravidade) => `${GRAVIDADES[gravidade]}: ${contagem[gravidade]}`)
  return [
    titulo(resultado),
    ...(vermelhos.length > 0
      ? [
          '  Há falha de segurança conhecida nestes pacotes:',
          ...vermelhos.map((aviso) => `  ${descreverPacote(aviso, pacotes)}`),
          '  O site não sai do ar por isso. O README diz o que fazer.',
        ]
      : ['  Nenhum pacote com aviso de gravidade alta ou crítica.']),
    `  Gravidade menor, que não muda a cor: ${menores.join(' · ')}`,
    `${resultado} · pacotes conferidos: ${total} · com aviso alto ou crítico: ${vermelhos.length}`,
  ]
}

/*
 * Uma resposta do npm. A falta da prova vem por último: o serviço fora e o tempo esgotado
 * também não a trazem, e ficam com o motivo deles.
 */
function lerResposta({ terminou, saida, saidaDeErro }) {
  if (!terminou) return { motivo: MOTIVO.SEM_RESPOSTA }
  const lido = lerRelatorio(saida)
  if (lido.motivo !== undefined || temProva(saidaDeErro)) return lido
  return { motivo: MOTIVO.SEM_PROVA }
}

/*
 * A rotina inteira. `pedir` chama o npm uma vez e devolve { terminou, saida, saidaDeErro }; sem
 * npm, chega null. Repete uma vez só, e só quando não deu para conferir. Imprime tudo no fim, para a
 * primeira e a última linha dizerem o resultado, e devolve o código de saída.
 */
export function executar({ textoDaLista, pedir, imprimir }) {
  const naoConferido = (motivo) => {
    linhasDeNaoConferido(motivo).forEach((linha) => imprimir(linha))
    return SAIDA.NAO_CONFERIDO
  }
  const pacotes = lerPacotes(textoDaLista)
  if (pacotes === null) return naoConferido(MOTIVO.SEM_LISTA)
  if (pedir === null) return naoConferido(MOTIVO.SEM_NPM)

  let lido
  for (let vez = 1; vez <= TENTATIVAS; vez++) {
    lido = lerResposta(pedir())
    if (lido.motivo === undefined) break
  }
  if (lido.motivo !== undefined) return naoConferido(lido.motivo)

  linhasDoRelatorio(lido, pacotes).forEach((linha) => imprimir(linha))
  const vermelha = VERMELHAS.some((gravidade) => lido.contagem[gravidade] > 0)
  return vermelha ? SAIDA.COM_AVISO : SAIDA.SEM_AVISO
}
