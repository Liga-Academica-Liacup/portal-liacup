/*
 * @vitest-environment node
 *
 * O teste da rotina que mantém o banco acordado (change banco-acordado-e-tipos, D5,
 * tarefa 3.2).
 *
 * Confere as funções de scripts/manter-banco-acordado/funcoes.mjs com uma função de
 * leitura FALSA no lugar do `fetch`: nenhum caso faz rede, nenhum lê o .env, e o
 * projeto do endereço dos casos não existe. Cada causa de falha é vista vermelha com a
 * resposta simulada dela, e a resposta boa é vista verde (RP-12).
 *
 * TODA EXECUÇÃO SIMULADA PASSA PELAS MESMAS CONFERÊNCIAS, dentro de rodar(): um
 * resultado só, o código de saída que é o dele, a última linha com os contadores, e o
 * número de leituras dito igual ao número de pedidos que a leitura falsa recebeu.
 * Verde, só com 3 pedidos e 3 sucessos. No fim, duas varreduras conferem todo pedido
 * feito e toda linha impressa em todos os casos, e dizem quantos foram.
 *
 * TRÊS CASOS RODAM PROCESSO, sempre com um ambiente explícito de dois valores falsos,
 * nenhum vazio, para o script não ler o .env: endereço VAZIO não serviria, porque na
 * máquina o script buscaria o do .env, que é o de produção. O primeiro, o do script de
 * verdade, usa o endereço fora do formato, e o `fetch` do processo só conta e recusa: a
 * conta é 0. Os outros dois, do grupo do erro não previsto (além da spec), usam o
 * endereço de um projeto que não existe, no formato, com um `fetch` falso que nunca sai
 * da máquina e conta os pedidos.
 *
 * NENHUMA CHAVE FALSA ESTÁ ESCRITA INTEIRA AQUI: cada uma é montada na hora, com o
 * prefixo partido em pedaços, para a busca de segredo antes do envio não achar este
 * arquivo.
 *
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: os dois grupos marcados assim conferem
 * comportamentos que o código tem e a spec não pede (a chave com caractere que não cabe
 * num cabeçalho, e o ramo do erro não previsto no fim de scripts/manter-banco-acordado.mjs).
 * Se o Gabriel mandar tirar um deles do código, o grupo dele sai junto.
 *
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026 (Q7 (c), 15/12/2026): o endereço com uma
 * barra no fim aceito, onde o D5 diz só `https://<identificador>.supabase.co`. Dois casos
 * o exercitam, marcados junto deles; se o Gabriel mandar tirar, saem ou mudam junto.
 */
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { OUTROS_ARQUIVOS, valorDoArquivo } from '../../scripts/arquivo-de-variaveis/funcoes.mjs'
import {
  COLUNA,
  executar,
  fazerLeitura,
  identificadorDoProjeto,
  LEITURAS_POR_EXECUCAO,
  mascarar,
  montarPedido,
  NOME_DA_CHAVE,
  NOME_DO_ENDERECO,
  ONDE_LER,
  SAIDA,
  TABELA,
  TEMPO_LIMITE_MS,
  valorDaLinha,
} from '../../scripts/manter-banco-acordado/funcoes.mjs'

let casos = 0
let casosAlemDaSpec = 0
const caso = (nome, corpo) =>
  it(nome, async () => {
    await corpo()
    casos++
  })
const casoAlemDaSpec = (nome, corpo) =>
  caso(`[além da spec, aceito pelo Gabriel na Q9 (a), 15/12/2026] ${nome}`, async () => {
    await corpo()
    casosAlemDaSpec++
  })

const junto = (...pedacos) => pedacos.join('')

// Os dois nomes fixos, escritos aqui para conferir os do módulo e os do fluxo agendado.
const NOME_ENDERECO = 'NEXT_PUBLIC_SUPABASE_URL'
const NOME_CHAVE = 'NEXT_PUBLIC_SUPABASE_ANON_KEY'

// Um projeto que não existe, no formato do identificador: 20 letras minúsculas e números.
const IDENTIFICADOR = 'abcdefghij0123456789'
const ENDERECO = `https://${IDENTIFICADOR}.supabase.co`
const PEDIDO_ESPERADO = `${ENDERECO}/rest/v1/faq?select=id&limit=1`

// No formato da chave pública de hoje, em três partes, montada na hora.
const CHAVE_EM_JWT = junto(
  'ey',
  'Jh',
  'bGci',
  'T'.repeat(28),
  '.',
  'ey',
  'Jp',
  'c3Mi',
  'U'.repeat(60),
  '.',
  'V'.repeat(43)
)
// Sem formato de segredo nenhum: só o mascaramento letra por letra a esconde.
const METADE_1 = junto('k7Qm2Xv9', 'Rt4Lp8Zs')
const METADE_2 = junto('3Wd6Nf1H', 'b5Jc0Gy2')
const CHAVE_SEM_FORMATO = METADE_1 + METADE_2

// O texto que os corpos simulados trazem: não pode aparecer em linha nenhuma.
const MARCADOR_DO_CORPO = 'CONTEUDO-RECEBIDO-QUE-NAO-PODE-SAIR'
const COM_CARA_DE_JWT = new RegExp(junto('ey', 'J', '[A-Za-z0-9_-]{10,}'))

const SECAO_DO_README = 'Quando o site fica esquisito num domingo'
const CODIGO_DO_RESULTADO = { EXECUTADA: 0, FALHOU: 1, 'NAO EXECUTADA': 2 }

// Todo pedido que qualquer leitura falsa recebeu e toda execução conferida, para as varreduras.
const todosOsPedidos = []
const todasAsExecucoes = []
let execucoesDoScript = 0

// A chave inteira e as duas metades: nenhuma pode aparecer numa linha impressa.
function trechosDa(chave) {
  const limpa = String(chave ?? '').trim()
  if (limpa === '') return []
  if (limpa.length < 16) return [limpa]
  const meio = Math.floor(limpa.length / 2)
  return [limpa, limpa.slice(0, meio), limpa.slice(meio)]
}

function conferirLinhas(linhas, chave) {
  for (const linha of linhas) {
    expect(typeof linha).toBe('string')
    for (const trecho of trechosDa(chave)) expect(linha).not.toContain(trecho)
    expect(linha).not.toContain(MARCADOR_DO_CORPO)
    expect(linha).not.toMatch(COM_CARA_DE_JWT)
  }
}

/*
 * O que a spec manda cada leitura pedir, e nada além: leitura (GET, sem corpo), uma
 * coluna só (id), no máximo uma linha, da faq, sem seguir redirecionamento, com a
 * chave em cabeçalho e nunca no endereço. Os cabeçalhos são só dois: um terceiro, como o
 * que troca o esquema lido, mudaria o que a leitura traz sem mudar o endereço. A chave vai
 * só no `apikey`, e nunca em `Authorization`, para servir à chave antiga e à do formato
 * novo, que não é um JWT (change papeis-da-diretoria-no-banco, D2).
 */
function conferirPedido({ endereco, opcoes, chave }) {
  const url = new URL(endereco)
  expect([url.protocol, url.hostname, url.port, url.username, url.password, url.hash]).toEqual([
    'https:',
    `${IDENTIFICADOR}.supabase.co`,
    '',
    '',
    '',
    '',
  ])
  expect(url.pathname).toBe('/rest/v1/faq')
  expect([...url.searchParams.entries()]).toEqual([
    ['select', 'id'],
    ['limit', '1'],
  ])
  expect(endereco).toBe(PEDIDO_ESPERADO)
  expect(endereco).not.toContain(chave)
  expect(opcoes.method).toBe('GET')
  expect(opcoes.body).toBeUndefined()
  expect(opcoes.redirect).toBe('manual')
  expect(opcoes.signal).toBeInstanceOf(AbortSignal)
  const cabecalhos = new Headers(opcoes.headers)
  expect([...cabecalhos.keys()].sort()).toEqual(['accept', 'apikey'])
  expect(cabecalhos.get('apikey')).toBe(chave)
  expect(cabecalhos.has('authorization')).toBe(false)
}

/*
 * A leitura falsa, com a assinatura do `fetch`. `respostas` é uma lista de funções,
 * uma por pedido; a última vale para os pedidos seguintes. Guarda cada pedido.
 */
