/*
 * AS FUNÇÕES DE SEMEAR E MIGRAR (change papeis-da-diretoria-no-banco-2, D2 e D3).
 *
 * Só funções, sem efeito ao ser importado. O `.env`, a pasta temporária e a CLI chegam por
 * parâmetro, e o teste (tests/barreiras/escrever-no-banco.test.mjs) passa falsos.
 *
 * TODA RECUSA VEM ANTES DE QUALQUER CHAMADA: ação ou projeto desconhecido, projeto que
 * falta, semear em produção, e endereço do `.env` que não é o do projeto pedido (os dois
 * blocos trocados). Só depois a pasta é criada e a CLI, chamada.
 */
import { ARQUIVOS_DA_CONFIG, ultimasLinhas } from '../cli-do-supabase/funcoes.mjs'
import {
  criarImpressora,
  lerOpcoes,
  lerProjetos,
  NOMES_DOS_PROJETOS,
} from '../projetos-do-banco/funcoes.mjs'

export const SAIDA = { EXECUTADO: 0, FALHOU: 1, NAO_EXECUTADO: 2 }

export const ACOES = {
  semear: {
    projetos: ['teste'],
    arquivos: [...ARQUIVOS_DA_CONFIG, 'supabase/dados-de-exemplo.sql'],
    // O caminho é relativo à pasta de trabalho.
    argumentos: (ref) => [
      ...['db', 'query', '--linked', '--project-ref', ref],
      ...['--file', 'supabase/dados-de-exemplo.sql'],
    ],
  },
  migrar: {
    projetos: NOMES_DOS_PROJETOS,
    arquivos: [...ARQUIVOS_DA_CONFIG, 'supabase/migrations'],
    // O `--yes` responde à pergunta da CLI: quem roda já disse o projeto por extenso.
    argumentos: (ref) => ['db', 'push', '--linked', '--project-ref', ref, '--yes'],
  },
}

export const USO = [
  'npm run banco:semear -- --projeto teste',
  'npm run banco:migrar -- --projeto <teste|producao>',
]
const LINHAS_DA_FERRAMENTA = 40

// A CLI pode responder um erro em JSON com código 0 (medido no scripts/verificar-rls.mjs).
const ehErroEmJson = (texto) => /"_tag"\s*:\s*"Error"/.test(texto)

// A ação e o projeto pedidos, e o que está errado neles. O que foi digitado não é repetido.
function conferirPedido([acao, ...resto]) {
  if (!Object.hasOwn(ACOES, acao ?? '')) return { erros: ['A ação é semear ou migrar.'] }
  const { opcoes, erros } = lerOpcoes(resto, { comValor: ['--projeto'] })
  const projeto = opcoes['--projeto']
  if (!NOMES_DOS_PROJETOS.includes(projeto)) {
    erros.push(`Diga o projeto com --projeto: ${ACOES[acao].projetos.join(' ou ')}.`)
  } else if (!ACOES[acao].projetos.includes(projeto)) {
    erros.push('Os dados de exemplo nunca entram no projeto de PRODUCAO. Só --projeto teste.')
  }
  return { acao, projeto, erros }
}

/*
 * O comando inteiro. Devolve o código de saída. `identificadorDeProducao` só é passado
 * pelos testes.
 */
export function executar({
  argumentos,
  lerEnv,
  lerOutrosArquivos = () => [],
  criarPasta,
  apagarPasta,
  rodarCli,
  imprimir,
  identificadorDeProducao,
}) {
  const naoExecutado = (linhas) => {
    const dizer = criarImpressora(imprimir)
    dizer('=== NAO EXECUTADO — escrever no banco ===')
    linhas.forEach((linha) => dizer(`  ${linha}`))
    dizer('  Nenhum pedido foi feito: nada mudou em nenhum dos dois projetos.')
    return SAIDA.NAO_EXECUTADO
  }

  const { acao, projeto, erros } = conferirPedido(argumentos)
  if (erros.length > 0) return naoExecutado([...erros, ...USO.map((uso) => `Uso: ${uso}`)])

  const { projetos, faltas } = lerProjetos({
    textoDoEnv: lerEnv(),
    outrosArquivos: lerOutrosArquivos(),
    nomes: [projeto],
    chaves: [],
    identificadorDeProducao,
  })
  if (faltas.length > 0) return naoExecutado(faltas)

  const [{ rotulo, identificador }] = projetos
  // O identificador sai mascarado: a saída costuma ir para relatório versionado.
  const dizer = criarImpressora(imprimir, [identificador])
  dizer(`${acao}, no projeto de ${rotulo}`)
  const pasta = criarPasta(ACOES[acao].arquivos)
  let resposta
  try {
    resposta = rodarCli(ACOES[acao].argumentos(identificador), pasta)
  } finally {
    apagarPasta(pasta)
  }

  const escrito = `${resposta.saida}\n${resposta.erro}`
  ultimasLinhas(escrito, LINHAS_DA_FERRAMENTA).forEach((linha) => dizer(`    ${linha}`))
  if (resposta.codigo !== 0 || ehErroEmJson(escrito)) {
    dizer(`=== FALHOU — ${acao}, ${rotulo} ===`)
    dizer(`  A CLI do Supabase terminou com erro (código ${resposta.codigo ?? 'nenhum'}).`)
    dizer('  Pode ter parado no meio. Não rode de novo: confira o banco e avise.')
    return SAIDA.FALHOU
  }
  dizer(`=== EXECUTADO — ${acao}, ${rotulo} ===`)
  return SAIDA.EXECUTADO
}
