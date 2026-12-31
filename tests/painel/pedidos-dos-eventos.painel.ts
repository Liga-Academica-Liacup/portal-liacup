import type { Page } from '@playwright/test'
import { NO_AR, PREVIA_COM_R2 } from '../../playwright.painel.config'
import { AVISOS_DO_FORMULARIO, ERROS_DOS_CAMPOS } from '../../src/features/eventos/conteudo'
import {
  acaoDoBuild,
  CAMPOS_DOS_EVENTOS,
  chamarAcao,
  FORMAS_DE_CHAMAR,
  ID_INVENTADO,
  type Acao,
  type FormaDeChamar,
} from '../acoes-do-painel'
import type { Pedinte } from '../pedido-fora-do-navegador'
import {
  entrar,
  ENTRADA,
  EVENTOS,
  expect,
  NA_PREVIA,
  NOTICIA_NOVA,
  NOTICIAS,
  PAINEL,
  PASTA_DO_SITE,
  porId,
  test,
  type Cenario,
  type EventoNoBanco,
} from './apoio'
import { MAIS_DE_4_MB } from './apoio-das-noticias'
import {
  DO_FORMULARIO_DO_EVENTO,
  FEZ,
  oQueAconteceu,
  pedidoCerto,
  type Campos,
} from './pedidos-diretos'

/*
 * AS DUAS AÇÕES DO FORMULÁRIO DO EVENTO CHAMADAS SEM A TELA (change painel-de-eventos, 4.1; specs escrita-de-conteudo e
 * painel-de-eventos). Os campos são sempre os que gravariam: em cada caso só muda uma coisa, e no fim o mesmo pedido,
 * inteiro, grava. Pelo endereço do site, com a sessão: a-servico-fora.painel.ts. As quatro da situação estão em
 * pedidos-das-noticias.painel.ts e em acoes-da-situacao.painel.ts, com as das notícias.
 */

const cookieDe = async (page: Page) =>
  (await page.context().cookies(NO_AR.origem))
    .map(({ name, value }) => `${name}=${value}`)
    .join('; ')

/** O que daria um falso 0: o mesmo pedido, inteiro, grava, pelas duas ações e das duas formas. */
async function provarQueGravam(quem: Pedinte, cenario: Cenario, evento: EventoNoBanco) {
  let gravaram = 0
  for (const acao of DO_FORMULARIO_DO_EVENTO)
    for (const forma of FORMAS_DE_CHAMAR) {
      const atual = (await cenario.eventos()).find(({ id }) => id === evento.id) ?? evento
      const { tela, campos } = pedidoCerto(acao.nome, atual, cenario.tituloNovo('Testemunha'))
      const resposta = await chamarAcao(quem, NO_AR.origem + tela, acao, forma, campos)
      const onde = `a testemunha ${acao.nome}, ${forma}`
      expect(await oQueAconteceu(resposta), onde).toBe(FEZ(acao.nome))
      expect(
        (await cenario.eventos()).map(({ titulo }) => titulo),
        onde
      ).toContain(campos.titulo)
      gravaram += 1
    }
  return gravaram
}

