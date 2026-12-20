/*
 * AS FUNÇÕES DA ROTINA QUE MANTÉM O BANCO ACORDADO (change banco-acordado-e-tipos, D5).
 *
 * Só funções, sem efeito ao ser importado: nenhuma lê disco, ambiente nem rede. Quem lê
 * o ambiente e o `.env`, e quem entrega o `fetch` do Node, é o
 * scripts/manter-banco-acordado.mjs. A função de leitura chega por parâmetro, com a
 * assinatura do `fetch` (endereço e opções), e o teste
 * (tests/barreiras/banco-acordado.test.mjs) passa uma falsa para cada falha (RP-12).
 *
 * O QUE CADA LEITURA PEDE, e nada além disso: um `GET` na tabela `faq`, só a coluna
 * `id`, no máximo 1 linha. A `faq` também guarda `autor_id`, o identificador da conta
 * que escreveu (LB-30): por isso a coluna é uma só, e é o `id` da linha. Nenhum outro
 * método, nenhuma outra tabela, nenhuma outra coluna. O pedido não segue
 * redirecionamento, para a chave não ir a outro endereço, e o endereço do pedido é
 * montado aqui, a partir do identificador já conferido, e nunca do texto que chegou. A
 * chave vai só no cabeçalho `apikey`, nunca no endereço nem em `Authorization`: assim o
 * pedido serve à chave antiga e à do formato novo, que não é um JWT.
 *
 * NUNCA IMPRIME A CHAVE NEM O QUE O BANCO RESPONDEU: de cada leitura sai o código da
 * resposta e a contagem de linhas. O corpo de uma resposta que não é 200 nem é lido. A
 * mensagem do erro de interpretar o corpo nunca sai, porque ela cita um trecho dele. E
 * toda linha impressa, sem exceção, passa por mascarar().
 *
 * TRÊS RESULTADOS, TRÊS CÓDIGOS DE SAÍDA (RP-12): EXECUTADA (0), só com as 3 leituras
 * em sucesso, mesmo com zero linhas; FALHOU (1), com a causa de cada leitura; NAO
 * EXECUTADA (2), quando o endereço ou a chave não chegam em forma de uso, sem nenhum
 * pedido feito. As três dizem quantas leituras fizeram e quantas tiveram sucesso.
 *
 * O PROJETO PAUSADO. A base de conhecimento do Supabase diz que a plataforma responde
 * 540 ("project paused") ao pedido feito a um projeto pausado: "HTTP status codes",
 * https://supabase.com/docs/guides/troubleshooting/http-status-codes, lida em
 * 14/12/2026. Não foi visto de verdade: ninguém pausou a produção para ver. Por isso a
 * causa continua "resposta inesperada", com o código, e a linha só acrescenta o que a
 * documentação diz. E toda falha, com qualquer causa, lembra que o projeto pode estar
 * pausado e aponta o README.
 */

import { valorDoArquivo } from '../arquivo-de-variaveis/funcoes.mjs'

// Os dois nomes fixos, no ambiente do processo e no `.env`.
export const NOME_DO_ENDERECO = 'NEXT_PUBLIC_SUPABASE_URL'
export const NOME_DA_CHAVE = 'NEXT_PUBLIC_SUPABASE_ANON_KEY'

export const TABELA = 'faq'
export const COLUNA = 'id'
export const LEITURAS_POR_EXECUCAO = 3
export const TEMPO_LIMITE_MS = 20_000

export const SAIDA = { EXECUTADA: 0, FALHOU: 1, NAO_EXECUTADA: 2 }

export const CAUSA = {
  CHAVE_RECUSADA: 'chave recusada',
  FALHA_DE_REDE: 'falha de rede',
  TEMPO_ESGOTADO: 'tempo esgotado',
  RESPOSTA_INESPERADA: 'resposta inesperada',
}

// O código que a documentação do Supabase dá para o projeto pausado (fonte no cabeçalho).
export const CODIGO_DE_PROJETO_PAUSADO = 540

export const ONDE_LER = 'README.md, seção "Quando o site fica esquisito num domingo"'