function leituraFalsa(respostas, chave) {
  const pedidos = []
  const ler = async (endereco, opcoes) => {
    const pedido = { endereco, opcoes, chave: String(chave ?? '').trim() }
    pedidos.push(pedido)
    todosOsPedidos.push(pedido)
    return respostas[Math.min(pedidos.length, respostas.length) - 1](endereco, opcoes)
  }
  return { ler, pedidos }
}

const responder = (status, corpo) => () => new Response(corpo, { status })
const lancar = (erro) => () => {
  throw erro
}
const listaVazia = responder(200, '[]')
const listaDeUmaLinha = responder(200, JSON.stringify([{ id: MARCADOR_DO_CORPO }]))
// O corpo de uma recusa ou de um erro, como o de um servidor que devolve o que recebeu.
const corpoQueNaoPodeSair = (chave) =>
  JSON.stringify({ message: MARCADOR_DO_CORPO, hint: `chave recebida: ${chave}` })
// O erro do `fetch` do Node: "fetch failed", com a causa de verdade dentro.
const erroDoFetch = (codigo, mensagem) =>
  new TypeError('fetch failed', { cause: Object.assign(new Error(mensagem), { code: codigo }) })
const erroDeTempoEsgotado = () =>
  new DOMException('The operation was aborted due to timeout', 'TimeoutError')

/*
 * Uma execução simulada da rotina. Devolve o código, o resultado dito, os dois
 * contadores, as linhas e os pedidos. As conferências daqui valem para todo caso.
 */
async function rodar(opcoes = {}) {
  const endereco = 'endereco' in opcoes ? opcoes.endereco : ENDERECO
  const chave = 'chave' in opcoes ? opcoes.chave : CHAVE_EM_JWT
  const falsa = leituraFalsa(opcoes.respostas ?? [listaVazia], chave)
  const linhas = []
  const codigo = await executar({
    endereco,
    chave,
    ler: falsa.ler,
    imprimir: (linha) => linhas.push(linha),
    tempoLimiteMs: opcoes.tempoLimiteMs,
    faltasDoArquivo: opcoes.faltasDoArquivo,
  })
  todasAsExecucoes.push({ chave, linhas })

  const resultados = linhas
    .map((linha) => /^=== (.+) — rotina do banco ===$/.exec(linha)?.[1])
    .filter((resultado) => resultado !== undefined)
  expect(resultados).toHaveLength(1)
  const [resultado] = resultados
  expect(CODIGO_DO_RESULTADO[resultado]).toBe(codigo)

  // A última linha é a dos contadores, e ela conta os pedidos que foram feitos de fato.
  const contadores = /^\s*leituras: (\d+) · com sucesso: (\d+)$/.exec(linhas.at(-1))
  expect(contadores).not.toBeNull()
  const leituras = Number(contadores[1])
  const comSucesso = Number(contadores[2])
  expect(leituras).toBe(falsa.pedidos.length)
  expect(comSucesso).toBeLessThanOrEqual(leituras)

  // Só é verde com as 3 leituras em sucesso; sem pedido nenhum, é NAO EXECUTADA.
  expect(codigo === 0).toBe(leituras === 3 && comSucesso === 3)
  expect(codigo === 2).toBe(leituras === 0)
  if (codigo !== 2) expect(leituras).toBe(3)

  conferirLinhas(linhas, chave)
  const saida = linhas.join('\n')
  const daLeitura = (numero) => {
    const achadas = linhas.filter((linha) => linha.trim().startsWith(`leitura ${numero} de 3:`))
    expect(achadas).toHaveLength(1)
    return achadas[0]
  }
  return { codigo, resultado, leituras, comSucesso, linhas, saida, daLeitura, ...falsa }
}

describe('a resposta boa: EXECUTADA, verde', () => {
  caso('três respostas 200 com a lista vazia: código 0, e a saída diz zero linhas', async () => {
    const r = await rodar({ respostas: [listaVazia] })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([0, 'EXECUTADA', 3, 3])
    expect(r.pedidos).toHaveLength(3)
    for (const numero of [1, 2, 3]) {
      expect(r.daLeitura(numero)).toMatch(/resposta 200 · linhas: 0$/)
    }
    expect(r.linhas.at(-1).trim()).toBe('leituras: 3 · com sucesso: 3')
  })
  caso('três respostas 200 com 1 linha: código 0, com a contagem e sem o conteúdo', async () => {
    const r = await rodar({ respostas: [listaDeUmaLinha] })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([0, 'EXECUTADA', 3, 3])
    for (const numero of [1, 2, 3]) {
      expect(r.daLeitura(numero)).toMatch(/resposta 200 · linhas: 1$/)
    }
    expect(r.saida).not.toContain(MARCADOR_DO_CORPO)
  })
  caso('zero linhas numa leitura e 1 linha nas outras: cada linha diz a sua contagem', async () => {
    const r = await rodar({ respostas: [listaDeUmaLinha, listaVazia, listaDeUmaLinha] })
    expect(r.codigo).toBe(0)
    expect(r.daLeitura(1)).toMatch(/linhas: 1$/)
    expect(r.daLeitura(2)).toMatch(/linhas: 0$/)
    expect(r.daLeitura(3)).toMatch(/linhas: 1$/)
  })
  caso('as 3 leituras são feitas uma depois da outra, nunca duas ao mesmo tempo', async () => {
    let emCurso = 0
    let maximoEmCurso = 0
    const demorada = async () => {
      emCurso += 1
      maximoEmCurso = Math.max(maximoEmCurso, emCurso)
      await new Promise((resolver) => setTimeout(resolver, 8))
      emCurso -= 1
      return new Response('[]', { status: 200 })
    }
    const r = await rodar({ respostas: [demorada] })
    expect(r.codigo).toBe(0)
    expect(r.pedidos).toHaveLength(3)
    expect(maximoEmCurso).toBe(1)
  })
  caso('acionada de novo com a mesma resposta: a mesma saída e o mesmo código', async () => {
    const primeira = await rodar({ respostas: [listaVazia] })
    const segunda = await rodar({ respostas: [listaVazia] })
    expect(segunda.codigo).toBe(primeira.codigo)
    expect(segunda.linhas).toEqual(primeira.linhas)
  })
  caso('espaço e quebra de linha em volta do endereço e da chave são aparados', async () => {
    // Decisão 4 do dev-frontend: o segredo colado com a quebra de linha do fim ainda vale.
    const r = await rodar({ endereco: `  ${ENDERECO}\r\n`, chave: `${CHAVE_SEM_FORMATO}\n` })
    expect(r.codigo).toBe(0)
    r.pedidos.forEach(conferirPedido)
    expect(new Headers(r.pedidos[0].opcoes.headers).get('apikey')).toBe(CHAVE_SEM_FORMATO)
  })
  // ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026 (Q7 (c)): a barra no fim do endereço
  // aceita, onde o D5 diz só `https://<identificador>.supabase.co`. Se o Gabriel mandar
  // tirar a barra do FORMATO_DO_ENDERECO, este caso sai junto com o código.
  caso('o endereço com uma barra no fim é aceito, e o pedido sai igual', async () => {
    // Decisão 2 do dev-frontend: o formato aceito é o mesmo da conferência dos tipos.
    const r = await rodar({ endereco: `${ENDERECO}/` })
    expect(r.codigo).toBe(0)
    expect(r.pedidos.map((pedido) => pedido.endereco)).toEqual(Array(3).fill(PEDIDO_ESPERADO))
  })
})

