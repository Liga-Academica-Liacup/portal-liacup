/*
 * AS FUNÇÕES DO BANCO LOCAL (change papeis-da-diretoria-no-banco-2, D8; LB-09).
 *
 * Só funções, sem efeito ao ser importado. Tudo o que roda um processo chega por
 * parâmetro, e o teste (tests/barreiras/banco-local.test.mjs) passa falsos: nenhum caso
 * sobe o Docker.
 *
 * NUNCA VERDE POR OMISSÃO: banco que não sobe, migração que não se aplica, estado que não
 * se lê e contagem que não vem terminam como NAO EXECUTADO, dizendo que a suíte não rodou.
 *
 * O SEED VAI PELO `psql` DO CONTÊINER, e não pelo `supabase db query --local`: lido no
 * código da CLI 2.115.0, esse comando manda o texto pelo protocolo estendido, que recusa
 * mais de um comando por vez.
 */
import { ultimasLinhas } from '../cli-do-supabase/funcoes.mjs'
import { TABELAS } from '../nomes-no-banco/funcoes.mjs'
import { criarImpressora } from '../projetos-do-banco/funcoes.mjs'

export const SAIDA = { PASSOU: 0, FALHOU: 1, NAO_EXECUTADO: 2 }

const LINHAS_DO_ERRO = 40
const DA_PROPRIA_MAQUINA = ['127.0.0.1', 'localhost']

// Só o endereço da própria máquina, com o protocolo esperado.
export function ehLocal(endereco, protocolos) {
  try {
    const { protocol, hostname } = new URL(endereco)
    return protocolos.includes(protocol) && DA_PROPRIA_MAQUINA.includes(hostname)
  } catch {
    return false
  }
}

// O estado que a CLI diz, em JSON, ou null se faltar alguma das quatro coisas usadas.
export function lerEstado(texto) {
  let lido
  try {
    lido = JSON.parse(texto.slice(texto.indexOf('{')))
  } catch {
    return null
  }
  const estado = {
    endereco: lido?.API_URL,
    banco: lido?.DB_URL,
    publica: lido?.PUBLISHABLE_KEY,
    secreta: lido?.SECRET_KEY,
  }
  const completo = Object.values(estado).every((v) => typeof v === 'string' && v !== '')
  return completo ? estado : null
}

const CONTAR_MIGRACOES = 'select count(*) from supabase_migrations.schema_migrations;'
export const CONTAR_LINHAS =
  TABELAS.map((t) => `select '${t}' as tabela, count(*) as linhas from public.${t}`).join(
    '\nunion all '
  ) + '\norder by tabela;'

// O `psql` dentro do contêiner do banco. A senha é a fixa de todo banco local da CLI.
const argumentosDoPsql = (conteiner) => [
  ...['exec', '-i', '-e', 'PGPASSWORD=postgres', '-e', 'PGCLIENTENCODING=UTF8', conteiner],
  ...['psql', '-h', '127.0.0.1', '-U', 'postgres', '-d', 'postgres', '-w', '-q', '-A', '-t'],
  ...['-v', 'ON_ERROR_STOP=1'],
]

/*
 * O que o `npm run test:banco:local` roda no banco, e as palavras dele. A suíte do painel (change
 * entrar-no-painel, D6) usa este mesmo script e passa as dela em `etapas` e `palavras`.
 */
const ETAPAS_DO_BANCO = ({ rodarSuite, rodarVerificador }, variaveis) => [
  ['a suíte de banco', () => rodarSuite(variaveis)],
  ['o verificador de acesso', rodarVerificador],
]
const PALAVRAS_DO_BANCO = {
  titulo: 'banco local',
  semProva: 'nada foi provado sobre as políticas',
  passou: 'migrações, seed, suíte e verificador',
}

/*
 * O comando inteiro. Devolve o código de saída. O banco é apagado e a pasta some em todo
 * caminho, inclusive quando uma das funções lança.
 */
export function executar(opcoes) {
  const { criarPasta, apagarPasta, rodarCli, imprimir } = opcoes
  const pasta = criarPasta()
  let codigo = SAIDA.NAO_EXECUTADO
  try {
    codigo = conferir({ ...opcoes, cli: (argumentos) => rodarCli(argumentos, pasta) })
  } finally {
    try {
      const fim = rodarCli(['stop', '--no-backup'], pasta)
      if (fim.codigo !== 0) {
        imprimir('  O banco local pode ter ficado de pé: a parada terminou com erro.')
        codigo = codigo === SAIDA.PASSOU ? SAIDA.FALHOU : codigo
      }
    } finally {
      apagarPasta(pasta)
    }
  }
  return codigo
}

