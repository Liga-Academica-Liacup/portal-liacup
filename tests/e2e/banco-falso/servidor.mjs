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
 *   GET /rest/v1/eventos?select=...&publicado=eq.true&arquivado=eq.false&order=...&limit=<n>
 *     Sem data: a camada lê os eventos de uma vez e os divide pelo dia (change
 *     banco-sempre-acordado, D4). Pedido com data é desconhecido.
 *     Filtra, ordena e corta as linhas abaixo, e devolve só as colunas pedidas.
 *   GET /storage/v1/object/fotos-das-noticias/<identificador>
 *     A foto (change imagem-das-noticias, D11), gerada aqui por programa. Como o armazenamento de
 *     verdade, só abre a de uma notícia publicada e não arquivada, e responde a mesma coisa à que não
 *     existe. Conta em `fotos`. Uma das três notícias tem foto, a 301.
 *   Qualquer outro caminho do banco: 404, contado como consulta desconhecida.
 *   Filtro, operador, coluna, ordem ou limite que ele não conhece: 400, contado como
 *   consulta desconhecida. Ele nunca responde ignorando uma parte do pedido.
 *   Chave errada no cabeçalho `apikey`: 401, contado como recusado.
 *   O serviço de contas (/auth/v1/...) e a contagem de tentativas de entrar: 404, contado só em
 *   `contas`. Com o painel desligado, esse número é sempre 0 (painel-desligado.spec.ts).
 *
 * OS MODOS, para os estados das páginas (noticias-estados.spec.ts, eventos-estados.spec.ts e
 * inicial-estados.ts):
 *   POST /__modo/normal           as notícias e os eventos de exemplo
 *   POST /__modo/vazio            nenhuma notícia e nenhum evento
 *   POST /__modo/categoria-vazia  nenhuma notícia em `paliativos`; `liga` e todas, normais
 *   POST /__modo/sem-proximos     nenhum evento de hoje em diante; os anteriores, normais
 *   POST /__modo/sem-anteriores   nenhum evento de antes de hoje; os próximos, normais
 *   POST /__modo/indisponivel     503, com um texto interno do banco no corpo
 *   POST /__modo/lento            os exemplos, só depois de ATRASO_DO_MODO_LENTO
 *                                 (./constantes.mjs), que é menos que os 5 s do tempo limite
 *                                 da camada de leitura
 *   Os da inicial (change inicio-com-agenda-e-noticias, D8). O que o nome não diz fica normal:
 *   POST /__modo/um-evento        só o próximo com inscrição
 *   POST /__modo/dois-eventos     só os dois próximos mais perto
 *   POST /__modo/uma-noticia      só a notícia com link
 *   POST /__modo/tres-noticias    três publicadas
 *   POST /__modo/muitos           cinco próximos e quatro notícias publicadas
 *   POST /__modo/eventos-fora     503 só na consulta de eventos
 *   POST /__modo/noticias-fora    503 só na consulta de notícias
 *   POST /__modo/lento-curto      os exemplos, depois de ATRASO_DO_MODO_LENTO_CURTO
 *   POST /__modo/mudo             recebe o pedido e nunca responde
 *   Os da foto (change imagem-das-noticias, D11), com as notícias e os eventos normais:
 *   POST /__modo/fotos-fora       503 só no armazenamento
 *   POST /__modo/fotos-mudas      o armazenamento nunca responde
 *   O de "Mostrar mais" (Emenda 1 da imagem-das-noticias), com os eventos normais:
 *   POST /__modo/muitas-noticias  trinta publicadas, 18 em `liga` e 12 em `paliativos`
 *   Os sem evento futuro (D3b). "sem-proximos", acima, tem dois anteriores:
 *   POST /__modo/um-anterior         só o de ontem, com inscrição gravada
 *   POST /__modo/tres-anteriores     os dois e um de outro ano
 *   POST /__modo/muitos-anteriores   quatro
 *   POST /__modo/sem-proximos-fora   503 só na consulta de eventos
 *   POST /__modo/sem-proximos-lento  os eventos, depois de ATRASO_DO_MODO_LENTO
 *   POST /__modo/sem-proximos-mudo   a consulta de eventos nunca responde
 *   O do tipo, do fim e da observação (change publicar-eventos, D1), que só estas linhas têm:
 *   POST /__modo/eventos-completos   dois próximos e um anterior com os três campos
 *   POST /__modo/eventos-no-maximo   um de cada lado sem nenhum espaço e outro com palavras, todo texto no maior tamanho
 *   O do site à parte (change banco-sempre-acordado, D7):
 *   POST /__modo/guardavel        os exemplos, com 200: a ÚNICA resposta que o site guarda. Só o
 *                                 banco-com-falha.spec.ts o usa, por último, e só com o site à
 *                                 parte: na 3003, a resposta guardada mudaria os outros testes
 *   GET  /__estado                o modo e as contagens, no total e por tabela
 *
 * AS CONTAGENS DO FIM: cada consulta entra, quando acaba, em `terminadas` (a resposta saiu
 * inteira) ou em `canceladas` (quem pediu desistiu antes). A que ainda espera não está em
 * nenhuma das duas. `comItens` conta as terminadas com sucesso (200 ou 203). `ultimaDuracao` diz quantos milissegundos durou a última que acabou.
 *
 * POR QUE 203, E NÃO 200: a camada de leitura guarda, por 5 minutos e em disco (.next/cache),
 * toda resposta 200. Com 200, o modo trocado no meio do teste não chegaria à página, e o
 * resultado de uma execução chegaria à seguinte. O 203 é sucesso para o cliente do Supabase
 * (`res.ok`), e a camada o serve sem guardar. É a única diferença declarada para o PostgREST.
 */
