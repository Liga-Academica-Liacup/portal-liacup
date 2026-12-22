/*
 * O QUE A INICIAL COM A R2 LIGADA TEM DE MOSTRAR, e a leitura dela (change
 * inicio-com-agenda-e-noticias, tarefas 3.1 a 3.3, 3.6 e 3.7). Não é spec: usam-no o
 * inicial-com-a-r2.spec.ts, o inicial-estados.ts e o navegadores.spec.ts.
 *
 * O texto de apoio e a frase sem eventos vêm do documento de conteúdo (leitura-da-inicial.ts).
 * Os rótulos do protótipo e as outras frases, aprovadas na Q3, estão escritos aqui, e não
 * importados de src/: o teste confere o código e não pode partir do mesmo valor.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { ALVO_MINIMO, contarPedidos } from './apoio'
import { TEXTO_DO_BANCO } from './banco-falso/constantes.mjs'
import type { EventoEsperado } from './eventos-de-exemplo'
import {
  ABRE_EM_NOVA_ABA,
  ANTERIORES,
  INSCRICAO,
  LOCAL,
  PROXIMOS,
  hojeEmBrasilia,
  quandoEsperado,
} from './eventos-de-exemplo'
import { DOC, REF } from './leitura-da-inicial'
import { medirAlvos, rolagemHorizontal, violacoesDoAxe } from './r2-ligada'

export const AGENDA = 'Próximos eventos'
/* Sem evento futuro, o bloco mostra os que já aconteceram (D3b). */
export const ULTIMOS = 'Últimos eventos'
export const NOTICIAS = 'O que anda acontecendo'
export const VER_AGENDA = 'Ver agenda completa'
export const TODAS_AS_NOTICIAS = 'Todas as notícias'
export const NOME_DO_INSTAGRAM = `Instagram da LIACUP, ${DOC.instagram} ${ABRE_EM_NOVA_ABA}`
export const ACOMPANHAR = `Acompanhar no Instagram ${ABRE_EM_NOVA_ABA}`
export const TENTAR_DE_NOVO = 'Tentar de novo'

/*
 * Os quatro painéis (D5b): título, apoio e uma ação só. O dos eventos é a frase do documento. O
 * das notícias vazias não tem botão: a ação é o @ da frase, para o botão não se repetir.
 */
const TITULO_SEM_EVENTO = 'Nosso próximo encontro está sendo preparado.'
if (!DOC.semEvento.startsWith(`${TITULO_SEM_EVENTO} `))
  throw new Error('a frase sem eventos do documento não começa pelo título do painel')
const EM_NOVA_ABA = `${REF.contato.destinoDoInstagram} → _blank noopener noreferrer`
const DE_NOVO = `${TENTAR_DE_NOVO} → /`
const TENTE = 'Tente de novo em alguns minutos.'
type PainelEsperado = { titulo: string; apoio: string; acao: string; naFrase?: true }
const PAINEIS = {
  semEvento: {
    titulo: TITULO_SEM_EVENTO,
    apoio: DOC.semEvento.slice(TITULO_SEM_EVENTO.length + 1),
    acao: `${ACOMPANHAR} → ${EM_NOVA_ABA}`,
  },
  eventosFora: {
    titulo: 'Não conseguimos carregar os eventos agora.',
    apoio: TENTE,
    acao: DE_NOVO,
  },
  semNoticia: {
    titulo: 'Nenhuma notícia publicada ainda.',
    apoio: `As notícias da Liga vão aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram ${DOC.instagram}.`,
    acao: `${NOME_DO_INSTAGRAM} → ${EM_NOVA_ABA}`,
    naFrase: true,
  },
  noticiasFora: {
    titulo: 'Não conseguimos carregar as notícias agora.',
    apoio: TENTE,
    acao: DE_NOVO,
  },
} satisfies Record<string, PainelEsperado>
const EDUCATIVO = [
  'Conteúdo educativo',
  'Cuidados paliativos, explicados sem rodeio',
  'Ler o material',
]

const documento = readFileSync(join(process.cwd(), 'docs', 'conteudo-institucional.md'), 'utf8')
const TITULO_DO_HERO = /### 2\.0[\s\S]*?\*\*Título:\*\*\s*(.+)/.exec(documento)?.[1]?.trim() ?? ''
if (!TITULO_DO_HERO) throw new Error('conteudo-institucional.md §2.0 sem o título')

