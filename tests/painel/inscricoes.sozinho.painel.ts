import type { Page } from '@playwright/test'
import { NO_AR, PREVIA_COM_R2, QUE_CAI, R2_LIGADA } from '../../playwright.painel.config'
import {
  AVISOS_AO_SALVAR,
  AVISOS_DAS_INSCRICOES,
  FORA_DO_AR,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_SECAO,
} from '../../src/features/processo-seletivo/conteudo-do-painel'
import type { PassoDasInscricoes } from '../../src/features/processo-seletivo/regras-do-painel'
import type { Cronograma } from '../../src/features/processo-seletivo/tipos'
import {
  acaoDoBuild,
  CAMPOS_DAS_INSCRICOES,
  chamarAcao,
  DAS_INSCRICOES,
  FORMAS_DE_CHAMAR,
} from '../acoes-do-painel'
import type { Pedinte } from '../pedido-fora-do-navegador'
import {
  EDITAL,
  entrar,
  ENTRADA,
  expect,
  lerCookies,
  NA_PREVIA,
  NOTICIAS,
  PAINEL,
  PASTA_DO_SITE,
  PUBLICAR_O_EDITAL,
} from './apoio'
import { avisoCom } from './apoio-das-noticias'
import {
  avisoDasInscricoes,
  botaoDeSalvar,
  botaoDoPasso,
  campoDe,
  cartaoDe,
  conferirOSite,
  cronograma,
  lugaresCom,
  preencher,
  soNoBancoLocal,
  telaDoPasso,
  test,
} from './apoio-das-inscricoes'
import { botaoDeEnviar } from './apoio-do-edital'
import { levarAsInscricoesAoSite } from './caminho-das-inscricoes'
import { abrirIntermediario } from './intermediario'
import { oQueAconteceu } from './pedidos-diretos'
import { medirOPainelDasInscricoes, medirOSiteDasInscricoes } from './telas-das-inscricoes'

/*
 * AS INSCRIÇÕES NO PAINEL E NO SITE, NO CHROMIUM (change estado-das-inscricoes, 4.1 e 4.2; D2 a D7 e D11). O caminho está em
 * caminho-das-inscricoes.ts, e o motor do iPhone, em a-inscricoes-no-webkit.sozinho.painel.ts.
 *
 * RODA SOZINHO (Q6 (a)): a linha é uma só, quase todo outro teste lê a inicial, e a data do servidor muda.
 *
 * As regras de data, de hora e do link, uma a uma, estão nos testes sem navegador e em tests/banco/inscricoes-do-painel.test.ts.
 */
const PASSOS = ['publicar', 'tirar-do-ar'] as const satisfies readonly PassoDasInscricoes[]
const noPainel = (passo: PassoDasInscricoes) => telaDoPasso(NO_AR.origem, passo)

/* Sem JavaScript vem primeiro, e é o da prévia: o motivo está em caminho-das-inscricoes.ts. */
for (const [nome, lugar, comJavaScript] of [
  [
    'na prévia, sem JavaScript: errar, salvar, publicar e tirar do ar',
    { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem },
    false,
  ],
  [
    'no endereço do painel: errar, salvar, cancelar, marcar, abrir, prorrogar, encerrar antes e tirar do ar, e a página que abre e fecha sozinha',
    R2_LIGADA,
    true,
  ],
] as const)
  test.describe(comJavaScript ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled: comJavaScript })
    soNoBancoLocal(
      `as inscrições, ${nome}, e o site a cada passo (só no banco local)`,
      async ({ page, abrirOutro, cenario, inscricoes }) => {
        test.slow()
        const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
        await levarAsInscricoesAoSite(page, visita, cenario, inscricoes, lugar, {
          comJavaScript,
          curto: !comJavaScript,
        })
      }
    )
  })

