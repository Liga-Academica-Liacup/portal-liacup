/*
 * AS TELAS DOS EVENTOS MEDIDAS (change painel-de-eventos, 4.2; spec entrada-no-painel, "As telas do painel cumprem as
 * medidas das páginas públicas"): axe, rolagem, texto cortado, alvos, campos e foco, em cada estado, nas NOVE JANELAS e
 * nos dois motores. Não é teste: usam-no telas-dos-eventos.painel.ts, no Chromium, e navegadores.painel.ts, no motor do
 * iPhone. Os estados que dependem de um serviço fora estão em eventos-com-o-servico-fora.ts, só no Chromium.
 */
import type { Page, Route } from '@playwright/test'
import {
  AVISOS_DA_LISTA,
  EFEITO_DO_PASSO,
  EXPLICACAO_DA_SITUACAO,
  PASSO_QUE_NAO_VALE,
  PUBLICAR_O_QUE_JA_PASSOU,
  TEXTOS_DA_LISTA,
} from '../../src/features/eventos/conteudo'
import type { PassoComConfirmacao } from '../../src/lib/utils/painel-publicado'
import type { SituacaoDoConteudo } from '../../src/lib/utils/situacao-do-conteudo'
import { medirPartes, SEM_ESPACO } from '../partes-do-evento'
import {
  entrar,
  esperarOJavaScript,
  EVENTO_NOVO,
  EVENTOS,
  expect,
  NA_HOSPEDAGEM,
  type Cenario,
} from './apoio'
import { avisoCom, botaoDaAcao, botaoDeSalvar } from './apoio-das-noticias'
import {
  caixaDoFim,
  campo,
  esperarALista,
  esperarAviso,
  FINS_POR_FORA,
  noveCampos,
  preencher,
} from './apoio-dos-eventos'
import { JANELAS, Medicao } from './medir-tela'
import { MARCAS } from './pedidos-diretos'
import { lerSalvar } from './salvar-e-o-controle-da-foto'

const COMPRIDA = 'anticonstitucionalissimamente-'

/** Mede um estado nas nove janelas. O foco, na de 390 e na de 1280: em `sempre`, em todas. */
export function medidorDe(page: Page, nome: string) {
  const medicao = new Medicao(page, nome)
  let estados = 0
  return {
    async nasJanelas(estado: string, sempre = false) {
      for (const janela of JANELAS) {
        await page.setViewportSize(janela)
        await medicao.tela(`${estado} em ${janela.width}`)
        if (sempre || [390, 1280].includes(janela.width))
          await medicao.foco(`${estado} em ${janela.width}`)
      }
      estados += 1
    },
    terminar(esperados: number) {
      console.log(medicao.registro())
      expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
      expect(estados, 'estados').toBe(esperados)
      expect(medicao.estados).toHaveLength(esperados * JANELAS.length)
    },
  }
}

type Medir = (page: Page, cenario: Cenario) => Promise<void>

/** O título no maior tamanho, 200, com o pedaço que não se repete no começo e nenhum espaço depois dele. */
const tituloSemEspaco = (cenario: Cenario) => cenario.tituloNovo('Sem-espaço').padEnd(200, 'W')
/** O dia de daqui a tantos dias, às 19h00 e às 21h00 de Brasília. */
const das19As21 = (dias: number) => {
  const dia = new Date(Date.now() + dias * 86_400_000).toISOString().slice(0, 10)
  return { data_evento: `${dia}T19:00:00-03:00`, data_fim: `${dia}T21:00:00-03:00` }
}

type CasoDaConfirmacao = readonly [
  passo: PassoComConfirmacao,
  situacao: SituacaoDoConteudo,
  lado: 'proximos' | 'anteriores',
]
/**
 * A CONFIRMAÇÃO DE CADA PASSO DO EVENTO (change publicar-eventos, 4.2), com o cartão mais cheio: todo campo no maior
 * tamanho, sem nenhum espaço, e o link de inscrição. A de arquivar também com o aviso de quando o envio não chega.
 */
