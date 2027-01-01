/*
 * O APOIO DOS TESTES DAS INSCRIÇÕES (change estado-das-inscricoes, 4.1). Não é teste. Só no banco local, e só nos arquivos
 * que rodam sozinhos: a linha é uma só, a inicial a lê, e a data muda no servidor inteiro.
 *
 * QUEM PREPARA A LINHA É UMA CONTA DA DIRETORIA, porque nem o serviço a altera (migração 0027). O serviço é a testemunha.
 *
 * O QUE SE ESPERA LER está escrito aqui, como no D9 do design, e não perguntado ao site.
 */
import type { Locator, Page } from '@playwright/test'
import type { SupabaseClient } from '@supabase/supabase-js'
import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import {
  AVISOS_DAS_INSCRICOES,
  ROTULOS_DOS_CAMPOS,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_SECAO,
} from '../../src/features/processo-seletivo/conteudo-do-painel'
import type {
  AvisoDasInscricoes,
  PassoDasInscricoes,
} from '../../src/features/processo-seletivo/regras-do-painel'
import {
  CAMPOS_DO_CRONOGRAMA,
  type CampoDoCronograma,
  type Cronograma,
} from '../../src/features/processo-seletivo/tipos'
import type { Database } from '../../src/lib/supabase/tipos'
import { EDITAL, esperarOJavaScript, expect, NA_HOSPEDAGEM, servico, telasEm } from './apoio'
import { adiantarORelogio, mandarNoServidor } from './apoio-da-foto'
import { avisoCom } from './apoio-das-noticias'
import { entrarComoDiretoria, test as doEdital } from './apoio-do-edital'

export type Lugar = { readonly origem: string; readonly origemDoSite: string }

/* ---------- AS DATAS ------------------------------------------------------------------------ */

/** O dia de Brasília daqui a tantos dias, `2026-08-14`. */
export const dia = (mais: number) =>
  new Date(Date.now() - 3 * 3_600_000 + mais * 86_400_000).toISOString().slice(0, 10)
/** `14/08/2026`. */
export const porExtenso = (data: string) => data.split('-').reverse().join('/')
const semAno = (data: string) => porExtenso(data).slice(0, 5)
const MESES =
  'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(
    ' '
  )
const daHora = (hora: string) => hora.replace(':', 'h')

/** O que as três etapas dizem. Num processo de dois anos, toda data leva o ano. */
export function etapasDe({ inicio, fim, fim_hora, ...resto }: Cronograma): readonly string[] {
  const escrever = inicio.slice(0, 4) === resto.resultado.slice(0, 4) ? semAno : porExtenso
  const de = (a: string, b: string) => (a === b ? escrever(a) : `${escrever(a)} a ${escrever(b)}`)
  return [
    `${de(inicio, fim)}, até ${daHora(fim_hora)} · Inscrição por formulário`,
    `${de(resto.entrevistas_inicio, resto.entrevistas_fim)} · Entrevista online via Meet`,
    `${escrever(resto.resultado)} · Resultado`,
  ]
}

/** Com o que vem depois do `?`, como o Google o copia. O que se guarda é sem. */
const LINK = 'https://docs.google.com/forms/d/e/1FAIpQL-exemplo_dos-testes/viewform'
export const COLADO = ` ${LINK}?usp=sharing `
/** Um cronograma com as entrevistas e o resultado depois do fim. A hora não é a de sempre: o site tem de a dizer. */
export const cronograma = (inicio: number, fim: number, fim_hora = '18:00'): Cronograma => ({
  inicio: dia(inicio),
  fim: dia(fim),
  fim_hora,
  entrevistas_inicio: dia(fim + 3),
  entrevistas_fim: dia(fim + 5),
  resultado: dia(fim + 8),
  formulario: LINK,
})

/* ---------- A LINHA ------------------------------------------------------------------------- */

type Linha = Omit<Database['public']['Tables']['inscricoes']['Row'], 'id'>

/** O que há nos dois lugares, na forma em que o banco o manda: a hora, com os segundos. */
export const lugaresCom = (noSite: Cronograma | null, rascunho: Cronograma | null) =>
  Object.fromEntries(
    [noSite, rascunho].flatMap((lugar, qual) =>
      CAMPOS_DO_CRONOGRAMA.map((campo) => [
        qual === 0 ? campo : `rascunho_${campo}`,
        lugar ? lugar[campo] + (campo === 'fim_hora' ? ':00' : '') : null,
      ])
    )
  ) as Omit<Linha, 'alterado_em'>