test('os eventos sem sessão, sem o papel, sem origem ou de outra origem: nada se grava, das duas formas', async ({
  page,
  pedinte,
  pedinteDaPagina,
  cenario,
  abrirOutro,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  /* Entrou quando tinha o papel, e o perdeu: a sessão ainda é boa. */
  const semPapel = await cenario.novaConta('editor')
  const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
  await entrar(outra, semPapel)
  await cenario.mudarPapel(semPapel, null)
  const cookieSemPapel = await cookieDe(outra)

  const casos: {
    caso: string
    quem: Pedinte
    headers: Record<string, string | undefined>
    /** Com JavaScript. */
    esperado: string | RegExp
  }[] = [
    { caso: 'sem sessão', quem: pedinte, headers: {}, esperado: `foi para ${ENTRADA}` },
    {
      caso: 'sem o papel',
      quem: pedinte,
      headers: { cookie: cookieSemPapel },
      esperado: `foi para ${ENTRADA}`,
    },
    {
      caso: 'sem Origin',
      quem: pedinteDaPagina,
      headers: { Origin: undefined },
      esperado: 'sem-origem',
    },
    ...['https://exemplo.org', NO_AR.origemDoSite, 'null'].map((Origin) => ({
      caso: `Origin ${Origin}`,
      quem: pedinteDaPagina,
      headers: { Origin },
      esperado: /^HTTP [45]\d\d$/,
    })),
  ]
  const evento = await cenario.novoEvento(conta)
  const antes = await cenario.eventos()
  const vistos = new Set<string>()
  let chamadas = 0
  for (const acao of DO_FORMULARIO_DO_EVENTO)
    for (const { caso, quem, headers, esperado } of casos)
      for (const forma of FORMAS_DE_CHAMAR) {
        const { tela, campos } = pedidoCerto(acao.nome, evento, cenario.tituloNovo(caso))
        const resposta = await chamarAcao(quem, NO_AR.origem + tela, acao, forma, campos, headers)
        const aconteceu = await oQueAconteceu(resposta)
        const onde = `${acao.nome}, ${caso}, ${forma}`
        if (forma === 'com JavaScript')
          if (typeof esperado === 'string') expect(aconteceu, onde).toBe(esperado)
          else expect(aconteceu, onde).toMatch(esperado)
        expect(aconteceu, onde).not.toBe(FEZ(acao.nome))
        expect(await cenario.eventos(), `${onde}: gravou`).toEqual(antes)
        vistos.add(`${caso}: ${aconteceu}`)
        chamadas += 1
      }
  const gravaram = await provarQueGravam(pedinteDaPagina, cenario, evento)
  console.log(
    `eventos recusados: ações ${DO_FORMULARIO_DO_EVENTO.length} · casos ${casos.length} · chamadas ${chamadas} · ` +
      `gravaram 0 · testemunhas ${gravaram} · ${[...vistos].join(' | ')}`
  )
  expect(chamadas).toBe(24)
  expect(gravaram).toBe(4)
})

/* Diferente das notícias: um campo que não é da tela recusa o pedido inteiro (D3). */
test('os eventos com um campo a mais no pedido, como publicado: o pedido é recusado, e nada se grava', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const aMais: Campos = {
    publicado: 'true',
    arquivado: 'true',
    autor_id: conta.id,
    ordem: '-1',
    criado_em: '2001-01-01T00:00:00Z',
    alterado_em: '2001-01-01T00:00:00Z',
    data_evento: '2001-01-01T00:00:00Z',
    data_fim: '2001-01-01T00:00:00Z',
    aviso: 'publicada',
    destino: 'https://exemplo.org/',
  }
  const evento = await cenario.novoEvento(conta)
  const antes = await cenario.eventos()
  let chamadas = 0
  for (const acao of DO_FORMULARIO_DO_EVENTO) {
    for (const [nome, valor] of Object.entries(aMais)) {
      const { tela, campos } = pedidoCerto(acao.nome, evento, cenario.tituloNovo('A mais'))
      const resposta = await chamarAcao(
        pedinteDaPagina,
        NO_AR.origem + tela,
        acao,
        'com JavaScript',
        { ...campos, [nome]: valor }
      )
      expect(await oQueAconteceu(resposta), `${acao.nome}, com ${nome}`).toBe('recusada')
      chamadas += 1
    }
    const { tela, campos } = pedidoCerto(acao.nome, evento, cenario.tituloNovo('A mais'))
    const url = NO_AR.origem + tela
    await chamarAcao(pedinteDaPagina, url, acao, 'pelo formulário', { ...campos, ...aMais })
    chamadas += 1
    expect(await cenario.eventos(), `${acao.nome}: gravou`).toEqual(antes)
  }
  const gravaram = await provarQueGravam(pedinteDaPagina, cenario, evento)
  for (const { publicado, arquivado, autor_id } of await cenario.eventos())
    expect({ publicado, arquivado, autor_id }).toEqual({
      publicado: false,
      arquivado: false,
      autor_id: conta.id,
    })
  console.log(`eventos, campos a mais: chamadas ${chamadas} · gravaram 0 · testemunhas ${gravaram}`)
  expect(chamadas).toBe(2 * (Object.keys(aMais).length + 1))
})

/*
 * "REVISAR E PUBLICAR" SEM A TELA (change publicar-eventos, D3; spec escrita-de-conteudo). O destino é um valor fechado:
 * com qualquer outro, tudo é recusado, e com o certo se vai à confirmação do evento que se gravou, ainda rascunho.
 */