// O único formato de endereço aceito, o mesmo da conferência dos tipos do banco.
/*
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: o formato aceita uma barra no fim (o
 * `\/?$`), e o D5 do design.md diz "só `https://<identificador>.supabase.co`". O pedido
 * não usa o texto recebido: é montado a partir do identificador (montarPedido), e sai
 * igual com ou sem a barra. Se o Gabriel mandar tirar, sai junto o caso "o endereço com
 * uma barra no fim é aceito, e o pedido sai igual" de tests/barreiras/banco-acordado.test.mjs.
 */
const FORMATO_DO_ENDERECO = /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/

/*
 * O que cabe num cabeçalho de pedido sem o Node recusar: ASCII visível e espaço.
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: a spec não pede conferir a chave antes
 * do pedido. Com isto, a chave que não cabe num cabeçalho sai como NAO EXECUTADA, sem
 * nenhum pedido (o uso está em faltasAntesDoPedido). Se o Gabriel mandar tirar, sai
 * junto o grupo "ALÉM DA SPEC: a chave com caractere que não cabe num cabeçalho" de
 * tests/barreiras/banco-acordado.test.mjs.
 */
const CHAVE_QUE_CABE_NUM_PEDIDO = /^[\x20-\x7e]+$/

const marca = (trecho) => `[MASCARADO · ${trecho.length} caracteres]`