import { createServer } from 'node:http'
import sharp from 'sharp'
import {
  ATRASO_DO_MODO_LENTO,
  ATRASO_DO_MODO_LENTO_CURTO,
  CHAVE_DO_BANCO_FALSO,
  PORTA_DO_BANCO_FALSO,
  TEXTO_DO_BANCO,
} from './constantes.mjs'

/*
 * As notícias de supabase/dados-de-exemplo.sql (ids 301 a 303), com o mesmo texto e o
 * mesmo link_externo: só a 301 tem, num domínio que não existe (exemplo.invalid, RFC
 * 2606), e o e2e mede o link do título nela (pagina-noticias, rodada 5, D12). É também a
 * única com foto: o link tem de cobrir a foto, e ao lado dela fica um cartão sem foto.
 */
const NOTICIAS = [
  {
    id: '00000000-0000-4000-8000-000000000301',
    titulo: '[EXEMPLO] Título de notícia para desenhar a listagem',
    resumo:
      '[EXEMPLO] Resumo de duas linhas, do tamanho que a lista de notícias vai receber de verdade, para o cartão ser desenhado no comprimento certo.',
    foto_arquivo: '00000000-0000-4000-8000-000000000f01',
    foto_descricao: '[EXEMPLO] Manchas lilás e verdes, geradas por programa',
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
    foto_arquivo: null,
    foto_descricao: null,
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
    foto_arquivo: null,
    foto_descricao: null,
    link_externo: null,
    data_noticia: '2026-06-10',
    ordem: 3,
    publicado: true,
    arquivado: true,
    categoria: 'liga',
    fonte: null,
  },
]

/* Só nos modos `tres-noticias` (a primeira) e `muitos` (as duas), sem link. */
const NOTICIAS_A_MAIS = [
  { final: '304', titulo: '[EXEMPLO] Notícia a mais, entre as duas outras', data: '2026-07-20' },
  { final: '305', titulo: '[EXEMPLO] Notícia a mais, a mais recente de todas', data: '2026-08-10' },
].map(({ final, titulo, data }) => ({
  ...NOTICIAS[1],
  id: `00000000-0000-4000-8000-000000000${final}`,
  titulo,
  data_noticia: data,
}))

/*
 * Só no modo `muitas-noticias`, no lugar das outras: trinta, da mais nova para a mais velha, com o número no título.
 * Uma em cada cinco não tem foto, e uma em cada duas tem link. Em `paliativos` são 12 exatas, o maior número em que não
 * há botão. Cada foto tem o próprio endereço, para se contar qual foi pedida; a imagem é a mesma.
 */
