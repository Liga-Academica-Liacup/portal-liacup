/*
 * AS FUNÇÕES DA CONFERÊNCIA DAS CHAVES DO BANCO (change papeis-da-diretoria-no-banco, D1).
 *
 * Só funções, sem efeito ao ser importado. O texto do `.env` e a função de leitura chegam
 * por parâmetro, e o teste (tests/barreiras/chaves-do-banco.test.mjs) passa falsos.
 *
 * SÓ PEDIDOS `HEAD`: o banco responde o código e os cabeçalhos, sem conteúdo.
 *
 * O QUE CADA CÓDIGO PROVA. O 401 e o 403 não dizem quem recusou: pode ser a porta da
 * frente do Supabase, que não aceitou a chave, ou o banco, por falta de concessão.
 *   - Em `faq`, o papel anônimo tem concessão de leitura (migração 0012). Ali a chave
 *     pública válida dá 200, e o 401 ou o 403 só se explica pela chave não ter valido.
 *   - Em `controle_de_origem`, só o papel de serviço tem concessão. O sucesso prova o
 *     papel de serviço, e nada menos que ele. O 401 ou o 403 prova que o pedido NÃO valeu
 *     como serviço, e é isso que a medida quer saber.
 *   - No formato antigo, o papel vem do `Authorization`, e não do `apikey`. Medido em
 *     19/12/2026 nos dois projetos: a chave de serviço antiga, valendo, só no `apikey` dá
 *     401 em `controle_de_origem` e 200 em `faq`, como o papel anônimo; nos dois
 *     cabeçalhos, dá 200 em `controle_de_origem`. Por isso a medida dela manda os dois:
 *     só com o `apikey`, a recusa não provaria que a chave foi desligada.
 *   - Na M1 vai junto a pública nova, que é válida. Se a chave de serviço antiga não vale,
 *     o esperado é 401. Se o pedido caísse para o papel anônimo, o banco também daria 401
 *     ou 403, por falta de concessão. Nos dois casos a antiga não deu poder de serviço.
 *   - Uma chave antiga que já não valia ANTES da troca daria a mesma recusa. Por isso
 *     existe a fase `antes`: sem vê-la aceita, a recusa de depois não prova nada.
 */
import {
  CAUSA,
  criarImpressora,
  descreverResposta,
  lerOpcoes,
  lerProjetos,
  NOMES_DOS_PROJETOS,
  pedir,
} from '../projetos-do-banco/funcoes.mjs'

export const SAIDA = { COMO_ESPERADO: 0, DIFERENTE: 1, NAO_EXECUTADA: 2 }
export const FASES = ['antes', 'depois']
export const USO =
  'node scripts/conferir-chaves-do-banco.mjs --fase <antes|depois> [--projeto <teste|producao>]'

export const MEDIDAS = [
  { nome: 'pública nova', apikey: 'publica', alvo: 'faq', antiga: false },
  { nome: 'secreta nova', apikey: 'servico', alvo: 'controle_de_origem', antiga: false },
  { nome: 'pública antiga', apikey: 'publicaAntiga', alvo: 'faq', antiga: true },
  {
    nome: 'serviço antiga',
    apikey: 'servicoAntiga',
    autorizacao: 'servicoAntiga',
    alvo: 'controle_de_origem',
    antiga: true,
  },
  {
    nome: 'M1, pública nova com a de serviço antiga',
    apikey: 'publica',
    autorizacao: 'servicoAntiga',
    alvo: 'controle_de_origem',
    antiga: true,
  },
]

const ACEITA = 'aceita'
const RECUSADA = 'recusada'

export const esperadoNaFase = (medida, fase) =>
  fase === 'depois' && medida.antiga ? RECUSADA : ACEITA

// 'aceita', 'recusada' ou null, que é não medida: nenhum outro código conta como recusa.
export function classificar({ codigo, causa }) {
  if (causa !== null) return null
  if (codigo === 200 || codigo === 206) return ACEITA
  if (codigo === 401 || codigo === 403) return RECUSADA
  return null
}

async function medir({ medida, projeto, ler, tempoLimiteMs }) {
  const cabecalhos = { apikey: projeto.chaves[medida.apikey] }
  if (medida.autorizacao !== undefined) {
    cabecalhos.Authorization = `Bearer ${projeto.chaves[medida.autorizacao]}`
  }
  const resposta = await pedir({
    ler,
    identificador: projeto.identificador,
    metodo: 'HEAD',
    caminho: `/rest/v1/${medida.alvo}?select=id&limit=1`,
    cabecalhos,
    tempoLimiteMs,
  })
  return { resposta, resultado: classificar(resposta) }
}

