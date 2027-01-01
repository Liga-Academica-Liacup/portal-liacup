import type { Page } from '@playwright/test'
import { NO_AR, PREVIA } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  EXPLICACAO_DA_SITUACAO,
  PASSO_QUE_NAO_VALE,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import type { AcaoSobreANoticia, SituacaoDaNoticia } from '../../src/features/noticias/tipos'
import type { PassoComConfirmacao } from '../../src/lib/utils/painel-publicado'
import {
  acaoDoBuild,
  chamarAcao,
  DA_SITUACAO_DOS_EVENTOS,
  DOS_EVENTOS,
  FORMAS_DE_CHAMAR,
  ID_INVENTADO,
} from '../acoes-do-painel'
import { TITULO_DA_404 } from '../e2e/nao-encontrada'
import type { Pedinte } from '../pedido-fora-do-navegador'
import {
  cookiesDaSessao,
  entrar,
  ENTRADA,
  esperarOJavaScript,
  EVENTO_NOVO,
  EVENTOS,
  expect,
  NA_PREVIA,
  NOTICIA_NOVA,
  NOTICIAS,
  PAINEL,
  PASTA_DO_SITE,
  PEDIDO,
  telasEm,
  test,
  type DoTeste,
  type NoticiaNoBanco,
} from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import {
  avisoCom,
  botaoDaAcao,
  botaoDeSalvar,
  campo,
  esperarALista,
  esperarAviso,
  iconeDe,
  linhaDe,
  linkDaEdicao,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { iconeDoEvento } from './apoio-dos-eventos'
import {
  conferirQueAgiu,
  FEZ,
  linhaDaAcao,
  linhaNoBanco,
  listaDe,
  MARCAS,
  mudarPorFora,
  naListaCom,
  naPartida,
  novoPara,
  oQueAconteceu,
  pedidoCerto,
  type Campos,
} from './pedidos-diretos'

/*
 * PUBLICAR, TIRAR DO AR, ARQUIVAR E RESTAURAR (change publicar-noticias, 4.1). O caminho feliz, com o site a
 * cada passo, está em publicacao.sozinho.painel.ts. Sem sessão, sem papel, sem origem, com campos a mais e
 * com 4 MB, em pedidos-das-noticias.painel.ts. Com o banco fora ou mudo, em a-servico-fora.painel.ts.
 *
 * TESTE QUE PÕE NOTÍCIA PUBLICADA NO BANCO SÓ RODA NO BANCO LOCAL (Q15 da painel-de-noticias): o projeto de
 * teste também serve às prévias, e ela apareceria lá.
 *
 * AS QUATRO DOS EVENTOS (change publicar-eventos, 4.1) passam pelos mesmos pedidos diretos, num caso só para as quatro,
 * por isso sempre no banco local. Pela tela, elas estão em acoes-do-evento.painel.ts.
 */
type DoCaso = Pick<DoTeste, 'cenario' | 'pedinte' | 'pedinteDaPagina'> & { page: Page }

/* ---------- PEDIDOS DIRETOS ---------------------------------------------------------------- */

const MALFORMADOS: readonly [string, Campos][] = [
  ['identificador vazio', { id: '' }],
  ['identificador malformado', { id: 'malformado' }],
  ['identificador com sobra', { id: `${ID_INVENTADO}0` }],
  ['identificador com filtro', { id: `${ID_INVENTADO}&publicado=eq.false` }],
  ['versão vazia', { versao: '' }],
  ['versão em palavra', { versao: 'now()' }],
  ['versão com sobra', { versao: '2026-12-29T12:00:00+00:00 or 1=1' }],
  ['versão enorme', { versao: '2'.repeat(5_000) }],
]

const malformadoOuAntigo = (nomes: readonly string[], chamadasCertas: number) =>
  async function ({ page, pedinteDaPagina, cenario }: DoCaso) {
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    let chamadas = 0
    for (const nome of nomes) {
      const aberta = await naPartida(cenario, conta, nome)
      /* A situação continua a de partida: só a versão não bate. */
      await mudarPorFora(cenario, nome, aberta)
      const atual = await linhaDaAcao(cenario, nome, aberta)
      const { tela, campos } = pedidoCerto(nome, atual, atual.titulo)
      const { id: _id, ...semId } = campos
      const { versao: _versao, ...semVersao } = campos
      const casos: [string, Campos, 'nao-feito' | 'mudou-antes'][] = [
        ...MALFORMADOS.map(
          ([caso, errado]) =>
            [caso, { ...campos, ...errado }, 'nao-feito'] as [string, Campos, 'nao-feito']
        ),
        ['sem identificador', semId, 'nao-feito'],
        ['sem versão', semVersao, 'nao-feito'],
        ['a versão antiga', { ...campos, versao: aberta.alterado_em }, 'mudou-antes'],
        ['um identificador que não existe', { ...campos, id: ID_INVENTADO }, 'mudou-antes'],
      ]
      for (const [caso, enviados, aviso] of casos)
        for (const forma of FORMAS_DE_CHAMAR) {
          const onde = `${nome}, ${caso}, ${forma}`
          const acao = acaoDoBuild(PASTA_DO_SITE, nome)
          const url = NO_AR.origem + tela
          const resposta = await chamarAcao(pedinteDaPagina, url, acao, forma, enviados)
          expect(await oQueAconteceu(resposta), onde).toBe(naListaCom(aviso, listaDe(nome)))
          expect(await linhaDaAcao(cenario, nome, atual), `${onde}: mudou`).toEqual(atual)
          chamadas += 1
        }
      /* O que daria um falso 0: com o identificador e a versão certos, o mesmo pedido age. */
      const certo = await chamarAcao(
        pedinteDaPagina,
        NO_AR.origem + tela,
        acaoDoBuild(PASTA_DO_SITE, nome),
        'com JavaScript',
        campos
      )
      expect(await oQueAconteceu(certo), `a testemunha de ${nome}`).toBe(FEZ(nome))
      await conferirQueAgiu(cenario, nome, atual, `a testemunha de ${nome}`)
    }
    console.log(
      `malformado e versão antiga: ações ${nomes.length} · chamadas ${chamadas} · mudaram 0`
    )
    expect(chamadas).toBe(chamadasCertas)
  }

test(
  'arquivar e restaurar com o pedido malformado ou a versão antiga: nada muda, das duas formas',
  malformadoOuAntigo(['arquivarNoticia', 'restaurarNoticia'], 48)
)
soNoBancoLocal(
  'publicar e tirar do ar com o pedido malformado ou a versão antiga: nada muda, das duas formas (só no banco local)',
  malformadoOuAntigo(['publicarNoticia', 'tirarNoticiaDoAr'], 48)
)
soNoBancoLocal(
  'as quatro do evento com o pedido malformado ou a versão antiga: nada muda, das duas formas (só no banco local)',
  malformadoOuAntigo(DA_SITUACAO_DOS_EVENTOS, 96)
)

/** Toda situação de que a ação não parte. A versão é a certa: só a situação não bate. */
const foraDaPartida = (casos: readonly [string, SituacaoDaNoticia][]) =>
  async function ({ page, pedinteDaPagina, cenario }: DoCaso) {
    const conta = await cenario.novaConta('administrador')
    await entrar(page, conta)
    let chamadas = 0
    for (const [nome, situacao] of casos) {
      const conteudo = await novoPara(cenario, conta, nome, MARCAS[situacao])
      const { tela, campos } = pedidoCerto(nome, conteudo, conteudo.titulo)
      for (const forma of FORMAS_DE_CHAMAR) {
        const onde = `${nome} de uma ${situacao}, ${forma}`
        const acao = acaoDoBuild(PASTA_DO_SITE, nome)
        const url = NO_AR.origem + tela
        const resposta = await chamarAcao(pedinteDaPagina, url, acao, forma, campos)
        expect(await linhaDaAcao(cenario, nome, conteudo), `${onde}: mudou`).toEqual(conteudo)
        expect(await oQueAconteceu(resposta), onde).toBe(naListaCom('mudou-antes', listaDe(nome)))
        chamadas += 1
      }
    }
    console.log(
      `fora da situação de partida: casos ${casos.length} · chamadas ${chamadas} · 0 mudou`
    )
    expect(chamadas).toBe(2 * casos.length)
  }

test(
  'fora da situação de partida, com a versão certa: nada muda',
  foraDaPartida([
    ['publicarNoticia', 'arquivada'],
    ['tirarNoticiaDoAr', 'rascunho'],
    ['tirarNoticiaDoAr', 'arquivada'],
    ['arquivarNoticia', 'arquivada'],
    ['restaurarNoticia', 'rascunho'],
  ])
)
soNoBancoLocal(
  'publicar e restaurar uma que já está publicada, com a versão certa: nada muda (só no banco local)',
  foraDaPartida([
    ['publicarNoticia', 'publicada'],
    ['restaurarNoticia', 'publicada'],
  ])
)
soNoBancoLocal(
  'as quatro do evento fora da situação de partida, com a versão certa: nada muda (só no banco local)',
  foraDaPartida([
    ['publicarEvento', 'publicada'],
    ['publicarEvento', 'arquivada'],
    ['tirarEventoDoAr', 'rascunho'],
    ['tirarEventoDoAr', 'arquivada'],
    ['arquivarEvento', 'arquivada'],
    ['restaurarEvento', 'rascunho'],
    ['restaurarEvento', 'publicada'],
  ])
)

/*
 * UMA AÇÃO ENVIADA A UMA TELA QUE NÃO A CONHECE. A lista e as confirmações conhecem as quatro. No endereço
 * do painel, nada acontece. Na prévia, o repasse chega (docs/SEGURANCA.md §3), e o que se prova é que ela
 * roda inteira: só com a sessão e a origem certas. As outras duas mensagens de vermelho estão no
 * pedidos-das-noticias.painel.ts, antes de "sair" na prévia.
 */
const telasQueNaoConhecem = (nome: string, id: string) => [
  PAINEL,
  ...(DOS_EVENTOS.includes(nome)
    ? [EVENTO_NOVO, `${EVENTOS}/${id}`, NOTICIAS]
    : [NOTICIA_NOVA, `${NOTICIAS}/${id}`]),
  ENTRADA,
  PEDIDO,
]
const emTelaErrada = (nomes: readonly string[], chamadasCertas: number) =>
  async function ({ page, pedinteDaPagina, cenario }: DoCaso) {
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    let chamadas = 0
    const vistos = new Set<string>()
    for (const nome of nomes) {
      const conteudo = await naPartida(cenario, conta, nome)
      const { tela: daAcao, campos } = pedidoCerto(nome, conteudo, conteudo.titulo)
      const acao = acaoDoBuild(PASTA_DO_SITE, nome)
      for (const tela of telasQueNaoConhecem(nome, conteudo.id))
        for (const forma of FORMAS_DE_CHAMAR) {
          const url = NO_AR.origem + tela
          const resposta = await chamarAcao(pedinteDaPagina, url, acao, forma, campos)
          const onde = `${nome} em ${tela}, ${forma}`
          expect(await linhaDaAcao(cenario, nome, conteudo), `${onde}: mudou`).toEqual(conteudo)
          const aconteceu = await oQueAconteceu(resposta)
          expect(aconteceu, onde).not.toContain('aviso=')
          vistos.add(aconteceu)
          chamadas += 1
        }
      /* O que daria um falso 0: na tela que a conhece, o mesmo pedido age. */
      const url = NO_AR.origem + daAcao
      const certa = await chamarAcao(pedinteDaPagina, url, acao, 'com JavaScript', campos)
      expect(await oQueAconteceu(certa), `a testemunha de ${nome}`).toBe(FEZ(nome))
      await conferirQueAgiu(cenario, nome, conteudo, `a testemunha de ${nome}`)
    }
    expect(await cookiesDaSessao(page), 'a sessão').not.toEqual([])
    console.log(
      `ação em tela que não a conhece, no endereço do painel: ações ${nomes.length} · chamadas ` +
        `${chamadas} · mudaram 0 · respostas ${[...vistos].join(' | ')}`
    )
    expect(chamadas).toBe(chamadasCertas)
  }
const emTelaErradaNaPrevia = (nomes: readonly string[]) =>
  async function ({ page, pedinte, pedinteDaPagina, cenario }: DoCaso) {
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta, PREVIA.origem)
    const contagem = { recusadas: 0, agiram: 0 }
    for (const nome of nomes) {
      const [lista, nova] = DOS_EVENTOS.includes(nome)
        ? [NA_PREVIA.eventos, NA_PREVIA.eventoNovo]
        : [NA_PREVIA.noticias, NA_PREVIA.nova]
      const casos: [string, Pedinte, Record<string, string | undefined>, string | RegExp][] = [
        ['sem sessão', pedinte, {}, `foi para ${NA_PREVIA.entrada}`],
        ['sem Origin', pedinteDaPagina, { Origin: undefined }, naListaCom('nao-feito', lista)],
        ['de outra origem', pedinteDaPagina, { Origin: 'https://exemplo.org' }, /^HTTP [45]\d\d$/],
      ]
      for (const tela of [nova, '/sobre']) {
        const conteudo = await naPartida(cenario, conta, nome)
        const { campos } = pedidoCerto(nome, conteudo, conteudo.titulo)
        const chamar = (quem: Pedinte, headers = {}) =>
          chamarAcao(
            quem,
            PREVIA.origem + tela,
            acaoDoBuild(PASTA_DO_SITE, nome),
            'com JavaScript',
            campos,
            headers
          ).then(oQueAconteceu)
        for (const [caso, quem, headers, esperado] of casos) {
          const onde = `${nome} em ${tela}, ${caso}`
          const aconteceu = await chamar(quem, headers)
          if (typeof esperado === 'string') expect(aconteceu, onde).toBe(esperado)
          else expect(aconteceu, onde).toMatch(esperado)
          expect(await linhaDaAcao(cenario, nome, conteudo), `${onde}: mudou`).toEqual(conteudo)
          contagem.recusadas += 1
        }
        const onde = `${nome} em ${tela}, completa`
        expect(await chamar(pedinteDaPagina), onde).toBe(FEZ(nome, lista))
        await conferirQueAgiu(cenario, nome, conteudo, onde)
        contagem.agiram += 1
      }
    }
    console.log(
      `ação em tela que não a conhece, na prévia: recusadas ${contagem.recusadas} · mudaram 0 · ` +
        `completas ${contagem.agiram}, e agiram`
    )
    expect(contagem).toEqual({ recusadas: nomes.length * 6, agiram: nomes.length * 2 })
  }