describe('o que cada leitura pede', () => {
  caso('GET na faq, só a coluna id, no máximo 1 linha, e nada além disso', async () => {
    expect([TABELA, COLUNA, LEITURAS_POR_EXECUCAO]).toEqual(['faq', 'id', 3])
    const r = await rodar()
    expect(r.pedidos).toHaveLength(3)
    r.pedidos.forEach(conferirPedido)
    expect(r.pedidos.map((pedido) => pedido.endereco)).toEqual(Array(3).fill(PEDIDO_ESPERADO))
  })
  caso('a chave vai em cabeçalho, nunca no endereço, com as duas chaves falsas', async () => {
    for (const chave of [CHAVE_EM_JWT, CHAVE_SEM_FORMATO]) {
      const r = await rodar({ chave })
      expect(r.pedidos).toHaveLength(3)
      for (const pedido of r.pedidos) {
        conferirPedido(pedido)
        for (const trecho of trechosDa(chave)) expect(pedido.endereco).not.toContain(trecho)
        expect(new Headers(pedido.opcoes.headers).get('apikey')).toBe(chave)
      }
    }
  })
  // ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026 (Q7 (c)): a primeira linha deste caso
  // confere a barra no fim do endereço aceita. Se o Gabriel mandar tirar a barra do
  // FORMATO_DO_ENDERECO, essa linha muda junto com o código; o resto do caso fica.
  caso('montarPedido monta o endereço pelo identificador, e não pelo texto que chegou', () => {
    expect(identificadorDoProjeto(`${ENDERECO}/`)).toBe(IDENTIFICADOR)
    const pedido = montarPedido(IDENTIFICADOR, CHAVE_SEM_FORMATO)
    conferirPedido({ ...pedido, chave: CHAVE_SEM_FORMATO })
  })
  caso('o pedido não segue redirecionamento: um 302 é falha, sem pedido a mais', async () => {
    const redirecionar = () =>
      new Response(MARCADOR_DO_CORPO, {
        status: 302,
        headers: { location: 'https://exemplo.invalid/rest/v1/mensagens' },
      })
    const r = await rodar({ respostas: [redirecionar] })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
    expect(r.pedidos).toHaveLength(3)
    for (const pedido of r.pedidos) {
      expect(pedido.opcoes.redirect).toBe('manual')
      expect(pedido.endereco).toBe(PEDIDO_ESPERADO)
    }
    expect(r.daLeitura(1)).toMatch(/resposta 302 .*causa: resposta inesperada/)
    expect(r.saida).not.toContain('exemplo.invalid')
  })
  caso('sem limite informado, cada pedido nasce com o tempo limite de 20 segundos', async () => {
    expect(TEMPO_LIMITE_MS).toBe(20_000)
    const espia = vi.spyOn(AbortSignal, 'timeout')
    try {
      const r = await rodar()
      expect(espia.mock.calls).toEqual([[20_000], [20_000], [20_000]])
      r.pedidos.forEach((pedido, posicao) => {
        expect(pedido.opcoes.signal).toBe(espia.mock.results[posicao].value)
      })
    } finally {
      espia.mockRestore()
    }
  })
  caso(
    'com sucesso e com falha, nada é escrito: todo método é GET e nenhum tem corpo',
    async () => {
      const verde = await rodar({ respostas: [listaVazia] })
      const vermelha = await rodar({
        respostas: [responder(500, MARCADOR_DO_CORPO), lancar(erroDoFetch('ECONNRESET', 'x'))],
      })
      expect([verde.codigo, vermelha.codigo]).toEqual([0, 1])
      const pedidos = [...verde.pedidos, ...vermelha.pedidos]
      expect(pedidos).toHaveLength(6)
      expect(pedidos.map((pedido) => pedido.opcoes.method)).toEqual(Array(6).fill('GET'))
      expect(pedidos.filter((pedido) => pedido.opcoes.body !== undefined)).toEqual([])
    }
  )
})

describe('FALHOU: chave recusada', () => {
  for (const status of [401, 403]) {
    caso(`resposta ${status} nas 3 leituras: código 1, com a causa "chave recusada"`, async () => {
      for (const chave of [CHAVE_EM_JWT, CHAVE_SEM_FORMATO]) {
        const r = await rodar({ chave, respostas: [responder(status, corpoQueNaoPodeSair(chave))] })
        expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
        for (const numero of [1, 2, 3]) {
          expect(r.daLeitura(numero)).toMatch(
            new RegExp(`resposta ${status} · linhas: não lidas · causa: chave recusada$`)
          )
        }
        expect(r.saida).not.toContain(MARCADOR_DO_CORPO)
        for (const trecho of trechosDa(chave)) expect(r.saida).not.toContain(trecho)
      }
    })
  }
  caso('recusada numa leitura só: FALHOU, e só aquela leitura diz a causa', async () => {
    const r = await rodar({
      respostas: [listaVazia, responder(401, MARCADOR_DO_CORPO), listaVazia],
    })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 2])
    expect(r.daLeitura(1)).not.toContain('causa:')
    expect(r.daLeitura(2)).toMatch(/resposta 401 .*causa: chave recusada$/)
    expect(r.daLeitura(3)).not.toContain('causa:')
  })
})

describe('FALHOU: falha de rede', () => {
  const ERROS_DE_REDE = [
    ['nome não achado', erroDoFetch('ENOTFOUND', `getaddrinfo ENOTFOUND ${IDENTIFICADOR}.invalid`)],
    ['conexão recusada', erroDoFetch('ECONNREFUSED', 'connect ECONNREFUSED 127.0.0.1:443')],
    ['conexão caída', erroDoFetch('ECONNRESET', 'read ECONNRESET')],
    ['erro sem causa dentro', new Error('a rede caiu')],
  ]
  for (const [nome, erro] of ERROS_DE_REDE) {
    caso(
      `a leitura falsa lança erro (${nome}): código 1, com a causa "falha de rede"`,
      async () => {
        const r = await rodar({ respostas: [lancar(erro)] })
        expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
        for (const numero of [1, 2, 3]) {
          expect(r.daLeitura(numero)).toMatch(
            /sem resposta · linhas: não lidas · causa: falha de rede/
          )
        }
      }
    )
  }
  caso('o que é lançado nem é um erro: falha de rede, nunca verde', async () => {
    for (const lancado of [undefined, null, 'texto solto', { codigo: 1 }]) {
      const r = await rodar({ respostas: [lancar(lancado)] })
      expect([r.codigo, r.resultado, r.comSucesso]).toEqual([1, 'FALHOU', 0])
      expect(r.daLeitura(1)).toContain('causa: falha de rede')
    }
  })
  for (const [nome, chave] of [
    ['no formato de hoje', CHAVE_EM_JWT],
    ['sem formato de segredo', CHAVE_SEM_FORMATO],
  ]) {
    caso(`o erro cita a chave (${nome}) na mensagem: sai a marca, e não a chave`, async () => {
      const naMensagem = new TypeError(
        `Headers.append: "Bearer ${chave}" is an invalid header value.`
      )
      const naCausa = erroDoFetch(
        'ERR_INVALID_CHAR',
        `Invalid character in header ["apikey"]: ${chave}`
      )
      const r = await rodar({ chave, respostas: [lancar(naMensagem), lancar(naCausa)] })
      expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
      for (const trecho of trechosDa(chave)) expect(r.saida).not.toContain(trecho)
      for (const numero of [1, 2, 3]) {
        expect(r.daLeitura(numero)).toContain('causa: falha de rede')
        expect(r.daLeitura(numero)).toContain(`[MASCARADO · ${chave.length} caracteres]`)
      }
    })
  }
})

describe('FALHOU: tempo esgotado', () => {
  caso('a leitura não responde dentro do limite, com um limite curto de verdade', async () => {
    // Como o `fetch`: fica pendente até o sinal do pedido estourar, e cai com o motivo dele.
    const nuncaResponde = (_endereco, opcoes) =>
      new Promise((_resolver, rejeitar) => {
        opcoes.signal.addEventListener('abort', () => rejeitar(opcoes.signal.reason), {
          once: true,
        })
      })
    const r = await rodar({ respostas: [nuncaResponde], tempoLimiteMs: 25 })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
    for (const numero of [1, 2, 3]) {
      expect(r.daLeitura(numero)).toMatch(
        /sem resposta · linhas: não lidas · causa: tempo esgotado$/
      )
    }
  })
  caso('o erro de tempo esgotado do fetch, pelo nome e pelo código da causa', async () => {
    const erros = [
      erroDeTempoEsgotado(),
      erroDoFetch('UND_ERR_CONNECT_TIMEOUT', 'Connect Timeout Error'),
      erroDoFetch('ETIMEDOUT', 'connect ETIMEDOUT'),
    ]
    const r = await rodar({ respostas: erros.map(lancar) })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
    for (const numero of [1, 2, 3]) {
      expect(r.daLeitura(numero)).toMatch(/causa: tempo esgotado$/)
    }
  })
  caso('o tempo se esgota no meio do corpo de uma resposta 200: FALHOU, sem contagem', async () => {
    const corpoQueEstoura = () => ({
      status: 200,
      text: async () => {
        throw erroDeTempoEsgotado()
      },
    })
    const r = await rodar({ respostas: [listaVazia, corpoQueEstoura, listaVazia] })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 2])
    expect(r.daLeitura(2)).toMatch(/resposta 200 · linhas: não lidas · causa: tempo esgotado$/)
  })
})

