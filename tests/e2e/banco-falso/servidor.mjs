#!/usr/bin/env node
/*
 * O banco falso do e2e: um servidor HTTP mínimo que responde às consultas de notícias e de
 * eventos da camada de dados (src/features/{noticias,eventos}/dados.ts) como o PostgREST do
 * Supabase. Ver o porquê em ./constantes.mjs.
 *
 *   node tests/e2e/banco-falso/servidor.mjs
 *
 * Só atende em 127.0.0.1, na porta PORTA_DO_BANCO_FALSO. Nenhum pedido sai da máquina.
 *
 * O QUE ELE ENTENDE
 *   GET /rest/v1/noticias?select=...&publicado=eq.true&arquivado=eq.false
 *       [&categoria=eq.<código>]&order=...&limit=<n>
 *   GET /rest/v1/eventos?select=...&publicado=eq.true&arquivado=eq.false
 *       &data_evento=<gte|lt>.<instante>&order=...&limit=<n>
 *     Filtra, ordena e corta as linhas abaixo, e devolve só as colunas pedidas.
 *   Qualquer outro caminho do banco: 404, contado como consulta desconhecida.
 *   Filtro, operador, coluna, ordem ou limite que ele não conhece: 400, contado como
 *   consulta desconhecida. Ele nunca responde ignorando uma parte do pedido.
 *   Chave errada no cabeçalho `apikey`: 401, contado como recusado.
 *
 * OS MODOS, para os estados das páginas (noticias-estados.spec.ts e eventos-estados.spec.ts):
 *   POST /__modo/normal           as notícias e os eventos de exemplo
 *   POST /__modo/vazio            nenhuma notícia e nenhum evento
 *   POST /__modo/categoria-vazia  nenhuma notícia em `paliativos`; `liga` e todas, normais
 *   POST /__modo/sem-proximos     nenhum evento de hoje em diante; os anteriores, normais
 *   POST /__modo/sem-anteriores   nenhum evento de antes de hoje; os próximos, normais
 *   POST /__modo/indisponivel     503, com um texto interno do banco no corpo
 *   POST /__modo/lento            os exemplos, só depois de ATRASO_DO_MODO_LENTO
 *                                 (./constantes.mjs), que é menos que os 5 s do tempo limite
 *                                 da camada de leitura
 *   GET  /__estado                o modo e as contagens, no total e por tabela
 *
 * POR QUE 203, E NÃO 200: o Next guarda no cache de dados, por 5 minutos e em disco
 * (.next/cache), toda resposta 200 de leitura com revalidação. Com 200, o modo trocado no
 * meio do teste não chegaria à página, e o resultado de uma execução chegaria à seguinte.
 * O 203 é sucesso para o cliente do Supabase (`res.ok`) e o Next não o guarda (só guarda
 * 200). É a única diferença declarada para o PostgREST.
 */
import { createServer } from 'node:http'
import {
  ATRASO_DO_MODO_LENTO,
  CHAVE_DO_BANCO_FALSO,
  PORTA_DO_BANCO_FALSO,
  TEXTO_DO_BANCO,
} from './constantes.mjs'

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

const MINUTO = 60_000
const DIA = 24 * 60 * MINUTO
const diaDeBrasilia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' })

/* A meia-noite de hoje em Brasília. O −3 é fixo de propósito: a conta não repete a do site
   (src/features/eventos/regras.ts), que é o que o e2e confere. Se o horário de verão voltar,
   esta linha muda. */
function inicioDeHoje() {
  return Date.parse(`${diaDeBrasilia.format(new Date())}T00:00:00-03:00`)
}