/* As colunas do texto e dos eventos ficam lado a lado acima de 1024 px; as da linha do evento
   e as três das notícias, acima de 768 px (D3 e D4). */
const UMA_COLUNA_NA_AGENDA = 1024
const UMA_COLUNA_NOS_CARTOES = 768
/* A partir daqui, a frase dos últimos eventos cabe numa linha (D5b). */
const FRASE_NUMA_LINHA = 1280

const [HOJE, COM_INSCRICAO] = PROXIMOS as [EventoEsperado, EventoEsperado]
const EM_CINCO_DIAS: EventoEsperado = {
  ...HOJE,
  titulo: '[EXEMPLO] Evento a mais, daqui a 5 dias',
  dias: 5,
  hora: '14h00',
  local: LOCAL,
}

const [ONTEM, HA_UM_MES] = ANTERIORES as [EventoEsperado, EventoEsperado]
const HA_CINCO_DIAS: EventoEsperado = {
  ...HA_UM_MES,
  titulo: '[EXEMPLO] Evento a mais, de 5 dias atrás',
  dias: -5,
  hora: '14h00',
}
const DE_OUTRO_ANO: EventoEsperado = {
  ...HA_UM_MES,
  titulo: '[EXEMPLO] Evento a mais, de outro ano, já realizado',
  dias: -400,
  hora: '09h00',
}

type NoticiaEsperada = { titulo: string; link: boolean }
const COM_LINK = { titulo: '[EXEMPLO] Título de notícia para desenhar a listagem', link: true }
const SEGUNDA = {
  titulo: '[EXEMPLO] Segunda notícia, para a lista ter mais de um item',
  link: false,
}
const ENTRE_AS_DUAS = { titulo: '[EXEMPLO] Notícia a mais, entre as duas outras', link: false }
const MAIS_RECENTE = { titulo: '[EXEMPLO] Notícia a mais, a mais recente de todas', link: false }

export type BlocosEsperados = {
  eventos: readonly EventoEsperado[] | 'fora'
  /** Os eventos são os últimos, porque não há futuro. */
  ultimos?: true
  /** Não há futuro, e não se sabe dos anteriores: "Ver agenda completa" fica (D5b). */
  semSaber?: true
  noticias: readonly NoticiaEsperada[] | 'fora'
}

export const NORMAL: BlocosEsperados = { eventos: PROXIMOS, noticias: [COM_LINK, SEGUNDA] }
export const VAZIOS: BlocosEsperados = { eventos: [], noticias: [] }
export const FORA: BlocosEsperados = { eventos: 'fora', noticias: 'fora' }
export const UM_EVENTO: BlocosEsperados = { ...NORMAL, eventos: [COM_INSCRICAO] }
export const DOIS_EVENTOS: BlocosEsperados = { ...NORMAL, eventos: [HOJE, COM_INSCRICAO] }
export const UMA_NOTICIA: BlocosEsperados = { ...NORMAL, noticias: [COM_LINK] }
export const TRES_NOTICIAS: BlocosEsperados = {
  ...NORMAL,
  noticias: [COM_LINK, ENTRE_AS_DUAS, SEGUNDA],
}
export const MUITOS: BlocosEsperados = {
  eventos: [HOJE, EM_CINCO_DIAS, COM_INSCRICAO],
  noticias: [MAIS_RECENTE, COM_LINK, ENTRE_AS_DUAS],
}
export const SEM_EVENTOS_NO_AR: BlocosEsperados = { ...NORMAL, eventos: 'fora' }
export const SEM_NOTICIAS_NO_AR: BlocosEsperados = { ...NORMAL, noticias: 'fora' }
export const SEM_SABER: BlocosEsperados = { ...NORMAL, eventos: [], semSaber: true }
export const UM_ANTERIOR: BlocosEsperados = { ...NORMAL, ultimos: true, eventos: [ONTEM] }
export const DOIS_ANTERIORES: BlocosEsperados = { ...NORMAL, ultimos: true, eventos: ANTERIORES }
export const TRES_ANTERIORES: BlocosEsperados = {
  ...NORMAL,
  ultimos: true,
  eventos: [ONTEM, HA_UM_MES, DE_OUTRO_ANO],
}
export const MUITOS_ANTERIORES: BlocosEsperados = {
  ...NORMAL,
  ultimos: true,
  eventos: [ONTEM, HA_CINCO_DIAS, HA_UM_MES],
}

