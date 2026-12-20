/*
 * AS FUNÇÕES DA CONFERÊNCIA DOS TIPOS DO BANCO (change banco-acordado-e-tipos, D3 e D4).
 *
 * Só funções, sem efeito ao ser importado: nenhuma lê disco, ambiente nem rede, e
 * nenhuma roda processo. Quem lê o endereço do projeto, chama a CLI do Supabase e lê o
 * arquivo versionado é o scripts/verificar-tipos-do-banco.mjs. O teste passa a
 * conferir() respostas simuladas, sem rede e sem a CLI (RP-12).
 *
 * TRÊS RESULTADOS (RP-12): NAO VERIFICADO (código 1, com `linhas comparadas: 0` e a
 * linha `causa:`), DIVERGENTE (código 1) e VERIFICADO (código 0). Só o último é verde.
 *
 * A CAUSA, QUANDO A REGERAÇÃO FALHA (D3), se reconhece pela mensagem da ferramenta,
 * nesta ordem: projeto pausado, acesso recusado ou ausente, falha de rede; o resto é
 * "não reconhecida". Rótulo pior, nunca rótulo errado: só entra no reconhecimento
 * trecho que a ferramenta escreve. De onde veio cada um (CLI 2.115.0, 14/12/2026):
 *   - projeto pausado: "Project must be active and healthy", a frase que o briefing
 *     trazia do log do CI. O texto literal da Q4 (a) chegou em 15/12/2026 (execução
 *     47963025309 do CI, colado pelo Gabriel) e casa com este trecho.
 *   - acesso: "Invalid access token", capturado na máquina com um token falso no
 *     ambiente, nas duas formas: recusado pelo formato, pela própria CLI, e recusado
 *     pelo serviço. "Access token not provided" NÃO foi visto rodando (seria preciso
 *     sair do login): o texto foi lido no binário instalado da CLI. "Your account does
 *     not have the necessary privileges" é a recusa do token válido que não alcança o
 *     projeto, medida em 20/12/2026 com o token que só alcança o de teste.
 *   - falha de rede: "TransportError" e, na saída em JSON, o código
 *     "LegacyGenTypesNetworkError", capturados com o proxy do comando apontado para
 *     uma porta fechada e para um nome que não existe.
 * A CLI escreve o erro de dois jeitos: em texto colorido, na saída de erro, e em uma
 * linha de JSON, na saída padrão, quando percebe que quem a roda é um agente de IA. Por
 * isso a mensagem junta as duas saídas, e as sequências de cor saem antes de mostrar.
 *
 * A MENSAGEM DA FERRAMENTA VAI SEMPRE, literal e mascarada, sem as linhas do npm, em
 * até 12 linhas. A frase de autenticação só existe na causa de acesso.
 *
 * A COMPARAÇÃO É POR CONTEÚDO (D4): maior subsequência comum de linhas, e não a posição
 * de cada uma. Uma linha a mais no meio conta 1, e não todas as que desceram. Diferença
 * só de fim de linha não conta. Acima do teto de linhas por lado, o resultado é NAO
 * VERIFICADO, nunca VERIFICADO.
 */

// Os títulos das três saídas. Não mudam: o CI e o README se apoiam neles.
export const TITULO = {
  NAO_VERIFICADO: '=== NAO VERIFICADO — tipos do banco ===',
  DIVERGENTE: '=== DIVERGENTE — tipos do banco ===',
  VERIFICADO: '=== VERIFICADO — tipos do banco ===',
}

export const RESULTADO = {
  NAO_VERIFICADO: 'NAO VERIFICADO',
  DIVERGENTE: 'DIVERGENTE',
  VERIFICADO: 'VERIFICADO',
  GRAVADO: 'GRAVADO',
}

export const SAIDA = { VERIFICADO: 0, DIVERGENTE: 1, NAO_VERIFICADO: 1 }

// As quatro causas da spec, para quando a regeração falha.
export const CAUSA = {
  PROJETO_PAUSADO: 'projeto pausado',
  ACESSO: 'acesso recusado ou ausente',
  FALHA_DE_REDE: 'falha de rede',
  NAO_RECONHECIDA: 'não reconhecida',
}