export const medirConfirmacoes =
  (casos: readonly CasoDaConfirmacao[]): Medir =>
  async (page, cenario) => {
    const { nasJanelas, terminar } = medidorDe(page, 'confirmação do evento')
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    const falhas: string[] = []
    const contrastes = new Set<string>()
    let cartoes = 0
    let avisos = 0
    for (const [passo, situacao, lado] of casos) {
      const { id } = await cenario.novoEvento(conta, {
        ...MARCAS[situacao],
        ...SEM_ESPACO,
        titulo: tituloSemEspaco(cenario),
        ...das19As21(lado === 'proximos' ? 30 : -30),
        inscricao_url: 'https://exemplo.org.br/inscricao',
      })
      await page.goto(`${EVENTOS}/${id}/${passo}`)
      const efeito = EFEITO_DO_PASSO[passo][situacao]
      await expect(page.getByText(efeito ?? PASSO_QUE_NAO_VALE)).toBeVisible()
      await expect(botaoDaAcao(page, passo)).toHaveCount(efeito ? 1 : 0)
      const jaPassou = efeito && passo === 'publicar' && lado === 'anteriores' ? 1 : 0
      for (const frase of Object.values(PUBLICAR_O_QUE_JA_PASSOU))
        await expect(page.getByText(frase)).toHaveCount(jaPassou)
      const estado = `${passo} de ${situacao}, em ${lado}`
      await nasJanelas(estado)
      if (!efeito) continue
      for (const janela of JANELAS) {
        await page.setViewportSize(janela)
        const lido = await medirPartes(
          page.getByRole('main').getByRole('article'),
          `${estado} em ${janela.width}`,
          { intervalo: '19h00 – 21h00', textos: [SEM_ESPACO.tipo, SEM_ESPACO.observacao] }
        )
        falhas.push(...lido.falhas)
        for (const contraste of lido.contrastes) contrastes.add(contraste)
        cartoes += 1
      }
      if (passo !== 'arquivar') continue
      await esperarOJavaScript(botaoDaAcao(page, passo))
      /* O envio se perde no caminho. Por aqui, e não por `setOffline`: no WebKit, ele não vale para a própria máquina. */
      const perder = (rota: Route) =>
        rota.request().method() === 'POST' ? rota.abort() : rota.fallback()
      await page.route('**/*', perder)
      await botaoDaAcao(page, passo).click()
      await expect(avisoCom(page, AVISOS_DA_LISTA['sem-confirmacao'])).toBeVisible()
      await nasJanelas(`${estado}, com o aviso`)
      await page.unroute('**/*', perder)
      avisos += 1
    }
    console.log(
      `cartão da confirmação: medidos ${cartoes} · intervalos partidos ou para fora ${falhas.length} · ` +
        `tipo e observação: ${[...contrastes].join(' · ')}`
    )
    expect(falhas, falhas.join('\n')).toEqual([])
    expect(cartoes).toBeGreaterThan(0)
    terminar(casos.length + avisos)
  }

export const TELAS_DOS_EVENTOS: Readonly<Record<string, Medir>> = {
  'o evento novo, vazio e com o erro em todos os campos que o têm': async (page, cenario) => {
    const { nasJanelas, terminar } = medidorDe(page, 'evento novo')
    await entrar(page, await cenario.novaConta('editor'))
    await page.goto(EVENTO_NOVO)
    await esperarOJavaScript(page.locator('main form'))
    await nasJanelas('vazio', true)
    await preencher(page, {
      tipo: 't'.repeat(61),
      descricao: 'd'.repeat(2001),
      local: COMPRIDA.repeat(8),
      fim: '19:00',
      observacao: 'o'.repeat(121),
      inscricao_url: `http://exemplo.org.br/${COMPRIDA.repeat(5)}`,
    })
    await botaoDeSalvar(page).click()
    await esperarAviso(page, 'invalida')
    await expect(page.locator('[aria-invalid="true"]')).toHaveCount(8)
    await nasJanelas('com erro')
    terminar(2)
  },

  'a edição com o fim em outro dia, com o conflito, e o arquivado': async (page, cenario) => {
    const { nasJanelas, terminar } = medidorDe(page, 'edição do evento')
    const conta = await cenario.novaConta('administrador')
    const evento = await cenario.novoEvento(conta, FINS_POR_FORA['em outro dia'].linha)
    await entrar(page, conta)
    await page.goto(`${EVENTOS}/${evento.id}`)
    await esperarOJavaScript(page.locator('main form'))
    await expect(caixaDoFim(page)).toBeVisible()
    await nasJanelas('com o fim gravado em outro dia')

    await preencher(page, { titulo: cenario.tituloNovo('Por cima'), fim: '20:00' })
    await cenario.mudarEvento(evento, { local: 'O lugar da outra pessoa' })
    await botaoDeSalvar(page).click()
    await esperarAviso(page, 'conflito')
    await nasJanelas('conflito')

    const arquivado = await cenario.novoEvento(conta, {
      ...SEM_ESPACO,
      titulo: tituloSemEspaco(cenario),
      arquivado: true,
      inscricao_url: 'https://exemplo.org.br/'.padEnd(400, 'comprido'),
    })
    await page.goto(`${EVENTOS}/${arquivado.id}`)
    await expect(page.getByText(EXPLICACAO_DA_SITUACAO.arquivada)).toBeVisible()
    await nasJanelas('arquivado')
    terminar(3)
  },

  'a confirmação de publicar, a do que já passou, a de arquivar e a do passo que não vale':
    medirConfirmacoes([
      ['publicar', 'rascunho', 'proximos'],
      ['publicar', 'rascunho', 'anteriores'],
      ['arquivar', 'rascunho', 'proximos'],
      ['publicar', 'arquivada', 'anteriores'],
    ]),

  'a lista com eventos, e sem resultado': async (page, cenario) => {
    const { nasJanelas, terminar } = medidorDe(page, 'lista dos eventos')
    const conta = await cenario.novaConta('editor')
    const curto = await cenario.novoEvento(conta, { titulo: cenario.tituloNovo('Curto') })
    await cenario.novoEvento(conta, {
      titulo: `${COMPRIDA.repeat(4)} ${cenario.tituloNovo('Comprido')}`,
      local: COMPRIDA.repeat(6),
      arquivado: true,
    })
    await entrar(page, conta)
    /* Só os dois deste teste: os outros entram e saem do banco no meio da medida. */
    const marca = /suite-\S+(?=-\d{3}$)/.exec(curto.titulo)?.[0] ?? 'sem marca'
    await page.goto(`${EVENTOS}?busca=${marca}`)
    await esperarALista(page)
    await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(2), { exact: true })).toBeVisible()
    await nasJanelas('com dois')
    /* O título e o local no maior tamanho, sem espaço nenhum (Q5). */
    await cenario.novoEvento(conta, {
      titulo: tituloSemEspaco(cenario),
      local: SEM_ESPACO.local,
    })
    await page.reload()
    await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(3), { exact: true })).toBeVisible()
    await nasJanelas('com um sem nenhum espaço')
    await page.goto(`${EVENTOS}?busca=nada-tem-este-titulo`)
    await expect(
      page.getByRole('heading', { name: TEXTOS_DA_LISTA.semResultado.titulo })
    ).toBeVisible()
    await nasJanelas('sem resultado')
    terminar(3)
  },
}