const MUITAS_NOTICIAS = Array.from({ length: 30 }, (_, i) => {
  const numero = String(i + 1).padStart(2, '0')
  const comFoto = (i + 1) % 5 !== 0
  return {
    ...NOTICIAS[0],
    id: `00000000-0000-4000-8000-0000000005${numero}`,
    titulo: `[EXEMPLO] Notícia ${numero} de 30`,
    foto_arquivo: comFoto ? `00000000-0000-4000-8000-000000000e${numero}` : null,
    foto_descricao: comFoto ? `[EXEMPLO] Manchas da notícia ${numero}` : null,
    link_externo: i % 2 === 0 ? `https://exemplo.invalid/noticia-${numero}` : null,
    data_noticia: `2026-06-${String(30 - i).padStart(2, '0')}`,
    ordem: 1,
    categoria: [2, 4].includes((i + 1) % 5) ? 'paliativos' : 'liga',
  }
})

/*
 * A foto da 301: manchas de cor, sempre os mesmos pontos, 1200 × 750, em WebP. Não é de ninguém.
 */
function gerarFoto() {
  const [largura, altura] = [1200, 750]
  const pontos = Buffer.alloc(largura * altura * 3)
  for (let y = 0; y < altura; y += 1)
    for (let x = 0; x < largura; x += 1) {
      const onda = Math.sin(x / 90) + Math.cos(y / 70) + Math.sin((x + y) / 130)
      const grao = (x * 31 + y * 17) % 13
      pontos.set(
        [150 + onda * 25 + grao, 140 - onda * 20 + grao, 165 + onda * 15],
        (y * largura + x) * 3
      )
    }
  return sharp(pontos, { raw: { width: largura, height: altura, channels: 3 } })
    .webp({ quality: 80 })
    .toBuffer()
}
const FOTO = await gerarFoto()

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
 * No modo `muitos`, mais dois próximos: daqui a 5 e a 60 dias. Nos modos `tres-anteriores` e
 * `muitos-anteriores`, um de 400 dias atrás, sempre em outro ano; no último, mais um, de 5.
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
    /* Os três da publicar-eventos: nulos aqui, para os eventos de antes ficarem como eram. */
    tipo: null,
    data_fim: null,
    observacao: null,
    inscricao_url: null,
    ordem: 1,
    publicado: true,
    arquivado: false,
    ...resto,
  })
  const doModoCompleto = (dias, fim) => ({
    tipo: '[EXEMPLO] Roda de conversa',
    data_fim: new Date(hoje + dias * DIA + fim * 60 * MINUTO)
      .toISOString()
      .replace('.000Z', '+00:00'),
    observacao: '[EXEMPLO] Aberto ao público',
  })
  if (estado.modo === 'eventos-completos')
    return [
      evento('420', 'Evento com tipo, fim, observação e inscrição', 7, 19, {
        ...doModoCompleto(7, 21),
        inscricao_url: 'https://exemplo.invalid/inscricao-de-exemplo',
      }),
      evento('421', 'Evento com tipo, fim e observação', 9, 14, doModoCompleto(9, 16)),
      evento('422', 'Evento realizado, com tipo, fim e observação', -7, 19, {
        ...doModoCompleto(-7, 21),
        inscricao_url: 'https://exemplo.invalid/inscricao-encerrada',
      }),
    ]
  if (estado.modo === 'eventos-no-maximo') {
    const comPalavras = (n) =>
      'Palavras de exemplo, com acentuação, até o fim. '.repeat(50).slice(0, n - 1) + '.'
    const noMaximo = (final, dias, encher) => ({
      ...evento(final, '', dias, 19, { inscricao_url: 'https://exemplo.invalid/inscricao' }),
      ...doModoCompleto(dias, 21),
      titulo: encher(200),
      tipo: encher(60),
      local: encher(200),
      observacao: encher(120),
      descricao: encher(2000),
    })
    const semEspaco = (n) => 'W'.repeat(n)
    return [
      noMaximo('430', 7, semEspaco),
      noMaximo('431', 9, comPalavras),
      noMaximo('432', -7, semEspaco),
      noMaximo('433', -9, comPalavras),
    ]
  }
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
    ...(estado.modo === 'muitos'
      ? [
          evento('410', 'Evento a mais, daqui a 60 dias', 60, 10),
          evento('411', 'Evento a mais, daqui a 5 dias', 5, 14),
        ]
      : []),
    ...(['tres-anteriores', 'muitos-anteriores'].includes(estado.modo)
      ? [evento('412', 'Evento a mais, de outro ano, já realizado', -400, 9)]
      : []),
    ...(estado.modo === 'muitos-anteriores'
      ? [evento('413', 'Evento a mais, de 5 dias atrás', -5, 14)]
      : []),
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
  'um-evento',
  'dois-eventos',
  'uma-noticia',
  'tres-noticias',
  'muitos',
  'eventos-fora',
  'noticias-fora',
  'lento-curto',
  'mudo',
  'um-anterior',
  'tres-anteriores',
  'muitos-anteriores',
  'sem-proximos-fora',
  'sem-proximos-lento',
  'sem-proximos-mudo',
  'guardavel',
  'fotos-fora',
  'fotos-mudas',
  'muitas-noticias',
  'eventos-completos',
  'eventos-no-maximo',
])