/*
 * O que impede a conferência sem a ferramenta ter falhado. Também sai na linha `causa:`.
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: a spec só traz as quatro causas de
 * CAUSA, para quando a regeração falha; estes quatro rótulos são próprios do código. Se
 * o Gabriel mandar tirar, sai junto o caso (b) do grupo "além da spec" de
 * tests/barreiras/tipos-do-banco.test.mjs.
 */
export const OUTRA_CAUSA = {
  ENDERECO: 'endereço do projeto ausente ou fora do formato',
  ARQUIVO_AUSENTE: 'arquivo de tipos versionado ausente',
  TIPOS_VAZIOS: 'a ferramenta devolveu tipos vazios',
  ACIMA_DO_TETO: 'tipos acima do teto da comparação',
}

/*
 * O teto de linhas por lado. Em 14/12/2026 o arquivo tem 692 linhas, para 13 tabelas:
 * 5000 é sete vezes isso. A tabela da comparação tem, no pior caso, (teto + 1)² células
 * de 2 bytes: com 5000, cerca de 50 MB e menos de um segundo. Arquivo maior que isso
 * não é aprovado sem comparar: sai NAO VERIFICADO, e aumentar o teto é decisão de quem
 * mantém, numa change.
 */
export const TETO_DE_LINHAS = 5000

export const LINHAS_DA_MENSAGEM = 12
/*
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: cada linha da mensagem da ferramenta
 * sai cortada em LARGURA_DA_MENSAGEM (300 caracteres) e sem os caracteres de controle
 * (semControle); o uso está em naoVerificado. A spec pede a mensagem "literal", e o D3
 * do design.md só limita a 12 linhas. Se o Gabriel mandar tirar, sai junto o caso "uma
 * linha muito longa da ferramenta sai cortada em 300 caracteres" de
 * tests/barreiras/tipos-do-banco.test.mjs, e o caso "os caracteres de controle saem da
 * mensagem da ferramenta, e a tabulação fica", que entrou em 16/12/2026 (change
 * autonomia-dos-agentes); o semControle das linhas da comparação (primeirasDoLado) não é
 * disto.
 */
export const LARGURA_DA_MENSAGEM = 300
export const LINHAS_MOSTRADAS_POR_LADO = 5
export const LARGURA_DA_LINHA = 90

export const ARQUIVO_VERSIONADO = 'src/lib/supabase/tipos.ts'
export const ONDE_LER = 'README.md, seção "Quando o site fica esquisito num domingo"'
export const ONDE_LER_DO_TOKEN = 'README.md, seção "O token da CLI do Supabase"'

const marca = (trecho) => `[MASCARADO · ${trecho.length} caracteres]`

/*
 * Cadeia de conexão, JWT, chave do formato novo e token pessoal do Supabase. O token
 * pessoal pode trazer `oauth_` depois do prefixo (a CLI aceita as duas formas), e por
 * isso o sublinhado entra na classe: sem ele, a marca cobriria só o começo do valor.
 */