/*
 * Os eventos de exemplo, com a data relativa ao dia de Brasília e calculada A CADA consulta,
 * para o teste valer em qualquer dia e em qualquer hora (change pagina-eventos, D8):
 *   hoje às 00h00       em próximos, mesmo depois de a hora passar, e sem hora na tela;
 *   daqui a 30 dias     o que tem link de inscrição;
 *   daqui a 400 dias    sempre em outro ano, sem descrição e sem local;
 *   ontem às 22h00      já é hoje no horário universal, e mesmo assim em anteriores; com link
 *                       gravado, que a página não pode mostrar;
 *   30 dias atrás       sem link;
 *   rascunho, arquivado nunca aparecem.
 */
function listarEventosDeExemplo() {
  const hoje = inicioDeHoje()
  const evento = (final, titulo, dias, hora, resto = {}) => ({
    id: `00000000-0000-4000-8000-000000000${final}`,
    titulo: `[EXEMPLO] ${titulo}`,
    descricao: '[EXEMPLO] Descrição do evento.',
    data_evento: new Date(hoje + dias * DIA + hora * 60 * MINUTO)
      .toISOString()
      .replace('.000Z', '+00:00'),
    local: '[EXEMPLO] Local a definir',
    inscricao_url: null,
    ordem: 1,
    publicado: true,
    arquivado: false,
    ...resto,
  })
  return [
    evento('405', 'Evento de outro ano, sem descrição e sem local', 400, 9, {
      descricao: null,
      local: null,
    }),
    evento('401', 'Evento futuro, para a lista de próximos', 30, 19, {
      inscricao_url: 'https://exemplo.invalid/inscricao-de-exemplo',
    }),
    evento('403', 'Evento de hoje, sem horário informado', 0, 0),
    evento('402', 'Evento já realizado, para a lista de passados', -30, 19),
    evento('404', 'Evento de ontem à noite, com inscrição gravada', -1, 22, {
      inscricao_url: 'https://exemplo.invalid/inscricao-encerrada',
    }),
    evento('406', 'Evento em rascunho, que não aparece', 10, 19, { publicado: false }),
    evento('407', 'Evento arquivado, que não aparece', 11, 19, { arquivado: true }),
    evento('408', 'Evento anterior em rascunho, que não aparece', -10, 19, { publicado: false }),
    evento('409', 'Evento anterior arquivado, que não aparece', -11, 19, { arquivado: true }),
  ]
}

const MODOS = new Set([
  'normal',
  'vazio',
  'categoria-vazia',
  'sem-proximos',
  'sem-anteriores',
  'indisponivel',
  'lento',
])

const estado = {
  modo: 'normal',
  consultas: 0,
  recusadas: 0,
  desconhecidas: 0,
  porTabela: { noticias: 0, eventos: 0 },
}

function responder(resposta, status, corpo) {
  resposta.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  resposta.end(JSON.stringify(corpo))
}

/* As linhas de cada tabela no modo atual, e o que se pode pedir dela. */
const TABELAS = {
  noticias: {
    igual: ['publicado', 'arquivado', 'categoria'],
    instante: [],
    linhas: () => {
      if (estado.modo === 'vazio') return []
      if (estado.modo === 'categoria-vazia')
        return NOTICIAS.filter((linha) => linha.categoria !== 'paliativos')
      return NOTICIAS
    },
  },
  eventos: {
    igual: ['publicado', 'arquivado'],
    instante: ['data_evento'],
    linhas: () => {
      if (estado.modo === 'vazio') return []
      const hoje = inicioDeHoje()
      const ehProximo = (linha) => Date.parse(linha.data_evento) >= hoje
      const eventos = listarEventosDeExemplo()
      if (estado.modo === 'sem-proximos') return eventos.filter((linha) => !ehProximo(linha))
      if (estado.modo === 'sem-anteriores') return eventos.filter(ehProximo)
      return eventos
    },
  },
}

class PedidoDesconhecido extends Error {}

