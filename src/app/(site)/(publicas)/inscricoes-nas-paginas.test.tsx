/*
 * AS INSCRIÇÕES NA INICIAL E EM /processo-seletivo (change estado-das-inscricoes, D3, D6 e D9): as duas páginas de verdade, com
 * as leituras de verdade e o banco falso, nos cinco estados. Como elas ficam na tela é do navegador.
 */
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { desmontarPainelFalso } from '../../../../tests/banco-da-sessao-falso'
import { DO_SITE, MENSAGEM_DO_BANCO, recusaDoBanco } from '../../../../tests/inscricoes-falsas'

vi.mock(
  'next/headers',
  async () => (await import('../../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)
vi.mock('next/cache', () => ({ unstable_cache: <T,>(funcao: T) => funcao }))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

const NO_SITE = 'aaaaaaaa-0000-4000-8000-000000000001'
const INSTAGRAM = 'Acompanhe a Liga no Instagram @liacup.unb.'
const FECHADAS =
  'As inscrições estão fechadas. Acompanhe a Liga no Instagram @liacup.unb para saber quando abre o próximo processo seletivo.'
const NOMES_DAS_ETAPAS = [
  'Inscrição por formulário',
  'Análise do produto',
  'Entrevista online via Meet',
  'Resultado',
  'Integração',
]
const COM_DATAS = [
  '14/08 a 21/08, até 23h59 · Inscrição por formulário',
  'Análise do produto',
  '24/08 a 28/08 · Entrevista online via Meet',
  '31/08 · Resultado',
  'Integração',
]
const FORA = 'Não foi possível conferir agora se as inscrições estão abertas.'

let edital: ReturnType<(typeof import('../../../../tests/edital-falso'))['montarEditalFalso']>
let falsas: ReturnType<
  (typeof import('../../../../tests/inscricoes-falsas'))['montarInscricoesFalsas']
>

/* A primeira carga das duas páginas é lenta: aqui, ela não conta no tempo do primeiro caso. Nada dela passa adiante: cada
 * caso começa por `resetModules`, e carrega de novo os módulos do projeto. */
beforeAll(async () => {
  await Promise.all([import('./page'), import('./processo-seletivo/page')])
})

beforeEach(async () => {
  vi.resetModules()
  vi.useFakeTimers({ toFake: ['Date'] })
  edital = (await import('../../../../tests/edital-falso')).montarEditalFalso()
  falsas = (await import('../../../../tests/inscricoes-falsas')).montarInscricoesFalsas()
})
afterEach(() => {
  vi.useRealTimers()
  desmontarPainelFalso()
})

const as = (emBrasilia: string) => vi.setSystemTime(new Date(`${emBrasilia}:00-03:00`))
const comEdital = () =>
  edital.mudarALinha({ numero: '02/2026', arquivo: NO_SITE, tamanho: 1_258_291 })

/** O que se lê na faixa de cada página, e a página inteira em HTML. */
async function inicial() {
  cleanup()
  const { default: Pagina } = await import('./page')
  const { container } = render(await Pagina())
  const faixa = screen.getByRole('region', { name: 'Processo seletivo' })
  return { faixa, html: container.innerHTML }
}
async function pagina() {
  cleanup()
  const { default: Pagina } = await import('./processo-seletivo/page')
  const { container } = render(await Pagina())
  const etapas = screen.getByRole('region', { name: 'Como funciona' })
  return {
    faixa: screen.getByRole('region', { name: 'Processo seletivo' }),
    html: container.innerHTML,
    sobretitulo: etapas.firstElementChild?.textContent,
    etapas: [...etapas.querySelectorAll('li')].map((li) => li.firstElementChild?.textContent),
  }
}
const links = (onde: HTMLElement) =>
  within(onde)
    .getAllByRole('link')
    .map((a) => a.textContent)

describe('fechadas, sem cronograma à vista', () => {
  it.each([
    ['nada publicado', () => falsas.deixar(null)],
    ['só o rascunho', () => falsas.deixar(null, DO_SITE)],
    ['o dia seguinte ao do resultado', () => falsas.deixar(DO_SITE)],
  ])('%s: as duas páginas são as do painel desligado, letra por letra', async (_, preparar) => {
    preparar()
    as('2026-09-01T00:00')
    const [daInicial, daPagina] = [(await inicial()).html, await pagina()]
    expect(falsas.ordem()).toEqual(['pergunta do site', 'pergunta do site'])
    expect(daPagina.faixa).toHaveTextContent(FECHADAS)
    expect(daPagina.sobretitulo).toBe('Etapas')
    expect(daPagina.etapas).toEqual(NOMES_DAS_ETAPAS)

    falsas.pedidos.length = 0
    falsas.deixar(DO_SITE)
    as('2026-08-20T12:00')
    vi.stubEnv('PAINEL_PUBLICADO', undefined)
    expect((await inicial()).html).toBe(daInicial)
    expect((await pagina()).html).toBe(daPagina.html)
    expect(falsas.ordem()).toEqual([])
  })
})

it('antes do início: fechadas, com o dia em que abrem, e as datas nas etapas', async () => {
  falsas.deixar(DO_SITE)
  as('2026-08-13T23:59')
  for (const ler of [inicial, pagina]) {
    const { faixa, html } = await ler()
    expect(faixa).toHaveTextContent('Inscrições fechadas')
    expect(faixa).toHaveTextContent(`As inscrições abrem em 14/08/2026. ${INSTAGRAM}`)
    expect(faixa).not.toHaveTextContent('próximo processo seletivo')
    /* O link antes da hora não está em parte nenhuma. */
    expect(html).not.toContain('forms.gle')
  }
  const { sobretitulo, etapas } = await pagina()
  expect(sobretitulo).toBe('Cronograma')
  expect(etapas).toEqual(COM_DATAS)
})

describe('abertas', () => {
  beforeEach(() => {
    falsas.deixar(DO_SITE)
    as('2026-08-21T23:59')
  })

  it('a página: o selo com o dia, o botão do formulário ao lado do edital, e nenhum aviso de fechadas', async () => {
    comEdital()
    const { faixa, sobretitulo, etapas } = await pagina()
    expect(faixa).toHaveTextContent(/^Inscrições abertas até 21\/08Processo seletivo/)
    expect(faixa).not.toHaveTextContent(/fechadas|Instagram|para consulta/)
    expect(links(faixa)).toEqual(['Fazer inscrição', 'Baixar o edital (PDF)'])
    expect(faixa).toHaveTextContent('Edital 02/2026 · 1,2 MB')
    const botao = screen.getByRole('link', {
      name: 'Fazer inscrição: formulário do Google (abre em nova aba)',
    })
    expect(botao).toHaveAttribute('href', DO_SITE.formulario)
    expect(botao).toHaveAttribute('target', '_blank')
    expect(botao).toHaveAttribute('rel', 'noopener noreferrer')
    expect(sobretitulo).toBe('Cronograma')
    expect(etapas).toEqual(COM_DATAS)
  })

  it('sem edital, só o botão do formulário; com a leitura dele fora, a frase dele', async () => {
    expect(links((await pagina()).faixa)).toEqual(['Fazer inscrição'])
    edital.provocar(() => recusaDoBanco(503, 'PGRST002'))
    const { faixa } = await pagina()
    expect(links(faixa)).toEqual(['Fazer inscrição'])
    expect(faixa).toHaveTextContent('Não foi possível conferir agora se há um edital para baixar.')
  })

  it('a inicial: o selo sem o dia, que está na frase, e o botão de sempre, sem o endereço do formulário', async () => {
    const { faixa, html } = await inicial()
    expect(faixa).toHaveTextContent(
      /^Inscrições abertasProcesso seletivoAberto a estudantes de graduação da UnB\. Inscrições até 21 de agosto\.Quero participar$/
    )
    expect(links(faixa)).toEqual(['Quero participar'])
    expect(html).not.toContain('forms.gle')
  })

  it('a hora do fim aparece nas duas quando não é 23h59', async () => {
    falsas.deixar({ ...DO_SITE, fim_hora: '18:00' })
    as('2026-08-21T18:00')
    expect((await pagina()).faixa).toHaveTextContent('Inscrições abertas até 21/08, 18h00')
    expect((await inicial()).faixa).toHaveTextContent('Inscrições até 21 de agosto, às 18h00.')
  })
})

it('depois do fim, até o dia do resultado: terminaram, sem o botão, e as datas continuam', async () => {
  comEdital()
  falsas.deixar(DO_SITE)
  for (const hora of ['2026-08-22T00:00', '2026-08-31T23:59']) {
    as(hora)
    for (const ler of [inicial, pagina]) {
      const { faixa, html } = await ler()
      expect(faixa).toHaveTextContent('Inscrições fechadas')
      expect(faixa).toHaveTextContent(`As inscrições terminaram em 21/08/2026. ${INSTAGRAM}`)
      expect(html).not.toMatch(/forms\.gle|Fazer inscrição/)
    }
    const { faixa, sobretitulo, etapas } = await pagina()
    expect(faixa).toHaveTextContent('Edital 02/2026, para consulta · 1,2 MB')
    expect(sobretitulo).toBe('Cronograma')
    expect(etapas).toEqual(COM_DATAS)
  }
})

it('banco fora: nenhuma diz abertas nem fechadas; só a página explica, e o edital continua', async () => {
  comEdital()
  falsas.deixar(DO_SITE)
  falsas.provocar(() => recusaDoBanco(503, 'PGRST002'))
  as('2026-08-20T12:00')
  const daInicial = await inicial()
  expect(daInicial.faixa.textContent).toBe(`Processo seletivo${INSTAGRAM}Quero participar`)
  expect(links(daInicial.faixa)).toEqual(['@liacup.unb', 'Quero participar'])

  const daPagina = await pagina()
  expect(daPagina.faixa).toHaveTextContent(`${FORA} ${INSTAGRAM}`)
  expect(daPagina.faixa).toHaveTextContent(/^Processo seletivo/)
  expect(links(daPagina.faixa)).toEqual(['@liacup.unb', 'Baixar o edital (PDF)'])
  expect(daPagina.sobretitulo).toBe('Etapas')
  expect(daPagina.etapas).toEqual(NOMES_DAS_ETAPAS)
  for (const { html } of [daInicial, daPagina]) {
    expect(html).not.toMatch(/Inscrições (abertas|fechadas)|Fazer inscrição|forms\.gle/)
    expect(html).not.toContain(MENSAGEM_DO_BANCO)
  }
})

/* Nenhuma das duas responde antes de as duas terem sido pedidas: em fila, a segunda nunca sairia. */
it('a página pede o edital e as inscrições ao mesmo tempo, uma vez cada', async () => {
  let soltar = () => {}
  const presa = new Promise<void>((pronto) => (soltar = pronto))
  const esperar = async () => {
    await presa
    return Response.json([])
  }
  falsas.provocar(esperar)
  edital.provocar(esperar)
  const pedida = pagina()
  await vi.waitFor(() =>
    expect([...falsas.ordem(), ...edital.ordem()]).toEqual(['pergunta do site', 'pergunta do site'])
  )
  soltar()
  await pedida
  expect([falsas.pedidos.length, edital.pedidos.length]).toEqual([1, 1])
})

it('a inicial pergunta pelas inscrições uma vez só', async () => {
  await inicial()
  expect(falsas.ordem()).toEqual(['pergunta do site'])
})