describe('FALHOU: resposta inesperada', () => {
  for (const status of [500, 503, 404, 400, 201]) {
    caso(`outro código (${status}): com a causa, o código recebido e sem o conteúdo`, async () => {
      const corpo = corpoQueNaoPodeSair(CHAVE_SEM_FORMATO)
      const r = await rodar({ chave: CHAVE_SEM_FORMATO, respostas: [responder(status, corpo)] })
      expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
      for (const numero of [1, 2, 3]) {
        expect(r.daLeitura(numero)).toMatch(
          new RegExp(`resposta ${status} · linhas: não lidas · causa: resposta inesperada$`)
        )
      }
      expect(r.saida).not.toContain(MARCADOR_DO_CORPO)
    })
  }
  caso(
    '540, o código do projeto pausado na documentação: resposta inesperada, com o código',
    async () => {
      const r = await rodar({ respostas: [responder(540, MARCADOR_DO_CORPO)] })
      expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
      for (const numero of [1, 2, 3]) {
        expect(r.daLeitura(numero)).toMatch(
          /resposta 540 · linhas: não lidas · causa: resposta inesperada/
        )
        expect(r.daLeitura(numero)).toContain('540 é projeto pausado')
      }
      expect(r.saida).not.toContain(MARCADOR_DO_CORPO)
    }
  )
  const CORPOS_QUE_NAO_SAO_LISTA = [
    ['um objeto', JSON.stringify({ id: MARCADOR_DO_CORPO })],
    ['uma página em HTML', `<html><body>${MARCADOR_DO_CORPO}</body></html>`],
    ['um texto entre aspas', JSON.stringify(MARCADOR_DO_CORPO)],
    ['nulo', 'null'],
    ['um número', '3'],
    ['vazio', ''],
    ['uma lista cortada no meio', `[{"id":"${MARCADOR_DO_CORPO}"`],
  ]
  for (const [nome, corpo] of CORPOS_QUE_NAO_SAO_LISTA) {
    caso(`200 cujo conteúdo não é uma lista (${nome}): FALHOU, com o código 200`, async () => {
      const r = await rodar({ respostas: [responder(200, corpo)] })
      expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
      for (const numero of [1, 2, 3]) {
        expect(r.daLeitura(numero)).toMatch(
          /resposta 200 · linhas: não lidas · causa: resposta inesperada/
        )
      }
      expect(r.saida).not.toContain(MARCADOR_DO_CORPO)
    })
  }
  caso(
    '200 com uma lista de 2 itens: o pedido limitava a 1, e a rotina não fica verde',
    async () => {
      // Decisão 6 do dev-frontend; o design diz lista de 0 ou 1 item.
      const duas = responder(200, JSON.stringify([{ id: MARCADOR_DO_CORPO }, { id: 'outra' }]))
      const r = await rodar({ respostas: [duas] })
      expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
      expect(r.daLeitura(1)).toMatch(/resposta 200 · linhas: 2 · causa: resposta inesperada/)
      expect(r.saida).not.toContain(MARCADOR_DO_CORPO)
    }
  )
  caso('a leitura devolve algo que nem é uma resposta: FALHOU, nunca verde', async () => {
    for (const devolvido of [undefined, null, {}, { status: '200' }, { ok: true }]) {
      const r = await rodar({ respostas: [() => devolvido] })
      expect([r.codigo, r.resultado, r.comSucesso]).toEqual([1, 'FALHOU', 0])
      expect(r.daLeitura(1)).toContain('causa: resposta inesperada')
    }
  })
})

describe('FALHOU: uma parte das leituras falha', () => {
  for (const posicao of [1, 2, 3]) {
    caso(
      `a leitura ${posicao} falha e as outras duas respondem: FALHOU, com sucesso em 2 das 3`,
      async () => {
        const respostas = [listaVazia, listaVazia, listaVazia]
        respostas[posicao - 1] = responder(503, MARCADOR_DO_CORPO)
        const r = await rodar({ respostas })
        expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 2])
        expect(r.pedidos).toHaveLength(3)
        expect(r.linhas.at(-1).trim()).toBe('leituras: 3 · com sucesso: 2')
        for (const numero of [1, 2, 3]) {
          const temCausa = r.daLeitura(numero).includes('causa:')
          expect(temCausa).toBe(numero === posicao)
        }
      }
    )
  }
  caso('duas falham e uma responde: FALHOU, com sucesso em 1 das 3', async () => {
    const r = await rodar({
      respostas: [lancar(erroDoFetch('ECONNRESET', 'read ECONNRESET')), listaVazia, responder(401)],
    })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 1])
    expect(r.linhas.at(-1).trim()).toBe('leituras: 3 · com sucesso: 1')
  })
  caso('três causas diferentes na mesma execução: cada leitura diz a sua', async () => {
    const r = await rodar({
      respostas: [
        responder(403, MARCADOR_DO_CORPO),
        lancar(erroDeTempoEsgotado()),
        lancar(erroDoFetch('ENOTFOUND', 'getaddrinfo ENOTFOUND')),
      ],
    })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([1, 'FALHOU', 3, 0])
    expect(r.daLeitura(1)).toContain('causa: chave recusada')
    expect(r.daLeitura(2)).toContain('causa: tempo esgotado')
    expect(r.daLeitura(3)).toContain('causa: falha de rede')
  })
  caso('só 3 em 3 é verde: as 8 combinações de resposta boa e ruim', async () => {
    const verdes = []
    for (let combinacao = 0; combinacao < 8; combinacao++) {
      const boas = [1, 2, 4].map((bit) => (combinacao & bit) !== 0)
      const respostas = boas.map((boa) => (boa ? listaVazia : responder(500, MARCADOR_DO_CORPO)))
      const r = await rodar({ respostas })
      expect(r.comSucesso).toBe(boas.filter(Boolean).length)
      if (r.codigo === 0) verdes.push(combinacao)
    }
    expect(verdes).toEqual([7])
  })
  caso('toda falha lembra o projeto pausado e aponta a seção do README, que existe', async () => {
    const leiame = readFileSync(new URL('../../README.md', import.meta.url), 'utf8')
    expect(leiame.split(/\r?\n/)).toContain(`## ${SECAO_DO_README}`)
    expect(ONDE_LER).toContain('README.md')
    expect(ONDE_LER).toContain(SECAO_DO_README)
    const falhas = [
      responder(401, MARCADOR_DO_CORPO),
      responder(540, MARCADOR_DO_CORPO),
      responder(200, '{}'),
      lancar(erroDoFetch('ENOTFOUND', 'getaddrinfo ENOTFOUND')),
      lancar(erroDeTempoEsgotado()),
    ]
    for (const falha of falhas) {
      const r = await rodar({ respostas: [listaVazia, falha, listaVazia] })
      expect([r.codigo, r.resultado]).toEqual([1, 'FALHOU'])
      expect(r.saida).toContain('pode estar pausado')
      expect(r.saida).toContain(`README.md, seção "${SECAO_DO_README}"`)
    }
  })
})