/** A linha, durante um teste. */
export class LinhaDoTeste {
  constructor(private readonly diretoria: SupabaseClient) {}

  /** Tudo o que uma ação pode mudar, com a versão. */
  async tudo(): Promise<Linha> {
    const { data, error } = await servico.from('inscricoes').select('*').single()
    if (error) throw new Error('a testemunha não leu as inscrições')
    const { id, ...linha } = data
    expect(id).toBe(1)
    return linha
  }

  /** Só os dois lugares. */
  async lugares() {
    const { alterado_em, ...lugares } = await this.tudo()
    expect(alterado_em).toBeTruthy()
    return lugares
  }

  /** Põe os dois lugares como se pede, por fora do site, como outra pessoa faria. Devolve a versão. */
  async por({ noSite, rascunho }: { noSite?: Cronograma; rascunho?: Cronograma }): Promise<string> {
    const { data, error } = await this.diretoria
      .from('inscricoes')
      .update(lugaresCom(noSite ?? null, rascunho ?? null))
      .eq('id', 1)
      .select('alterado_em')
    const versao = data?.[0]?.alterado_em
    if (error || !versao) throw new Error('a preparação do teste falhou: gravar as inscrições')
    return versao
  }
}

/* ---------- O RELÓGIO ----------------------------------------------------------------------- */

const porAData = async (ms: number) => {
  for (const { origem } of [R2_LIGADA, PREVIA_COM_R2])
    await mandarNoServidor(origem, `data=${Math.round(ms)}`)
}
/**
 * Faz o que se pede com o servidor noutro instante de Brasília, `2026-08-14T18:00:30`, e volta à data de verdade, também se
 * falhar. Só para visitar o site: a sessão do painel tem a validade da data de verdade.
 */
export async function em(instante: string, fazer: () => Promise<void>) {
  await porAData(Date.parse(`${instante}-03:00`) - Date.now())
  try {
    await fazer()
  } finally {
    await porAData(0)
  }
}

/** Como o `test` do edital, com a linha das inscrições vazia, no banco e na resposta guardada, e vazia no fim. */
export const test = doEdital.extend<{ inscricoes: LinhaDoTeste }>({
  inscricoes: async ({ cenario }, usar) => {
    const linha = new LinhaDoTeste(await entrarComoDiretoria(cenario))
    await linha.por({})
    /* O site guarda a leitura por 5 minutos, e o teste de antes pode ter deixado outra. */
    await adiantarORelogio(301_000)
    try {
      await usar(linha)
    } finally {
      await linha.por({})
      await adiantarORelogio(301_000)
    }
  },
})
export const soNoBancoLocal = NA_HOSPEDAGEM ? test.skip : test

/* ---------- O SITE -------------------------------------------------------------------------- */

export type NoSite =
  | 'fechado'
  | 'indisponivel'
  | { readonly estado: 'marcado' | 'aberto' | 'encerrado'; readonly de: Cronograma }

const CONVITE = 'Acompanhe a Liga no Instagram @liacup.unb.'
/** O que cada página tem de dizer, e o que não pode. */
function oQueSeLe(noSite: NoSite) {
  const nunca = ['Inscrições abertas', 'Inscrições fechadas', 'Não foi possível conferir agora']
  const so = (...frases: string[]) => ({
    diz: frases,
    naoDiz: nunca.filter((uma) => !frases.some((frase) => frase.includes(uma))),
  })
  if (noSite === 'fechado') {
    const tudo = so('Inscrições fechadas')
    return { pagina: tudo, inicial: tudo }
  }
  if (noSite === 'indisponivel')
    return {
      pagina: so(`Não foi possível conferir agora se as inscrições estão abertas. ${CONVITE}`),
      inicial: so(CONVITE),
    }
  const { inicio, fim, fim_hora } = noSite.de
  if (noSite.estado === 'aberto') {
    const [, mes = '', numero = ''] = fim.split('-')
    const as = fim_hora === '23:59' ? '' : daHora(fim_hora)
    const porMes = `${Number(numero)} de ${MESES[Number(mes) - 1]}${as && `, às ${as}`}`
    return {
      pagina: so(`Inscrições abertas até ${semAno(fim)}${as && `, ${as}`}`),
      inicial: so(
        'Inscrições abertas',
        `Aberto a estudantes de graduação da UnB. Inscrições até ${porMes}.`
      ),
    }
  }
  const frase =
    noSite.estado === 'marcado'
      ? `As inscrições abrem em ${porExtenso(inicio)}. ${CONVITE}`
      : `As inscrições terminaram em ${porExtenso(fim)}. ${CONVITE}`
  return { pagina: so('Inscrições fechadas', frase), inicial: so('Inscrições fechadas', frase) }
}

