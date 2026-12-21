#!/usr/bin/env node
/*
 * O banco falso do e2e: um servidor HTTP mínimo que responde à consulta de notícias da
 * camada de dados (src/features/noticias/dados.ts) como o PostgREST do Supabase. Ver o
 * porquê em ./constantes.mjs.
 *
 *   node tests/e2e/banco-falso/servidor.mjs
 *
 * Só atende em 127.0.0.1, na porta PORTA_DO_BANCO_FALSO. Nenhum pedido sai da máquina.
 *
 * O QUE ELE ENTENDE
 *   GET /rest/v1/noticias?select=...&publicado=eq.true&arquivado=eq.false
 *       [&categoria=eq.<código>]&order=...&limit=<n>
 *     Filtra, ordena e corta as linhas abaixo, e devolve só as colunas pedidas.
 *   Qualquer outro caminho do banco: 404, contado como consulta desconhecida.
 *   Chave errada no cabeçalho `apikey`: 401, contado como recusado.
 *
 * OS MODOS, para os estados da página (tests/e2e/noticias-estados.spec.ts):
 *   POST /__modo/normal           as notícias de exemplo
 *   POST /__modo/vazio            nenhuma notícia
 *   POST /__modo/categoria-vazia  nenhuma notícia em `paliativos`; `liga` e todas, normais
 *   POST /__modo/indisponivel     503, com um texto interno do banco no corpo
 *   POST /__modo/lento            as notícias de exemplo, só depois de ATRASO_DO_MODO_LENTO,
 *                                 para o e2e e os prints verem o carregando (rodada 5);
 *                                 menos que os 5 s do tempo limite da camada de leitura
 *   GET  /__estado                o modo e as contagens
 *
 * POR QUE 203, E NÃO 200: o Next guarda no cache de dados, por 5 minutos e em disco
 * (.next/cache), toda resposta 200 de leitura com revalidação. Com 200, o modo trocado no
 * meio do teste não chegaria à página, e o resultado de uma execução chegaria à seguinte.
 * O 203 é sucesso para o cliente do Supabase (`res.ok`) e o Next não o guarda (só guarda
 * 200). É a única diferença declarada para o PostgREST.
 */
import { createServer } from 'node:http'
import { CHAVE_DO_BANCO_FALSO, PORTA_DO_BANCO_FALSO, TEXTO_DO_BANCO } from './constantes.mjs'

/*
 * As notícias de supabase/dados-de-exemplo.sql (ids 301 a 303), com o mesmo texto e o
 * mesmo link_externo: só a 301 tem, num domínio que não existe (exemplo.invalid, RFC
 * 2606), e o e2e mede o link do título nela (pagina-noticias, rodada 5, D12).
 */
const NOTICIAS = [
  {
    id: '00000000-0000-4000-8000-000000000301',
    titulo: '[EXEMPLO] Título de notícia para desenhar a listagem',
    resumo:
      '[EXEMPLO] Resumo de duas linhas, do tamanho que a lista de notícias vai receber de verdade, para o cartão ser desenhado no comprimento certo.',
    imagem_url: null,
    link_externo: 'https://exemplo.invalid/noticia-de-exemplo',
    data_noticia: '2026-08-01',
    ordem: 1,
    publicado: true,
    arquivado: false,
    categoria: 'liga',
    fonte: '[EXEMPLO] Diretoria de Comunicação',
  },
  {
    id: '00000000-0000-4000-8000-000000000302',
    titulo: '[EXEMPLO] Segunda notícia, para a lista ter mais de um item',
    resumo: '[EXEMPLO] Resumo curto.',
    imagem_url: null,
    link_externo: null,
    data_noticia: '2026-07-15',
    ordem: 2,
    publicado: true,
    arquivado: false,
    categoria: 'paliativos',
    fonte: null,
  },
  {
    id: '00000000-0000-4000-8000-000000000303',
    titulo: '[EXEMPLO] Notícia arquivada, para a tela de arquivados ter o que mostrar',
    resumo: '[EXEMPLO] Resumo curto.',
    imagem_url: null,
    link_externo: null,
    data_noticia: '2026-06-10',
    ordem: 3,
    publicado: true,
    arquivado: true,
    categoria: 'liga',
    fonte: null,
  },
]

const MODOS = new Set(['normal', 'vazio', 'categoria-vazia', 'indisponivel', 'lento'])

