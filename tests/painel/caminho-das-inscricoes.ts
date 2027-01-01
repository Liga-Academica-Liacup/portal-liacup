/*
 * AS INSCRIÇÕES, DO FORMULÁRIO AO SITE, E DE VOLTA (change estado-das-inscricoes, 4.1; D2 a D7). Não é teste: usam-no
 * inscricoes.sozinho.painel.ts, no Chromium, e a-inscricoes-no-webkit.sozinho.painel.ts, no motor do iPhone.
 *
 * DEPOIS DE CADA PASSO, a primeira coisa é a visita ao site, uma vez só: o aviso ao site se repete segundos depois, e uma
 * visita tardia ficaria verde sem o primeiro.
 *
 * O caminho curto é o de quem só abre e tira do ar: é o que se repete sem JavaScript e no WebKit.
 */
import type { Locator, Page } from '@playwright/test'
import {
  ERROS_DOS_CAMPOS,
  ROTULOS_DOS_CAMPOS,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_SECAO,
} from '../../src/features/processo-seletivo/conteudo-do-painel'
import type { PassoDasInscricoes } from '../../src/features/processo-seletivo/regras-do-painel'
import type { CampoDoCronograma, Cronograma } from '../../src/features/processo-seletivo/tipos'
import { EDITAL, entrar, esperarOJavaScript, expect, telasEm, type Cenario } from './apoio'
import { esperarNoCaminho } from './apoio-da-recuperacao'
import { avisoCom } from './apoio-das-noticias'
import {
  avisoDasInscricoes,
  botaoDeInscricao,
  botaoDeSalvar,
  botaoDoPasso,
  campoDe,
  cartaoDe,
  COLADO,
  conferirOSite,
  cronograma,
  dia,
  em,
  etapasDe,
  lugaresCom,
  perguntaDe,
  porExtenso,
  preencher,
  telaDoPasso,
  type LinhaDoTeste,
  type Lugar,
  type NoSite,
} from './apoio-das-inscricoes'

const { publicar: DE_PUBLICAR, 'tirar-do-ar': DE_TIRAR } = TEXTOS_DA_CONFIRMACAO
const LINK_DE_EDITAR = 'https://docs.google.com/forms/d/1AbC_d-9/edit'