/* Um filtro do pedido (`coluna=operador.valor`) vira uma pergunta sobre a linha. */
function filtroDe(tabela, coluna, parametro) {
  const [, operador, valor] = /^([a-z]+)\.(.*)$/.exec(parametro) ?? []
  if (operador === 'eq' && tabela.igual.includes(coluna)) {
    const esperado = valor === 'true' ? true : valor === 'false' ? false : valor
    return (linha) => linha[coluna] === esperado
  }
  if ((operador === 'gte' || operador === 'lt') && tabela.instante.includes(coluna)) {
    const fronteira = Date.parse(valor)
    if (Number.isNaN(fronteira)) throw new PedidoDesconhecido(`${coluna}=${parametro}`)
    return operador === 'gte'
      ? (linha) => Date.parse(linha[coluna]) >= fronteira
      : (linha) => Date.parse(linha[coluna]) < fronteira
  }
  throw new PedidoDesconhecido(`${coluna}=${parametro}`)
}

/* `coluna.asc` e `coluna.desc`; o PostgREST trata a falta do sentido como crescente. */
function ordemDe(parte, colunas) {
  const [, coluna, sentido] = /^([a-z_]+)(?:\.(asc|desc))?$/.exec(parte) ?? []
  if (!coluna || !colunas.has(coluna)) throw new PedidoDesconhecido(`order=${parte}`)
  return { coluna, crescente: sentido !== 'desc' }
}

function comparar(a, b, { coluna, crescente }) {
  const x = a[coluna]
  const y = b[coluna]
  if (x === y) return 0
  return (x < y ? -1 : 1) * (crescente ? 1 : -1)
}

function consultar(nome, busca) {
  const tabela = TABELAS[nome]
  /* As colunas saem do exemplo completo, e não do modo, que pode não ter linha nenhuma. */
  const colunas = new Set(
    Object.keys(nome === 'eventos' ? listarEventosDeExemplo()[0] : NOTICIAS[0])
  )
  const filtros = []
  for (const [parametro, valor] of busca)
    if (!['select', 'order', 'limit'].includes(parametro))
      filtros.push(filtroDe(tabela, parametro, valor))

  const ordens = (busca.get('order') ?? '')
    .split(',')
    .filter(Boolean)
    .map((parte) => ordemDe(parte, colunas))
  const limite = busca.get('limit')
  if (limite !== null && !/^\d+$/.test(limite)) throw new PedidoDesconhecido(`limit=${limite}`)
  const pedidas = (busca.get('select') ?? '*').split(',').map((coluna) => coluna.trim())
  if (pedidas[0] !== '*')
    for (const coluna of pedidas)
      if (!colunas.has(coluna)) throw new PedidoDesconhecido(`select=${coluna}`)

  return tabela
    .linhas()
    .filter((linha) => filtros.every((passa) => passa(linha)))
    .sort((a, b) => {
      for (const ordem of ordens) {
        const resultado = comparar(a, b, ordem)
        if (resultado !== 0) return resultado
      }
      return 0
    })
    .slice(0, limite === null ? undefined : Number(limite))
    .map((linha) =>
      pedidas[0] === '*'
        ? { ...linha }
        : Object.fromEntries(pedidas.map((coluna) => [coluna, linha[coluna]]))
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
  const nome = /^\/rest\/v1\/([a-z_]+)$/.exec(url.pathname)?.[1] ?? ''
  if (!Object.hasOwn(TABELAS, nome) || pedido.method !== 'GET') {
    estado.desconhecidas += 1
    responder(resposta, 404, { message: `caminho desconhecido: ${url.pathname}` })
    return
  }

  estado.consultas += 1
  estado.porTabela[nome] += 1
  /* Antes do modo: pedido que ele não entende é acusado em todo modo, e não só no normal. */
  let linhas
  try {
    linhas = consultar(nome, url.searchParams)
  } catch (erro) {
    if (!(erro instanceof PedidoDesconhecido)) throw erro
    estado.desconhecidas += 1
    responder(resposta, 400, { message: `o banco falso não entende: ${erro.message}` })
    return
  }
  if (estado.modo === 'indisponivel') {
    responder(resposta, 503, { code: '42P01', message: TEXTO_DO_BANCO, details: TEXTO_DO_BANCO })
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