/* O atraso do modo lento, em milissegundos: menos que os 5 s da camada de leitura. */
const ATRASO_DO_MODO_LENTO = 3000

const estado = { modo: 'normal', consultas: 0, recusadas: 0, desconhecidas: 0 }

function responder(resposta, status, corpo) {
  resposta.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  resposta.end(JSON.stringify(corpo))
}

/* `eq.true` vira true; `eq.liga` vira 'liga'. Outro operador: undefined, e a consulta é recusada. */
function valorDoIgual(parametro) {
  if (parametro === null) return null
  if (!parametro.startsWith('eq.')) return undefined
  const valor = parametro.slice(3)
  return valor === 'true' ? true : valor === 'false' ? false : valor
}

function comparar(a, b, { coluna, crescente }) {
  const x = a[coluna]
  const y = b[coluna]
  if (x === y) return 0
  return (x < y ? -1 : 1) * (crescente ? 1 : -1)
}

function listarNoticias(busca) {
  const filtros = {}
  for (const coluna of ['publicado', 'arquivado', 'categoria']) {
    const valor = valorDoIgual(busca.get(coluna))
    if (valor === undefined) return null
    if (valor !== null) filtros[coluna] = valor
  }
  let linhas = NOTICIAS.filter((linha) =>
    Object.entries(filtros).every(([coluna, valor]) => linha[coluna] === valor)
  )
  if (estado.modo === 'vazio') linhas = []
  if (estado.modo === 'categoria-vazia' && filtros.categoria === 'paliativos') linhas = []

  const ordens = (busca.get('order') ?? '')
    .split(',')
    .filter(Boolean)
    .map((parte) => {
      const [coluna, sentido] = parte.split('.')
      return { coluna, crescente: sentido !== 'desc' }
    })
  linhas = [...linhas].sort((a, b) => {
    for (const ordem of ordens) {
      const resultado = comparar(a, b, ordem)
      if (resultado !== 0) return resultado
    }
    return 0
  })

  const limite = Number(busca.get('limit') ?? linhas.length)
  const colunas = (busca.get('select') ?? '*').split(',')
  return linhas
    .slice(0, limite)
    .map((linha) =>
      colunas[0] === '*'
        ? { ...linha }
        : Object.fromEntries(colunas.map((coluna) => [coluna, linha[coluna] ?? null]))
    )
}

const servidor = createServer((pedido, resposta) => {
  const url = new URL(pedido.url ?? '/', `http://${pedido.headers.host ?? '127.0.0.1'}`)

  if (url.pathname === '/__estado' && pedido.method === 'GET') {
    responder(resposta, 200, estado)
    return
  }
  if (url.pathname.startsWith('/__modo/') && pedido.method === 'POST') {
    const modo = url.pathname.slice('/__modo/'.length)
    if (!MODOS.has(modo)) {
      responder(resposta, 400, { erro: `modo desconhecido: ${modo}` })
      return
    }
    estado.modo = modo
    responder(resposta, 200, estado)
    return
  }

  if (pedido.headers.apikey !== CHAVE_DO_BANCO_FALSO) {
    estado.recusadas += 1
    responder(resposta, 401, { message: 'chave errada para o banco falso' })
    return
  }
  if (url.pathname !== '/rest/v1/noticias' || pedido.method !== 'GET') {
    estado.desconhecidas += 1
    responder(resposta, 404, { message: `caminho desconhecido: ${url.pathname}` })
    return
  }

  estado.consultas += 1
  if (estado.modo === 'indisponivel') {
    responder(resposta, 503, { code: '42P01', message: TEXTO_DO_BANCO, details: TEXTO_DO_BANCO })
    return
  }
  const linhas = listarNoticias(url.searchParams)
  if (linhas === null) {
    estado.desconhecidas += 1
    responder(resposta, 400, { message: 'filtro que o banco falso não entende' })
    return
  }
  if (estado.modo === 'lento') {
    setTimeout(() => responder(resposta, 203, linhas), ATRASO_DO_MODO_LENTO)
    return
  }
  responder(resposta, 203, linhas)
})

servidor.listen(PORTA_DO_BANCO_FALSO, '127.0.0.1', () => {
  console.log(`banco falso do e2e em http://127.0.0.1:${PORTA_DO_BANCO_FALSO} (só esta máquina)`)
})

for (const sinal of ['SIGINT', 'SIGTERM'])
  process.on(sinal, () => servidor.close(() => process.exit(0)))