/* Os modos sem nenhum evento de hoje em diante. */
const SEM_PROXIMOS = new Set([
  'sem-proximos',
  'um-anterior',
  'tres-anteriores',
  'muitos-anteriores',
  'sem-proximos-fora',
  'sem-proximos-lento',
  'sem-proximos-mudo',
])

/* O que cada modo derruba com 503. */
const FORA = {
  indisponivel: ['noticias', 'eventos'],
  'eventos-fora': ['eventos'],
  'noticias-fora': ['noticias'],
  'sem-proximos-fora': ['eventos'],
}

/* O que nunca responde, por modo. */
const MUDOS = { mudo: ['noticias', 'eventos'], 'sem-proximos-mudo': ['eventos'] }

/* O atraso de cada tabela, por modo. */
const ATRASOS = {
  lento: { noticias: ATRASO_DO_MODO_LENTO, eventos: ATRASO_DO_MODO_LENTO },
  'lento-curto': { noticias: ATRASO_DO_MODO_LENTO_CURTO, eventos: ATRASO_DO_MODO_LENTO_CURTO },
  'sem-proximos-lento': { eventos: ATRASO_DO_MODO_LENTO },
}

const estado = {
  modo: 'normal',
  consultas: 0,
  recusadas: 0,
  desconhecidas: 0,
  contas: 0,
  porTabela: { noticias: 0, eventos: 0 },
  terminadas: { noticias: 0, eventos: 0 },
  canceladas: { noticias: 0, eventos: 0 },
  comItens: { noticias: 0, eventos: 0 },
  ultimaDuracao: { noticias: 0, eventos: 0 },
  /* Os pedidos de foto, e quantos levaram a foto. Não entram em `consultas`. */
  fotos: { pedidas: 0, abertas: 0 },
}

function responder(resposta, status, corpo) {
  resposta.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  resposta.end(JSON.stringify(corpo))
}

/* As linhas de cada tabela no modo atual, e o que se pode pedir dela. */
const TABELAS = {
  noticias: {
    igual: ['publicado', 'arquivado', 'categoria'],
    linhas: () => {
      if (estado.modo === 'vazio') return []
      if (estado.modo === 'categoria-vazia')
        return NOTICIAS.filter((linha) => linha.categoria !== 'paliativos')
      if (estado.modo === 'uma-noticia') return NOTICIAS.slice(0, 1)
      if (estado.modo === 'tres-noticias') return [...NOTICIAS, NOTICIAS_A_MAIS[0]]
      if (estado.modo === 'muitas-noticias') return MUITAS_NOTICIAS
      if (estado.modo === 'muitos') return [...NOTICIAS, ...NOTICIAS_A_MAIS]
      return NOTICIAS
    },
  },
  eventos: {
    igual: ['publicado', 'arquivado'],
    linhas: () => {
      if (estado.modo === 'vazio') return []
      const hoje = inicioDeHoje()
      const ehProximo = (linha) => Date.parse(linha.data_evento) >= hoje
      const eventos = listarEventosDeExemplo()
      if (estado.modo === 'um-anterior') return eventos.filter(({ id }) => id.endsWith('404'))
      if (SEM_PROXIMOS.has(estado.modo)) return eventos.filter((linha) => !ehProximo(linha))
      if (estado.modo === 'sem-anteriores') return eventos.filter(ehProximo)
      if (estado.modo === 'um-evento') return eventos.filter(({ id }) => id.endsWith('401'))
      if (estado.modo === 'dois-eventos') return eventos.filter(({ id }) => /40[13]$/.test(id))
      return eventos
    },
  },
}