export async function levarAsInscricoesAoSite(
  page: Page,
  /** O navegador de quem visita o site, sem sessão. */
  visita: Page,
  cenario: Cenario,
  inscricoes: LinhaDoTeste,
  { origem, origemDoSite }: Lugar,
  { comJavaScript, curto }: { comJavaScript: boolean; curto: boolean }
) {
  const tela = telasEm(origem).edital
  const contados = { visitas: 0, passos: 0, instantes: 0, links: 0, abas: 0 }
  const noSite = async (quando: string, esperado: NoSite) => {
    await conferirOSite(visita, origemDoSite, esperado, quando)
    contados.visitas += 2
  }
  /** O que os campos trazem, e a linha que diz de onde veio. */
  const osCampos = async (
    mostra: keyof typeof TEXTOS_DA_SECAO.osCamposMostram,
    valores: Partial<Cronograma>
  ) => {
    await expect(page.getByText(TEXTOS_DA_SECAO.osCamposMostram[mostra])).toBeVisible()
    for (const [nome, valor] of Object.entries(valores))
      await expect(campoDe(page, nome as CampoDoCronograma), nome).toHaveValue(valor)
  }
  /** Salva pela tela e chega à confirmação. No banco, só o rascunho mudou. */
  const salvar = async (campos: Partial<Cronograma>, inteiro: Cronograma, efeito: string) => {
    const antes = await inscricoes.lugares()
    await preencher(page, campos, comJavaScript)
    await botaoDeSalvar(page).click()
    await naConfirmacao('publicar')
    await expect(page.getByRole('main').getByText(efeito, { exact: true })).toBeVisible()
    for (const etapa of etapasDe(inteiro))
      await expect(page.getByRole('listitem').filter({ hasText: etapa }), 'a amostra').toHaveCount(
        1
      )
    await conferirOLinkDoFormulario(page, inteiro.formulario, efeito.includes('ficam abertas'))
    contados.links += 1
    expect(await inscricoes.lugares(), 'a linha depois de salvar').toEqual({
      ...antes,
      ...Object.fromEntries(
        Object.entries(lugaresCom(null, inteiro)).filter(([nome]) => nome.startsWith('rascunho_'))
      ),
    })
  }
  const naConfirmacao = async (passo: PassoDasInscricoes) => {
    await expect(perguntaDe(page, passo)).toBeVisible()
    await esperarNoCaminho(page, telaDoPasso(origem, passo), `a tela de ${passo}`)
  }
  /** Toca no botão da confirmação. A visita vem logo depois do aviso, antes de qualquer outra coisa. */
  const fazer = async (passo: PassoDasInscricoes, esperado: NoSite) => {
    if (comJavaScript) await esperarOJavaScript(botaoDoPasso(page, passo))
    await botaoDoPasso(page, passo).click()
    await expect(
      avisoDasInscricoes(
        page,
        passo === 'publicar' ? 'inscricoes-publicado' : 'inscricoes-fora-do-ar'
      )
    ).toBeVisible()
    await esperarNoCaminho(page, tela, 'de volta à tela')
    await noSite(`logo depois de ${passo}`, esperado)
    contados.passos += 1
  }

  await entrar(page, await cenario.novaConta('editor'), origem)
  await page.goto(origem + tela)
  await osCampos('nada', { inicio: '', fim: '', fim_hora: '23:59', formulario: '' })
  await expect(cartaoDe(page, 'noSite')).toContainText(TEXTOS_DA_SECAO.noSite.vazio)
  await expect(cartaoDe(page, 'rascunho')).toHaveCount(0)

  /* Com erro: diz em cada campo, o digitado fica, e nada se guarda. */
  const aberto = cronograma(-1, 3)
  const primeiro = curto ? aberto : cronograma(2, 6)
  const vazia = await inscricoes.tudo()
  const errado = { ...primeiro, fim: dia(-5), formulario: LINK_DE_EDITAR }
  await preencher(page, errado, comJavaScript)
  await botaoDeSalvar(page).click()
  await expect(avisoCom(page, 'Confira os campos destacados antes de salvar.')).toBeVisible()
  for (const [nome, erro] of [
    ['fim', ERROS_DOS_CAMPOS.ordem(ROTULOS_DOS_CAMPOS.inicio)],
    ['formulario', ERROS_DOS_CAMPOS.linkDeEditar],
  ] as const) {
    await expect(campoDe(page, nome), nome).toHaveAttribute('aria-invalid', 'true')
    await expect(campoDe(page, nome), nome).toHaveAccessibleDescription(
      new RegExp(erro.replace(/[.()]/g, '\\$&'))
    )
  }
  await expect(page.locator('main [aria-invalid="true"]')).toHaveCount(2)
  await expect(page.getByText(TEXTOS_DA_SECAO.osCamposMostram.nada)).toHaveCount(0)
  for (const [nome, valor] of Object.entries(errado))
    await expect(campoDe(page, nome as CampoDoCronograma), `${nome}: o digitado`).toHaveValue(valor)
  if (comJavaScript) await expect(campoDe(page, 'fim')).toBeFocused()
  expect(await inscricoes.tudo(), 'guardou com erro').toEqual(vazia)

  if (curto) {
    await salvar(
      { fim: aberto.fim, formulario: COLADO },
      aberto,
      `As inscrições ficam abertas e fecham sozinhas em ${porExtenso(aberto.fim)}, às 18h00.`
    )
    await noSite('depois de salvar', 'fechado')
    await fazer('publicar', { estado: 'aberto', de: aberto })
  } else {
    /* Um cronograma que só começa daqui a dois dias. O site não muda, nem depois de cancelar. */
    await salvar(
      { fim: primeiro.fim, formulario: COLADO },
      primeiro,
      `As inscrições abrem sozinhas em ${porExtenso(primeiro.inicio)} e fecham em ${porExtenso(primeiro.fim)}, às 18h00.`
    )
    await noSite('depois de salvar', 'fechado')
    for (const frase of [
      DE_PUBLICAR.amostra,
      DE_PUBLICAR.lembrete,
      DE_PUBLICAR.edital['sem-edital'],
    ])
      await expect(page.getByText(frase, { exact: true })).toBeVisible()
    await abrirOFormulario(
      page,
      page.getByRole('link', { name: DE_PUBLICAR.testar, exact: true }),
      primeiro.formulario
    )
    contados.abas += 1
    const salvo = await inscricoes.tudo()
    await page.getByRole('link', { name: DE_PUBLICAR.cancelar, exact: true }).click()
    await osCampos('rascunho', primeiro)
    expect(await inscricoes.tudo(), 'cancelar mudou algo').toEqual(salvo)
    await cartaoDe(page, 'rascunho')
      .getByRole('link', { name: TEXTOS_DA_SECAO.rascunho.revisar, exact: true })
      .click()
    await naConfirmacao('publicar')
    await fazer('publicar', { estado: 'marcado', de: primeiro })
    expect(await inscricoes.lugares()).toEqual(lugaresCom(primeiro, null))

    /*
     * A PÁGINA ABRE E FECHA SOZINHA: ninguém publica nada, a resposta guardada é a mesma, e só a data do servidor muda.
     * "Até 18h00" vale até o fim desse minuto.
     */
    const { inicio, fim, resultado } = primeiro
    for (const [instante, estado] of [
      [`${dia(1)}T23:59:30`, 'marcado'],
      [`${inicio}T00:00:00`, 'aberto'],
      [`${fim}T18:00:30`, 'aberto'],
      [`${fim}T18:01:00`, 'encerrado'],
      [`${resultado}T23:59:30`, 'encerrado'],
      [`${dia(15)}T00:00:00`, 'fechado'],
    ] as const) {
      await em(instante, () =>
        noSite(instante, estado === 'fechado' ? estado : { estado, de: primeiro })
      )
      contados.instantes += 1
    }

    /* Os campos vêm com o que está no site: mudar um já basta. Abre agora, prorroga e encerra antes. */
    const agora = { ...primeiro, inicio: dia(-2) }
    const prorrogado = { ...agora, fim: dia(8), fim_hora: '23:59' }
    const antes = { ...prorrogado, fim: dia(-1), fim_hora: '18:00' }
    let noAr = primeiro
    for (const [campos, inteiro, estado, efeito] of [
      [
        { inicio: agora.inicio },
        agora,
        'aberto',
        `As inscrições ficam abertas e fecham sozinhas em ${porExtenso(agora.fim)}, às 18h00.`,
      ],
      [
        { fim: prorrogado.fim, fim_hora: '23:59' },
        prorrogado,
        'aberto',
        `As inscrições ficam abertas e fecham sozinhas em ${porExtenso(prorrogado.fim)}, às 23h59.`,
      ],
      [
        { fim: antes.fim, fim_hora: '18:00' },
        antes,
        'encerrado',
        'O prazo já passou: a página mostra só o cronograma, com as inscrições fechadas.',
      ],
    ] as const) {
      await osCampos('no-site', noAr)
      await salvar(campos, inteiro, efeito)
      await fazer('publicar', { estado, de: inteiro })
      if (inteiro === agora) {
        /* O mesmo botão, agora por quem visita. */
        await visita.goto(origemDoSite + EDITAL)
        await abrirOFormulario(visita, botaoDeInscricao(visita), agora.formulario)
        contados.abas += 1
      }
      expect(await inscricoes.lugares()).toEqual(lugaresCom(inteiro, null))
      noAr = inteiro
      for (const etapa of etapasDe(inteiro))
        await expect(cartaoDe(page, 'noSite')).toContainText(etapa.split(' · ')[0] ?? '')
    }
    /* Com um rascunho à espera, que tirar do ar não leva junto. */
    await inscricoes.por({ noSite: antes, rascunho: primeiro })
    await page.goto(origem + tela)
  }

  const daEspera = await inscricoes.lugares()
  await cartaoDe(page, 'noSite')
    .getByRole('link', { name: TEXTOS_DA_SECAO.noSite.tirarDoAr, exact: true })
    .click()
  await naConfirmacao('tirar-do-ar')
  for (const frase of [DE_TIRAR.efeito, DE_TIRAR.outraSaida])
    await expect(page.getByText(frase, { exact: true })).toBeVisible()
  await fazer('tirar-do-ar', 'fechado')
  expect(await inscricoes.lugares()).toEqual({
    ...daEspera,
    ...lugaresCom(null, curto ? null : primeiro),
  })
  await expect(cartaoDe(page, 'noSite')).toContainText(TEXTOS_DA_SECAO.noSite.vazio)

  console.log(
    `o caminho das inscrições em ${new URL(origem).hostname}, ${comJavaScript ? 'com' : 'sem'} JavaScript: passos ` +
      `${contados.passos} · visitas ao site ${contados.visitas} · instantes com a mesma resposta guardada ${contados.instantes} · ` +
      `confirmações com um link só para o formulário ${contados.links} · formulários abertos em nova aba ${contados.abas}`
  )
  expect(contados).toEqual(
    curto
      ? { passos: 2, visitas: 6, instantes: 0, links: 1, abas: 0 }
      : { passos: 5, visitas: 24, instantes: 6, links: 4, abas: 2 }
  )
}