/** O que a página mostra, numa leitura só. As caixas são da janela, sem rolar. */
async function lerInicial(page: Page) {
  return page.getByRole('main').evaluate((main) => {
    const n = (texto: string | null | undefined) => (texto ?? '').replace(/\s+/g, ' ').trim()
    const caixa = (elemento: Element | null | undefined) => {
      const { left, right, top, bottom, width, height } =
        elemento?.getBoundingClientRect() ?? new DOMRect()
      return { left, right, top, bottom, width, height }
    }
    const bloco = (secao: Element | null | undefined) => {
      const lista = secao?.querySelector('ul')
      const grade = (lista ?? secao?.querySelector('[role="status"]'))?.closest('section > div')
      return {
        paragrafos: Array.from(secao?.querySelectorAll('p') ?? [])
          .filter((p) => !p.closest('article, [role="status"]'))
          .map((p) => n(p.textContent)),
        alertas: secao?.querySelectorAll('[role="alert"], [aria-live="assertive"]').length ?? 0,
        paineis: Array.from(secao?.querySelectorAll('[role="status"]') ?? []).map((mensagem) => {
          const painel = mensagem.parentElement
          const acao = mensagem.nextElementSibling
          return {
            titulo: Array.from(mensagem.querySelectorAll('h3')).map((h3) => n(h3.textContent)),
            apoio: Array.from(mensagem.querySelectorAll('p')).map((p) => n(p.textContent)),
            texto: n(mensagem.textContent),
            links: [mensagem, painel].map((onde) => onde?.querySelectorAll('a, button').length),
            decorativo: mensagem.previousElementSibling?.getAttribute('aria-hidden') === 'true',
            caixa: caixa(painel),
            partes: [mensagem.previousElementSibling, mensagem, ...(acao ? [acao] : [])].map(caixa),
          }
        }),
        links: Array.from(secao?.querySelectorAll('a') ?? [])
          .filter((a) => !a.closest('article'))
          .map((a) => {
            const nome = a.getAttribute('aria-label') ?? n(a.textContent)
            const alvo = `${a.getAttribute('target') ?? ''} ${a.getAttribute('rel') ?? ''}`.trim()
            return [nome, a.getAttribute('href'), alvo].filter(Boolean).join(' → ')
          }),
        grade: caixa(grade),
        texto: caixa(secao?.querySelector('h2')?.parentElement),
        acimaDaLista: {
          texto: n(lista?.previousElementSibling?.textContent),
          caixa: caixa(lista?.previousElementSibling),
          linhas: lista?.previousElementSibling
            ? Math.round(
                lista.previousElementSibling.getBoundingClientRect().height /
                  parseFloat(getComputedStyle(lista.previousElementSibling).lineHeight)
              )
            : 0,
        },
        larguraDaColuna: caixa(
          secao?.querySelector('[role="status"]')?.parentElement?.closest('section > div > *')
        ).width,
        coluna: caixa(lista ?? secao?.querySelector('[role="status"]')?.parentElement),
        itens: Array.from(lista?.children ?? []).map((item) => {
          const artigo = item.querySelector('article')
          const data = artigo?.querySelector('time')
          const partes = Array.from(artigo?.children ?? []).map(caixa)
          /* Quanto a etiqueta passa do texto dela, fora o preenchimento e a borda. */
          const etiqueta = artigo?.querySelector('p > span')
          let sobraDaEtiqueta: number | null = null
          if (etiqueta) {
            const trecho = document.createRange()
            trecho.selectNodeContents(etiqueta)
            const estilo = getComputedStyle(etiqueta)
            sobraDaEtiqueta = [
              trecho.getBoundingClientRect().width,
              parseFloat(estilo.paddingLeft),
              parseFloat(estilo.paddingRight),
              parseFloat(estilo.borderLeftWidth),
              parseFloat(estilo.borderRightWidth),
            ].reduce((sobra, parte) => sobra - parte, etiqueta.getBoundingClientRect().width)
          }
          return {
            caixa: caixa(artigo),
            partes,
            sobraDaEtiqueta,
            titulo: n(artigo?.querySelector('h3')?.textContent),
            quando: Array.from(data?.children ?? []).map((parte) =>
              [n(parte.textContent), parte.getAttribute('aria-hidden') ?? 'lido'].join('/')
            ),
            iso: data?.getAttribute('datetime') ?? '',
            linhas: Array.from(artigo?.querySelectorAll('p') ?? []).map((p) => n(p.textContent)),
            links: Array.from(artigo?.querySelectorAll('a, button, [tabindex]') ?? []).map((a) =>
              ['href', 'target', 'rel'].map((atributo) => a.getAttribute(atributo)).join(' ')
            ),
            icones: Array.from(artigo?.querySelectorAll('svg') ?? []).filter((svg) =>
              svg.closest('h3 a [aria-hidden="true"], h3 a svg[aria-hidden="true"]')
            ).length,
            imagens: artigo?.querySelectorAll('img, svg, picture').length ?? 0,
          }
        }),
      }
    }
    const comTitulo = (...titulos: string[]) =>
      Array.from(main.querySelectorAll('section')).find((secao) =>
        titulos.includes(n(secao.querySelector('h2')?.textContent))
      )
    return {
      blocos: Array.from(main.querySelectorAll('section')).map(
        (secao) => n(secao.querySelector('h1, h2')?.textContent) || 'números'
      ),
      titulos: Array.from(main.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
        (titulo) => `${titulo.tagName.toLowerCase()} ${n(titulo.textContent)}`
      ),
      texto: n((main as HTMLElement).innerText),
      agenda: bloco(comTitulo('Próximos eventos', 'Últimos eventos')),
      noticias: bloco(comTitulo('O que anda acontecendo')),
    }
  })
}