describe('NAO EXECUTADA: falta a chave ou o endereço, e nenhum pedido é feito', () => {
  const VAZIOS = [
    ['texto vazio', ''],
    ['só espaço e quebra de linha', ' \r\n\t'],
    ['indefinido', undefined],
    ['nulo', null],
  ]
  for (const [nome, vazio] of VAZIOS) {
    caso(`sem a chave (${nome}): código 2, 0 pedido, e a saída diz o nome que falta`, async () => {
      const r = await rodar({ chave: vazio })
      expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([2, 'NAO EXECUTADA', 0, 0])
      expect(r.pedidos).toHaveLength(0)
      expect(r.saida).toContain(`(${NOME_CHAVE}) não chegou`)
      expect(r.saida).not.toContain(`(${NOME_ENDERECO}) não`)
    })
    caso(
      `sem o endereço (${nome}): código 2, 0 pedido, e a saída diz o nome que falta`,
      async () => {
        const r = await rodar({ endereco: vazio })
        expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([
          2,
          'NAO EXECUTADA',
          0,
          0,
        ])
        expect(r.pedidos).toHaveLength(0)
        expect(r.saida).toContain(`(${NOME_ENDERECO}) não chegou`)
        expect(r.saida).not.toContain(`(${NOME_CHAVE}) não`)
      }
    )
  }
  caso('sem a chave e sem o endereço: código 2, 0 pedido, e a saída diz os dois', async () => {
    const r = await rodar({ endereco: '', chave: '' })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([2, 'NAO EXECUTADA', 0, 0])
    expect(r.pedidos).toHaveLength(0)
    expect(r.saida).toContain(`(${NOME_ENDERECO}) não chegou`)
    expect(r.saida).toContain(`(${NOME_CHAVE}) não chegou`)
    expect(r.saida).toContain('Nenhum pedido foi feito ao banco')
  })
  const ENDERECOS_FORA_DO_FORMATO = [
    ['http no lugar de https', `http://${IDENTIFICADOR}.supabase.co`],
    ['outro domínio', `https://${IDENTIFICADOR}.exemplo.invalid`],
    [
      'o domínio certo como começo de outro',
      `https://${IDENTIFICADOR}.supabase.co.exemplo.invalid`,
    ],
    ['com caminho de outra tabela', `https://${IDENTIFICADOR}.supabase.co/rest/v1/mensagens`],
    ['com consulta', `https://${IDENTIFICADOR}.supabase.co?select=*`],
    ['com porta', `https://${IDENTIFICADOR}.supabase.co:8443`],
    ['com usuário e senha', `https://usuario:senha-falsa@${IDENTIFICADOR}.supabase.co`],
    ['outro endereço antes, noutra linha', `https://exemplo.invalid\n${ENDERECO}`],
    ['sem identificador', 'https://supabase.co'],
    ['sem o https', `${IDENTIFICADOR}.supabase.co`],
    ['um texto qualquer', 'isto-nao-e-endereco'],
  ]
  for (const [nome, endereco] of ENDERECOS_FORA_DO_FORMATO) {
    caso(`endereço fora do formato (${nome}): código 2, 0 pedido, e o valor não sai`, async () => {
      expect(identificadorDoProjeto(endereco)).toBeNull()
      const r = await rodar({ endereco })
      expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([2, 'NAO EXECUTADA', 0, 0])
      expect(r.pedidos).toHaveLength(0)
      expect(r.saida).toContain(`(${NOME_ENDERECO}) não está no formato esperado`)
      for (const linha of endereco.split('\n')) expect(r.saida).not.toContain(linha)
      expect(r.saida).not.toContain('senha-falsa')
    })
  }
  caso('a chave colada no lugar do endereço: código 2, 0 pedido, e a chave não sai', async () => {
    for (const colada of [CHAVE_EM_JWT, CHAVE_SEM_FORMATO]) {
      const r = await rodar({ endereco: colada, chave: '' })
      expect([r.codigo, r.resultado, r.leituras]).toEqual([2, 'NAO EXECUTADA', 0])
      expect(r.pedidos).toHaveLength(0)
      conferirLinhas(r.linhas, colada)
    }
  })
  caso('a NAO EXECUTADA diz onde os dois valores moram, no GitHub e na máquina', async () => {
    const r = await rodar({ chave: '' })
    expect(r.saida).toContain('chave-publica-da-main')
    expect(r.saida).toContain('.env')
    expect(r.saida).toContain(`README.md, seção "${SECAO_DO_README}"`)
  })
})

describe('os três resultados e os três códigos de saída', () => {
  caso('os códigos são 0, 1 e 2, diferentes entre si, e cada resultado devolve o seu', async () => {
    expect(SAIDA).toEqual({ EXECUTADA: 0, FALHOU: 1, NAO_EXECUTADA: 2 })
    expect(new Set(Object.values(SAIDA)).size).toBe(3)
    const executada = await rodar({ respostas: [listaVazia] })
    const falhou = await rodar({ respostas: [responder(500, MARCADOR_DO_CORPO)] })
    const naoExecutada = await rodar({ chave: '' })
    expect([executada.codigo, falhou.codigo, naoExecutada.codigo]).toEqual([0, 1, 2])
    expect([executada.resultado, falhou.resultado, naoExecutada.resultado]).toEqual([
      'EXECUTADA',
      'FALHOU',
      'NAO EXECUTADA',
    ])
  })
  caso('os dois nomes fixos são os que o módulo usa', () => {
    expect([NOME_DO_ENDERECO, NOME_DA_CHAVE]).toEqual([NOME_ENDERECO, NOME_CHAVE])
  })
})

describe('a saída nunca traz a chave nem o que o banco respondeu', () => {
  // Um de cada formato que o mascaramento conhece, todos montados na hora.
  const SEGREDOS_DE_EXEMPLO = [
    ['a chave no formato de hoje', CHAVE_EM_JWT],
    ['chave secreta do formato novo', junto('sb_se', 'cret_', 'A'.repeat(24))],
    ['chave publicável do formato novo', junto('sb_publi', 'shable_', 'B'.repeat(24))],
    ['token pessoal', junto('sb', 'p_', 'c'.repeat(40))],
    ['token pessoal com sublinhado', junto('sb', 'p_', 'fc_', 'c'.repeat(20), '_', 'd'.repeat(9))],
    ['cadeia de conexão', junto('postgres', '://', 'usuario:senha', '@db.exemplo.invalid:5432/x')],
    ['cadeia de conexão, nome longo', junto('postgres', 'ql://', 'usuario:senha', '@db.invalid/x')],
  ]
  for (const [nome, segredo] of SEGREDOS_DE_EXEMPLO) {
    caso(`mascarar troca ${nome} pela marca, com o número de caracteres`, () => {
      expect(mascarar(`antes ${segredo} depois`)).toBe(
        `antes [MASCARADO · ${segredo.length} caracteres] depois`
      )
    })
  }
  caso('mascarar troca a chave letra por letra, mesmo sem formato de segredo', () => {
    const texto = `apikey: ${CHAVE_SEM_FORMATO} · Bearer ${CHAVE_SEM_FORMATO}`
    const marca = `[MASCARADO · ${CHAVE_SEM_FORMATO.length} caracteres]`
    expect(mascarar(texto, CHAVE_SEM_FORMATO)).toBe(`apikey: ${marca} · Bearer ${marca}`)
    expect(mascarar(texto)).toBe(texto)
  })
  caso('mascarar deixa igual o texto sem segredo, e devolve vazio para o que não é texto', () => {
    const linha = '  leitura 1 de 3: resposta 200 · linhas: 0'
    expect(mascarar(linha, CHAVE_EM_JWT)).toBe(linha)
    expect([mascarar(undefined), mascarar(null, CHAVE_EM_JWT)]).toEqual(['', ''])
  })
  caso('o erro simulado cita segredo de todo formato: nenhum sai na linha impressa', async () => {
    const mensagem = SEGREDOS_DE_EXEMPLO.map(([, segredo]) => segredo).join(' | ')
    const r = await rodar({ chave: CHAVE_SEM_FORMATO, respostas: [lancar(new Error(mensagem))] })
    expect([r.codigo, r.resultado]).toEqual([1, 'FALHOU'])
    for (const [, segredo] of SEGREDOS_DE_EXEMPLO) expect(r.saida).not.toContain(segredo)
    expect(r.saida).not.toContain('usuario:senha')
    expect(r.daLeitura(1)).toContain('[MASCARADO · ')
  })
  caso('fazerLeitura: o detalhe da falha já sai sem a chave e sem o corpo', async () => {
    for (const chave of [CHAVE_EM_JWT, CHAVE_SEM_FORMATO]) {
      const respostas = [
        lancar(new Error(`o pedido com a chave ${chave} falhou`)),
        responder(401, corpoQueNaoPodeSair(chave)),
        responder(500, corpoQueNaoPodeSair(chave)),
        responder(200, corpoQueNaoPodeSair(chave)),
      ]
      const falsa = leituraFalsa(respostas, chave)
      const causas = []
      for (let vez = 0; vez < respostas.length; vez++) {
        const resultado = await fazerLeitura({
          ler: falsa.ler,
          identificador: IDENTIFICADOR,
          chave,
        })
        expect(resultado.sucesso).toBe(false)
        const tudo = JSON.stringify(resultado)
        for (const trecho of trechosDa(chave)) expect(tudo).not.toContain(trecho)
        expect(tudo).not.toContain(MARCADOR_DO_CORPO)
        causas.push(resultado.causa)
      }
      expect(causas).toEqual([
        'falha de rede',
        'chave recusada',
        'resposta inesperada',
        'resposta inesperada',
      ])
    }
  })
  caso('fazerLeitura: a resposta boa devolve só o código e a contagem', async () => {
    const falsa = leituraFalsa([listaDeUmaLinha], CHAVE_EM_JWT)
    const resultado = await fazerLeitura({
      ler: falsa.ler,
      identificador: IDENTIFICADOR,
      chave: CHAVE_EM_JWT,
    })
    expect(resultado).toEqual({ sucesso: true, codigo: 200, linhas: 1, causa: null, detalhe: '' })
  })
})