for (const [nomes, deQuem, testar, fim, chamadas] of [
  [['arquivarNoticia', 'restaurarNoticia'], 'arquivar e restaurar', test, '', 20],
  [
    ['publicarNoticia', 'tirarNoticiaDoAr'],
    'publicar e tirar do ar',
    soNoBancoLocal,
    ' (só no banco local)',
    20,
  ],
  [
    DA_SITUACAO_DOS_EVENTOS,
    'as quatro do evento, os pedidos',
    soNoBancoLocal,
    ' (só no banco local)',
    48,
  ],
] as const) {
  testar(
    `${deQuem} enviados a uma tela que não os conhece, no endereço do painel: nada acontece${fim}`,
    emTelaErrada(nomes, chamadas)
  )
  testar(
    `na prévia, ${deQuem} enviados a uma tela que não os conhece: só agem com a sessão e a origem certas${fim}`,
    emTelaErradaNaPrevia(nomes)
  )
}

test('"Revisar e publicar" com o destino inventado, e o endereço com aviso e volta: nada escolhe para onde se vai', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const noEndereco =
    '?aviso=publicada&volta=https%3A%2F%2Fexemplo.org&destino=revisar-e-publicar&redirect=%2F%2Fexemplo.org'
  let chamadas = 0
  for (const nome of ['criarNoticia', 'salvarNoticia'])
    for (const destino of [
      'https://exemplo.org/',
      '//exemplo.org',
      '/sobre',
      'publicar',
      'REVISAR-E-PUBLICAR',
      'revisar-e-publicar ',
      '',
    ])
      for (const forma of FORMAS_DE_CHAMAR) {
        const noticia = await cenario.novaNoticia(conta)
        const { tela, campos } = pedidoCerto(nome, noticia, cenario.tituloNovo('Destino'))
        const resposta = await chamarAcao(
          pedinteDaPagina,
          NO_AR.origem + tela + noEndereco,
          acaoDoBuild(PASTA_DO_SITE, nome),
          forma,
          { ...campos, destino, aviso: 'publicada', volta: 'https://exemplo.org/' }
        )
        const onde = `${nome}, destino "${destino}", ${forma}`
        expect(await oQueAconteceu(resposta), onde).toBe(FEZ(nome))
        chamadas += 1
      }
  /* As da situação: o aviso e a volta do endereço também não mudam nada. */
  for (const forma of FORMAS_DE_CHAMAR) {
    const noticia = await cenario.novaNoticia(conta)
    const { tela, campos } = pedidoCerto('arquivarNoticia', noticia, noticia.titulo)
    const resposta = await chamarAcao(
      pedinteDaPagina,
      NO_AR.origem + tela + noEndereco,
      acaoDoBuild(PASTA_DO_SITE, 'arquivarNoticia'),
      forma,
      { ...campos, aviso: 'publicada', volta: 'https://exemplo.org/' }
    )
    expect(await oQueAconteceu(resposta), `arquivar, ${forma}`).toBe(FEZ('arquivarNoticia'))
    chamadas += 1
  }
  /* O que daria um falso verde: com o destino certo, ela vai à confirmação da notícia que gravou. */
  const noticia = await cenario.novaNoticia(conta)
  for (const forma of FORMAS_DE_CHAMAR) {
    const { tela, campos } = pedidoCerto(
      'salvarNoticia',
      await linhaNoBanco(cenario, noticia),
      cenario.tituloNovo('Destino certo')
    )
    const resposta = await chamarAcao(
      pedinteDaPagina,
      NO_AR.origem + tela,
      acaoDoBuild(PASTA_DO_SITE, 'salvarNoticia'),
      forma,
      { ...campos, destino: 'revisar-e-publicar', publicado: 'true' }
    )
    expect(await oQueAconteceu(resposta), forma).toBe(`foi para ${NOTICIAS}/${noticia.id}/publicar`)
  }
  const publicadas = (await cenario.noticias()).filter(({ publicado }) => publicado)
  expect(publicadas, 'uma foi publicada sem passar pela confirmação').toEqual([])
  console.log(`destino inventado: chamadas ${chamadas} · foram para outro lugar 0 · publicadas 0`)
  expect(chamadas).toBe(30)
})