soNoBancoLocal(
  'duas pessoas nas mesmas inscrições: quem chega depois lê que elas mudaram, nada se perde, e o passo que não vale não tem botão (só no banco local)',
  async ({ page, cenario, inscricoes }) => {
    await entrar(page, await cenario.novaConta('editor'))
    const [deAntes, daOutra, meu] = [cronograma(2, 6), cronograma(-1, 4), cronograma(3, 9)]
    let atrasados = 0
    /* A primeira pessoa abre a tela; a outra muda a linha; e só então a primeira envia. */
    const chegarDepois = async (tela: string, enviar: () => Promise<void>) => {
      await inscricoes.por({ noSite: deAntes, rascunho: deAntes })
      await page.goto(tela)
      await inscricoes.por({ noSite: deAntes, rascunho: daOutra })
      const agora = await inscricoes.tudo()
      await enviar()
      await expect(avisoDasInscricoes(page, 'inscricoes-mudou-antes'), tela).toBeVisible()
      expect(await inscricoes.tudo(), `${tela}: mudou o que a outra fez`).toEqual(agora)
      atrasados += 1
    }
    for (const passo of PASSOS)
      await chegarDepois(noPainel(passo), () => botaoDoPasso(page, passo).click())
    await chegarDepois(EDITAL, async () => {
      await preencher(page, meu, true)
      await botaoDeSalvar(page).click()
    })
    /* O formulário recomeça com o que a outra salvou, e o envio seguinte passa. */
    await expect(campoDe(page, 'inicio')).toHaveValue(daOutra.inicio)
    await preencher(page, meu, true)
    await botaoDeSalvar(page).click()
    await expect(botaoDoPasso(page, 'publicar')).toBeVisible()
    expect(await inscricoes.lugares()).toEqual(lugaresCom(deAntes, meu))

    /* Nada salvo nem no site; e um rascunho com o resultado já passado. */
    let semBotao = 0
    for (const [passo, rascunho, aviso] of [
      ['publicar', undefined, 'inscricoes-nao-vale'],
      ['tirar-do-ar', undefined, 'inscricoes-nao-vale'],
      ['publicar', cronograma(-20, -12), 'inscricoes-resultado-passado'],
    ] as const) {
      await inscricoes.por({ rascunho })
      await page.goto(noPainel(passo))
      await expect(
        page.getByRole('main').getByText(AVISOS_DAS_INSCRICOES[aviso], { exact: true })
      ).toBeVisible()
      await expect(page.getByRole('main').getByRole('button')).toHaveCount(0)
      semBotao += 1
    }
    console.log(`inscrições, duas pessoas: chegaram depois ${atrasados} · sem botão ${semBotao}`)
    expect({ atrasados, semBotao }).toEqual({ atrasados: 3, semBotao: 3 })
  }
)

const GRAVAR = /^PATCH \/rest\/v1\/inscricoes/
/** O código do Postgres para a permissão negada. */
const SEM_PERMISSAO = '42501'
const TUDO = /^(GET|PATCH) \/rest\/v1\/inscricoes/