describe('a linha do .env, na máquina', () => {
  const TEXTO_DO_ENV = [
    '# um comentário',
    `${NOME_CHAVE}_ANTIGA=valor-de-outra-linha`,
    `OUTRO_NOME=${MARCADOR_DO_CORPO}`,
    `${NOME_ENDERECO}=${ENDERECO}`,
    `${NOME_CHAVE}="${CHAVE_EM_JWT}"`,
    '',
  ].join('\r\n')
  caso('devolve o valor da linha pedida, sem as aspas duplas e sem o fim de linha', () => {
    expect(valorDaLinha(TEXTO_DO_ENV, NOME_ENDERECO)).toBe(ENDERECO)
    expect(valorDaLinha(TEXTO_DO_ENV, NOME_CHAVE)).toBe(CHAVE_EM_JWT)
  })
  caso('não usa nenhuma outra linha: nome parecido e comentário ficam de fora', () => {
    expect(valorDaLinha(TEXTO_DO_ENV, NOME_CHAVE)).not.toContain('valor-de-outra-linha')
    expect(valorDaLinha(`# ${NOME_CHAVE}=comentada\n`, NOME_CHAVE)).toBe('')
    expect(valorDaLinha(`${NOME_CHAVE}_ANTIGA=x\n`, NOME_CHAVE)).toBe('')
  })
  caso('sem a linha, devolve vazio, e a rotina termina NAO EXECUTADA sem pedido', async () => {
    expect([valorDaLinha('', NOME_CHAVE), valorDaLinha(undefined, NOME_ENDERECO)]).toEqual(['', ''])
    const r = await rodar({
      endereco: valorDaLinha(TEXTO_DO_ENV, NOME_ENDERECO),
      chave: valorDaLinha('OUTRO_NOME=x\n', NOME_CHAVE),
    })
    expect([r.codigo, r.resultado, r.leituras]).toEqual([2, 'NAO EXECUTADA', 0])
    expect(r.pedidos).toHaveLength(0)
  })
  caso('os dois valores lidos do texto do .env levam à execução verde', async () => {
    const r = await rodar({
      endereco: valorDaLinha(TEXTO_DO_ENV, NOME_ENDERECO),
      chave: valorDaLinha(TEXTO_DO_ENV, NOME_CHAVE),
    })
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([0, 'EXECUTADA', 3, 3])
    r.pedidos.forEach(conferirPedido)
  })
})

/*
 * A PARADA DO ARQUIVO QUE O SITE LÊ ANTES DO .env (change papeis-da-diretoria-no-banco-3,
 * D1, Q2 (c)): o nome também no `.env.local` ou num dos outros arquivos de OUTROS_ARQUIVOS
 * vira falta, e a rotina termina NAO EXECUTADA, sem pedido, nomeando a variável e os dois
 * arquivos, e nunca o valor. Os dois pontos de scripts/manter-banco-acordado/funcoes.mjs:
 * o parâmetro `faltasDoArquivo` de executar() e a escolha dele no lugar das faltas de antes
 * do pedido. Os valores são falsos e sem forma de chave; o processo roda numa cópia dos
 * scripts, numa pasta temporária apagada no fim, e o `fetch` dele só conta.
 */
describe('NAO EXECUTADA: o nome também num arquivo que o site lê antes do .env', () => {
  // O valor da linha no outro arquivo: falso, sem forma de chave, e não pode sair.
  const VALOR_NO_OUTRO = junto('Xo7Pq3Lm', 'Vb8Nc2Rt', 'OUTRO')
  const linha = (nome, valor) => `${nome}=${valor}\n`
  const TEXTO_DO_ENV = linha(NOME_ENDERECO, ENDERECO) + linha(NOME_CHAVE, CHAVE_SEM_FORMATO)

  // As faltas que o script monta para os dois nomes, pelo mesmo leitor.
  function faltasPara(outros) {
    const faltas = []
    const valores = {}
    for (const nome of [NOME_ENDERECO, NOME_CHAVE]) {
      const { valor, falta } = valorDoArquivo({ textoDoEnv: TEXTO_DO_ENV, outros, nome })
      if (falta !== null) faltas.push(falta)
      valores[nome] = valor ?? ''
    }
    return { faltas, valores }
  }

  function conferirParada(r, nomes, arquivo) {
    expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([2, 'NAO EXECUTADA', 0, 0])
    expect(r.pedidos).toHaveLength(0)
    for (const nome of nomes) {
      const daFalta = r.linhas.filter((l) => l.includes(`${nome} aparece no ${arquivo}`))
      expect(daFalta).toHaveLength(1)
      expect(daFalta[0]).toContain(`o script lê só o .env`)
      expect(daFalta[0]).toContain(`(o site usaria o do ${arquivo})`)
    }
    expect(r.saida).toContain('Nenhum pedido foi feito ao banco')
    expect(r.saida).not.toContain(VALOR_NO_OUTRO)
    // A falta do arquivo vence as de antes do pedido: nada de "não chegou".
    expect(r.saida).not.toContain('não chegou')
  }

  for (const arquivo of OUTROS_ARQUIVOS) {
    caso(`a chave também no ${arquivo}: código 2, 0 pedido, os dois arquivos ditos`, async () => {
      const outros = [{ arquivo, texto: linha(NOME_CHAVE, VALOR_NO_OUTRO) }]
      const { faltas, valores } = faltasPara(outros)
      expect(faltas).toHaveLength(1)
      // Como o script passa: o endereço do .env, e a chave vazia, porque o leitor recusou.
      const r = await rodar({
        endereco: valores[NOME_ENDERECO],
        chave: valores[NOME_CHAVE],
        faltasDoArquivo: faltas,
      })
      conferirParada(r, [NOME_CHAVE], arquivo)
    })
  }
  caso('os dois nomes no .env.local: código 2, 0 pedido, e uma linha para cada nome', async () => {
    const texto = linha(NOME_ENDERECO, VALOR_NO_OUTRO) + linha(NOME_CHAVE, VALOR_NO_OUTRO)
    const { faltas, valores } = faltasPara([{ arquivo: '.env.local', texto }])
    expect(faltas).toHaveLength(2)
    expect(valores).toEqual({ [NOME_ENDERECO]: '', [NOME_CHAVE]: '' })
    const r = await rodar({ endereco: '', chave: '', faltasDoArquivo: faltas })
    conferirParada(r, [NOME_ENDERECO, NOME_CHAVE], '.env.local')
  })
  caso(
    'com endereço e chave em forma de uso, a falta do arquivo ainda impede todo pedido',
    async () => {
      const { faltas } = faltasPara([{ arquivo: '.env.local', texto: linha(NOME_CHAVE, 'x') }])
      const r = await rodar({
        endereco: ENDERECO,
        chave: CHAVE_SEM_FORMATO,
        faltasDoArquivo: faltas,
      })
      conferirParada(r, [NOME_CHAVE], '.env.local')
    }
  )

  // A cópia dos três arquivos do script numa pasta temporária, com os arquivos de variáveis.
  const ORIGEM = new URL('../../scripts/', import.meta.url)
  const ARQUIVOS_DO_SCRIPT = [
    'manter-banco-acordado.mjs',
    'manter-banco-acordado/funcoes.mjs',
    'arquivo-de-variaveis/funcoes.mjs',
  ]
  const pastas = []
  afterAll(() => {
    for (const pasta of pastas) rmSync(pasta, { recursive: true, force: true })
  })
  function copiaDoScript(arquivosDeVariaveis) {
    const raiz = mkdtempSync(join(tmpdir(), 'banco-acordado-'))
    pastas.push(raiz)
    for (const relativo of ARQUIVOS_DO_SCRIPT) {
      const destino = join(raiz, 'scripts', relativo)
      mkdirSync(dirname(destino), { recursive: true })
      copyFileSync(fileURLToPath(new URL(relativo, ORIGEM)), destino)
    }
    for (const [arquivo, texto] of Object.entries(arquivosDeVariaveis)) {
      writeFileSync(join(raiz, arquivo), texto)
    }
    return join(raiz, 'scripts', 'manter-banco-acordado.mjs')
  }
  const codigoDoProcesso = (script) =>
    [
      'let pedidos = 0',
      'globalThis.fetch = async () => {',
      '  pedidos += 1',
      "  throw new Error('pedido barrado pelo teste')",
      '}',
      `await import(${JSON.stringify(pathToFileURL(script).href)})`,
      'process.stderr.write(`pedidos feitos pelo processo: ${pedidos}\\n`)',
    ].join('\n')

  for (const arquivo of OUTROS_ARQUIVOS) {
    caso(`o script de verdade, com a chave também no ${arquivo}: código 2 e 0 pedido`, () => {
      const script = copiaDoScript({
        '.env': TEXTO_DO_ENV,
        [arquivo]: linha(NOME_CHAVE, VALOR_NO_OUTRO),
      })
      // Ambiente sem os dois nomes: o script vai aos arquivos da cópia.
      const processo = spawnSync(
        process.execPath,
        ['--input-type=module', '-e', codigoDoProcesso(script)],
        { env: {}, encoding: 'utf8', timeout: 30_000 }
      )
      expect(processo.stderr).toMatch(/^pedidos feitos pelo processo: 0$/m)
      expect(processo.status).toBe(2)
      const linhas = processo.stdout.split(/\r?\n/).filter((l) => l !== '')
      expect(linhas.filter((l) => /^=== .+ — rotina do banco ===$/.test(l))).toEqual([
        '=== NAO EXECUTADA — rotina do banco ===',
      ])
      expect(linhas.at(-1).trim()).toBe('leituras: 0 · com sucesso: 0')
      const daFalta = linhas.filter((l) => l.includes(`${NOME_CHAVE} aparece no ${arquivo}`))
      expect(daFalta).toHaveLength(1)
      expect(daFalta[0]).toContain('o script lê só o .env')
      // Só a chave: o endereço do .env não tem linha no outro arquivo.
      expect(processo.stdout).not.toContain(`${NOME_ENDERECO} aparece`)
      expect(processo.stdout).not.toContain('não chegou')
      for (const valor of [VALOR_NO_OUTRO, CHAVE_SEM_FORMATO, METADE_1, METADE_2]) {
        expect(processo.stdout).not.toContain(valor)
        expect(processo.stderr).not.toContain(valor)
      }
      conferirLinhas(linhas, CHAVE_SEM_FORMATO)
      todasAsExecucoes.push({ chave: CHAVE_SEM_FORMATO, linhas })
      execucoesDoScript += 1
    })
  }
})