/* ---------- PELA TELA ---------------------------------------------------------------------- */

for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })

    soNoBancoLocal(
      'duas pessoas na mesma ação: a segunda não muda nada, lê que a notícia mudou, e a lista mostra a de agora (só no banco local)',
      async ({ page, cenario, abrirOutro }) => {
        test.slow()
        const [ana, bia] = await Promise.all([
          cenario.novaConta('editor'),
          cenario.novaConta('administrador'),
        ])
        const outra = await abrirOutro({ endereco: cenario.novoEndereco(), javaScriptEnabled })
        await entrar(page, ana)
        await entrar(outra, bia)
        let recusadas = 0
        const casos: [AcaoSobreANoticia, SituacaoDaNoticia, SituacaoDaNoticia, string][] = [
          ['publicar', 'rascunho', 'publicada', AVISOS_DA_LISTA.publicada],
          ['tirar-do-ar', 'publicada', 'rascunho', AVISOS_DA_LISTA['fora-do-ar']],
          ['arquivar', 'publicada', 'arquivada', AVISOS_DA_LISTA.arquivada],
          ['restaurar', 'arquivada', 'rascunho', AVISOS_DA_LISTA.restaurada],
        ]
        for (const [acao, de, para, frase] of casos) {
          const noticia = await cenario.novaNoticia(ana, MARCAS[de])
          const { titulo, id } = noticia
          const botao = (quem: typeof page) =>
            acao === 'restaurar' ? iconeDe(quem, acao, titulo) : botaoDaAcao(quem, acao)
          for (const quem of [page, outra]) {
            await quem.goto(acao === 'restaurar' ? NOTICIAS : `${NOTICIAS}/${id}/${acao}`)
            if (javaScriptEnabled) await esperarOJavaScript(botao(quem))
          }
          await botao(page).click()
          await expect(avisoCom(page, frase)).toBeVisible()
          const depois = await linhaNoBanco(cenario, noticia)
          expect(depois, `${acao}: a primeira`).toMatchObject(MARCAS[para])

          await botao(outra).click()
          await expect(avisoCom(outra, MUDOU_ANTES), `${acao}: a segunda`).toBeVisible()
          await esperarALista(outra)
          await expect(linhaDe(outra, titulo)).toContainText(ROTULO_DA_SITUACAO[para])
          expect(await linhaNoBanco(cenario, noticia), `${acao}: a segunda mudou`).toEqual(depois)
          recusadas += 1
        }

        /* E quem corrige o texto enquanto a confirmação está aberta: não vai ao ar o que ninguém leu. */
        const rascunho = await cenario.novaNoticia(ana)
        await outra.goto(`${NOTICIAS}/${rascunho.id}/publicar`)
        if (javaScriptEnabled) await esperarOJavaScript(botaoDaAcao(outra, 'publicar'))
        await page.goto(`${NOTICIAS}/${rascunho.id}`)
        const corrigido = cenario.tituloNovo('Corrigido no meio')
        await preencher(page, { titulo: corrigido }, javaScriptEnabled)
        await botaoDeSalvar(page).click()
        await esperarALista(page)
        await botaoDaAcao(outra, 'publicar').click()
        await expect(avisoCom(outra, MUDOU_ANTES)).toBeVisible()
        await expect(linhaDe(outra, corrigido)).toContainText(ROTULO_DA_SITUACAO.rascunho)
        expect(await linhaNoBanco(cenario, rascunho)).toMatchObject({
          titulo: corrigido,
          publicado: false,
        })
        recusadas += 1
        console.log(`duas pessoas: recusadas ${recusadas} · mudaram por cima 0`)
        expect(recusadas).toBe(5)
      }
    )

    soNoBancoLocal(
      'a confirmação de cada passo, cancelada, não muda nada; a do que não vale mais mostra a situação e a volta (só no banco local)',
      async ({ page, cenario }) => {
        test.slow()
        const conta = await cenario.novaConta('editor')
        await entrar(page, conta)
        const valem: Record<PassoComConfirmacao, readonly SituacaoDaNoticia[]> = {
          publicar: ['rascunho'],
          'tirar-do-ar': ['publicada'],
          arquivar: ['rascunho', 'publicada'],
        }
        const contagem = { canceladas: 0, naoValem: 0 }
        const noticias = {
          rascunho: await cenario.novaNoticia(conta, MARCAS.rascunho),
          publicada: await cenario.novaNoticia(conta, MARCAS.publicada),
          arquivada: await cenario.novaNoticia(conta, MARCAS.arquivada),
        }
        const antes = await cenario.noticias()
        for (const [passo, partidas] of Object.entries(valem) as [
          PassoComConfirmacao,
          readonly SituacaoDaNoticia[],
        ][])
          for (const [situacao, { id, titulo }] of Object.entries(noticias) as [
            SituacaoDaNoticia,
            NoticiaNoBanco,
          ][]) {
            const onde = `${passo} de uma ${situacao}`
            const resposta = await page.goto(`${NOTICIAS}/${id}/${passo}`)
            expect(resposta?.status(), onde).toBe(200)
            const { pergunta } = TEXTOS_DA_CONFIRMACAO[passo]
            await expect(page.getByRole('heading', { level: 1, name: pergunta })).toBeVisible()
            const principal = page.getByRole('main')
            if (partidas.includes(situacao)) {
              await expect(principal.getByRole('article')).toContainText(titulo)
              await expect(botaoDaAcao(page, passo)).toBeVisible()
              await principal
                .getByRole('link', { name: TEXTOS_DO_FORMULARIO.cancelar, exact: true })
                .click()
              contagem.canceladas += 1
            } else {
              await expect(principal.getByText(PASSO_QUE_NAO_VALE)).toBeVisible()
              await expect(
                principal.getByText(ROTULO_DA_SITUACAO[situacao], { exact: true })
              ).toBeVisible()
              await expect(
                principal.getByRole('button', { name: /./ }).filter({ visible: true })
              ).toHaveCount(0)
              await principal
                .getByRole('link', { name: TEXTOS_DO_FORMULARIO.voltarALista, exact: true })
                .click()
              contagem.naoValem += 1
            }
            await esperarALista(page)
            /* O Next também tem uma região `alert`, com o título da tela a que se chegou. */
            for (const frase of Object.values(AVISOS_DA_LISTA))
              await expect(avisoCom(page, frase), onde).toHaveCount(0)
            expect(await cenario.noticias(), `${onde}: abrir e voltar mudou algo`).toEqual(antes)
          }
        console.log(
          `confirmações: canceladas ${contagem.canceladas} · que não valem ${contagem.naoValem} · mudaram 0`
        )
        expect(contagem).toEqual({ canceladas: 4, naoValem: 5 })
      }
    )

    test('"Revisar e publicar" com um campo vazio mostra o erro e nada guarda; Enter num campo é "Salvar"', async ({
      page,
      cenario,
    }) => {
      const conta = await cenario.novaConta('editor')
      await entrar(page, conta)
      const revisar = page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar })
      const digitado = { ...seisCampos(cenario.tituloNovo()), resumo: '' }
      await page.goto(NOTICIA_NOVA)
      await expect(page.getByText(TEXTOS_DO_FORMULARIO.explicacaoDeRevisar)).toBeVisible()
      await preencher(page, digitado, javaScriptEnabled)
      await revisar.click()
      await esperarAviso(page, 'invalida')
      await expect(campo(page, 'resumo')).toHaveAttribute('aria-invalid', 'true')
      await expect(campo(page, 'titulo')).toHaveValue(digitado.titulo)
      expect(await cenario.noticias(), 'guardou com erro').toEqual([])

      await campo(page, 'resumo').fill('Agora, com o resumo.')
      await campo(page, 'titulo').press('Enter')
      await esperarALista(page)
      await expect(avisoCom(page, AVISOS_DA_LISTA['rascunho-salvo'])).toBeVisible()
      const [criada] = await cenario.noticias()
      if (!criada) throw new Error('a notícia não está no banco')
      /* Na edição do rascunho também. */
      await linkDaEdicao(page, criada.titulo).click()
      await expect(revisar).toBeVisible()
      if (javaScriptEnabled) await esperarOJavaScript(page.locator('main form'))
      await campo(page, 'fonte').press('Enter')
      await esperarALista(page)
      await expect(avisoCom(page, AVISOS_DA_LISTA['alteracoes-salvas'])).toBeVisible()
      expect(await cenario.noticias()).toHaveLength(1)
    })

    test('o título da aba é o da tela: na confirmação, no conflito e na arquivada', async ({
      page,
      cenario,
    }) => {
      const conta = await cenario.novaConta('editor')
      await entrar(page, conta)
      let conferidos = 0
      const igualATela = async (onde: string) => {
        const titulo = await page.getByRole('heading', { level: 1 }).innerText()
        await expect(page, onde).toHaveTitle(new RegExp(`^${titulo.replace(/[?()]/g, '\\$&')} `))
        conferidos += 1
      }
      const rascunho = await cenario.novaNoticia(conta)
      await page.goto(`${NOTICIAS}/${rascunho.id}/publicar`)
      await igualATela('a confirmação')
      await page.goto(`${NOTICIAS}/${rascunho.id}`)
      await igualATela('a edição')
      /* Sem JavaScript, a página roda de novo depois do envio, e lê a que outra pessoa arquivou. */
      await preencher(page, { resumo: 'Digitado antes.' }, javaScriptEnabled)
      await cenario.mudarNoticia(rascunho, { arquivado: true })
      await botaoDeSalvar(page).click()
      await esperarAviso(page, 'conflito')
      await igualATela('o conflito com a arquivada')
      await page.goto(`${NOTICIAS}/${rascunho.id}`)
      await expect(page.getByText(EXPLICACAO_DA_SITUACAO.arquivada)).toBeVisible()
      await igualATela('a arquivada')
      expect(conferidos).toBe(4)
    })

    test('"Sair" na confirmação encerra a sessão, e nada muda', async ({ page, cenario }) => {
      const conta = await cenario.novaConta('editor')
      const noticia = await cenario.novaNoticia(conta)
      let saidas = 0
      for (const passo of ['publicar', 'arquivar', 'tirar-do-ar']) {
        await entrar(page, conta)
        await page.goto(`${NOTICIAS}/${noticia.id}/${passo}`)
        await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
        await expect(page, `"Sair" em ${passo}`).toHaveURL(ENTRADA)
        expect(await cookiesDaSessao(page), `cookies depois de sair de ${passo}`).toEqual([])
        saidas += 1
      }
      expect(await cenario.noticias()).toEqual([noticia])
      console.log(`"Sair" na confirmação: telas ${saidas} · ficaram com sessão 0 · mudaram 0`)
      expect(saidas).toBe(3)
    })
  })

