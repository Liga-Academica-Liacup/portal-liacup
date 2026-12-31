import { NO_AR, PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DO_EDITAL,
  ERRO_DO_NUMERO,
  ERROS_DO_ARQUIVO,
  TEXTOS_DA_TELA,
  TEXTOS_DO_ENVIO,
} from '../../src/features/edital/conteudo'
import {
  PASSOS_DO_EDITAL,
  type AvisoDoEdital,
  type PassoDoEdital,
} from '../../src/features/edital/regras'
import {
  acaoDoBuild,
  chamarAcao,
  DO_EDITAL,
  FORMAS_DE_CHAMAR,
  ID_INVENTADO,
} from '../acoes-do-painel'
import { comPeso, pdf } from '../banco/pdfs-gerados'
import type { Pedinte } from '../pedido-fora-do-navegador'
import {
  cookiesDaSessao,
  DESCARTAR_O_EDITAL,
  EDITAL,
  entrar,
  ENTRADA,
  EVENTOS,
  expect,
  lerCookies,
  NA_PREVIA,
  NOTICIAS,
  PAINEL,
  PASTA_DO_SITE,
  PUBLICAR_O_EDITAL,
  TIRAR_O_EDITAL,
} from './apoio'
import { itemDoMenu } from './apoio-das-noticias'
import {
  avisoDoEdital,
  botaoDeEnviar,
  botaoDoPasso,
  campoDoNumero,
  campoDoPdf,
  camposCom,
  cartao,
  conferirOPdf,
  conferirQueNaoAbriu,
  EDITAIS_DE_TESTE,
  mandarOEdital,
  perguntaDe,
  soNoBancoLocal,
  telaDoPasso,
  test,
} from './apoio-do-edital'
import { levarOEditalAoSite } from './caminho-do-edital'
import { oQueAconteceu } from './pedidos-diretos'
import { enviarPeloTeclado, medirOPainelDoEdital, medirOSiteDoEdital } from './telas-do-edital'

/*
 * O EDITAL NO PAINEL E NO SITE, NO CHROMIUM (change edital-como-arquivo, 4.1; D3, D5, D6, D8 e D11). O caminho inteiro está em
 * caminho-do-edital.ts, e o motor do iPhone, em a-publicacao-do-edital-no-webkit.sozinho.painel.ts. Com o banco fora:
 * edital-com-o-servico-fora.ts.
 *
 * UM CASO DEPOIS DO OUTRO, porque a linha do edital é uma só; quem segura a vez contra os outros arquivos é o apoio-do-edital.ts.
 * O NOME COMEÇA POR "a" para ele começar com os primeiros, pelo motivo escrito em a-servico-fora.painel.ts. O que se recusa,
 * uma forma por família: todas elas estão nos testes sem navegador e em tests/banco/edital-do-painel.test.ts.
 */
test.describe.configure({ mode: 'default' })

const { primeiro, segundo, terceiro } = EDITAIS_DE_TESTE
/** A ação de cada passo, e o aviso de quando ela acontece. */
const ACAO_DO_PASSO: Readonly<Record<PassoDoEdital, { nome: string; feito: AvisoDoEdital }>> = {
  publicar: { nome: 'publicarEdital', feito: 'publicado' },
  'tirar-do-ar': { nome: 'tirarEditalDoAr', feito: 'fora-do-ar' },
  descartar: { nome: 'descartarEdital', feito: 'descartado' },
}
const TELAS_DO_EDITAL = [EDITAL, PUBLICAR_O_EDITAL, TIRAR_O_EDITAL, DESCARTAR_O_EDITAL]

/* Sem JavaScript vem primeiro: o motivo está em caminho-do-edital.ts. */
for (const [nome, lugar] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem }],
] as const)
  for (const javaScriptEnabled of [false, true])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      soNoBancoLocal(
        `o edital, ${nome}: enviar, cancelar, publicar, baixar, trocar, descartar e tirar do ar, e o site a cada passo (só no banco local)`,
        async ({ page, abrirOutro, cenario, edital }) => {
          test.slow()
          const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
          await levarOEditalAoSite(page, visita, cenario, edital, lugar, javaScriptEnabled)
        }
      )
    })