/** "Salvar" inteiro na janela de 1280 por 720, sem rolar, em cada estado do formulário do evento. */
export async function conferirSalvarDoEvento(page: Page, cenario: Cenario) {
  const conta = await cenario.novaConta('editor')
  const rascunho = await cenario.novoEvento(conta)
  const comFim = await cenario.novoEvento(conta, FINS_POR_FORA['em outro dia'].linha)
  /* O texto de cima do botão é maior no publicado. No projeto de teste ele apareceria nas prévias. */
  const publicado = NA_HOSPEDAGEM ? null : await cenario.novoEvento(conta, { publicado: true })
  await entrar(page, conta)
  await page.setViewportSize({ width: 1280, height: 720 })
  const lidos: string[] = []
  const fora: string[] = []
  /**
   * A spec pede "Salvar" inteiro ao abrir e depois de uma recusa nos campos de cima. Com `exigido` falso, o número só vai
   * para o registro: a recusa é do último campo, e a tela rola até ele, que é o que a spec pede ali.
   */
  const ler = async (estado: string, exigido = true) => {
    const { cima, baixo, rolagem, inteiro } = await lerSalvar(page)
    const lido = `${estado}: ${cima} a ${baixo} px, rolagem ${rolagem}, ${inteiro ? 'inteiro' : 'NÃO inteiro'}`
    lidos.push(lido)
    if (exigido && (!inteiro || rolagem !== 0)) fora.push(lido)
  }
  const abrir = async (tela: string) => {
    await page.goto(tela)
    await esperarOJavaScript(page.locator('main form'))
  }

  await abrir(EVENTO_NOVO)
  await ler('novo')
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'invalida')
  await expect(campo(page, 'titulo')).toBeFocused()
  await ler('novo, com a recusa nos obrigatórios')
  await preencher(page, {
    ...noveCampos(cenario.tituloNovo('Recusado')),
    inscricao_url: 'http://a',
  })
  await botaoDeSalvar(page).click()
  await expect(campo(page, 'inscricao_url')).toBeFocused()
  await expect(campo(page, 'inscricao_url'), 'o campo recusado, à vista').toBeInViewport({
    ratio: 1,
  })
  await ler('novo, só o link recusado (só registro)', false)
  for (const [nome, evento] of [
    ['rascunho', rascunho],
    ['com o fim em outro dia', comFim],
    ['publicado', publicado],
  ] as const) {
    if (!evento) continue
    await abrir(`${EVENTOS}/${evento.id}`)
    await ler(nome)
  }
  console.log(`"Salvar" do evento em 1280 × 720:\n  ${lidos.join('\n  ')}`)
  expect(fora.join('\n')).toBe('')
  expect(lidos).toHaveLength(NA_HOSPEDAGEM ? 5 : 6)
}