test('"Revisar e publicar" do evento com o destino inventado: recusado inteiro; com o certo, a confirmação, e nada fica publicado', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const evento = await cenario.novoEvento(conta)
  const noEndereco =
    '?aviso=publicada&volta=https%3A%2F%2Fexemplo.org&destino=revisar-e-publicar&redirect=%2F%2Fexemplo.org'
  const mandar = async (acao: Acao, forma: FormaDeChamar, destino: string, fim = '') => {
    const atual = (await cenario.eventos()).find(({ id }) => id === evento.id) ?? evento
    const { tela, campos } = pedidoCerto(acao.nome, atual, cenario.tituloNovo('Destino'))
    const url = NO_AR.origem + tela + fim
    const resposta = await chamarAcao(pedinteDaPagina, url, acao, forma, { ...campos, destino })
    return { foi: await oQueAconteceu(resposta), titulo: campos.titulo }
  }
  let recusadas = 0
  for (const acao of DO_FORMULARIO_DO_EVENTO)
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
        const { foi } = await mandar(acao, forma, destino, noEndereco)
        const onde = `${acao.nome}, destino "${destino}", ${forma}`
        if (forma === 'com JavaScript') expect(foi, onde).toBe('recusada')
        expect(foi, onde).not.toContain('foi para')
        recusadas += 1
      }
  expect(await cenario.eventos(), 'um destino inventado gravou').toEqual([evento])

  let revisadas = 0
  for (const acao of DO_FORMULARIO_DO_EVENTO)
    for (const forma of FORMAS_DE_CHAMAR) {
      const { foi, titulo } = await mandar(acao, forma, 'revisar-e-publicar', noEndereco)
      const gravado = (await cenario.eventos()).find((um) => um.titulo === titulo)
      expect(gravado, `${acao.nome}, ${forma}: não gravou`).toMatchObject({
        publicado: false,
        arquivado: false,
      })
      expect(foi, `${acao.nome}, ${forma}`).toBe(`foi para ${EVENTOS}/${gravado?.id}/publicar`)
      revisadas += 1
    }
  console.log(
    `destino do evento: inventados, chamadas ${recusadas}, gravaram 0 · certos ${revisadas}, publicados 0`
  )
  expect(recusadas).toBe(28)
  expect(revisadas).toBe(4)
})

test('os eventos fora da forma: recusados no campo certo; no limite, gravados; e um arquivado nunca muda', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const evento = await cenario.novoEvento(conta)
  await entrar(page, conta)
  const chamar = async (
    nome: string,
    atual: EventoNoBanco,
    mudanca: Campos,
    forma: FormaDeChamar = 'com JavaScript'
  ) => {
    const { tela, campos } = pedidoCerto(nome, atual, cenario.tituloNovo('Limite'))
    return oQueAconteceu(
      await chamarAcao(
        pedinteDaPagina,
        NO_AR.origem + tela,
        acaoDoBuild(PASTA_DO_SITE, nome),
        forma,
        { ...campos, ...mudanca }
      )
    )
  }
  const comprido = (tamanho: number) => cenario.tituloNovo().padEnd(tamanho, 'é')
  const url = (tamanho: number) => 'https://exemplo.org/'.padEnd(tamanho, 'a')
  const recusados: [campo: string, valor: string, outros?: Campos][] = [
    ['titulo', comprido(201)],
    ['titulo', ' \n '],
    ['data', ''],
    ['data', '2031-02-30'],
    ['data', '22/08/2031'],
    ['data', '2031-08-22T10:00:00Z'],
    ['tipo', 'é'.repeat(61)],
    ['descricao', 'é'.repeat(2001)],
    ['local', 'é'.repeat(201)],
    ['inicio', '25:00'],
    ['inicio', '7 da noite'],
    ['inicio', ''],
    ['fim', '24:01'],
    ['fim', '19:00'],
    ['fim', '08:00'],
    ['observacao', 'é'.repeat(121)],
    ['inscricao_url', url(2001)],
    ['inscricao_url', 'javascript:alert(1)'],
    ['inscricao_url', 'http://exemplo.org'],
    ['inscricao_url', '//exemplo.org'],
    ['inscricao_url', 'https:///caminho'],
  ]
  let chamadas = 0
  for (const { nome } of DO_FORMULARIO_DO_EVENTO)
    for (const [campo, valor] of recusados) {
      const onde = `${nome}, ${campo} com ${valor.length} caracteres (${valor.slice(0, 12)})`
      expect(await chamar(nome, evento, { [campo]: valor }), onde).toBe(`invalida ${campo}`)
      chamadas += 1
    }
  const daEdicao: [string, Campos, string][] = [
    ['identificador malformado', { id: "x' or 1=1" }, 'recusada'],
    ['versão malformada', { versao: 'ontem' }, 'recusada'],
    ['sem versão', { versao: '' }, 'recusada'],
    ['evento que não existe', { id: ID_INVENTADO }, 'conflito'],
    ['versão antiga', { versao: CAMPOS_DOS_EVENTOS.versao }, 'conflito'],
  ]
  for (const [caso, mudanca, aviso] of daEdicao) {
    expect(await chamar('salvarEvento', evento, mudanca), caso).toBe(aviso)
    chamadas += 1
  }
  expect(await cenario.eventos(), 'um pedido recusado gravou').toEqual([evento])

  /* "Só para leitura" não é só regra da tela: o pedido direto, com a versão certa, também não o altera. */
  const arquivado = await cenario.novoEvento(conta, { arquivado: true })
  for (const forma of FORMAS_DE_CHAMAR) {
    const foi = await chamar('salvarEvento', arquivado, {}, forma)
    if (forma === 'com JavaScript') expect(foi, 'arquivado').toBe('conflito')
    expect(porId(await cenario.eventos()), `o arquivado mudou, ${forma}`).toEqual(
      porId([evento, arquivado])
    )
  }

  const noLimite = {
    titulo: comprido(200),
    tipo: '🦋'.repeat(60),
    descricao: 'é'.repeat(2000),
    local: 'é'.repeat(200),
    observacao: 'é'.repeat(120),
    inscricao_url: url(2000),
  }
  expect(await chamar('criarEvento', evento, noLimite), 'exatamente no limite').toBe(
    FEZ('criarEvento')
  )
  const deAntes = [evento.id, arquivado.id]
  const criados = (await cenario.eventos()).filter(({ id }) => !deAntes.includes(id))
  expect(criados).toHaveLength(1)
  expect(criados[0]).toMatchObject(noLimite)
  console.log(
    `eventos fora da forma: chamadas ${chamadas} · gravaram 0 · arquivado, envios 2, mudou 0 · no limite, gravado 1`
  )
  expect(chamadas).toBe(2 * recusados.length + daEdicao.length)
})