const textoDe = async (onde: Locator) => ((await onde.textContent()) ?? '').replace(/\s+/g, ' ')
export const botaoDeInscricao = (visita: Page) =>
  visita.getByRole('main').getByRole('link', { name: /^Fazer inscrição/ })

/** A visita seguinte às duas páginas, uma vez só cada uma: sem nova tentativa, porque o que se promete é a seguinte. */
export async function conferirOSite(
  visita: Page,
  origemDoSite: string,
  noSite: NoSite,
  quando: string
) {
  const esperado = oQueSeLe(noSite)
  const { estado, de } = typeof noSite === 'string' ? { estado: noSite, de: null } : noSite
  for (const qual of ['pagina', 'inicial'] as const) {
    const onde = `${quando}, ${qual}`
    const resposta = await visita.goto(origemDoSite + (qual === 'pagina' ? EDITAL : '/'))
    const principal = visita.getByRole('main')
    await expect(principal.getByRole('heading', { level: 1 })).toBeVisible()
    const texto = await textoDe(principal)
    for (const frase of esperado[qual].diz) expect(texto, onde).toContain(frase)
    for (const frase of esperado[qual].naoDiz) expect(texto, onde).not.toContain(frase)
    /* O link só sai do servidor com elas abertas, e só nesta página: nem nos dados que vão junto. */
    const comLink = qual === 'pagina' && estado === 'aberto'
    const html = (await resposta?.text()) ?? ''
    expect(html, onde).toContain('</html>')
    expect(/docs\.google\.com|forms\.gle/.test(html), `${onde}: o link na resposta`).toBe(comLink)
    await expect(botaoDeInscricao(visita), onde).toHaveCount(comLink ? 1 : 0)
    if (comLink) {
      await expect(botaoDeInscricao(visita)).toHaveAttribute('href', LINK)
      await expect(botaoDeInscricao(visita)).toHaveAttribute('rel', 'noopener noreferrer')
    }
    if (qual === 'inicial') continue
    expect(texto.includes('Cronograma'), `${onde}: o sobretítulo`).toBe(de !== null)
    const etapas = (await principal.getByRole('listitem').allTextContents())
      .map((uma) => uma.replace(/\s+/g, ' '))
      .filter((uma) => uma.includes(' · '))
    if (de) for (const etapa of etapasDe(de)) expect(etapas.join('\n'), onde).toContain(etapa)
    expect(etapas, `${onde}: etapas com data`).toHaveLength(de ? 3 : 0)
  }
}

/* ---------- O PAINEL ------------------------------------------------------------------------ */

export const campoDe = (page: Page, qual: CampoDoCronograma) =>
  page.getByLabel(ROTULOS_DOS_CAMPOS[qual], { exact: true })
export const formularioDasInscricoes = (page: Page) =>
  page.locator('main form').filter({ has: page.locator('[name="inicio"]') })
export const botaoDeSalvar = (page: Page) =>
  page.getByRole('button', { name: TEXTOS_DA_SECAO.botao, exact: true })
/** Um dos cartões ao lado dos campos. O do edital com o mesmo nome é título de página, e não de grupo. */
export const cartaoDe = (page: Page, qual: 'noSite' | 'rascunho') =>
  page.getByRole('group', { name: TEXTOS_DA_SECAO[qual].titulo, exact: true })
export const avisoDasInscricoes = (page: Page, qual: AvisoDasInscricoes) =>
  avisoCom(page, AVISOS_DAS_INSCRICOES[qual])
export const botaoDoPasso = (page: Page, passo: PassoDasInscricoes) =>
  page
    .getByRole('main')
    .getByRole('button', { name: TEXTOS_DA_CONFIRMACAO[passo].botao, exact: true })
export const perguntaDe = (page: Page, passo: PassoDasInscricoes) =>
  page.getByRole('heading', { level: 1, name: TEXTOS_DA_CONFIRMACAO[passo].pergunta, exact: true })
export const telaDoPasso = (origem: string, passo: PassoDasInscricoes) =>
  telasEm(origem)[passo === 'publicar' ? 'publicarAsInscricoes' : 'tirarAsInscricoes']

/** Escreve nos campos dados, sem enviar. */
export async function preencher(page: Page, campos: Partial<Cronograma>, comJavaScript: boolean) {
  if (comJavaScript) await esperarOJavaScript(formularioDasInscricoes(page))
  for (const [nome, valor] of Object.entries(campos))
    await campoDe(page, nome as CampoDoCronograma).fill(valor)
}