/** Escrita aqui, e não lida do site: o aviso não pode dizer que foi outra pessoa (Q5 (a)). */
const MUDOU_ANTES =
  'Esta notícia mudou depois que você a abriu, e este pedido não fez nada. Confira a situação dela antes de tentar de novo.'

test('a confirmação do que não existe é a página não encontrada do painel', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const { id } = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  let naoEncontradas = 0
  for (const endereco of [
    `${ID_INVENTADO}/publicar`,
    `${ID_INVENTADO}/tirar-do-ar`,
    `${ID_INVENTADO}/arquivar`,
    'malformado/publicar',
    `${id}/restaurar`,
    `${id}/apagar`,
    `${id}/publicar/abaixo`,
  ]) {
    const resposta = await page.goto(`${NOTICIAS}/${endereco}`)
    expect(resposta?.status(), endereco).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: TITULO_DA_404 })).toBeVisible()
    naoEncontradas += 1
  }
  console.log(`confirmação do que não existe: ${naoEncontradas} endereços · 404 em todos`)
})

/*
 * NOS DOIS ENDEREÇOS, porque o Next chega à lista de dois jeitos: no do painel, o navegador abre a página de
 * novo; na prévia, a mesma página continua, e só ali a segunda vez poderia ficar sem aviso.
 */