const FORMATOS_DE_SEGREDO = [
  /postgres(?:ql)?:\/\/[^\s"']*/gi,
  /eyJ[A-Za-z0-9_-]{10,}(?:\.[A-Za-z0-9_-]+)*/g,
  /sb_(?:secret|publishable)_[A-Za-z0-9_-]{10,}/g,
  /sbp_[A-Za-z0-9_]+/g,
]

// Troca por uma marca, com o número de caracteres, todo trecho com formato de segredo.
export function mascarar(texto) {
  let saida = String(texto ?? '')
  for (const formato of FORMATOS_DE_SEGREDO) saida = saida.replace(formato, marca)
  return saida
}

// As sequências de cor do terminal: ESC, colchete, parâmetros e a letra final.
const SEQUENCIA_DE_COR = new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[ -/]*[@-~]`, 'g')

// As linhas que o npm e o npx escrevem em volta da ferramenta, e que não são dela.
const LINHA_DO_NPM = /^npm (warn|notice|error|http)\b/i

// Tira o que sobrou de caractere de controle de uma linha, menos a tabulação.
const semControle = (linha) =>
  Array.from(linha)
    .filter((letra) => {
      const codigo = letra.codePointAt(0)
      return codigo === 9 || (codigo >= 32 && codigo !== 127)
    })
    .join('')

/*
 * A mensagem da ferramenta, em linhas: sem cor, mascarada, sem linha vazia e sem as
 * linhas do npm. É o que a conferência mostra e é onde ela procura a causa.
 */
export function linhasDaFerramenta(bruto) {
  return mascarar(String(bruto ?? '').replace(SEQUENCIA_DE_COR, ''))
    .split(/\r\n|\r|\n/)
    .map((linha) => linha.trim())
    .filter((linha) => linha !== '' && !LINHA_DO_NPM.test(linha))
}

/*
 * A ordem é a do D3. Cada trecho é reconhecido sem depender de maiúsculas e minúsculas
 * nem do que vem antes ou depois na linha. A origem de cada um está no cabeçalho.
 */
const RECONHECIMENTO = [
  { causa: CAUSA.PROJETO_PAUSADO, trechos: [/project\s+must\s+be\s+active\s+and\s+healthy/i] },
  {
    causa: CAUSA.ACESSO,
    trechos: [
      /invalid\s+access\s+token/i,
      /account\s+does\s+not\s+have\s+the\s+necessary\s+privileges/i,
      // ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: trecho lido no binário da CLI, e
      // não na documentação nem capturado rodando. Se o Gabriel mandar tirar, sai junto
      // o caso (a) do grupo "além da spec" de tests/barreiras/tipos-do-banco.test.mjs.
      /access\s+token\s+not\s+provided/i,
    ],
  },
  { causa: CAUSA.FALHA_DE_REDE, trechos: [/TransportError/i, /LegacyGenTypesNetworkError/i] },
]

// A causa da falha da regeração, pela mensagem da ferramenta. Uma das quatro de CAUSA.
export function classificarCausa(mensagem) {
  const texto = linhasDaFerramenta(mensagem).join('\n')
  for (const { causa, trechos } of RECONHECIMENTO) {
    if (trechos.some((trecho) => trecho.test(texto))) return causa
  }
  return CAUSA.NAO_RECONHECIDA
}

/*
 * Fim de linha não é diferença de esquema: o Windows grava CRLF, o CI grava LF, e sem
 * esta normalização o passo falharia em uma das duas máquinas sempre.
 */
export const normalizar = (texto) =>
  String(texto ?? '')
    .replace(/\r\n/g, '\n')
    .trimEnd()

const emLinhas = (texto) => (texto === '' ? [] : texto.split('\n'))

/*
 * A maior subsequência comum de dois trechos, numa tabela em memória, e a caminhada do
 * começo ao fim que separa o que só um lado tem. Devolve as posições, contadas do zero.
 */
function soDeCadaLado(banco, arquivo) {
  let inicio = 0
  while (inicio < banco.length && inicio < arquivo.length && banco[inicio] === arquivo[inicio]) {
    inicio += 1
  }
  let fimDoBanco = banco.length
  let fimDoArquivo = arquivo.length
  while (
    fimDoBanco > inicio &&
    fimDoArquivo > inicio &&
    banco[fimDoBanco - 1] === arquivo[fimDoArquivo - 1]
  ) {
    fimDoBanco -= 1
    fimDoArquivo -= 1
  }
  const n = fimDoBanco - inicio
  const m = fimDoArquivo - inicio
  const largura = m + 1
  // Cada célula guarda um comprimento de até min(n, m): 2 bytes bastam até 65 535.
  const Celulas = Math.min(n, m) < 65536 ? Uint16Array : Uint32Array
  const tabela = new Celulas((n + 1) * largura)
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      tabela[i * largura + j] =
        banco[inicio + i] === arquivo[inicio + j]
          ? tabela[(i + 1) * largura + j + 1] + 1
          : Math.max(tabela[(i + 1) * largura + j], tabela[i * largura + j + 1])
    }
  }
  const soNoBanco = []
  const soNoArquivo = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (banco[inicio + i] === arquivo[inicio + j]) {
      i += 1
      j += 1
    } else if (tabela[(i + 1) * largura + j] >= tabela[i * largura + j + 1]) {
      soNoBanco.push(inicio + i)
      i += 1
    } else {
      soNoArquivo.push(inicio + j)
      j += 1
    }
  }
  for (; i < n; i += 1) soNoBanco.push(inicio + i)
  for (; j < m; j += 1) soNoArquivo.push(inicio + j)
  return { soNoBanco, soNoArquivo }
}

/*
 * Compara o regerado com o versionado pelo conteúdo. Devolve quantas linhas cada lado
 * tem, `comparadas` (o maior dos dois lados; 0 acima do teto), `acimaDoTeto`, e as
 * linhas que só um lado tem, cada uma como { numero, texto }, com o número da linha no
 * seu lado, contado do 1. Acima do teto nada é comparado, e as duas listas vêm vazias.
 */
export function compararPorConteudo(regerado, versionado, teto = TETO_DE_LINHAS) {
  const banco = emLinhas(normalizar(regerado))
  const arquivo = emLinhas(normalizar(versionado))
  const medida = {
    linhasDoBanco: banco.length,
    linhasDoVersionado: arquivo.length,
    comparadas: Math.max(banco.length, arquivo.length),
    acimaDoTeto: false,
    soNoBanco: [],
    soNoVersionado: [],
  }
  if (banco.length > teto || arquivo.length > teto) {
    return { ...medida, comparadas: 0, acimaDoTeto: true }
  }
  const { soNoBanco, soNoArquivo } = soDeCadaLado(banco, arquivo)
  return {
    ...medida,
    soNoBanco: soNoBanco.map((posicao) => ({ numero: posicao + 1, texto: banco[posicao] })),
    soNoVersionado: soNoArquivo.map((posicao) => ({
      numero: posicao + 1,
      texto: arquivo[posicao],
    })),
  }
}

// O que cada causa manda fazer (tabela do D3). Autenticação e login, só na de acesso.
const O_QUE_FAZER = {
  [CAUSA.PROJETO_PAUSADO]: [
    'O que fazer: o projeto do Supabase está pausado. Retome-o no painel do Supabase e',
    'rode de novo. Não refaça o login: ele não retoma um projeto pausado.',
    `Passo a passo: ${ONDE_LER}.`,
  ],
  [CAUSA.ACESSO]: [
    'O que fazer: falta autenticação, ou ela foi recusada.',
    'Na máquina dos agentes: o token da CLI só alcança o projeto de teste, e esta conferência',
    'lê o de produção. Ali, a recusa é o esperado. Não entre com a conta inteira.',
    `Para conferir a produção: ${ONDE_LER_DO_TOKEN}.`,
    'No CI: confira o segredo SUPABASE_ACCESS_TOKEN do ambiente segredos-da-main.',
  ],
  [CAUSA.FALHA_DE_REDE]: [
    'O que fazer: a ferramenta não alcançou o serviço do Supabase. Confira a conexão e',
    'rode de novo.',
  ],
  [CAUSA.NAO_RECONHECIDA]: [
    'O que fazer: a conferência não reconheceu a causa. Leia a mensagem da ferramenta,',
    'logo acima, e decida por ela.',
  ],
  [OUTRA_CAUSA.ENDERECO]: [
    'O que fazer: na máquina, confira a linha do endereço no .env; no CI, a variável de',
    'mesmo nome do repositório.',
  ],
  [OUTRA_CAUSA.ARQUIVO_AUSENTE]: [
    'O que fazer: rode `npm run banco:tipos`, confira o arquivo e versione o resultado.',
  ],
  [OUTRA_CAUSA.TIPOS_VAZIOS]: [
    'O que fazer: rode de novo. Se repetir, avise quem mantém: sem tipos regerados não',
    'há o que comparar.',
  ],
  [OUTRA_CAUSA.ACIMA_DO_TETO]: [
    'O que fazer: o arquivo de tipos passou do teto da comparação. Aumentar o teto',
    '(TETO_DE_LINHAS, em scripts/verificar-tipos-do-banco/funcoes.mjs) é decisão de quem',
    'mantém, numa change.',
  ],
}

// Toda linha que sai passa pelo mascaramento, e não só as da ferramenta.
const fechar = (resultado) => ({
  ...resultado,
  saida: resultado.saida.map(mascarar),
  erro: resultado.erro.map(mascarar),
})

/*
 * O resultado NAO VERIFICADO: `linhas comparadas: 0`, a causa, o motivo (linhas
 * prontas), a mensagem da ferramenta quando houve uma chamada que falhou (`mensagem`
 * diferente de null: até 12 linhas, mascaradas) e o que fazer. Sai com código 1.
 */
export function naoVerificado({ causa, motivo, mensagem = null }) {
  const erro = ['', TITULO.NAO_VERIFICADO, '', '  linhas comparadas: 0', `  causa: ${causa}`, '']
  motivo.forEach((linha) => erro.push(`  ${linha}`))
  erro.push('')
  if (mensagem !== null) {
    const linhas = linhasDaFerramenta(mensagem)
    erro.push('  Mensagem da ferramenta, literal, com segredo mascarado:')
    if (linhas.length === 0) erro.push('    (a ferramenta não escreveu nenhuma mensagem)')
    // ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: o semControle e o corte em
    // LARGURA_DA_MENSAGEM logo abaixo; ver LARGURA_DA_MENSAGEM. Saem junto com o caso
    // marcado lá, se o Gabriel mandar tirar.
    linhas
      .slice(0, LINHAS_DA_MENSAGEM)
      .forEach((linha) => erro.push(`    ${semControle(linha).slice(0, LARGURA_DA_MENSAGEM)}`))
    if (linhas.length > LINHAS_DA_MENSAGEM) {
      erro.push(`    (e mais ${linhas.length - LINHAS_DA_MENSAGEM} linha(s), não mostradas)`)
    }
    erro.push('')
  }
  erro.push('  Nada foi comparado, então NADA foi provado sobre os tipos.')
  const orientacao = O_QUE_FAZER[causa] ?? []
  orientacao.forEach((linha) => erro.push(`  ${linha}`))
  erro.push('')
  return fechar({
    resultado: RESULTADO.NAO_VERIFICADO,
    codigo: SAIDA.NAO_VERIFICADO,
    causa,
    comparadas: 0,
    soNoBanco: 0,
    soNoVersionado: 0,
    saida: [],
    erro,
  })
}

// O NAO VERIFICADO de quando o endereço do projeto não chega: nenhuma chamada é feita.
export function semEndereco(nomeDaVariavel) {
  return naoVerificado({
    causa: OUTRA_CAUSA.ENDERECO,
    motivo: [
      `A ${nomeDaVariavel} não chegou no formato https://<ref>.supabase.co, nem pelo`,
      'ambiente nem pelo .env, então não dá para saber de qual projeto regerar.',
    ],
  })
}