const perto = (a: number, b: number) => Math.abs(a - b) <= 1

type Lido = Awaited<ReturnType<typeof lerInicial>>['agenda']

/*
 * O painel de um estado (D5b): as partes, uma ação só, a largura da coluna e o desenho, em linha
 * acima de 768 px e empilhado até ali. `null`: o bloco tem itens, e nenhum painel.
 */
function problemasDoPainel(
  onde: string,
  { paineis, alertas }: Lido,
  certo: PainelEsperado | null,
  larguraDaColuna: number,
  largura: number
): string[] {
  const problemas: string[] = []
  if (alertas) problemas.push(`${onde}: ${alertas} regiões que interrompem o leitor de tela`)
  if (paineis.length !== (certo ? 1 : 0))
    problemas.push(`${onde}: ${paineis.length} painéis, e não ${certo ? 1 : 0}`)
  const [painel] = paineis
  if (!painel || !certo) return problemas
  const { titulo, apoio, texto, links, decorativo, caixa, partes } = painel
  const lido = JSON.stringify({ titulo, apoio, links, decorativo })
  const esperado = JSON.stringify({
    titulo: [certo.titulo],
    apoio: [certo.apoio],
    links: [certo.naFrase ? 1 : 0, 1],
    decorativo: true,
  })
  if (lido !== esperado) problemas.push(`${onde}, painel: ${lido}, e não ${esperado}`)
  if (texto.replace(/\s/g, '') !== `${certo.titulo}${certo.apoio}`.replace(/\s/g, ''))
    problemas.push(`${onde}, painel: a região status diz "${texto}"`)
  if (!perto(caixa.width, larguraDaColuna))
    problemas.push(`${onde}, painel: ${caixa.width} px, numa coluna de ${larguraDaColuna}`)
  if (partes.length !== (certo.naFrase ? 2 : 3))
    problemas.push(`${onde}, painel: ${partes.length} partes`)
  const emLinha = largura > UMA_COLUNA_NOS_CARTOES
  const meio = (parte: (typeof partes)[number]) =>
    emLinha ? (parte.top + parte.bottom) / 2 : (parte.left + parte.right) / 2
  for (const [i, parte] of partes.entries()) {
    const antes = partes[i - 1]
    if (parte.width === 0) problemas.push(`${onde}, painel: a parte ${i + 1} não aparece`)
    if (antes && (emLinha ? parte.left < antes.right : parte.top < antes.bottom))
      problemas.push(
        `${onde}, painel: a parte ${i + 1} não está ${emLinha ? 'ao lado' : 'embaixo'}`
      )
    if (!perto(meio(parte), meio(caixa)))
      problemas.push(`${onde}, painel: a parte ${i + 1} fora do meio`)
  }
  return problemas
}