// Cadeia de conexão, JWT, chave do formato novo e token pessoal do Supabase, que pode ter
// sublinhado depois do prefixo.
const FORMATOS_DE_SEGREDO = [
  /postgres(?:ql)?:\/\/[^\s"']*/gi,
  /eyJ[A-Za-z0-9_-]{10,}(?:\.[A-Za-z0-9_-]+)*/g,
  /sb_(?:secret|publishable)_[A-Za-z0-9_-]{10,}/g,
  /sbp_[A-Za-z0-9_]+/g,
]

/*
 * Troca por uma marca, com o número de caracteres, a própria chave, onde ela aparecer
 * letra por letra, e todo trecho com formato de segredo. Nunca devolve o trecho.
 */
export function mascarar(texto, chave = '') {
  let saida = String(texto ?? '')
  if (chave !== '') saida = saida.split(chave).join(marca(chave))
  for (const formato of FORMATOS_DE_SEGREDO) saida = saida.replace(formato, marca)
  return saida
}

const umaLinha = (texto, limite = 160) => {
  const junto = String(texto ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  return junto.length > limite ? `${junto.slice(0, limite)}…` : junto
}

/*
 * O valor da linha `NOME=valor` do texto do `.env`, pelo leitor único (LB-21), sem usar
 * nenhuma outra linha. Devolve '' quando a linha não existe, e também quando o leitor
 * recusa (linha repetida, valor com $): a recusa, quem a diz é o script, que chama o
 * leitor e passa a falta a executar(), em `faltasDoArquivo`.
 */
export function valorDaLinha(textoDoEnv, nome) {
  return valorDoArquivo({ textoDoEnv, nome }).valor ?? ''
}

// O identificador do projeto, ou null quando o endereço não está no formato aceito.
export function identificadorDoProjeto(endereco) {
  return FORMATO_DO_ENDERECO.exec(String(endereco ?? ''))?.[1] ?? null
}

/*
 * O pedido de uma leitura: o endereço, montado a partir do identificador, e as opções
 * do `fetch`. `redirect: 'manual'` devolve a resposta de redirecionamento como ela
 * veio, sem segui-la: sai como resposta inesperada, com o código.
 */
export function montarPedido(identificador, chave, tempoLimiteMs = TEMPO_LIMITE_MS) {
  return {
    endereco: `https://${identificador}.supabase.co/rest/v1/${TABELA}?select=${COLUNA}&limit=1`,
    opcoes: {
      method: 'GET',
      headers: { apikey: chave, Accept: 'application/json' },
      redirect: 'manual',
      signal: AbortSignal.timeout(tempoLimiteMs),
    },
  }
}

// O `fetch` do Node diz o tempo esgotado pelo nome do erro ou pelo código da causa.
function ehTempoEsgotado(erro) {
  const codigo = String(erro?.cause?.code ?? erro?.code ?? '')
  return erro?.name === 'TimeoutError' || /TIMEOUT|TIMEDOUT/.test(codigo)
}

// O corpo de uma resposta que não é 200 não interessa: só o código. Não é lido.
async function descartarCorpo(resposta) {
  try {
    await resposta?.body?.cancel()
  } catch {
    /* Nada a fazer: a leitura já é uma falha, e o código dela já foi lido. */
  }
}

/*
 * Uma leitura. Devolve { sucesso, codigo, linhas, causa, detalhe }: `codigo` é null
 * quando não houve resposta, `linhas` é null quando a lista não foi lida, e `detalhe`
 * nunca traz o corpo. Sucesso é resposta 200 com uma lista de 0 ou 1 item.
 */
export async function fazerLeitura({ ler, identificador, chave, tempoLimiteMs }) {
  const falha = (causa, codigo, extra = {}) => ({
    sucesso: false,
    codigo,
    linhas: null,
    causa,
    detalhe: '',
    ...extra,
  })
  const { endereco, opcoes } = montarPedido(identificador, chave, tempoLimiteMs)
  let codigo = null
  let texto
  try {
    const resposta = await ler(endereco, opcoes)
    codigo = Number.isInteger(resposta?.status) ? resposta.status : null
    if (codigo !== 200) {
      await descartarCorpo(resposta)
      if (codigo === 401 || codigo === 403) return falha(CAUSA.CHAVE_RECUSADA, codigo)
      const detalhe =
        codigo === CODIGO_DE_PROJETO_PAUSADO
          ? `pela documentação do Supabase, ${CODIGO_DE_PROJETO_PAUSADO} é projeto pausado`
          : ''
      return falha(CAUSA.RESPOSTA_INESPERADA, codigo, { detalhe })
    }
    texto = await resposta.text()
  } catch (erro) {
    if (ehTempoEsgotado(erro)) return falha(CAUSA.TEMPO_ESGOTADO, codigo)
    const mensagem = erro?.cause?.message ?? erro?.message ?? 'erro sem mensagem'
    return falha(CAUSA.FALHA_DE_REDE, codigo, { detalhe: umaLinha(mascarar(mensagem, chave)) })
  }
  // O erro do JSON.parse cita um trecho do corpo: é descartado, e nunca impresso.
  let lista
  try {
    lista = JSON.parse(texto)
  } catch {
    lista = undefined
  }
  if (!Array.isArray(lista)) {
    return falha(CAUSA.RESPOSTA_INESPERADA, codigo, { detalhe: 'o conteúdo não é uma lista' })
  }
  if (lista.length > 1) {
    return falha(CAUSA.RESPOSTA_INESPERADA, codigo, {
      linhas: lista.length,
      detalhe: 'a lista veio com mais de 1 item, e o pedido limita a 1',
    })
  }
  return { sucesso: true, codigo, linhas: lista.length, causa: null, detalhe: '' }
}

// A linha de uma leitura: o código da resposta, a contagem de linhas e, na falha, a causa.
export function descreverLeitura(resultado, numero, total = LEITURAS_POR_EXECUCAO) {
  const resposta = resultado.codigo === null ? 'sem resposta' : `resposta ${resultado.codigo}`
  const linhas = resultado.linhas ?? 'não lidas'
  const base = `leitura ${numero} de ${total}: ${resposta} · linhas: ${linhas}`
  if (resultado.sucesso) return base
  return `${base} · causa: ${resultado.causa}${resultado.detalhe ? ` · ${resultado.detalhe}` : ''}`
}

export const montarResumo = (leituras, comSucesso) =>
  `leituras: ${leituras} · com sucesso: ${comSucesso}`

/*
 * O que impede a rotina de fazer qualquer pedido, em linhas prontas para imprimir. O
 * valor que chegou nunca é impresso: um endereço fora do formato pode ser outra coisa
 * colada no lugar errado.
 */
function faltasAntesDoPedido(endereco, chave) {
  const faltas = []
  if (endereco === '') {
    faltas.push(`O endereço do banco (${NOME_DO_ENDERECO}) não chegou.`)
  } else if (identificadorDoProjeto(endereco) === null) {
    faltas.push(
      `O endereço do banco (${NOME_DO_ENDERECO}) não está no formato esperado,`,
      'que é só https://<identificador>.supabase.co.'
    )
  }
  if (chave === '') {
    faltas.push(`A chave pública do banco (${NOME_DA_CHAVE}) não chegou.`)
  } else if (!CHAVE_QUE_CABE_NUM_PEDIDO.test(chave)) {
    // ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: ver CHAVE_QUE_CABE_NUM_PEDIDO; sai
    // junto com o grupo marcado do teste, se o Gabriel mandar tirar.
    faltas.push(
      `A chave pública do banco (${NOME_DA_CHAVE}) tem caractere que não cabe num pedido:`,
      'quebra de linha, caractere de controle ou letra acentuada.'
    )
  }
  return faltas
}

/*
 * A rotina inteira. Recebe o endereço e a chave como chegaram, a função de leitura e a
 * função que imprime. Faz as 3 leituras, uma depois da outra, mesmo que uma falhe, e
 * devolve o código de saída. A última linha impressa é sempre a dos contadores.
 * `faltasDoArquivo` são as recusas do leitor do `.env` (LB-21, Q2 (c)): com alguma, nenhum
 * pedido é feito.
 */
export async function executar({
  endereco,
  chave,
  ler,
  imprimir,
  tempoLimiteMs,
  faltasDoArquivo = [],
}) {
  const destino = String(endereco ?? '').trim()
  const segredo = String(chave ?? '').trim()
  const dizer = (linha) => imprimir(mascarar(linha, segredo))
  const total = LEITURAS_POR_EXECUCAO

  dizer('')
  dizer(
    `Rotina do banco — ${total} leituras, cada uma de 1 linha da tabela ${TABELA}, ` +
      `só a coluna ${COLUNA}`
  )
  dizer('')

  const faltas =
    faltasDoArquivo.length > 0 ? faltasDoArquivo : faltasAntesDoPedido(destino, segredo)
  if (faltas.length > 0) {
    dizer('=== NAO EXECUTADA — rotina do banco ===')
    faltas.forEach((falta) => dizer(`  ${falta}`))
    dizer('  Nenhum pedido foi feito ao banco: a rotina NÃO o manteve em uso.')
    dizer(`  No GitHub, o endereço é a variável ${NOME_DO_ENDERECO} do repositório, e a chave`)
    dizer(`  é o segredo ${NOME_DA_CHAVE} do ambiente chave-publica-da-main.`)
    dizer('  Na máquina, são as duas linhas de mesmo nome no .env.')
    dizer(`  Passo a passo: ${ONDE_LER}.`)
    dizer(`  ${montarResumo(0, 0)}`)
    return SAIDA.NAO_EXECUTADA
  }

  const identificador = identificadorDoProjeto(destino)
  let comSucesso = 0
  for (let numero = 1; numero <= total; numero++) {
    const resultado = await fazerLeitura({ ler, identificador, chave: segredo, tempoLimiteMs })
    if (resultado.sucesso) comSucesso += 1
    dizer(`  ${descreverLeitura(resultado, numero, total)}`)
  }
  dizer('')

  if (comSucesso < total) {
    dizer('=== FALHOU — rotina do banco ===')
    dizer(
      `  O banco não respondeu como esperado em ${total - comSucesso} de ${total} leituras; ` +
        'a causa de cada uma está acima.'
    )
    dizer('  O projeto do Supabase pode estar pausado: o plano gratuito pausa o projeto que')
    dizer('  fica sem uso, e ele só volta quando alguém o retoma no painel.')
    dizer(`  O que fazer: ${ONDE_LER}.`)
    dizer(`  ${montarResumo(total, comSucesso)}`)
    return SAIDA.FALHOU
  }

  dizer('=== EXECUTADA — rotina do banco ===')
  dizer(`  O banco respondeu às ${total} leituras. Nada foi escrito.`)
  dizer(`  ${montarResumo(total, comSucesso)}`)
  return SAIDA.EXECUTADA
}