// As primeiras linhas que só um lado tem, com o número da linha naquele lado.
function primeirasDoLado(titulo, onde, linhas) {
  if (linhas.length === 0) return [`  ${titulo}: nenhuma linha.`]
  const mostradas = linhas.slice(0, LINHAS_MOSTRADAS_POR_LADO)
  return [
    `  ${titulo} (${mostradas.length} de ${linhas.length}; o número é o da linha ${onde}):`,
    ...mostradas.map(({ numero, texto }) => {
      const cortada = semControle(texto).trim().slice(0, LARGURA_DA_LINHA)
      return `    linha ${numero}: ${cortada === '' ? '(linha em branco)' : cortada}`
    }),
  ]
}

/*
 * A conferência inteira, sem ler nem rodar nada. Recebe o identificador do projeto, o
 * que a regeração devolveu ({ falhou, texto }: os tipos, quando deu certo, ou a
 * mensagem da ferramenta, quando falhou) e o texto do arquivo versionado (null quando
 * ele não existe). Devolve { resultado, codigo, causa, comparadas, soNoBanco,
 * soNoVersionado, saida, erro }: `soNoBanco` e `soNoVersionado` são contagens, e
 * `saida` e `erro` são as linhas da saída padrão e da saída de erro, nessa ordem.
 */