const comAviso = ({ titulo, link }: { titulo: string; link: unknown }) =>
  link ? `${titulo} ${ABRE_EM_NOVA_ABA}` : titulo

/** O conteúdo e o desenho dos dois blocos, e a ordem da página. Devolve os problemas. */
export async function problemasDaInicial(
  page: Page,
  { eventos, noticias, ultimos, semSaber }: BlocosEsperados,
  hoje: string
): Promise<string[]> {
  const largura = page.viewportSize()?.width ?? 0
  const lido = await lerInicial(page)
  const problemas: string[] = []
  const conferir = (oQue: string, agora: unknown, certo: unknown) => {
    const [a, b] = [JSON.stringify(agora), JSON.stringify(certo)]
    if (a !== b) problemas.push(`${oQue}: ${a}, e não ${b}`)
  }
  const listaDeEventos = eventos === 'fora' ? [] : eventos
  const listaDeNoticias = noticias === 'fora' ? [] : noticias

  const semEventos = eventos !== 'fora' && eventos.length === 0
  const semNoticias = noticias !== 'fora' && noticias.length === 0
  const painelDaAgenda =
    eventos === 'fora' ? PAINEIS.eventosFora : semEventos ? PAINEIS.semEvento : null
  const painelDasNoticias =
    noticias === 'fora' ? PAINEIS.noticiasFora : semNoticias ? PAINEIS.semNoticia : null
  const tituloDoPainel = (painel: PainelEsperado | null) => (painel ? [`h3 ${painel.titulo}`] : [])

  const tituloDaAgenda = ultimos ? ULTIMOS : AGENDA
  conferir('ordem dos blocos', lido.blocos, [
    TITULO_DO_HERO,
    'números',
    tituloDaAgenda,
    NOTICIAS,
    REF.faixa.titulo,
    REF.contato.titulo,
  ])
  conferir('títulos', lido.titulos, [
    `h1 ${TITULO_DO_HERO}`,
    `h2 ${tituloDaAgenda}`,
    ...tituloDoPainel(painelDaAgenda),
    ...listaDeEventos.map((evento) => `h3 ${comAviso(evento)}`),
    `h2 ${NOTICIAS}`,
    ...tituloDoPainel(painelDasNoticias),
    ...listaDeNoticias.map((noticia) => `h3 ${comAviso(noticia)}`),
    `h2 ${REF.faixa.titulo}`,
    `h2 ${REF.contato.titulo}`,
  ])
  for (const termo of EDUCATIVO)
    if (lido.texto.includes(termo)) problemas.push(`mostra "${termo}", que é da R5`)

  /* A agenda. */
  const { agenda } = lido
  conferir('textos da agenda', agenda.paragrafos, [
    'Agenda',
    DOC.apoioDaAgenda,
    ...(ultimos ? [DOC.semEvento] : []),
  ])
  /* A largura do painel é a da coluna em que ele está. */
  problemas.push(
    ...problemasDoPainel('agenda', agenda, painelDaAgenda, agenda.larguraDaColuna, largura)
  )
  /* Só com nenhum evento confirmado o link sai: levaria a uma página vazia (D5b). */
  conferir('links da agenda', agenda.links, [
    ...(semEventos && !semSaber
      ? []
      : [`${VER_AGENDA} → /eventos${ultimos ? '?lista=anteriores' : ''}`]),
    ...(painelDaAgenda ? [painelDaAgenda.acao] : []),
    ...(ultimos
      ? [`${NOME_DO_INSTAGRAM} → ${REF.contato.destinoDoInstagram} → _blank noopener noreferrer`]
      : []),
  ])
  for (const [i, evento] of listaDeEventos.entries()) {
    const linha = agenda.itens[i]
    if (!linha) continue
    const quando = quandoEsperado(hoje, evento.dias)
    const onde = `evento ${i + 1}`
    conferir(`${onde}, data`, linha.quando, [
      `${quando.dia}/true`,
      `${quando.mes}/true`,
      `${quando.porExtenso}/lido`,
    ])
    conferir(`${onde}, <time>`, linha.iso, quando.iso)
    conferir(`${onde}, linhas`, linha.linhas, [
      [evento.local, evento.hora].filter(Boolean).join(' · '),
      ...(evento.link ? [INSCRICAO] : []),
    ])
    conferir(
      `${onde}, links`,
      linha.links,
      evento.link ? [`${evento.link} _blank noopener noreferrer`] : []
    )
    if ((linha.sobraDaEtiqueta !== null) !== Boolean(evento.link))
      problemas.push(`${onde}: etiqueta ${evento.link ? 'ausente' : 'sem inscrição'}`)
    if (Math.abs(linha.sobraDaEtiqueta ?? 0) > 1)
      problemas.push(`${onde}: a etiqueta passa ${linha.sobraDaEtiqueta} px do texto dela`)
    conferir(`${onde}, ícones`, [linha.icones, linha.imagens], evento.link ? [1, 1] : [0, 0])
    if (!perto(linha.caixa.width, agenda.coluna.width))
      problemas.push(`${onde}: ${linha.caixa.width} px, numa coluna de ${agenda.coluna.width}`)
    for (const [j, parte] of linha.partes.entries()) {
      const antes = linha.partes[j - 1]
      if (!antes) continue
      const emColunas = largura > UMA_COLUNA_NOS_CARTOES
      if (emColunas ? parte.left < antes.right : parte.top < antes.bottom)
        problemas.push(`${onde}: a parte ${j + 1} não está ${emColunas ? 'ao lado' : 'embaixo'}`)
    }
  }
  if (!perto(agenda.coluna.right, agenda.grade.right))
    problemas.push(`a coluna dos eventos acaba em ${agenda.coluna.right}, antes da grade`)
  /* Os últimos eventos têm a frase logo acima, na mesma coluna: os dois são um conjunto. */
  const frase = agenda.acimaDaLista
  if (ultimos && (frase.texto !== DOC.semEvento || frase.caixa.bottom > agenda.coluna.top))
    problemas.push(`acima dos últimos eventos: "${frase.texto}"`)
  if (ultimos && !perto(frase.caixa.width, agenda.coluna.width))
    problemas.push(`a frase tem ${frase.caixa.width} px, e os cartões, ${agenda.coluna.width}`)
  if (ultimos && largura >= FRASE_NUMA_LINHA && frase.linhas !== 1)
    problemas.push(`a frase dos últimos eventos em ${frase.linhas} linhas`)
  const topo = ultimos ? frase.caixa.top : agenda.coluna.top
  const conjunto = { top: topo, bottom: agenda.coluna.bottom }
  const maisBaixo = conjunto.bottom - conjunto.top < agenda.texto.height
  const meio = ({ top, bottom }: { top: number; bottom: number }) => (top + bottom) / 2
  if (largura > UMA_COLUNA_NA_AGENDA) {
    if (agenda.coluna.left < agenda.texto.right)
      problemas.push('os eventos não estão ao lado do texto')
    if (maisBaixo && listaDeEventos.length < 3 && !perto(meio(conjunto), meio(agenda.texto)))
      problemas.push(
        `os eventos não estão no meio da altura do texto: ${meio(conjunto)} e ${meio(agenda.texto)}`
      )
  } else if (conjunto.top < agenda.texto.bottom)
    problemas.push('os eventos não estão embaixo do texto')

  /* As notícias. */
  conferir('textos das notícias', lido.noticias.paragrafos, ['Notícias'])
  problemas.push(
    ...problemasDoPainel(
      'notícias',
      lido.noticias,
      painelDasNoticias,
      lido.noticias.grade.width,
      largura
    )
  )
  conferir('links das notícias', lido.noticias.links, [
    ...(semNoticias ? [] : [`${TODAS_AS_NOTICIAS} → /noticias`]),
    ...(painelDasNoticias ? [painelDasNoticias.acao] : []),
  ])
  const { left, width } = lido.noticias.coluna
  for (const [i, { caixa }] of lido.noticias.itens.entries()) {
    const antes = lido.noticias.itens[i - 1]?.caixa
    const certo =
      largura > UMA_COLUNA_NOS_CARTOES
        ? perto(caixa.top, lido.noticias.itens[0]?.caixa.top ?? 0) &&
          caixa.left >= left + (i * width) / 3 - 1 &&
          caixa.right <= left + ((i + 1) * width) / 3 + 1
        : perto(caixa.width, width) && (!antes || caixa.top >= antes.bottom)
    if (!certo) problemas.push(`notícia ${i + 1} fora da coluna dela: ${JSON.stringify(caixa)}`)
  }
  if ((await page.content()).includes(TEXTO_DO_BANCO))
    problemas.push('a página mostra texto interno do banco')
  return problemas
}