/**
 * UM LINK SÓ PARA O FORMULÁRIO na confirmação (gestor, 01/01/2027): com as inscrições abertas, o "Fazer inscrição" da
 * amostra; antes do início e depois do fim, o "Testar o formulário".
 */
async function conferirOLinkDoFormulario(page: Page, endereco: string, abertas: boolean) {
  const principal = page.getByRole('main')
  const doFormulario = principal.locator('a[href*="docs.google.com"], a[href*="forms.gle"]')
  await expect(doFormulario, 'os links do formulário').toHaveCount(1)
  await expect(doFormulario).toHaveAttribute('href', endereco)
  await expect(doFormulario).toHaveAccessibleName(
    abertas ? /^Fazer inscrição/ : /^Testar o formulário/
  )
  await expect(doFormulario).toHaveAttribute('rel', 'noopener noreferrer')
}

/**
 * Toca no link do formulário, sem sair para a rede: nova aba, no endereço certo, sem dizer de onde vem nem dar acesso a esta
 * página. No painel, os cabeçalhos dele já fecham os dois, e por isso o `rel` se lê junto; no site, quem fecha é o `rel`.
 */
async function abrirOFormulario(page: Page, link: Locator, endereco: string) {
  const pedidos: { url: string; referer: string | undefined }[] = []
  const doGoogle = 'https://docs.google.com/**'
  await page.context().route(doGoogle, async (rota) => {
    const { referer } = await rota.request().allHeaders()
    pedidos.push({ url: rota.request().url(), referer })
    await rota.fulfill({ contentType: 'text/html', body: '<title>do teste</title>' })
  })
  const rel = await link.getAttribute('rel')
  const [aba] = await Promise.all([page.context().waitForEvent('page'), link.click()])
  await expect(aba).toHaveTitle('do teste')
  const temAcesso = await aba.evaluate(() => window.opener !== null)
  expect({ rel, temAcesso, pedidos }, `o formulário aberto de ${page.url()}`).toEqual({
    rel: 'noopener noreferrer',
    temAcesso: false,
    pedidos: [{ url: endereco, referer: undefined }],
  })
  await aba.close()
  await page.context().unroute(doGoogle)
}