export function conferir({
  ref,
  regeracao,
  versionado,
  arquivo = ARQUIVO_VERSIONADO,
  teto = TETO_DE_LINHAS,
}) {
  if (regeracao.falhou) {
    return naoVerificado({
      causa: classificarCausa(regeracao.texto),
      motivo: [`Não foi possível regerar os tipos do projeto ${ref}.`],
      mensagem: regeracao.texto ?? '',
    })
  }
  if (versionado === null || versionado === undefined) {
    return naoVerificado({
      causa: OUTRA_CAUSA.ARQUIVO_AUSENTE,
      motivo: [`O arquivo ${arquivo} não existe.`],
    })
  }
  // Saída vazia da ferramenta compararia "nada com nada" e daria verde (RP-12).
  if (normalizar(regeracao.texto) === '') {
    return naoVerificado({
      causa: OUTRA_CAUSA.TIPOS_VAZIOS,
      motivo: [`A ferramenta terminou sem erro e devolveu tipos vazios para o projeto ${ref}.`],
    })
  }
  const medida = compararPorConteudo(regeracao.texto, versionado, teto)
  if (medida.acimaDoTeto) {
    return naoVerificado({
      causa: OUTRA_CAUSA.ACIMA_DO_TETO,
      motivo: [
        `O regerado tem ${medida.linhasDoBanco} linha(s) e o versionado tem ` +
          `${medida.linhasDoVersionado}.`,
        `A comparação por conteúdo vai até ${teto} linha(s) por lado.`,
      ],
    })
  }

  const saida = [
    '',
    `Tipos do banco — projeto ${ref}`,
    '',
    `  regerado agora: ${medida.linhasDoBanco} linha(s)`,
    `  versionado:     ${medida.linhasDoVersionado} linha(s)`,
    '',
    `  linhas comparadas: ${medida.comparadas}`,
  ]
  const contagens = {
    causa: null,
    comparadas: medida.comparadas,
    soNoBanco: medida.soNoBanco.length,
    soNoVersionado: medida.soNoVersionado.length,
  }

  if (contagens.soNoBanco > 0 || contagens.soNoVersionado > 0) {
    const erro = [
      '',
      TITULO.DIVERGENTE,
      '',
      `  só o banco tem:      ${contagens.soNoBanco} linha(s)`,
      `  só o versionado tem: ${contagens.soNoVersionado} linha(s)`,
      '',
      ...primeirasDoLado('Só o banco tem', 'no regerado', medida.soNoBanco),
      '',
      ...primeirasDoLado('Só o versionado tem', 'no arquivo versionado', medida.soNoVersionado),
      '',
      '  Ou o esquema do banco mudou, ou a plataforma mudou o que gera sem o esquema mudar,',
      '  ou alguém editou o arquivo à mão. Rode `npm run banco:tipos`, confira o diff e',
      '  versione o resultado.',
      '',
    ]
    return fechar({
      resultado: RESULTADO.DIVERGENTE,
      codigo: SAIDA.DIVERGENTE,
      ...contagens,
      saida,
      erro,
    })
  }

  saida.push(
    '',
    TITULO.VERIFICADO,
    '',
    `  ${medida.linhasDoVersionado} linha(s) conferidas, identicas ao esquema do projeto ${ref}.`,
    ''
  )
  return fechar({
    resultado: RESULTADO.VERIFICADO,
    codigo: SAIDA.VERIFICADO,
    ...contagens,
    saida,
    erro: [],
  })
}