function conferir(opcoes) {
  const { config, seed, migracoes, cli, rodarDocker } = opcoes
  const { etapas: montarEtapas = ETAPAS_DO_BANCO, palavras = PALAVRAS_DO_BANCO } = opcoes
  let dizer = criarImpressora(opcoes.imprimir)
  const naoExecutado = (motivo, erro = '') => {
    ultimasLinhas(erro, LINHAS_DO_ERRO).forEach((linha) => dizer(`    ${linha}`))
    dizer(`=== NAO EXECUTADO — ${palavras.titulo} ===`)
    dizer(`  ${motivo}`)
    dizer(`  A suíte NÃO rodou: ${palavras.semProva}.`)
    return SAIDA.NAO_EXECUTADO
  }

  const projeto = /^project_id = "([a-z0-9-]+)"$/m.exec(config)?.[1]
  if (projeto === undefined) return naoExecutado('O supabase/config.toml não traz o project_id.')
  if (migracoes.length === 0) return naoExecutado('Não há migração nenhuma para aplicar.')

  // Um banco que sobrou de antes subiria com as migrações de antes.
  dizer('Banco local: subindo, com as migrações do repositório')
  const antes = cli(['stop', '--no-backup'])
  if (antes.codigo !== 0) return naoExecutado('O Docker não respondeu.', antes.erro)
  // A saída padrão desta chamada traz as chaves: só a de erro é mostrada, e mascarada.
  const subida = cli(['start'])
  if (subida.codigo !== 0) {
    return naoExecutado('O banco não subiu, ou uma migração não se aplicou.', subida.erro)
  }
  const estado = lerEstado(cli(['status', '-o', 'json']).saida)
  if (estado === null) return naoExecutado('A CLI não disse o endereço e as chaves do banco.')
  dizer = criarImpressora(opcoes.imprimir, [estado.publica, estado.secreta])
  if (!ehLocal(estado.endereco, ['http:']) || !ehLocal(estado.banco, ['postgresql:'])) {
    return naoExecutado('O endereço do banco não é o da própria máquina. Nenhum pedido foi feito.')
  }

  const psql = (sql) => rodarDocker(argumentosDoPsql(`supabase_db_${projeto}`), sql)
  const aplicadas = psql(CONTAR_MIGRACOES)
  if (aplicadas.codigo !== 0 || aplicadas.saida.trim() !== String(migracoes.length)) {
    return naoExecutado(
      `O banco não tem as ${migracoes.length} migrações do repositório.`,
      aplicadas.erro
    )
  }
  dizer(`  migrações aplicadas: ${migracoes.length}`)

  /* `null`, e só ele, é de quem não usa os dados do seed, como a suíte do painel. */
  if (seed === null) dizer('  seed: não carregado, porque esta suíte não o usa')
  const contagens = []
  for (const vez of seed === null ? [] : ['primeira', 'segunda']) {
    const carga = psql(seed)
    if (carga.codigo !== 0) return naoExecutado(`O seed falhou na ${vez} carga.`, carga.erro)
    const contagem = psql(CONTAR_LINHAS)
    const linhas = contagem.saida.trim().split(/\r?\n/)
    const numeros = linhas.map((linha) => Number(/^[a-z_]+\|(\d+)$/.exec(linha)?.[1] ?? NaN))
    const soma = numeros.reduce((total, numero) => total + numero, 0)
    if (contagem.codigo !== 0 || linhas.length !== TABELAS.length || !(soma > 0)) {
      return naoExecutado(`As linhas não foram contadas depois da ${vez} carga.`, contagem.erro)
    }
    dizer(`  linhas depois da ${vez} carga do seed: ${soma}`)
    contagens.push(linhas)
  }
  const [umaCarga = [], duasCargas = []] = contagens
  const diferentes = umaCarga.filter((linha, posicao) => linha !== duasCargas[posicao])

  const falhas = []
  if (diferentes.length > 0) {
    falhas.push(`o seed não é repetível: ${diferentes.map((l) => l.split('|')[0]).join(', ')}`)
  }
  const etapas = montarEtapas(opcoes, {
    SUPABASE_TESTE_URL: estado.endereco,
    SUPABASE_TESTE_ANON_KEY: estado.publica,
    SUPABASE_TESTE_SERVICE_ROLE_KEY: estado.secreta,
  })
  if (etapas.length === 0) return naoExecutado('Não há nenhuma etapa para rodar no banco.')
  // O verificador roda mesmo com a suíte vermelha: ele nomeia a tabela e a política.
  for (const [nome, rodar] of etapas) {
    const r = rodar()
    ultimasLinhas(`${r.saida}\n${r.erro}`, Infinity).forEach((linha) => dizer(linha))
    if (r.codigo !== 0) falhas.push(`${nome} terminou com erro (código ${r.codigo ?? 'nenhum'})`)
  }
  if (falhas.length > 0) {
    dizer(`=== FALHOU — ${palavras.titulo} ===`)
    falhas.forEach((falha) => dizer(`  ${falha}`))
    return SAIDA.FALHOU
  }
  dizer(`=== PASSOU — ${palavras.titulo}: ${palavras.passou} ===`)
  return SAIDA.PASSOU
}