/** Axe, rolagem horizontal e alvos da página, na largura em que ela está. */
export async function medirAcessibilidade(page: Page) {
  const doAxe = await violacoesDoAxe(page)
  const rolagem = await rolagemHorizontal(page)
  const alvos = await medirAlvos(page)
  return {
    violacoes: doAxe.length,
    alvos: alvos.medidos,
    problemas: [
      ...doAxe.map((v) => `axe: ${v}`),
      ...(rolagem.rola ? [`rolagem horizontal: ${rolagem.texto}`] : []),
      ...alvos.abaixo,
      ...(alvos.medidos === 0 ? [`nenhum alvo medido (mínimo de ${ALVO_MINIMO} px)`] : []),
    ],
  }
}

/** Abre a inicial e devolve o dia de Brasília da montagem, o tempo do documento e os pedidos. */
export async function abrirInicial(page: Page, origem: string) {
  for (;;) {
    const hoje = hojeEmBrasilia()
    let status = 0
    let documento = ''
    let demora = 0
    const pedidos = await contarPedidos(page, async () => {
      const inicio = performance.now()
      const resposta = await page.goto(`${origem}/`, { waitUntil: 'commit' })
      documento = (await resposta?.text()) ?? ''
      demora = Math.round(performance.now() - inicio)
      status = resposta?.status() ?? 0
      await page.waitForLoadState('networkidle')
    })
    if (status !== 200) throw new Error(`a inicial respondeu ${status}, e não 200`)
    if (hojeEmBrasilia() !== hoje) continue
    const cartoes = documento.match(/<article[\s>]/g)?.length ?? 0
    const naTela = await page.locator('main article').count()
    const problemas = pedidos.externos.map((url) => `pedido a domínio externo: ${url}`)
    if (cartoes !== naTela)
      problemas.push(`o documento chega com ${cartoes} cartões, e a tela mostra ${naTela}`)
    return { hoje, demora, externos: pedidos.externos.length, pedidos: pedidos.total, problemas }
  }
}