/*
 * A gravação dos tipos (`npm run banco:tipos`). Só chama `escrever` quando a regeração deu
 * certo e o texto tem a cara dos tipos: com falha, o arquivo versionado fica como estava.
 */
export function gravar({ ref, regeracao, escrever, arquivo = ARQUIVO_VERSIONADO }) {
  const intacto = `O arquivo ${arquivo} não foi alterado.`
  if (regeracao.falhou) {
    return naoVerificado({
      causa: classificarCausa(regeracao.texto),
      motivo: [`Não foi possível regerar os tipos do projeto ${ref}.`, intacto],
      mensagem: regeracao.texto ?? '',
    })
  }
  if (!/^export type Database\b/m.test(regeracao.texto ?? '')) {
    return naoVerificado({
      causa: OUTRA_CAUSA.TIPOS_VAZIOS,
      motivo: [`A ferramenta não devolveu os tipos do projeto ${ref}.`, intacto],
    })
  }
  escrever(regeracao.texto)
  const linhas = emLinhas(normalizar(regeracao.texto)).length
  return fechar({
    resultado: RESULTADO.GRAVADO,
    codigo: SAIDA.VERIFICADO,
    causa: null,
    saida: [`Tipos do banco — projeto ${ref}: ${linhas} linha(s) gravadas em ${arquivo}.`],
    erro: [],
  })
}