for (const { origem } of [NO_AR, PREVIA])
  test(`restaurar duas seguidas, com JavaScript, em ${new URL(origem).hostname}: cada uma tem o próprio aviso, que não volta ao recarregar`, async ({
    page,
    cenario,
  }) => {
    const conta = await cenario.novaConta('editor')
    const [uma, duas] = [
      await cenario.novaNoticia(conta, { arquivado: true }),
      await cenario.novaNoticia(conta, { arquivado: true }),
    ]
    const lista = origem + telasEm(origem).noticias
    await entrar(page, conta, origem)
    await page.goto(lista)
    const aviso = avisoCom(page, AVISOS_DA_LISTA.restaurada)
    await esperarOJavaScript(iconeDe(page, 'restaurar', uma.titulo))
    await iconeDe(page, 'restaurar', uma.titulo).click()
    await expect(aviso).toBeVisible()
    await expect(page).toHaveURL(lista)
    await esperarOJavaScript(iconeDe(page, 'restaurar', duas.titulo))
    await aviso.evaluate((elemento) => elemento.setAttribute('data-visto', ''))
    await iconeDe(page, 'restaurar', duas.titulo).click()
    /* Outro elemento: só assim o leitor de tela anuncia o segundo. */
    const novo = page.locator('[role="alert"]:not([data-visto])')
    await expect(novo.filter({ hasText: AVISOS_DA_LISTA.restaurada })).toHaveCount(1)
    await expect(aviso).toHaveCount(1)
    await expect(page).toHaveURL(lista)
    await page.reload()
    await esperarALista(page, origem)
    await expect(aviso).toHaveCount(0)
    for (const { publicado, arquivado } of await cenario.noticias())
      expect({ publicado, arquivado }).toEqual({ publicado: false, arquivado: false })
  })