soNoBancoLocal(
  'as inscrições com o banco fora: o site não afirma nada, a tela diz, o digitado fica quando ele recusa, e a gravação sem resposta não se diz feita (só no banco local)',
  async ({ cenario, inscricoes, abrirOutro }) => {
    test.slow()
    const servico = await abrirIntermediario()
    try {
      const page = await abrirOutro({ baseURL: QUE_CAI.origem })
      const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
      await entrar(page, await cenario.novaConta('editor'))
      const [noAr, outro] = [cronograma(-1, 4), cronograma(-1, 9)]
      let caidos = 0
      const conferirQueCaiu = async (onde: string, antes: unknown) => {
        expect(servico.barrados(), `${onde}: pedidos que caíram`).toBeGreaterThan(0)
        caidos += servico.barrados()
        servico.barrar(null)
        expect(await inscricoes.tudo(), `${onde}: mudou com o banco fora`).toEqual(antes)
      }

      /* Publica por este servidor, para a resposta guardada dele não valer mais; e o banco cai antes da visita. */
      await inscricoes.por({ rascunho: noAr })
      await page.goto(noPainel('publicar'))
      await botaoDoPasso(page, 'publicar').click()
      await expect(avisoDasInscricoes(page, 'inscricoes-publicado')).toBeVisible()
      const publicada = await inscricoes.tudo()
      servico.barrar(TUDO)
      await conferirOSite(visita, QUE_CAI.origemDoSite, 'indisponivel', 'com o banco fora')
      await conferirQueCaiu('o site', publicada)

      /* A tela e as duas confirmações. A parte do edital, que é outra leitura, continua. */
      for (const tela of [EDITAL, ...PASSOS.map(noPainel)]) {
        servico.barrar(TUDO)
        await page.goto(tela)
        await expect(page.getByRole('heading', { name: FORA_DO_AR.titulo })).toBeVisible()
        await expect(page.getByText(TEXTOS_DA_SECAO.noSite.vazio)).toHaveCount(0)
        await expect(page.getByText(AVISOS_DAS_INSCRICOES['inscricoes-nao-vale'])).toHaveCount(0)
        await expect(botaoDeEnviar(page)).toHaveCount(tela === EDITAL ? 1 : 0)
        await conferirQueCaiu(tela, publicada)
      }

      /* Ao salvar, o pedido que cai pode ter chegado: a tela manda conferir. */
      await page.goto(EDITAL)
      await preencher(page, { fim: outro.fim, ...oResto(outro) }, true)
      servico.barrar(GRAVAR)
      await botaoDeSalvar(page).click()
      await expect(avisoDasInscricoes(page, 'inscricoes-sem-confirmacao')).toBeVisible()
      await conferirQueCaiu('salvar', publicada)

      /* O banco que recusa com certeza não gravou: o digitado fica, e a mesma tela salva depois. */
      await preencher(page, { fim: outro.fim, ...oResto(outro) }, true)
      servico.responder(GRAVAR, 403, SEM_PERMISSAO)
      await botaoDeSalvar(page).click()
      await expect(avisoCom(page, AVISOS_AO_SALVAR.recusada)).toBeVisible()
      await expect(campoDe(page, 'fim')).toHaveValue(outro.fim)
      await conferirQueCaiu('salvar, recusado', publicada)
      servico.responder(null)
      await botaoDeSalvar(page).click()
      await expect(botaoDoPasso(page, 'publicar')).toBeVisible()
      expect(await inscricoes.lugares()).toEqual(lugaresCom(noAr, outro))

      /* Grava e não responde: a tela não diz que deu certo nem que não deu. A espera do banco é de 5 segundos. */
      servico.calar(GRAVAR)
      await botaoDoPasso(page, 'publicar').click()
      await expect(avisoDasInscricoes(page, 'inscricoes-sem-confirmacao')).toBeVisible({
        timeout: 15_000,
      })
      expect(servico.barrados(), 'pedidos sem resposta').toBe(1)
      await expect(avisoDasInscricoes(page, 'inscricoes-publicado')).toHaveCount(0)
      expect(await inscricoes.lugares()).toEqual(lugaresCom(outro, null))
      await expect(cartaoDe(page, 'noSite')).toContainText('Inscrições abertas até')
      console.log(
        `inscrições, banco fora: páginas do site 2 · telas 3 · salvar 2 · pedidos que caíram ${caidos} · mudaram 0 · gravou sem responder 1`
      )
    } finally {
      await servico.fechar()
    }
  }
)
/** As datas de depois do fim, que mudam com ele. */
const oResto = ({ entrevistas_inicio, entrevistas_fim, resultado }: Cronograma) => ({
  entrevistas_inicio,
  entrevistas_fim,
  resultado,
})

/* ---------- SEM A TELA ---------------------------------------------------------------------- */

const ACOES = [
  { nome: 'salvarInscricoes', tela: EDITAL, fez: `foi para ${noPainel('publicar')}` },
  {
    nome: 'publicarInscricoes',
    tela: noPainel('publicar'),
    fez: `foi para ${EDITAL}?aviso=inscricoes-publicado`,
  },
  {
    nome: 'tirarInscricoesDoAr',
    tela: noPainel('tirar-do-ar'),
    fez: `foi para ${EDITAL}?aviso=inscricoes-fora-do-ar`,
  },
] as const
const acaoDe = (nome: string) => acaoDoBuild(PASTA_DO_SITE, nome)
const sessaoDe = async (page: Page) =>
  (await lerCookies(page)).map(({ name, value }) => `${name}=${value}`).join('; ')