/* Os cabeçalhos a mais são de propósito: nenhum pode chegar a quem visita o site. */
const DO_ARMAZENAMENTO = {
  'cache-control': 'public, max-age=31536000',
  etag: '"etag-do-armazenamento-falso"',
  'sb-request-id': 'pedido-do-armazenamento-falso',
}

function responderFoto(resposta, arquivo) {
  estado.fotos.pedidas += 1
  if (estado.modo === 'fotos-mudas') return
  if (estado.modo === 'fotos-fora') {
    responder(resposta, 503, { statusCode: '503', message: TEXTO_DO_BANCO })
    return
  }
  const aberta = TABELAS.noticias
    .linhas()
    .some((linha) => linha.publicado && !linha.arquivado && linha.foto_arquivo === arquivo)
  if (!aberta) {
    responder(resposta, 400, {
      statusCode: '404',
      error: 'not_found',
      message: `Object not found ${TEXTO_DO_BANCO}`,
    })
    return
  }
  estado.fotos.abertas += 1
  resposta.writeHead(200, { ...DO_ARMAZENAMENTO, 'content-type': 'image/webp' })
  resposta.end(FOTO)
}

class PedidoDesconhecido extends Error {}

/* Um filtro do pedido (`coluna=operador.valor`) vira uma pergunta sobre a linha. */
function filtroDe(tabela, coluna, parametro) {
  const [, operador, valor] = /^([a-z]+)\.(.*)$/.exec(parametro) ?? []
  if (operador === 'eq' && tabela.igual.includes(coluna)) {
    const esperado = valor === 'true' ? true : valor === 'false' ? false : valor
    return (linha) => linha[coluna] === esperado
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

  if (/^\/(?:auth\/v1|rest\/v1\/rpc\/contar_tentativa)\b/.test(url.pathname)) {
    estado.contas += 1
    responder(resposta, 404, { message: 'o banco falso não tem contas' })
    return
  }

  if (pedido.headers.apikey !== CHAVE_DO_BANCO_FALSO) {
    estado.recusadas += 1
    responder(resposta, 401, { message: 'chave errada para o banco falso' })
    return
  }
  const arquivo = /^\/storage\/v1\/object\/fotos-das-noticias\/([^/]+)$/.exec(url.pathname)?.[1]
  if (arquivo && pedido.method === 'GET') {
    responderFoto(resposta, arquivo)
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
  const comeco = performance.now()
  resposta.once('close', () => {
    estado.ultimaDuracao[nome] = Math.round(performance.now() - comeco)
    estado[resposta.writableFinished ? 'terminadas' : 'canceladas'][nome] += 1
    if (resposta.writableFinished && resposta.statusCode < 300) estado.comItens[nome] += 1
  })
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
  if (MUDOS[estado.modo]?.includes(nome)) return
  if (FORA[estado.modo]?.includes(nome)) {
    responder(resposta, 503, { code: '42P01', message: TEXTO_DO_BANCO, details: TEXTO_DO_BANCO })
    return
  }
  const atraso = ATRASOS[estado.modo]?.[nome]
  if (atraso !== undefined) {
    setTimeout(() => responder(resposta, 203, linhas), atraso)
    return
  }
  responder(resposta, estado.modo === 'guardavel' ? 200 : 203, linhas)
})

servidor.listen(PORTA_DO_BANCO_FALSO, '127.0.0.1', () => {
  console.log(`banco falso do e2e em http://127.0.0.1:${PORTA_DO_BANCO_FALSO} (só esta máquina)`)
})

for (const sinal of ['SIGINT', 'SIGTERM'])
  process.on(sinal, () => servidor.close(() => process.exit(0)))
