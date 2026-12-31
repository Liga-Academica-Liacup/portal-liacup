/*
 * O EDITAL, DO ARQUIVO DA PESSOA AO SITE, E DE VOLTA (change edital-como-arquivo, 4.1; D1 a D8 e D11). Não é teste: usam-no
 * a-edital.painel.ts, no Chromium, e a-publicacao-do-edital-no-webkit.sozinho.painel.ts, no motor do iPhone.
 *
 * Envia, revisa, para no meio, publica, baixa, envia outro, troca, abre o endereço antigo, descarta um terceiro, tira do ar e
 * sai, sempre pela tela. DEPOIS DE CADA PASSO, a primeira coisa é a visita ao site, antes de a tela ser recarregada: o aviso
 * ao site se repete segundos depois, e uma visita tardia ficaria verde sem o primeiro. Pelo mesmo motivo, no servidor de cada
 * endereço, o caso sem JavaScript roda antes do outro.
 *
 * O ENDEREÇO ANTIGO. Por até 60 segundos a memória do servidor ainda pode abrir o arquivo que saiu, se ninguém pediu outro
 * (D6). Aqui se mede o que a porta responde na hora, e se exige que ela feche assim que alguém pede outro arquivo. A cópia de
 * mais 60 segundos é da Vercel, e não existe nesta máquina: só se confere que a porta a pede.
 */
import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DO_EDITAL,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_TELA,
  TEXTOS_NO_SITE,
} from '../../src/features/edital/conteudo'
import type { AvisoDoEdital, PassoDoEdital } from '../../src/features/edital/regras'
import { ID_INVENTADO } from '../acoes-do-painel'
import { abrirPedinte, comOsCookiesDe } from '../pedido-fora-do-navegador'
import {
  abrirMenu,
  cookiesDaSessao,
  entrar,
  esperarOJavaScript,
  expect,
  EDITAL as PAGINA_DO_SITE,
  type Cenario,
} from './apoio'
import {
  avisoDoEdital,
  botaoDoPasso,
  cartao,
  conferirOPdf,
  conferirQueNaoAbriu,
  EDITAIS_DE_TESTE,
  mandarOEdital,
  perguntaDe,
  telaDoPasso,
  type EditalDeTeste,
  type LinhaDoEdital,
  type LinhaEArquivos,
} from './apoio-do-edital'
import { vigiarEnderecos } from './vigiar-enderecos'

type Lugar = { origem: string; origemDoSite: string }

const doBotao = ({ numero, peso }: EditalDeTeste) =>
  `Baixar o edital (PDF): Edital ${numero}, ${peso}`
const daLinha = ({ numero, peso }: EditalDeTeste) => `Edital ${numero}, para consulta · ${peso}`