for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })

    soNoBancoLocal(
      'o edital recusado, um de cada família: a frase de cada um, o número continua, nada se guarda, e o certo passa (só no banco local)',
      async ({ page, cenario, edital }) => {
        test.slow()
        await entrar(page, await cenario.novaConta('editor'))
        const antes = await edital.tudo()
        const { numero } = segundo
        const inteiro = pdf()
        const casos: {
          familia: string
          numero?: string
          bytes: Buffer | null
          erros: readonly string[]
        }[] = [
          { familia: 'sem arquivo', bytes: null, erros: [ERROS_DO_ARQUIVO['sem-arquivo']] },
          { familia: 'vazio', bytes: Buffer.alloc(0), erros: [ERROS_DO_ARQUIVO.vazio] },
          {
            familia: 'grande demais',
            bytes: comPeso(3_670_017),
            erros: [ERROS_DO_ARQUIVO['grande-demais']],
          },
          {
            familia: 'não é PDF',
            bytes: Buffer.from('isto é um texto'),
            erros: [ERROS_DO_ARQUIVO['nao-e-pdf']],
          },
          {
            familia: 'cortado',
            bytes: inteiro.subarray(0, inteiro.length - 60),
            erros: [ERROS_DO_ARQUIVO.cortado],
          },
          {
            familia: 'com proteção',
            bytes: pdf({ trailer: '/Encrypt 9 0 R' }),
            erros: [ERROS_DO_ARQUIVO['com-protecao']],
          },
          {
            familia: 'com programa',
            bytes: pdf({ catalogo: '/OpenAction<</S/JavaScript/JS(1)>>' }),
            erros: [ERROS_DO_ARQUIVO['com-programa']],
          },
          {
            familia: 'número errado',
            numero: '2/26',
            bytes: inteiro,
            erros: [ERRO_DO_NUMERO],
          },
          {
            familia: 'os dois errados',
            numero: 'edital 02',
            bytes: Buffer.from('outro texto'),
            erros: [ERRO_DO_NUMERO, ERROS_DO_ARQUIVO['nao-e-pdf']],
          },
        ]
        const vistos: string[] = []
        for (const { familia, numero: digitado = numero, bytes, erros } of casos) {
          await page.goto(EDITAL)
          if (bytes) await mandarOEdital(page, { numero: digitado, bytes }, javaScriptEnabled)
          else {
            await campoDoNumero(page).fill(digitado)
            await botaoDeEnviar(page).click()
          }
          await expect(
            page.getByRole('alert').filter({ hasText: TEXTOS_DO_ENVIO.avisos.invalida }),
            familia
          ).toBeVisible()
          /* O erro está ligado ao campo dele, e o outro campo não o tem. */
          const doNumero = erros.includes(ERRO_DO_NUMERO)
          const doPdf = erros.find((erro) => erro !== ERRO_DO_NUMERO)
          for (const [campo, erro] of [
            [campoDoNumero(page), doNumero ? ERRO_DO_NUMERO : undefined],
            [campoDoPdf(page), doPdf],
          ] as const)
            if (erro) {
              await expect(campo, familia).toHaveAttribute('aria-invalid', 'true')
              await expect(campo, familia).toHaveAccessibleDescription(new RegExp(escapar(erro)))
            } else await expect(campo, familia).not.toHaveAttribute('aria-invalid', 'true')
          await expect(campoDoNumero(page), `${familia}: o número`).toHaveValue(digitado)
          if (javaScriptEnabled)
            await expect(doNumero ? campoDoNumero(page) : campoDoPdf(page), familia).toBeFocused()
          expect(await edital.tudo(), `${familia}: guardou`).toEqual(antes)
          vistos.push(familia)
        }
        /* O que daria um falso 0: na mesma tela, com o certo, o envio passa. */
        await mandarOEdital(page, segundo, javaScriptEnabled)
        await expect(perguntaDe(page, 'publicar')).toBeVisible()
        expect((await edital.linha()).espera_numero).toBe(numero)
        console.log(
          `edital recusado: famílias ${vistos.length} (${vistos.join(', ')}) · guardados 0 · o certo, 1`
        )
        expect(vistos).toHaveLength(9)
      }
    )

    soNoBancoLocal(
      'duas pessoas no mesmo edital: quem chega depois lê que ele mudou, nada se perde, e o passo que já não vale não tem botão (só no banco local)',
      async ({ page, cenario, edital, abrirOutro }) => {
        test.slow()
        const outra = await abrirOutro({
          endereco: cenario.novoEndereco(),
          javaScriptEnabled,
        })
        await entrar(page, await cenario.novaConta('editor'))
        await entrar(outra, await cenario.novaConta('administrador'))
        let atrasados = 0
        /* A primeira abre a tela; a segunda faz outra coisa; e só então a primeira envia. */
        const chegarDepois = async (
          tela: string,
          enviar: () => Promise<void>,
          daOutra: () => Promise<void>
        ) => {
          await page.goto(tela)
          await daOutra()
          const agora = await edital.tudo()
          await enviar()
          await expect(avisoDoEdital(page, 'mudou-antes'), tela).toBeVisible()
          expect(await edital.tudo(), `${tela}: mudou o que a outra fez`).toEqual(agora)
          atrasados += 1
        }
        const fazerNaOutra = (passo: PassoDoEdital) => async () => {
          await outra.goto(telaDoPasso(NO_AR.origem, passo))
          await botaoDoPasso(outra, passo).click()
          await expect(avisoDoEdital(outra, ACAO_DO_PASSO[passo].feito)).toBeVisible()
        }

        /* Os dois publicam: vale o primeiro. */
        await edital.por({ aEspera: primeiro })
        await chegarDepois(
          PUBLICAR_O_EDITAL,
          () => botaoDoPasso(page, 'publicar').click(),
          fazerNaOutra('publicar')
        )
        /* O envio de um arquivo, com a tela de antes: o arquivo dela não fica guardado. */
        await chegarDepois(
          EDITAL,
          () => mandarOEdital(page, terceiro, javaScriptEnabled),
          async () => {
            await outra.goto(EDITAL)
            await mandarOEdital(outra, segundo, javaScriptEnabled)
            await expect(perguntaDe(outra, 'publicar')).toBeVisible()
          }
        )
        /* Quem ia publicar um arquivo já trocado não publica o que não viu. */
        await chegarDepois(
          PUBLICAR_O_EDITAL,
          () => botaoDoPasso(page, 'publicar').click(),
          async () => {
            await outra.goto(EDITAL)
            await mandarOEdital(outra, terceiro, javaScriptEnabled)
            await expect(perguntaDe(outra, 'publicar')).toBeVisible()
          }
        )
        await chegarDepois(
          DESCARTAR_O_EDITAL,
          () => botaoDoPasso(page, 'descartar').click(),
          fazerNaOutra('descartar')
        )
        await chegarDepois(
          TIRAR_O_EDITAL,
          () => botaoDoPasso(page, 'tirar-do-ar').click(),
          fazerNaOutra('tirar-do-ar')
        )

        /* Agora não há nenhum: as três confirmações dizem que o passo não vale, sem botão, só com a volta. */
        let semBotao = 0
        for (const passo of PASSOS_DO_EDITAL) {
          await page.goto(telaDoPasso(NO_AR.origem, passo))
          const principal = page.getByRole('main')
          await expect(principal.getByText(AVISOS_DO_EDITAL['nao-vale'])).toBeVisible()
          await expect(principal.getByRole('button')).toHaveCount(0)
          await principal.getByRole('link', { name: TEXTOS_DA_TELA.titulo, exact: true }).click()
          await expect(page.getByRole('heading', { name: 'Enviar um edital' })).toBeVisible()
          semBotao += 1
        }
        console.log(
          `edital, duas pessoas: chegaram depois ${atrasados}, mudaram 0 · passos que não valem, sem botão ${semBotao}`
        )
        expect({ atrasados, semBotao }).toEqual({
          atrasados: 5,
          semBotao: 3,
        })
      }
    )

    soNoBancoLocal(
      '"Sair" na tela do edital e nas três confirmações: sai de todas (só no banco local)',
      async ({ page, cenario, edital }) => {
        const conta = await cenario.novaConta('editor')
        await edital.por({ noSite: primeiro, aEspera: segundo })
        let saidas = 0
        for (const tela of TELAS_DO_EDITAL) {
          await entrar(page, conta)
          await page.goto(tela)
          await expect(itemDoMenu(page, 'processo-seletivo')).toHaveAttribute(
            'aria-current',
            'page'
          )
          await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
          await expect(page, `"Sair" em ${tela}`).toHaveURL(ENTRADA)
          expect(await cookiesDaSessao(page), `cookies depois de sair de ${tela}`).toEqual([])
          saidas += 1
        }
        console.log(`"Sair" no edital: telas ${saidas} · ficaram com sessão 0`)
        expect(saidas).toBe(4)
      }
    )
  })