test('os eventos com mais de 4 MB: recusado antes da ação, das duas formas, e nada se grava', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const evento = await cenario.novoEvento(conta)
  const status: number[] = []
  for (const acao of DO_FORMULARIO_DO_EVENTO) {
    const { tela, campos } = pedidoCerto(acao.nome, evento, cenario.tituloNovo('Enorme'))
    const mandar = (forma: FormaDeChamar, tamanho: number) =>
      chamarAcao(pedinteDaPagina, NO_AR.origem + tela, acao, forma, {
        ...campos,
        descricao: 'x'.repeat(tamanho),
      })
    for (const forma of FORMAS_DE_CHAMAR) {
      const resposta = await mandar(forma, MAIS_DE_4_MB)
      expect(resposta.status(), `${acao.nome}, ${forma}`).toBeGreaterThanOrEqual(400)
      status.push(resposta.status())
    }
    /* O que daria um falso 0: com menos de 4 MB, a ação roda, e é ela que recusa o tamanho. */
    expect(await oQueAconteceu(await mandar('com JavaScript', 4_100_000)), acao.nome).toBe(
      'invalida descricao'
    )
  }
  expect(await cenario.eventos(), 'gravou').toEqual([evento])
  console.log(`eventos acima de 4 MB: status ${status.join(', ')} · gravaram 0`)
  expect(status).toHaveLength(4)
})

/* Sem JavaScript, a frase vem no HTML da mesma tela, e a chave do formulário diz em qual. */
test('os eventos sem Origin, pelo formulário puro: a tela volta com o aviso e o que foi digitado', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const evento = await cenario.novoEvento(conta)
  await entrar(page, conta)
  let telas = 0
  for (const acao of DO_FORMULARIO_DO_EVENTO) {
    const titulo = cenario.tituloNovo('Sem origem')
    const { tela, campos } = pedidoCerto(acao.nome, evento, titulo)
    const html = await (await pedinteDaPagina.get(NO_AR.origem + tela)).text()
    const [chave] = [...html.matchAll(/name="\$ACTION_KEY" value="(\w+)"/g)].map(([, v]) => v)
    if (!chave) throw new Error(`${tela} não traz a chave do formulário`)
    const enviar = (mudanca: Campos, headers: Record<string, string | undefined>) =>
      chamarAcao(
        pedinteDaPagina,
        NO_AR.origem + tela,
        acao,
        'pelo formulário',
        { ...campos, $ACTION_KEY: chave, ...mudanca },
        headers
      ).then((resposta) => resposta.text())
    const semOrigem = await enviar({}, { Origin: undefined })
    expect(semOrigem, acao.nome).toContain(AVISOS_DO_FORMULARIO['sem-origem'])
    expect(semOrigem, acao.nome).toContain(titulo)
    expect(await enviar({ data: '' }, {}), acao.nome).toContain(ERROS_DOS_CAMPOS.obrigatorio)
    telas += 1
  }
  expect(await cenario.eventos()).toEqual([evento])
  expect(telas).toBe(2)
})