export async function levarOEditalAoSite(
  page: Page,
  /** O navegador de quem visita o site, sem sessão. */
  visita: Page,
  cenario: Cenario,
  edital: LinhaEArquivos,
  { origem, origemDoSite }: Lugar,
  comJavaScript: boolean
) {
  const { primeiro, segundo, terceiro } = EDITAIS_DE_TESTE
  const { telas, contagem, naTela, terminar } = vigiarEnderecos(page, origem, comJavaScript, {
    acoes: 9,
  })
  const quemVisita = abrirPedinte()
  const daDiretoria = comOsCookiesDe(page.context(), abrirPedinte())
  const portaDoSite = (arquivo: string) => `${origemDoSite}${PAGINA_DO_SITE}/edital/${arquivo}`
  const portaDoPainel = (arquivo: string) => `${origem}${telas.edital}/arquivo/${arquivo}`
  const contados = { visitas: 0, baixados: 0, fechadas: 0 }
  const antigos: string[] = []

  /** A visita seguinte à página do site: o botão e a linha do edital dado, ou nada. */
  const noSite = async (quando: string, noAr: EditalDeTeste | null, arquivo?: string | null) => {
    await visita.goto(origemDoSite + PAGINA_DO_SITE)
    const principal = visita.getByRole('main')
    await expect(principal.getByRole('heading', { level: 1 })).toBeVisible()
    const botoes = principal.getByRole('link', { name: /Baixar o edital/ })
    const texto = (await principal.innerText()).replace(/\s+/g, ' ')
    /* Sem isto, "nenhum botão" também seria o site sem resposta do banco. */
    expect(texto.includes(TEXTOS_NO_SITE.indisponivel), `${quando}: o site não leu o banco`).toBe(
      false
    )
    expect(await botoes.count(), `${quando}: botões do edital no site`).toBe(noAr ? 1 : 0)
    for (const um of Object.values(EDITAIS_DE_TESTE))
      expect(texto.includes(daLinha(um)), `${quando}: a linha do ${um.numero} no site`).toBe(
        um === noAr
      )
    if (noAr) {
      await expect(botoes).toHaveAccessibleName(doBotao(noAr))
      await expect(botoes).toHaveAttribute('href', `${PAGINA_DO_SITE}/edital/${arquivo}`)
    }
    contados.visitas += 1
  }
  /** Toca no botão do site e recebe o arquivo, com o nome certo. */
  const baixarNoSite = async ({ numero, bytes }: EditalDeTeste) => {
    const [baixado] = await Promise.all([
      visita.waitForEvent('download'),
      visita
        .getByRole('main')
        .getByRole('link', { name: /Baixar o edital/ })
        .click(),
    ])
    expect(baixado.suggestedFilename()).toBe(`edital-liacup-${numero.replace('/', '-')}.pdf`)
    const recebidos = await readFile(await baixado.path())
    expect(recebidos.equals(bytes), 'os bytes baixados no site não são os enviados').toBe(true)
    contados.baixados += 1
  }
  /** O endereço escrito num link da tela, aberto com a sessão da pessoa. */
  const baixarNoPainel = async (nome: string, esperado: EditalDeTeste, onde: string) => {
    const link = page.getByRole('main').getByRole('link', { name: nome, exact: true })
    const href = (await link.getAttribute('href')) ?? ''
    expect(href, onde).toMatch(/^(\/painel)?\/processo-seletivo\/arquivo\/[\da-f-]{36}$/)
    await conferirOPdf(await daDiretoria.get(origem + href), esperado, 'painel', onde)
    contados.baixados += 1
  }
  const fechada = async (url: string, onde: string) => {
    const [quem, porta] = url.includes('/arquivo/')
      ? ([daDiretoria, 'painel'] as const)
      : ([quemVisita, 'publica'] as const)
    await conferirQueNaoAbriu(await quem.get(url), porta, onde)
    contados.fechadas += 1
  }
  /** O endereço de um edital que saiu do site: o que a memória ainda faz, e o que acontece depois do pedido seguinte. */
  const enderecoAntigo = async (
    saiu: EditalDeTeste,
    arquivo: string,
    pedirOutro: () => Promise<void>
  ) => {
    const naHora = await quemVisita.get(portaDoSite(arquivo))
    if (naHora.status() === 200) await conferirOPdf(naHora, saiu, 'publica', 'o antigo, na hora')
    else await conferirQueNaoAbriu(naHora, 'publica', 'o antigo, na hora')
    antigos.push(`na hora ${naHora.status()}`)
    await pedirOutro()
    await fechada(portaDoSite(arquivo), 'o antigo, depois do pedido de outro')
    await fechada(portaDoPainel(arquivo), 'o antigo, pela porta do painel')
  }

  const lugares = ({ linha }: { linha: LinhaDoEdital }) => ({
    noSite: linha.numero,
    aEspera: linha.espera_numero,
  })
  /** Na confirmação: a pergunta, o edital e o efeito. */
  const naConfirmacao = async (passo: PassoDoEdital, { numero }: EditalDeTeste) => {
    await naTela(telaDoPasso(origem, passo), perguntaDe(page, passo))
    const { voceVai, efeito } = TEXTOS_DA_CONFIRMACAO[passo]
    const principal = page.getByRole('main')
    await expect(principal.getByText(`${voceVai} Edital ${numero}`)).toBeVisible()
    await expect(principal.getByText(efeito)).toBeVisible()
    if (comJavaScript) await esperarOJavaScript(botaoDoPasso(page, passo))
  }
  /** De volta à tela, com o aviso, que não volta ao recarregar, e os dois cartões. */
  const naTelaCom = async (
    aviso: AvisoDoEdital | null,
    { noAr, aEspera }: { noAr?: EditalDeTeste; aEspera?: EditalDeTeste }
  ) => {
    await naTela(
      telas.edital,
      aviso
        ? avisoDoEdital(page, aviso)
        : page.getByRole('heading', { level: 1, name: TEXTOS_DA_TELA.titulo, exact: true })
    )
    if (aviso && comJavaScript) {
      await expect(page).toHaveURL(origem + telas.edital)
      await page.reload()
      await expect(cartao(page, 'noSite')).toBeVisible()
      await expect(page.getByText(AVISOS_DO_EDITAL[aviso]), 'o aviso voltou').toHaveCount(0)
    }
    const { vazio } = TEXTOS_DA_TELA.noSite
    await expect(cartao(page, 'noSite')).toContainText(
      noAr ? `Edital ${noAr.numero}PDF, ${noAr.peso}` : vazio
    )
    const espera = page.getByRole('heading', { name: TEXTOS_DA_TELA.aEspera.titulo, exact: true })
    await expect(espera).toHaveCount(aEspera ? 1 : 0)
    await expect(page.getByText(TEXTOS_DA_TELA.enviar.comUmAEspera)).toHaveCount(aEspera ? 1 : 0)
    if (aEspera)
      await expect(cartao(page, 'aEspera')).toContainText(
        `Edital ${aEspera.numero}PDF, ${aEspera.peso}. Ainda não está no site.`
      )
  }
  /** Envia pela tela, e confere no banco que só o lugar da espera mudou, com os bytes certos. */
  const enviar = async (novo: EditalDeTeste, noAr: EditalDeTeste | null) => {
    const antes = await edital.linha()
    await mandarOEdital(page, novo, comJavaScript)
    await naConfirmacao('publicar', novo)
    const { linha, arquivos } = await edital.tudo()
    expect(linha, 'a linha depois de enviar').toEqual({
      ...antes,
      espera_numero: novo.numero,
      espera_arquivo: linha.espera_arquivo,
      espera_tamanho: novo.bytes.length,
      alterado_em: linha.alterado_em,
    })
    const daEspera = linha.espera_arquivo ?? ''
    expect(arquivos, 'arquivos guardados').toEqual(
      [linha.arquivo, daEspera].filter((nome) => nome !== null).sort()
    )
    /* O que está à espera não vai ao site, nem para quem sabe o endereço. */
    await noSite(`depois de enviar o ${novo.numero}`, noAr, linha.arquivo)
    await fechada(portaDoSite(daEspera), 'o que está à espera, pela porta do site')
    /* A amostra: o botão e a linha do site, com o arquivo que está à espera. */
    await expect(page.getByRole('main').getByText(daLinha(novo))).toBeVisible()
    await baixarNoPainel(doBotao(novo), novo, 'a amostra da confirmação')
    return daEspera
  }
  /** Toca no botão da confirmação. A visita vem logo depois do aviso na tela, antes de qualquer outra coisa. */
  const fazer = async (
    passo: PassoDoEdital,
    aviso: AvisoDoEdital,
    noAr: EditalDeTeste | null,
    arquivo: string | null
  ) => {
    await botaoDoPasso(page, passo).click()
    await expect(avisoDoEdital(page, aviso)).toBeVisible()
    await noSite(`logo depois de ${passo}`, noAr, arquivo)
  }

  /* Sem sessão, a entrada. */
  await page.goto(origem + telas.edital)
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  await entrar(page, await cenario.novaConta('editor'), origem)
  await noSite('antes de tudo', null)

  /* Envia, revisa e para no meio: continua guardado. */
  await page.goto(origem + telas.edital)
  await naTelaCom(null, {})
  const arquivo1 = await enviar(primeiro, null)
  const esperando = await edital.tudo()
  await page
    .getByRole('link', { name: TEXTOS_DA_CONFIRMACAO.publicar.cancelar, exact: true })
    .click()
  await naTelaCom(null, { aEspera: primeiro })
  expect(await edital.tudo(), 'cancelar mudou algo').toEqual(esperando)
  await noSite('depois de cancelar', null)

  /* Publica, e o arquivo desce pelas duas portas. */
  await page.getByRole('link', { name: TEXTOS_DA_TELA.aEspera.revisar, exact: true }).click()
  await naConfirmacao('publicar', primeiro)
  await fazer('publicar', 'publicado', primeiro, arquivo1)
  await naTelaCom('publicado', { noAr: primeiro })
  expect(lugares(await edital.tudo())).toEqual({ noSite: primeiro.numero, aEspera: null })
  expect(await edital.arquivos()).toEqual([arquivo1])
  await baixarNoSite(primeiro)
  await conferirOPdf(
    await quemVisita.get(portaDoSite(arquivo1)),
    primeiro,
    'publica',
    'a porta do site'
  )
  await baixarNoPainel(TEXTOS_DA_TELA.baixar, primeiro, 'o do site, no cartão')

  /* Envia outro: a confirmação oferece o que vai ser apagado. E troca. */
  const arquivo2 = await enviar(segundo, primeiro)
  const { noLugarDe, baixarOQueSai } = TEXTOS_DA_CONFIRMACAO.publicar
  await expect(page.getByText(noLugarDe(primeiro.numero))).toBeVisible()
  await baixarNoPainel(baixarOQueSai(primeiro.numero), primeiro, 'o que vai ser apagado')
  await fazer('publicar', 'publicado', segundo, arquivo2)
  await naTelaCom('publicado', { noAr: segundo })
  expect(lugares(await edital.tudo())).toEqual({ noSite: segundo.numero, aEspera: null })
  expect(await edital.arquivos(), 'o arquivo antigo não saiu').toEqual([arquivo2])
  await enderecoAntigo(primeiro, arquivo1, () => baixarNoSite(segundo))

  /* Um terceiro, descartado: o site não muda. */
  const arquivo3 = await enviar(terceiro, segundo)
  await page
    .getByRole('link', { name: TEXTOS_DA_CONFIRMACAO.publicar.cancelar, exact: true })
    .click()
  await naTelaCom(null, { noAr: segundo, aEspera: terceiro })
  await cartao(page, 'aEspera')
    .getByRole('link', { name: TEXTOS_DA_TELA.aEspera.descartar, exact: true })
    .click()
  await naConfirmacao('descartar', terceiro)
  await fazer('descartar', 'descartado', segundo, arquivo2)
  await naTelaCom('descartado', { noAr: segundo })
  expect(lugares(await edital.tudo())).toEqual({ noSite: segundo.numero, aEspera: null })
  expect(await edital.arquivos(), 'o descartado não saiu').toEqual([arquivo2])
  await fechada(portaDoPainel(arquivo3), 'o descartado, pela porta do painel')

  /* Tira do ar, com a última chance de guardar o arquivo. */
  await cartao(page, 'noSite')
    .getByRole('link', { name: TEXTOS_DA_TELA.noSite.tirarDoAr, exact: true })
    .click()
  await naConfirmacao('tirar-do-ar', segundo)
  await expect(page.getByText(TEXTOS_DA_CONFIRMACAO['tirar-do-ar'].limite)).toBeVisible()
  await baixarNoPainel(TEXTOS_DA_CONFIRMACAO['tirar-do-ar'].baixar, segundo, 'antes de tirar do ar')
  await fazer('tirar-do-ar', 'fora-do-ar', null, null)
  await naTelaCom('fora-do-ar', {})
  expect(lugares(await edital.tudo())).toEqual({ noSite: null, aEspera: null })
  expect(await edital.arquivos(), 'o que saiu do ar não foi apagado').toEqual([])
  await enderecoAntigo(segundo, arquivo2, () =>
    fechada(portaDoSite(ID_INVENTADO), 'um endereço inventado')
  )

  await abrirMenu(page)
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  expect(await cookiesDaSessao(page, origem), 'cookies depois de sair').toEqual([])

  await terminar(
    'o caminho do edital',
    `passos 7 · visitas ao site ${contados.visitas} · PDFs baixados e iguais aos enviados ${contados.baixados} · ` +
      `portas fechadas ${contados.fechadas} · o endereço antigo: ${antigos.join(', ')}, e 307 depois do pedido de outro`
  )
  expect(contados).toEqual({ visitas: 9, baixados: 8, fechadas: 9 })
  expect(contagem.telas).toBe(15)
}