/*
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026.
 *
 * O dev-frontend acrescentou um comportamento que a spec não lista: a constante
 * CHAVE_QUE_CABE_NUM_PEDIDO de scripts/manter-banco-acordado/funcoes.mjs e o ramo dela
 * em faltasAntesDoPedido. A chave com caractere que não cabe num cabeçalho dá NAO
 * EXECUTADA, sem pedido. Como o código existe, ele é visto aqui (RP-12). Este grupo
 * inteiro sai junto com o código, se o Gabriel mandar tirá-lo.
 */
describe('ALÉM DA SPEC: a chave com caractere que não cabe num cabeçalho', () => {
  const CHAVES_QUE_NAO_CABEM = [
    ['quebra de linha no meio', `${METADE_1}\n${METADE_2}`],
    ['retorno de carro e quebra de linha no meio', `${METADE_1}\r\n${METADE_2}`],
    ['caractere de controle nulo', METADE_1 + String.fromCharCode(0) + METADE_2],
    ['caractere de controle de apagar', METADE_1 + String.fromCharCode(127) + METADE_2],
    ['tabulação no meio', `${METADE_1}\t${METADE_2}`],
    ['letra acentuada', `${METADE_1}ç${METADE_2}`],
  ]
  for (const [nome, chave] of CHAVES_QUE_NAO_CABEM) {
    casoAlemDaSpec(`${nome}: código 2, 0 pedido, e a saída não traz a chave`, async () => {
      const r = await rodar({ chave })
      expect([r.codigo, r.resultado, r.leituras, r.comSucesso]).toEqual([2, 'NAO EXECUTADA', 0, 0])
      expect(r.pedidos).toHaveLength(0)
      expect(r.saida).toContain(`(${NOME_CHAVE}) tem caractere que não cabe num pedido`)
      for (const trecho of [chave, METADE_1, METADE_2]) expect(r.saida).not.toContain(trecho)
    })
  }
})

describe('o fluxo agendado roda a mesma rotina que a máquina', () => {
  // As linhas do arquivo de fluxo, fora as de comentário.
  const linhasDoFluxo = readFileSync(
    new URL('../../.github/workflows/banco-acordado.yml', import.meta.url),
    'utf8'
  )
    .split(/\r?\n/)
    .filter((linha) => !linha.trim().startsWith('#'))

  caso('a única linha run: chama o mesmo script, com o node direto e sem argumento', () => {
    const comandos = linhasDoFluxo
      .filter((linha) => /^\s*(?:-\s+)?run:/.test(linha))
      .map((linha) => linha.replace(/^\s*(?:-\s+)?run:\s*/, ''))
    expect(comandos).toEqual(['node scripts/manter-banco-acordado.mjs'])
  })
  caso('os gatilhos: a agenda de todo dia, num minuto diferente de 0, e o botão manual', () => {
    const agendas = linhasDoFluxo
      .map((linha) => /^\s*-\s+cron:\s*'([^']*)'\s*$/.exec(linha)?.[1])
      .filter((agenda) => agenda !== undefined)
    expect(agendas).toHaveLength(1)
    const [minuto, hora, ...resto] = agendas[0].split(' ')
    expect(minuto).toMatch(/^[1-5]?\d$/)
    expect(Number(minuto)).not.toBe(0)
    expect(hora).toMatch(/^(?:[01]?\d|2[0-3])$/)
    expect(resto).toEqual(['*', '*', '*'])
    expect(linhasDoFluxo.filter((linha) => linha.trim() === 'workflow_dispatch:')).toHaveLength(1)
  })
  caso('o passo entrega o endereço e a chave pelos dois nomes que o script lê', () => {
    const entregues = linhasDoFluxo
      .map((linha) => /^\s+([A-Z_]+): \$\{\{ (vars|secrets)\.([A-Z_]+) \}\}\s*$/.exec(linha))
      .filter((achado) => achado !== null)
      .map(([, nome, origem, nomeNaOrigem]) => `${nome} <- ${origem}.${nomeNaOrigem}`)
    expect(entregues).toEqual([
      `${NOME_ENDERECO} <- vars.${NOME_ENDERECO}`,
      `${NOME_CHAVE} <- secrets.${NOME_CHAVE}`,
    ])
  })
})