const resumo = (feitas, total, diferentes) =>
  `  medidas feitas: ${feitas} de ${total} · diferentes do esperado: ${diferentes} · ` +
  `não medidas: ${total - feitas}`

/*
 * A conferência inteira. Recebe os argumentos da linha de comando, a função que devolve o
 * texto do `.env`, o ambiente do processo (de onde vêm as secretas de produção), a função
 * de leitura e a que imprime. Devolve o código de saída.
 *
 * Com uma medida diferente do esperado E outra não medida, o código é o 1: a diferença já
 * está provada, e a saída diz as duas coisas. `identificadorDeProducao` só é passado pelos
 * testes.
 */
export async function executar({
  argumentos,
  lerEnv,
  lerOutrosArquivos = () => [],
  ambiente = {},
  ler,
  imprimir,
  tempoLimiteMs,
  identificadorDeProducao,
}) {
  let dizer = criarImpressora(imprimir)
  const naoExecutada = (linhas) => {
    dizer('=== NAO EXECUTADA — chaves do banco ===')
    linhas.forEach((linha) => dizer(`  ${linha}`))
    dizer('  Nenhum pedido foi feito: nada foi provado sobre as chaves.')
    dizer('  medidas feitas: 0')
    return SAIDA.NAO_EXECUTADA
  }

  const { opcoes, erros } = lerOpcoes(argumentos, { comValor: ['--fase', '--projeto'] })
  const fase = opcoes['--fase']
  const pedido = opcoes['--projeto']
  if (!FASES.includes(fase)) erros.push('A opção --fase é obrigatória: antes ou depois.')
  if (pedido !== undefined && !NOMES_DOS_PROJETOS.includes(pedido)) {
    erros.push('A opção --projeto só aceita teste ou producao.')
  }
  if (erros.length > 0) return naoExecutada([...erros, `Uso: ${USO}`])

  const { projetos, faltas, avisos, segredos } = lerProjetos({
    textoDoEnv: lerEnv(),
    outrosArquivos: lerOutrosArquivos(),
    ambiente,
    nomes: pedido === undefined ? NOMES_DOS_PROJETOS : [pedido],
    chaves: ['publica', 'servico', 'publicaAntiga', 'servicoAntiga'],
    identificadorDeProducao,
  })
  dizer = criarImpressora(imprimir, segredos)
  avisos.forEach((aviso) => dizer(aviso))
  if (faltas.length > 0) return naoExecutada(faltas)

  dizer(`Chaves do banco, fase ${fase}: ${MEDIDAS.length} medidas por projeto, só HEAD`)
  const total = projetos.length * MEDIDAS.length
  let feitas = 0
  let diferentes = 0
  const antigasJaRecusadas = []
  for (const projeto of projetos) {
    dizer(`  ${projeto.rotulo}`)
    for (const medida of MEDIDAS) {
      const { resposta, resultado } = await medir({ medida, projeto, ler, tempoLimiteMs })
      const esperado = esperadoNaFase(medida, fase)
      let situacao = resultado
      if (resultado === null) {
        situacao = `NAO MEDIDA${resposta.causa === null ? ` (${CAUSA.INESPERADA})` : ''}`
      } else {
        feitas += 1
        if (resultado !== esperado) {
          diferentes += 1
          situacao += ' · DIFERENTE DO ESPERADO'
          if (medida.antiga && fase === 'antes') {
            antigasJaRecusadas.push(`${projeto.rotulo} · ${medida.nome}`)
          }
        }
      }
      dizer(
        `    ${medida.nome} · ${medida.alvo}: ${descreverResposta(resposta)} · ${situacao} · ` +
          `esperado: ${esperado}`
      )
    }
  }

  for (const qual of antigasJaRecusadas) {
    dizer(`  ${qual}: já recusada antes da troca; a recusa de depois não vai provar nada.`)
  }
  if (antigasJaRecusadas.length > 0) dizer('  Registre e leve ao gestor antes de seguir.')
  if (diferentes > 0) {
    dizer('=== DIFERENTE DO ESPERADO — chaves do banco ===')
    dizer(resumo(feitas, total, diferentes))
    return SAIDA.DIFERENTE
  }
  if (feitas < total) {
    dizer('=== NAO EXECUTADA — chaves do banco ===')
    dizer('  Falta de resposta não é chave recusada. O projeto pode estar pausado.')
    dizer(resumo(feitas, total, diferentes))
    return SAIDA.NAO_EXECUTADA
  }
  dizer('=== COMO ESPERADO — chaves do banco ===')
  dizer(resumo(feitas, total, diferentes))
  return SAIDA.COMO_ESPERADO
}