/** Tab até o rodapé: a ordem do conteúdo é a de leitura, e todo foco desenha um anel. */
export async function conferirOFoco(page: Page) {
  const naLeitura = await page
    .getByRole('main')
    .locator('a[href], button, [tabindex]')
    .evaluateAll((elementos) =>
      elementos.map((elemento) =>
        (elemento.getAttribute('aria-label') ?? elemento.textContent ?? '')
          .replace(/\s+/g, ' ')
          .trim()
      )
    )
  await page.mouse.move(0, 0)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  const problemas: string[] = []
  const porTab: string[] = []
  for (let tecla = 0; tecla < 80; tecla += 1) {
    await page.keyboard.press('Tab')
    const foco = await page.evaluate(() => {
      const alvo = document.activeElement
      if (!alvo) return null
      const desenha = (pseudo?: string) => {
        const estilo = getComputedStyle(alvo, pseudo)
        if (pseudo && estilo.content === 'none') return false
        return (
          (estilo.outlineStyle !== 'none' && parseFloat(estilo.outlineWidth) > 0) ||
          (pseudo !== undefined &&
            estilo.borderTopStyle !== 'none' &&
            parseFloat(estilo.borderTopWidth) > 0)
        )
      }
      return {
        noConteudo: alvo.closest('main') !== null,
        noRodape: alvo.closest('footer') !== null,
        comAnel: desenha() || desenha('::after'),
        nome: (alvo.getAttribute('aria-label') ?? alvo.textContent ?? '')
          .replace(/\s+/g, ' ')
          .trim(),
      }
    })
    if (foco?.noRodape) break
    if (!foco?.noConteudo) continue
    porTab.push(foco.nome)
    if (!foco.comAnel) problemas.push(`"${foco.nome}" recebe o foco sem anel`)
  }
  if (porTab.length === 0 || porTab.join(' | ') !== naLeitura.join(' | '))
    problemas.push(`foco por Tab [${porTab.join(' | ')}], e a leitura é [${naLeitura.join(' | ')}]`)
  return { focos: porTab.length, ordem: porTab, problemas }
}