/*
 * CADA AÇÃO NOVA ENVIADA A UMA TELA QUE NÃO A CONHECE. No endereço do painel, nada acontece. Na prévia, o Next a repassa à
 * tela que a conhece, e ela roda inteira, com as conferências dela: limite declarado (docs/SEGURANCA.md §3).
 */
test('as ações dos eventos enviadas a uma tela que não as conhece: no painel, nada; na prévia, só com sessão e origem', async ({
  page,
  pedinte,
  pedinteDaPagina,
  cenario,
}) => {
  test.slow()
  const conta = await cenario.novaConta('editor')
  const evento = await cenario.novoEvento(conta)
  await entrar(page, conta)
  const antes = await cenario.eventos()
  const vistos: Record<string, number> = {}
  let chamadas = 0
  /* A sessão vai à mão: uma resposta que a apagasse não esconderia as seguintes. */
  const cookie = await cookieDe(page)
  for (const { nome, ...acao } of DO_FORMULARIO_DO_EVENTO)
    for (const tela of [PAINEL, ENTRADA, NOTICIAS, NOTICIA_NOVA, EVENTOS, '/nao-existe'])
      for (const forma of FORMAS_DE_CHAMAR) {
        const { campos } = pedidoCerto(nome, evento, cenario.tituloNovo('Outra tela'))
        const url = NO_AR.origem + tela
        const resposta = await chamarAcao(pedinte, url, { nome, ...acao }, forma, campos, {
          cookie,
        })
        const onde = `${nome} em ${tela}, ${forma}`
        for (const cabecalho of ['set-cookie', 'location', 'x-action-redirect'])
          expect(cabecalho in resposta.headers(), `${onde}: trouxe ${cabecalho}`).toBe(false)
        vistos[resposta.status()] = (vistos[resposta.status()] ?? 0) + 1
        chamadas += 1
      }
  expect(await cenario.eventos(), 'gravou pelo endereço do painel').toEqual(antes)
  expect(chamadas).toBe(24)

  await entrar(page, conta, PREVIA_COM_R2.origem)
  let repassadas = 0
  for (const acao of DO_FORMULARIO_DO_EVENTO) {
    const mandar = async (quem: Pedinte, headers: Record<string, string | undefined>) => {
      const { campos } = pedidoCerto(acao.nome, evento, cenario.tituloNovo('Repassada'))
      const url = `${PREVIA_COM_R2.origem}/sobre`
      return oQueAconteceu(await chamarAcao(quem, url, acao, 'com JavaScript', campos, headers))
    }
    const jaHavia = await cenario.eventos()
    expect(await mandar(pedinte, {}), `${acao.nome}, sem sessão`).toBe(
      `foi para ${NA_PREVIA.entrada}`
    )
    expect(await mandar(pedinteDaPagina, { Origin: undefined }), `${acao.nome}, sem Origin`).toBe(
      'sem-origem'
    )
    expect(await cenario.eventos(), `${acao.nome}: gravou`).toEqual(jaHavia)
    /* O que daria um falso 0: completo, chega e grava. */
    expect(await mandar(pedinteDaPagina, {}), `${acao.nome}, completo`).toBe(
      FEZ(acao.nome, NA_PREVIA.eventos)
    )
    expect(await cenario.eventos(), `${acao.nome}: a testemunha não gravou`).not.toEqual(jaHavia)
    repassadas += 1
  }
  console.log(
    `ações dos eventos em outra tela: no painel, chamadas ${chamadas}, gravaram 0, status ${JSON.stringify(vistos)} · ` +
      `na prévia, repassadas ${repassadas}, recusadas ${repassadas * 2}`
  )
  expect(repassadas).toBe(2)
})