soNoBancoLocal(
  'as três ações das inscrições sem sessão, sem o papel, sem origem, de outra origem, malformadas ou numa tela que não as conhece: nada muda, das duas formas, e inteiras agem (só no banco local)',
  async ({ page, pedinte, pedinteDaPagina, cenario, inscricoes, abrirOutro }) => {
    test.slow()
    expect(ACOES.map(({ nome }) => nome).sort()).toEqual([...DAS_INSCRICOES].sort())
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    /* Entrou quando tinha o papel, e o perdeu: a sessão ainda é boa. */
    const semPapel = await cenario.novaConta('editor')
    const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
    await entrar(outra, semPapel)
    await cenario.mudarPapel(semPapel, null)

    const [noSite, rascunho] = [cronograma(-1, 4), cronograma(-1, 9)]
    const versao = await inscricoes.por({ noSite, rascunho })
    const antes = await inscricoes.tudo()
    const naTela = (aviso: string) => `foi para ${EDITAL}?aviso=inscricoes-${aviso}`
    type Caso = {
      caso: string
      quem?: Pedinte
      headers?: Record<string, string | undefined>
      campos?: Record<string, string | Blob>
      /** O que se lê com JavaScript, ao salvar e nos dois passos. */
      aoSalvar: string | RegExp
      noPasso?: string
    }
    const casos: Caso[] = [
      { caso: 'sem sessão', quem: pedinte, aoSalvar: `foi para ${ENTRADA}` },
      {
        caso: 'sem o papel',
        quem: pedinte,
        headers: { cookie: await sessaoDe(outra) },
        aoSalvar: `foi para ${ENTRADA}`,
      },
      {
        caso: 'sem Origin',
        headers: { Origin: undefined },
        aoSalvar: 'recusada',
        noPasso: naTela('nao-feito'),
      },
      ...['https://exemplo.org', NO_AR.origemDoSite].map((Origin): Caso => ({
        caso: `Origin ${Origin}`,
        headers: { Origin },
        aoSalvar: /^HTTP [45]\d\d$/,
      })),
      {
        caso: 'versão malformada',
        campos: { versao: "2026' or 1=1" },
        aoSalvar: 'recusada',
        noPasso: naTela('nao-feito'),
      },
      {
        caso: 'versão antiga',
        campos: { versao: CAMPOS_DAS_INSCRICOES.versao },
        aoSalvar: naTela('mudou-antes'),
      },
    ]
    /* Só ao salvar: o que a tela não deixaria mandar. */
    const soAoSalvar: [caso: string, campos: Record<string, string | Blob>, foi: string][] = [
      ['um dia que não existe', { fim: '2031-08-32' }, 'invalida fim'],
      ['a hora como arquivo', { fim_hora: new File(['23:59'], 'h.txt') }, 'invalida fim_hora'],
      ['outro site', { formulario: 'https://forms.gle.example.com/a' }, 'invalida formulario'],
    ]
    let chamadas = 0
    const conferir = async (
      { nome, tela, fez }: (typeof ACOES)[number],
      { caso, quem = pedinteDaPagina, headers = {}, campos = {} }: Caso,
      esperado: string | RegExp
    ) => {
      for (const forma of FORMAS_DE_CHAMAR) {
        const certos = { ...CAMPOS_DAS_INSCRICOES, versao, ...campos }
        const url = NO_AR.origem + tela
        const foi = await oQueAconteceu(
          await chamarAcao(quem, url, acaoDe(nome), forma, certos, headers)
        )
        const onde = `${nome}, ${caso}, ${forma}`
        /* Pelo formulário, a ação de salvar responde com a tela inteira. */
        if (forma === 'com JavaScript')
          if (typeof esperado === 'string') expect(foi, onde).toBe(esperado)
          else expect(foi, onde).toMatch(esperado)
        expect(foi, onde).not.toBe(fez)
        expect(await inscricoes.tudo(), `${onde}: mudou algo`).toEqual(antes)
        chamadas += 1
      }
    }
    for (const acao of ACOES) {
      const salvar = acao.nome === 'salvarInscricoes'
      for (const um of casos)
        await conferir(acao, um, salvar ? um.aoSalvar : (um.noPasso ?? um.aoSalvar))
      if (!salvar) continue
      for (const [caso, campos, foi] of soAoSalvar)
        await conferir(acao, { caso, campos, aoSalvar: foi }, foi)
    }
    expect(chamadas).toBe((3 * casos.length + soAoSalvar.length) * 2)

    /* Nem as telas abrem. Com a sessão de quem pode, a resposta traz o que só há nelas. */
    const cookie = await sessaoDe(page)
    let fechadas = 0
    const abriram: string[] = []
    for (const [tela, soNela] of [
      [EDITAL, rascunho.formulario],
      [noPainel('publicar'), rascunho.formulario],
      [noPainel('tirar-do-ar'), TEXTOS_DA_CONFIRMACAO['tirar-do-ar'].outraSaida],
    ] as const) {
      const abrir = async (sessao?: string) => {
        const headers: Record<string, string> = sessao ? { cookie: sessao } : {}
        const resposta = await pedinte.get(NO_AR.origem + tela, { headers, maxRedirects: 0 })
        return { corpo: await resposta.text(), para: resposta.headers()['location'] }
      }
      expect((await abrir(cookie)).corpo, tela).toContain(soNela)
      for (const [quem, sessao] of [
        ['sem sessão', undefined],
        ['sem o papel', await sessaoDe(outra)],
      ] as const) {
        const { corpo, para } = await abrir(sessao)
        const foiAEntrada = para === ENTRADA || corpo.includes('NEXT_REDIRECT')
        if (!foiAEntrada) abriram.push(`${tela}, ${quem}: abriu`)
        if (corpo.includes(soNela)) abriram.push(`${tela}, ${quem}: mostrou o que só há nela`)
        fechadas += 1
      }
    }

    expect(abriram, abriram.join('\n')).toEqual([])

    /* Numa tela que não conhece a ação. A sessão vai à mão: uma resposta que a apagasse não esconderia as seguintes. */
    const naoConhecem = [PAINEL, ENTRADA, NOTICIAS, '/nao-existe', PUBLICAR_O_EDITAL]
    let emOutraTela = 0
    for (const { nome } of ACOES)
      for (const tela of [
        ...naoConhecem,
        ...(nome === 'salvarInscricoes' ? PASSOS.map(noPainel) : [EDITAL]),
      ])
        for (const forma of FORMAS_DE_CHAMAR) {
          const certos = { ...CAMPOS_DAS_INSCRICOES, versao }
          const url = NO_AR.origem + tela
          const resposta = await chamarAcao(pedinte, url, acaoDe(nome), forma, certos, { cookie })
          const onde = `${nome} em ${tela}, ${forma}`
          expect(await inscricoes.tudo(), `${onde}: agiu`).toEqual(antes)
          for (const cabecalho of ['set-cookie', 'location', 'x-action-redirect'])
            expect(cabecalho in resposta.headers(), `${onde}: trouxe ${cabecalho}`).toBe(false)
          emOutraTela += 1
        }

    /* O passo que não vale, com a versão certa: a tela não tem o botão, e a ação também recusa. */
    const passado = cronograma(-20, -12)
    let naoValem = 0
    for (const [{ nome, tela }, lugares, aviso] of [
      [ACOES[1], {}, 'nao-vale'],
      [ACOES[2], {}, 'nao-vale'],
      [ACOES[1], { noSite, rascunho: passado }, 'resultado-passado'],
    ] as const)
      for (const forma of FORMAS_DE_CHAMAR) {
        const certa = { versao: await inscricoes.por(lugares) }
        const agora = await inscricoes.tudo()
        const url = NO_AR.origem + tela
        const resposta = await chamarAcao(pedinteDaPagina, url, acaoDe(nome), forma, certa)
        expect(await oQueAconteceu(resposta), `${nome}, ${aviso}`).toBe(naTela(aviso))
        expect(await inscricoes.tudo(), `${nome}, ${aviso}: mudou algo`).toEqual(agora)
        naoValem += 1
      }

    /* O que daria um falso 0: o mesmo pedido, inteiro, e com campos a mais, que ninguém lê, age. */
    const { versao: daOutraLinha, ...enviado } = CAMPOS_DAS_INSCRICOES
    expect(daOutraLinha).not.toBe(versao)
    const FICA = [
      lugaresCom(noSite, enviado),
      lugaresCom(rascunho, null),
      lugaresCom(null, rascunho),
    ]
    const inteiro = async (rascunho_fim: string) => ({
      ...CAMPOS_DAS_INSCRICOES,
      versao: await inscricoes.por({ noSite, rascunho }),
      rascunho_fim,
      aviso: 'inscricoes-publicado',
    })
    let agiram = 0
    for (const [qual, { nome, tela, fez }] of ACOES.entries())
      for (const forma of FORMAS_DE_CHAMAR) {
        const certos = await inteiro('2099-01-01')
        const url = NO_AR.origem + tela
        const resposta = await chamarAcao(pedinteDaPagina, url, acaoDe(nome), forma, certos)
        expect(await oQueAconteceu(resposta), `a testemunha ${nome}, ${forma}`).toBe(fez)
        expect(await inscricoes.lugares(), `a testemunha ${nome}, ${forma}`).toEqual(FICA[qual])
        agiram += 1
      }

    /* Na prévia, o Next repassa a ação à tela que a conhece, e ela roda com as conferências dela. */
    await entrar(page, conta, PREVIA_COM_R2.origem)
    let repassadas = 0
    for (const { nome, fez } of ACOES) {
      const certos = await inteiro('2099-01-01')
      const jaHavia = await inscricoes.tudo()
      const mandar = async (quem: Pedinte, headers: Record<string, string | undefined>) => {
        const url = `${PREVIA_COM_R2.origem}/sobre`
        return oQueAconteceu(
          await chamarAcao(quem, url, acaoDe(nome), 'com JavaScript', certos, headers)
        )
      }
      expect(await mandar(pedinte, {}), `${nome}, sem sessão`).toBe(`foi para ${NA_PREVIA.entrada}`)
      expect(await mandar(pedinteDaPagina, { Origin: undefined }), `${nome}, sem Origin`).toBe(
        nome === 'salvarInscricoes'
          ? 'recusada'
          : naTela('nao-feito').replace('foi para ', 'foi para /painel')
      )
      expect(await inscricoes.tudo(), `${nome}: mudou algo`).toEqual(jaHavia)
      expect(await mandar(pedinteDaPagina, {}), `${nome}, completo`).toBe(
        fez.replace('foi para ', 'foi para /painel')
      )
      expect(await inscricoes.tudo(), `${nome}: a testemunha não agiu`).not.toEqual(jaHavia)
      repassadas += 1
    }
    console.log(
      `ações das inscrições sem a tela: ações ${ACOES.length} · chamadas recusadas ${chamadas} · em outra tela ${emOutraTela} · ` +
        `que não valem ${naoValem} · mudaram 0 · telas fechadas ${fechadas} · inteiras, agiram ${agiram} · na prévia, repassadas ${repassadas}`
    )
    expect({ fechadas, emOutraTela, naoValem, agiram, repassadas }).toEqual({
      fechadas: 6,
      emOutraTela: (3 * naoConhecem.length + 4) * 2,
      naoValem: 6,
      agiram: 6,
      repassadas: 3,
    })
  }
)

/* ---------- AS MEDIDAS (4.2) ---------------------------------------------------------------- */

soNoBancoLocal(
  'as telas das inscrições nas nove janelas: com rascunho, com o que está no site e com erro, e as duas confirmações (só no banco local)',
  ({ page, cenario, inscricoes }) => {
    test.setTimeout(test.info().timeout * 4)
    return medirOPainelDasInscricoes(page, cenario, inscricoes)
  }
)

soNoBancoLocal(
  'a inicial com as inscrições abertas, e a página do processo seletivo com elas abertas e encerradas, nas nove janelas (só no banco local)',
  ({ page, inscricoes, edital }) => {
    test.setTimeout(test.info().timeout * 4)
    return medirOSiteDasInscricoes(page, inscricoes, edital)
  }
)