/*
 * NA PRÉVIA, porque ali a ação troca a tela por dentro, na mesma página aberta. No endereço do painel, com o `next start`, o
 * navegador recarrega a página inteira, e o que ficou velho nela não apareceria aqui.
 */
soNoBancoLocal(
  'o edital mudou duas vezes seguidas, sem sair da tela: o aviso e o estado de agora aparecem nas duas, e o reenvio passa (só no banco local)',
  async ({ page, cenario, edital, abrirOutro }) => {
    test.slow()
    const { origem } = PREVIA_COM_R2
    const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
    await entrar(page, await cenario.novaConta('editor'), origem)
    await entrar(outra, await cenario.novaConta('administrador'), origem)
    await page.goto(origem + NA_PREVIA.edital)
    let atrasados = 0
    for (const daOutra of [segundo, primeiro]) {
      await outra.goto(origem + NA_PREVIA.edital)
      await mandarOEdital(outra, daOutra, true)
      await expect(perguntaDe(outra, 'publicar')).toBeVisible()
      await mandarOEdital(page, terceiro, true)
      /* O aviso da primeira vez ainda pode estar ali: quem diz que a tela é a de agora é o edital da outra pessoa. */
      await expect(cartao(page, 'aEspera'), `${atrasados + 1}ª vez`).toContainText(
        `Edital ${daOutra.numero}`
      )
      await expect(avisoDoEdital(page, 'mudou-antes')).toBeVisible()
      expect((await edital.linha()).espera_numero).toBe(daOutra.numero)
      atrasados += 1
    }
    await mandarOEdital(page, terceiro, true)
    await expect(perguntaDe(page, 'publicar'), 'o reenvio').toBeVisible()
    expect((await edital.linha()).espera_numero).toBe(terceiro.numero)
    console.log(`edital, reenvio na mesma aba: chegaram depois ${atrasados} · o reenvio passou`)
    expect(atrasados).toBe(2)
  }
)