describe('o script de verdade, rodado como processo', () => {
  const SCRIPT = fileURLToPath(new URL('../../scripts/manter-banco-acordado.mjs', import.meta.url))
  // Troca o `fetch` do processo por um que só conta e recusa, e só depois carrega o script.
  const CODIGO_DO_PROCESSO = [
    'let pedidos = 0',
    'globalThis.fetch = async () => {',
    '  pedidos += 1',
    "  throw new Error('pedido barrado pelo teste')",
    '}',
    `await import(${JSON.stringify(pathToFileURL(SCRIPT).href)})`,
    'process.stderr.write(`pedidos feitos pelo processo: ${pedidos}\\n`)',
  ].join('\n')

  caso('com o endereço fora do formato no ambiente: código 2, NAO EXECUTADA e 0 pedido', () => {
    const enderecoFora = 'http://endereco-fora-do-formato.invalid'
    const processo = spawnSync(
      process.execPath,
      ['--input-type=module', '-e', CODIGO_DO_PROCESSO],
      {
        env: { [NOME_ENDERECO]: enderecoFora, [NOME_CHAVE]: CHAVE_SEM_FORMATO },
        encoding: 'utf8',
        timeout: 30_000,
      }
    )
    expect(processo.status).toBe(2)
    expect(processo.stderr).toMatch(/^pedidos feitos pelo processo: 0$/m)
    expect(processo.stderr).not.toContain('pedido barrado pelo teste')
    const linhas = processo.stdout.split(/\r?\n/).filter((linha) => linha !== '')
    expect(linhas).toContain('=== NAO EXECUTADA — rotina do banco ===')
    expect(linhas.at(-1).trim()).toBe('leituras: 0 · com sucesso: 0')
    // O endereço veio do ambiente, e a chave também: só o formato do endereço é acusado.
    expect(processo.stdout).toContain(`(${NOME_ENDERECO}) não está no formato esperado`)
    expect(processo.stdout).not.toContain('não chegou')
    expect(processo.stdout).not.toContain('endereco-fora-do-formato')
    conferirLinhas(linhas, CHAVE_SEM_FORMATO)
    todasAsExecucoes.push({ chave: CHAVE_SEM_FORMATO, linhas })
    execucoesDoScript += 1
  })
})

/*
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026.
 *
 * O `catch` do fim de scripts/manter-banco-acordado.mjs trata o erro que executar() não
 * captura: título NAO EXECUTADA, a mensagem mascarada, os contadores "não apurados" e
 * código 2. Não é a NAO EXECUTADA da spec (falta do endereço ou da chave, sem pedido):
 * pode vir depois de pedidos feitos. Como o código existe, ele é visto aqui (RP-12). Este
 * grupo inteiro sai junto com o ramo, se o Gabriel mandar tirá-lo.
 *
 * O erro é plantado no processo, antes de carregar o script, e a mensagem dele leva a
 * chave do ambiente inteira: a saída tem de trazê-la só mascarada. O `fetch` é falso nas
 * duas formas, e nenhum pedido sai da máquina.
 */
describe('ALÉM DA SPEC: o erro que a rotina não previu, rodado como processo', () => {
  const SCRIPT = fileURLToPath(new URL('../../scripts/manter-banco-acordado.mjs', import.meta.url))
  const MARCA_DA_CHAVE = `[MASCARADO · ${CHAVE_SEM_FORMATO.length} caracteres]`
  const ERRO_COM_A_CHAVE = (onde) =>
    `new Error('erro plantado ${onde}, com a chave ' + process.env.${NOME_CHAVE} + ' no meio')`
  const codigoDoProcesso = (plantar, respostaDoFetch) =>
    [
      'let pedidos = 0',
      'globalThis.fetch = async () => {',
      '  pedidos += 1',
      `  ${respostaDoFetch}`,
      '}',
      ...plantar,
      `await import(${JSON.stringify(pathToFileURL(SCRIPT).href)})`,
      'process.stderr.write(`pedidos feitos pelo processo: ${pedidos}\\n`)',
    ].join('\n')

  const FORMAS = [
    {
      nome: 'depois de 1 pedido feito (a impressão da leitura 1 lança)',
      pedidos: 1,
      onde: 'depois do pedido',
      codigo: codigoDoProcesso(
        [
          'const imprimirDeVerdade = console.log',
          'console.log = (linha) => {',
          `  if (String(linha).includes('leitura 1 de 3')) throw ${ERRO_COM_A_CHAVE('depois do pedido')}`,
          '  imprimirDeVerdade(linha)',
          '}',
        ],
        "return { status: 200, text: async () => '[]' }"
      ),
    },
    {
      nome: 'antes de qualquer pedido (o relógio do tempo-limite lança)',
      pedidos: 0,
      onde: 'antes do pedido',
      codigo: codigoDoProcesso(
        [`AbortSignal.timeout = () => { throw ${ERRO_COM_A_CHAVE('antes do pedido')} }`],
        "throw new Error('pedido barrado pelo teste')"
      ),
    },
  ]

  for (const forma of FORMAS) {
    casoAlemDaSpec(`${forma.nome}: código 2, NAO EXECUTADA, contadores não apurados`, () => {
      const processo = spawnSync(process.execPath, ['--input-type=module', '-e', forma.codigo], {
        env: { [NOME_ENDERECO]: ENDERECO, [NOME_CHAVE]: CHAVE_SEM_FORMATO },
        encoding: 'utf8',
        timeout: 30_000,
      })
      expect(processo.status).toBe(2)
      expect(processo.stderr).toMatch(
        new RegExp(`^pedidos feitos pelo processo: ${forma.pedidos}$`, 'm')
      )
      expect(processo.stderr).not.toContain('pedido barrado pelo teste')
      const linhas = processo.stdout.split(/\r?\n/).filter((linha) => linha !== '')
      const titulos = linhas.filter((linha) => /^=== .+ — rotina do banco ===$/.test(linha))
      expect(titulos).toEqual(['=== NAO EXECUTADA — rotina do banco ==='])
      expect(linhas.at(-1).trim()).toBe('leituras: não apuradas · com sucesso: não apurado')
      // A mensagem chegou, com a chave no lugar dela mascarada, e nunca inteira.
      const mensagem = linhas.filter((linha) => linha.includes(`erro plantado ${forma.onde}`))
      expect(mensagem).toHaveLength(1)
      expect(mensagem[0]).toContain(`, com a chave ${MARCA_DA_CHAVE} no meio`)
      expect(processo.stdout).not.toContain(CHAVE_SEM_FORMATO)
      expect(processo.stderr).not.toContain(CHAVE_SEM_FORMATO)
      // Não diz "nenhum pedido", que seria falso depois de um pedido feito.
      expect(processo.stdout).not.toContain('Nenhum pedido foi feito')
      expect(linhas.some((linha) => linha.trim().startsWith('leitura 1 de 3'))).toBe(false)
      conferirLinhas(linhas, CHAVE_SEM_FORMATO)
      todasAsExecucoes.push({ chave: CHAVE_SEM_FORMATO, linhas })
      execucoesDoScript += 1
    })
  }
})

describe('as varreduras de tudo o que os casos acima fizeram', () => {
  caso(
    'todo pedido de todo caso é GET, de 1 coluna e 1 linha da faq, com a chave no cabeçalho',
    () => {
      expect(todosOsPedidos.length).toBeGreaterThan(0)
      todosOsPedidos.forEach(conferirPedido)
      const tabelas = new Set(todosOsPedidos.map((pedido) => new URL(pedido.endereco).pathname))
      expect([...tabelas]).toEqual(['/rest/v1/faq'])
      const metodos = new Set(todosOsPedidos.map((pedido) => pedido.opcoes.method))
      expect([...metodos]).toEqual(['GET'])
    }
  )
  caso('nenhuma linha impressa em nenhum caso traz chave, corpo ou formato de chave', () => {
    expect(todasAsExecucoes.length).toBeGreaterThan(0)
    for (const { chave, linhas } of todasAsExecucoes) {
      expect(linhas.length).toBeGreaterThan(0)
      conferirLinhas(linhas, chave)
      for (const falsa of [CHAVE_EM_JWT, CHAVE_SEM_FORMATO]) conferirLinhas(linhas, falsa)
    }
  })
})

/*
 * process.stdout, e não console.log: o Vitest esconde o console.log, e o contador
 * precisa aparecer na saída de `npm test` (o mesmo de tests/barreiras/acoes-presas.test.mjs).
 */
afterAll(() => {
  const linhasImpressas = todasAsExecucoes.reduce((soma, { linhas }) => soma + linhas.length, 0)
  process.stdout.write(`casos da rotina do banco: ${casos}\n`)
  process.stdout.write(
    `  rotina do banco · execuções conferidas: ${todasAsExecucoes.length} ` +
      `(do script de verdade: ${execucoesDoScript}) · ` +
      `pedidos falsos conferidos: ${todosOsPedidos.length} · ` +
      `linhas impressas conferidas: ${linhasImpressas} · casos além da spec: ${casosAlemDaSpec}\n`
  )
})

// Roda por último no arquivo: a ordem dos testes de um arquivo é a de declaração.
it('a rotina do banco conferiu pelo menos um caso', () => {
  expect(casos).toBeGreaterThan(0)
})