/** O começo dos avisos muda com a seção; estes pedaços são os mesmos nas duas. */
const NAO_FEZ_NADA = 'e este pedido não fez nada'
const RESTAUROU = 'como rascunho.'

/*
 * O SEGUNDO AVISO IGUAL (change estado-das-inscricoes, 1.2). Só na prévia, onde a mesma página continua aberta. Quando a
 * ação não faz nada, o site não é avisado, e só isso renovava a tela: no segundo aviso igual, ela ficava como estava, sem
 * aviso e com a versão velha escondida. Nas duas seções, porque quem leva à lista é o mesmo `mudarPeloPedido`.
 */
for (const { nome, secao, icone } of [
  { nome: 'restaurarNoticia', secao: 'noticias', icone: iconeDe },
  { nome: 'restaurarEvento', secao: 'eventos', icone: iconeDoEvento },
] as const)
  test(`restaurar em ${secao} duas vezes seguidas sem dar certo, sem sair da lista: cada uma tem o próprio aviso, e a terceira restaura`, async ({
    page,
    cenario,
  }) => {
    const conta = await cenario.novaConta('editor')
    const conteudo = await naPartida(cenario, conta, nome)
    const lista = PREVIA.origem + telasEm(PREVIA.origem)[secao]
    await entrar(page, conta, PREVIA.origem)
    await page.goto(lista)
    const botao = icone(page, 'restaurar', conteudo.titulo)
    const novo = page.locator('[role="alert"]:not([data-visto])')
    let avisos = 0
    for (const vez of ['1ª', '2ª']) {
      await esperarOJavaScript(botao)
      /* Outra pessoa muda o conteúdo depois que a lista foi aberta: a versão que está nela já não vale. */
      const antes = await linhaDaAcao(cenario, nome, conteudo)
      await mudarPorFora(cenario, nome, conteudo)
      const mudado = await linhaDaAcao(cenario, nome, conteudo)
      expect(mudado.alterado_em, `${vez} vez: a versão não mudou`).not.toBe(antes.alterado_em)
      const [resposta] = await Promise.all([
        page.waitForResponse((uma) => uma.request().method() === 'POST'),
        botao.click(),
      ])
      expect(resposta.headers()['x-action-redirect'], `${vez} vez: a resposta`).toContain(
        'aviso=mudou-antes'
      )
      /* Outro elemento: só assim o leitor de tela anuncia o segundo. */
      await expect(novo.filter({ hasText: NAO_FEZ_NADA }), `${vez} vez: o aviso`).toHaveCount(1)
      await expect(avisoCom(page, NAO_FEZ_NADA), `${vez} vez: avisos à vista`).toHaveCount(1)
      await expect(page).toHaveURL(lista)
      expect(await linhaDaAcao(cenario, nome, conteudo), `${vez} vez: mudou`).toEqual(mudado)
      await avisoCom(page, NAO_FEZ_NADA).evaluate((um) => um.setAttribute('data-visto', ''))
      avisos += 1
    }
    /* Ninguém mudou mais nada: se a lista é a de agora, o mesmo botão restaura. */
    await esperarOJavaScript(botao)
    await botao.click()
    await expect(avisoCom(page, RESTAUROU)).toBeVisible()
    expect(await linhaDaAcao(cenario, nome, conteudo)).toMatchObject(MARCAS.rascunho)
    console.log(`restaurar em ${secao} sem dar certo: avisos ${avisos} de 2 · a terceira restaurou`)
    expect(avisos).toBe(2)
  })