/* ---------- AS MEDIDAS (4.2) ---------------------------------------------------------------- */

soNoBancoLocal(
  'as telas do edital nas nove janelas: com os dois e os campos recusados, e as três confirmações (só no banco local)',
  ({ page, cenario, edital }) => {
    test.setTimeout(test.info().timeout * 4)
    return medirOPainelDoEdital(page, cenario, edital)
  }
)

soNoBancoLocal(
  'a página do site com o edital nas nove janelas, e o contraste do botão e da linha lido na imagem (só no banco local)',
  async ({ page, cenario, edital, abrirOutro }) => {
    test.setTimeout(test.info().timeout * 4)
    const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
    await medirOSiteDoEdital(page, visita, cenario, edital)
  }
)

soNoBancoLocal(
  'o edital só pelo teclado: a ordem, a escolha e a troca do arquivo, o anúncio do envio e o do erro (só no banco local)',
  ({ page, cenario, edital }) => {
    void edital
    return enviarPeloTeclado(page, cenario)
  }
)

const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/* ---------- SEM A TELA ---------------------------------------------------------------------- */

/** O que cada ação faz com os dois lugares ocupados, e a tela que a conhece. */
const DE_CADA_ACAO: Readonly<Record<string, { tela: string; fez: string }>> = {
  enviarEdital: { tela: EDITAL, fez: `foi para ${PUBLICAR_O_EDITAL}` },
  ...Object.fromEntries(
    PASSOS_DO_EDITAL.map((passo) => [
      ACAO_DO_PASSO[passo].nome,
      {
        tela: telaDoPasso(NO_AR.origem, passo),
        fez: `foi para ${EDITAL}?aviso=${ACAO_DO_PASSO[passo].feito}`,
      },
    ])
  ),
}
const ACOES = Object.entries(DE_CADA_ACAO).map(([nome, resto]) => ({ nome, ...resto }))
const acaoDe = (nome: string) => acaoDoBuild(PASTA_DO_SITE, nome)

soNoBancoLocal(
  'as quatro ações do edital sem sessão, sem o papel, sem origem, de outra origem ou malformadas: nada muda, das duas formas, e inteiras agem (só no banco local)',
  async ({ page, pedinte, pedinteDaPagina, cenario, edital, abrirOutro }) => {
    test.slow()
    expect(ACOES.map(({ nome }) => nome).sort(), 'as ações do edital').toEqual(
      [...DO_EDITAL].sort()
    )
    await entrar(page, await cenario.novaConta('editor'))
    /* Entrou quando tinha o papel, e o perdeu: a sessão ainda é boa. */
    const semPapel = await cenario.novaConta('editor')
    const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
    await entrar(outra, semPapel)
    await cenario.mudarPapel(semPapel, null)
    const cookieSemPapel = (await lerCookies(outra))
      .map(({ name, value }) => `${name}=${value}`)
      .join('; ')

    const { alterado_em: versao } = await edital.por({ noSite: primeiro, aEspera: segundo })
    const antes = await edital.tudo()
    const certos = camposCom(versao)
    const naoFeito = `foi para ${EDITAL}?aviso=nao-feito`
    type Caso = {
      caso: string
      quem?: Pedinte
      headers?: Record<string, string | undefined>
      campos?: Record<string, string | Blob>
      /** O que se lê com JavaScript, ao enviar e nos três passos. */
      aoEnviar: string | RegExp
      noPasso?: string | RegExp
    }
    const casos: Caso[] = [
      { caso: 'sem sessão', quem: pedinte, aoEnviar: `foi para ${ENTRADA}` },
      {
        caso: 'sem o papel',
        quem: pedinte,
        headers: { cookie: cookieSemPapel },
        aoEnviar: `foi para ${ENTRADA}`,
      },
      {
        caso: 'sem Origin',
        headers: { Origin: undefined },
        aoEnviar: 'recusada',
        noPasso: naoFeito,
      },
      ...['https://exemplo.org', NO_AR.origemDoSite, 'null'].map((Origin): Caso => ({
        caso: `Origin ${Origin}`,
        headers: { Origin },
        aoEnviar: /^HTTP [45]\d\d$/,
      })),
      ...['', 'ontem', "2026' or 1=1", '9'.repeat(5000)].map((malformada): Caso => ({
        caso: `versão "${malformada.slice(0, 12)}"`,
        campos: { versao: malformada },
        aoEnviar: 'recusada',
        noPasso: naoFeito,
      })),
      {
        caso: 'versão antiga',
        campos: { versao: '2026-12-29T12:00:00.123456+00:00' },
        aoEnviar: `foi para ${EDITAL}?aviso=mudou-antes`,
      },
    ]
    /* Só ao enviar: o que a tela não deixaria mandar. */
    const soAoEnviar: [caso: string, campos: Record<string, string | Blob>, foi: string][] = [
      ['o arquivo como texto', { arquivo: '%PDF-1.7' }, 'invalida arquivo'],
      ['sem o número', { numero: '' }, 'invalida numero'],
      ['um número com caminho', { numero: '../2026' }, 'invalida numero'],
      ['o número como arquivo', { numero: new File(['02/2026'], 'n.txt') }, 'invalida numero'],
    ]
    let chamadas = 0
    const conferir = async (
      { nome, tela, fez }: (typeof ACOES)[number],
      { caso, quem = pedinteDaPagina, headers = {}, campos = {} }: Caso,
      esperado: string | RegExp
    ) => {
      for (const forma of FORMAS_DE_CHAMAR) {
        const resposta = await chamarAcao(
          quem,
          NO_AR.origem + tela,
          acaoDe(nome),
          forma,
          { ...certos, ...campos },
          headers
        )
        const foi = await oQueAconteceu(resposta)
        const onde = `${nome}, ${caso}, ${forma}`
        if (forma === 'com JavaScript')
          if (typeof esperado === 'string') expect(foi, onde).toBe(esperado)
          else expect(foi, onde).toMatch(esperado)
        expect(foi, onde).not.toBe(fez)
        expect(await edital.tudo(), `${onde}: mudou algo`).toEqual(antes)
        chamadas += 1
      }
    }
    for (const acao of ACOES) {
      for (const um of casos)
        await conferir(
          acao,
          um,
          acao.nome === 'enviarEdital' ? um.aoEnviar : (um.noPasso ?? um.aoEnviar)
        )
      if (acao.nome === 'enviarEdital')
        for (const [caso, campos, foi] of soAoEnviar)
          await conferir(acao, { caso, campos, aoEnviar: foi }, foi)
    }

    /* Um passo que não vale para o estado de agora, com a versão certa: a tela não tem o botão, e a ação também recusa. */
    const { alterado_em: vazia } = await edital.por({})
    const semNada = await edital.tudo()
    for (const passo of PASSOS_DO_EDITAL)
      for (const forma of FORMAS_DE_CHAMAR) {
        const { nome } = ACAO_DO_PASSO[passo]
        const url = NO_AR.origem + telaDoPasso(NO_AR.origem, passo)
        const resposta = await chamarAcao(
          pedinteDaPagina,
          url,
          acaoDe(nome),
          forma,
          camposCom(vazia)
        )
        expect(await oQueAconteceu(resposta), `${nome}, sem edital, ${forma}`).toBe(
          `foi para ${EDITAL}?aviso=nao-vale`
        )
        expect(await edital.tudo(), `${nome}, sem edital: mudou algo`).toEqual(semNada)
        chamadas += 1
      }

    /* O que daria um falso 0: o mesmo pedido, inteiro, e com campos a mais, que ninguém lê, age. */
    let agiram = 0
    const aMais = {
      tamanho: '1',
      espera_numero: '66/6666',
      aviso: 'publicado',
      destino: 'https://exemplo.org/',
    }
    for (const { nome, tela, fez } of ACOES)
      for (const forma of FORMAS_DE_CHAMAR) {
        const linha = await edital.por({ noSite: primeiro, aEspera: segundo })
        const campos = { ...aMais, ...camposCom(linha.alterado_em) }
        const resposta = await chamarAcao(
          pedinteDaPagina,
          NO_AR.origem + tela,
          acaoDe(nome),
          forma,
          campos
        )
        const onde = `a testemunha ${nome}, ${forma}`
        expect(await oQueAconteceu(resposta), onde).toBe(fez)
        const { numero, espera_numero } = await edital.linha()
        expect([numero, espera_numero], onde).toEqual(FICA[nome])
        agiram += 1
      }
    console.log(
      `ações do edital sem a tela: ações ${ACOES.length} · casos ${casos.length + soAoEnviar.length} · chamadas ` +
        `${chamadas} · mudaram 0 · inteiras, agiram ${agiram}`
    )
    expect(chamadas).toBe(ACOES.length * casos.length * 2 + soAoEnviar.length * 2 + 3 * 2)
    expect(agiram).toBe(8)
  }
)
/** O número no site e o que fica à espera, partindo do primeiro no site e do segundo à espera. */
const FICA: Readonly<Record<string, readonly (string | null)[]>> = {
  enviarEdital: [primeiro.numero, terceiro.numero],
  publicarEdital: [segundo.numero, null],
  tirarEditalDoAr: [null, segundo.numero],
  descartarEdital: [primeiro.numero, null],
}

/*
 * CADA AÇÃO ENVIADA A UMA TELA QUE NÃO A CONHECE. No endereço do painel, nada acontece. Na prévia, o Next a repassa à tela que
 * a conhece, e ela roda inteira, com as conferências dela: limite declarado (docs/SEGURANCA.md §3). As três confirmações usam
 * o mesmo botão, e cada uma conhece as três ações: por isso só a de enviar se manda a elas.
 */
soNoBancoLocal(
  'as ações do edital enviadas a uma tela que não as conhece: no painel, nada; na prévia, só com sessão e origem (só no banco local)',
  async ({ page, pedinte, pedinteDaPagina, cenario, edital }) => {
    test.slow()
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    /* A sessão vai à mão: uma resposta que a apagasse não esconderia as seguintes. */
    const cookie = (await lerCookies(page)).map(({ name, value }) => `${name}=${value}`).join('; ')
    const { alterado_em } = await edital.por({ noSite: primeiro, aEspera: segundo })
    const antes = await edital.tudo()
    const vistos: Record<string, number> = {}
    let chamadas = 0
    for (const { nome } of ACOES)
      for (const tela of [
        ...[PAINEL, ENTRADA, NOTICIAS, EVENTOS, '/nao-existe', `${EDITAL}/arquivo/${ID_INVENTADO}`],
        ...(nome === 'enviarEdital'
          ? [PUBLICAR_O_EDITAL, TIRAR_O_EDITAL, DESCARTAR_O_EDITAL]
          : [EDITAL]),
      ])
        for (const forma of FORMAS_DE_CHAMAR) {
          const resposta = await chamarAcao(
            pedinte,
            NO_AR.origem + tela,
            acaoDe(nome),
            forma,
            camposCom(alterado_em),
            { cookie }
          )
          const onde = `${nome} em ${tela}, ${forma}`
          expect(await edital.tudo(), `${onde}: agiu`).toEqual(antes)
          for (const cabecalho of ['set-cookie', 'location', 'x-action-redirect'])
            expect(cabecalho in resposta.headers(), `${onde}: trouxe ${cabecalho}`).toBe(false)
          vistos[resposta.status()] = (vistos[resposta.status()] ?? 0) + 1
          chamadas += 1
        }
    expect(chamadas).toBe((9 + 3 * 7) * 2)

    await entrar(page, conta, PREVIA_COM_R2.origem)
    let repassadas = 0
    for (const { nome, fez } of ACOES) {
      const { alterado_em: versao } = await edital.por({ noSite: primeiro, aEspera: segundo })
      const jaHavia = await edital.tudo()
      const mandar = async (quem: Pedinte, headers: Record<string, string | undefined>) =>
        oQueAconteceu(
          await chamarAcao(
            quem,
            `${PREVIA_COM_R2.origem}/sobre`,
            acaoDe(nome),
            'com JavaScript',
            camposCom(versao),
            headers
          )
        )
      expect(await mandar(pedinte, {}), `${nome}, sem sessão`).toBe(`foi para ${NA_PREVIA.entrada}`)
      expect(await mandar(pedinteDaPagina, { Origin: undefined }), `${nome}, sem Origin`).toBe(
        nome === 'enviarEdital' ? 'recusada' : `foi para ${NA_PREVIA.edital}?aviso=nao-feito`
      )
      expect(await edital.tudo(), `${nome}: mudou algo`).toEqual(jaHavia)
      /* O que daria um falso 0: completo, chega e age. */
      expect(await mandar(pedinteDaPagina, {}), `${nome}, completo`).toBe(
        fez.replace('foi para ', 'foi para /painel')
      )
      expect(await edital.linha(), `${nome}: a testemunha não agiu`).not.toEqual(jaHavia.linha)
      repassadas += 1
    }
    console.log(
      `ações do edital em outra tela: no painel, chamadas ${chamadas}, agiram 0, status ${JSON.stringify(vistos)} · ` +
        `na prévia, repassadas ${repassadas}, recusadas ${repassadas * 2}`
    )
    expect(repassadas).toBe(4)
  }
)

soNoBancoLocal(
  'as duas portas do edital, com e sem conta, nos dois endereços e na prévia: cada uma só entrega o que é dela, e só no endereço dela (só no banco local)',
  async ({ page, pedinte, pedinteDaPagina, cenario, edital, abrirOutro }) => {
    test.slow()
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    const semPapel = await cenario.novaConta('editor')
    const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
    await entrar(outra, semPapel)
    await cenario.mudarPapel(semPapel, null)
    const cookieSemPapel = (await lerCookies(outra))
      .map(({ name, value }) => `${name}=${value}`)
      .join('; ')

    const linha = await edital.por({ noSite: primeiro, aEspera: segundo })
    const [doSite, aEspera] = [linha.arquivo ?? '', linha.espera_arquivo ?? '']
    const porta = (qual: 'edital' | 'arquivo', arquivo: string, prefixo = '') =>
      `${prefixo}${EDITAL}/${qual}/${arquivo}`
    const NAO_SAO = [ID_INVENTADO, 'malformado', '..%2f..%2fsobre', `${doSite}.pdf`]
    const contados = { abertas: 0, fechadas: 0, foraDoLugar: 0, metodos: 0 }

    /* A do site: só o que está no site, também para quem tem a sessão do painel. */
    const sessao = (await lerCookies(page)).map(({ name, value }) => `${name}=${value}`).join('; ')
    const deQuemVisita: Record<string, string>[] = [{}, { cookie: sessao }]
    for (const headers of deQuemVisita) {
      await conferirOPdf(
        await pedinte.get(NO_AR.origemDoSite + porta('edital', doSite), { headers }),
        primeiro,
        'publica',
        'a porta do site'
      )
      contados.abertas += 1
      for (const arquivo of [aEspera, 'x.png', ...NAO_SAO]) {
        const url = NO_AR.origemDoSite + porta('edital', arquivo)
        await conferirQueNaoAbriu(
          await pedinte.get(url, { headers }),
          'publica',
          `site, ${arquivo}`
        )
        contados.fechadas += 1
      }
    }
    /* A do painel: os dois da linha, com a conta; sem ela, a mesma ida à entrada para o que existe e o que não existe. */
    for (const [arquivo, um] of [
      [doSite, primeiro],
      [aEspera, segundo],
    ] as const) {
      const url = NO_AR.origem + porta('arquivo', arquivo)
      await conferirOPdf(await pedinteDaPagina.get(url), um, 'painel', 'a porta do painel')
      contados.abertas += 1
    }
    for (const arquivo of NAO_SAO) {
      const url = NO_AR.origem + porta('arquivo', arquivo)
      await conferirQueNaoAbriu(await pedinteDaPagina.get(url), 'painel', `painel, ${arquivo}`)
      contados.fechadas += 1
    }
    for (const [caso, headers] of [
      ['sem sessão', {}],
      ['sem o papel', { cookie: cookieSemPapel }],
    ] as const)
      for (const arquivo of [doSite, aEspera, ...NAO_SAO]) {
        const resposta = await pedinte.get(NO_AR.origem + porta('arquivo', arquivo), { headers })
        const onde = `painel, ${caso}, ${arquivo}`
        expect(resposta.status(), onde).toBe(307)
        expect(new URL(resposta.headers()['location'] ?? '', NO_AR.origem).pathname, onde).toBe(
          ENTRADA
        )
        expect((await resposta.body()).length, `${onde}: bytes`).toBe(0)
        contados.fechadas += 1
      }
    /* Cada uma no endereço da outra: não existe, com o arquivo de verdade e com a sessão. */
    for (const url of [
      NO_AR.origem + porta('edital', doSite),
      NO_AR.origem + porta('edital', aEspera),
      /* Terminado como imagem, o src/proxy.ts não roda: quem recusa é a própria porta. */
      NO_AR.origem + porta('edital', 'x.png'),
      NO_AR.origem + porta('edital', doSite, '/painel'),
      NO_AR.origem + porta('arquivo', doSite, '/painel'),
      NO_AR.origemDoSite + porta('arquivo', doSite),
      NO_AR.origemDoSite + porta('arquivo', aEspera),
      NO_AR.origemDoSite + porta('arquivo', doSite, '/painel'),
    ]) {
      const cookie = (await lerCookies(page))
        .map(({ name, value }) => `${name}=${value}`)
        .join('; ')
      const resposta = await pedinte.get(url, { headers: { cookie } })
      expect(resposta.status(), url).toBe(404)
      expect((await resposta.body()).includes('%PDF'), `${url}: trouxe o PDF`).toBe(false)
      contados.foraDoLugar += 1
    }
    /* Só se lê por elas. */
    for (const url of [
      NO_AR.origemDoSite + porta('edital', doSite),
      NO_AR.origem + porta('arquivo', doSite),
    ])
      for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
        const { status } = await pedinteDaPagina.fetch(url, {
          method,
          headers: { Origin: new URL(url).origin },
        })
        expect(status(), `${method} ${url}`).toBe(405)
        contados.metodos += 1
      }

    /* Na prévia, as duas no mesmo endereço. */
    const previa = PREVIA_COM_R2.origem
    await entrar(page, conta, previa)
    await conferirOPdf(
      await pedinte.get(previa + porta('edital', doSite)),
      primeiro,
      'publica',
      'prévia, a do site'
    )
    await conferirQueNaoAbriu(
      await pedinte.get(previa + porta('edital', aEspera)),
      'publica',
      'prévia, a do site'
    )
    await conferirOPdf(
      await pedinteDaPagina.get(previa + porta('arquivo', aEspera, '/painel')),
      segundo,
      'painel',
      'prévia, a do painel'
    )
    contados.abertas += 2
    contados.fechadas += 1
    expect(await edital.linha(), 'abrir mudou a linha').toEqual(linha)
    console.log(
      `as duas portas do edital: abertas ${contados.abertas} · fechadas ${contados.fechadas} · fora do lugar, 404 ` +
        `${contados.foraDoLugar} · outros métodos, 405 ${contados.metodos}`
    )
    expect(contados).toEqual({ abertas: 6, fechadas: 29, foraDoLugar: 8, metodos: 8 })
  }
)
