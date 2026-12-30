import type { Page } from '@playwright/test'
import { NO_AR, PREVIA, PREVIA_COM_R2 } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DO_FORMULARIO,
  ERROS_DOS_CAMPOS,
  TEXTOS_DA_MOLDURA,
} from '../../src/features/noticias/conteudo'
import {
  acaoDoBuild,
  acoesDoBuild,
  CAMPOS_DAS_NOTICIAS,
  chamarAcao,
  FORMAS_DE_CHAMAR,
  ID_INVENTADO,
  type FormaDeChamar,
} from '../acoes-do-painel'
import {
  DA_MOLDURA,
  FORMAS_DE_ABRIR,
  partesDaMoldura,
  problemasDosCabecalhos,
} from '../dois-enderecos'
import type { Pedinte, Resposta } from '../pedido-fora-do-navegador'
import {
  CABECALHO_DO_ENDERECO,
  cookiesDaSessao,
  entrar,
  expect,
  NA_HOSPEDAGEM,
  NA_PREVIA,
  NOTICIA_NOVA,
  NOTICIAS,
  PASTA_DO_SITE,
  PEDIDO,
  telasEm,
  test,
  TROCA,
  ENTRADA,
  type Conta,
  type NoticiaNoBanco,
} from './apoio'

/*
 * AS AÇÕES DAS NOTÍCIAS CHAMADAS SEM A TELA (change painel-de-noticias, 4.1; specs escrita-de-conteudo, "A
 * ação que grava conteúdo recusa o pedido que não diz de onde veio", e painel-de-noticias, "Um pedido que
 * tenta publicar" e "Um valor fora do limite, sem passar pela tela"). Os campos são sempre os que gravariam:
 * em cada caso só muda uma coisa, e no fim o mesmo pedido, inteiro, grava. Pelo endereço do site, com a
 * sessão: servico-fora.painel.ts.
 */

/** As que gravam conteúdo são as do build que não são da entrada: ação nova cai aqui sozinha. */
const DA_ENTRADA = ['entrar', 'sair', 'pedirLink', 'trocarSenha']
const QUE_GRAVAM = acoesDoBuild(PASTA_DO_SITE).filter(({ nome }) => !DA_ENTRADA.includes(nome))

type Campos = Record<string, string>
/** O pedido certo de cada ação: a tela que a conhece e os campos. */
function pedidoCerto(nome: string, noticia: NoticiaNoBanco, titulo: string) {
  const campos: Campos = {
    ...CAMPOS_DAS_NOTICIAS,
    titulo,
    id: noticia.id,
    versao: noticia.alterado_em,
  }
  if (nome === 'salvarNoticia') return { tela: `${NOTICIAS}/${noticia.id}`, campos }
  if (nome === 'criarNoticia') {
    delete campos.id
    delete campos.versao
    return { tela: NOTICIA_NOVA, campos }
  }
  throw new Error(`a ação "${nome}" grava, e este teste não sabe os campos dela: acrescente-os`)
}

/** O que a resposta diz que aconteceu: para onde foi ou, com JavaScript, o aviso e os campos com erro. */
async function oQueAconteceu(resposta: Resposta) {
  const cabecalhos = resposta.headers()
  const destino = (cabecalhos['x-action-redirect'] ?? cabecalhos['location'])?.split(';')[0]
  if (destino) return `foi para ${new URL(destino, NO_AR.origem).pathname}`
  const corpo = await resposta.text()
  const [, erros, aviso] = /"erros":(\{[^}]*\}),"aviso":(null|"[^"]*")/.exec(corpo) ?? []
  if (!erros) return `HTTP ${resposta.status()}`
  const comErro = Object.entries(JSON.parse(erros) as Record<string, string | null>)
    .filter(([, erro]) => erro !== null)
    .map(([nome]) => nome)
  return [JSON.parse(aviso ?? 'null'), ...comErro].join(' ')
}
const SALVOU = `foi para ${NOTICIAS}`

test('sem sessão, sem o papel, sem origem ou de outra origem: nada se grava, das duas formas', async ({
  page,
  pedinte,
  pedinteDaPagina,
  cenario,
  abrirOutro,
}) => {
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)

  /* Entrou quando tinha o papel, e o perdeu: a sessão ainda é boa. */
  const semPapel = await cenario.novaConta('editor')
  const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
  await entrar(outra, semPapel)
  await cenario.mudarPapel(semPapel, null)
  const cookieSemPapel = (await outra.context().cookies(NO_AR.origem))
    .map(({ name, value }) => `${name}=${value}`)
    .join('; ')

  const recusa = /^HTTP [45]\d\d$/
  const casos: {
    caso: string
    quem: Pedinte
    headers: Record<string, string | undefined>
    comJavaScript: string | RegExp
  }[] = [
    { caso: 'sem sessão', quem: pedinte, headers: {}, comJavaScript: `foi para ${ENTRADA}` },
    {
      caso: 'sem o papel',
      quem: pedinte,
      headers: { cookie: cookieSemPapel },
      comJavaScript: `foi para ${ENTRADA}`,
    },
    {
      caso: 'sem Origin',
      quem: pedinteDaPagina,
      headers: { Origin: undefined },
      comJavaScript: 'sem-origem',
    },
    ...['https://exemplo.org', NO_AR.origemDoSite, 'null'].map((Origin) => ({
      caso: `Origin ${Origin}`,
      quem: pedinteDaPagina,
      headers: { Origin },
      comJavaScript: recusa,
    })),
  ]
  let chamadas = 0
  const vistos = new Set<string>()
  for (const acao of QUE_GRAVAM)
    for (const { caso, quem, headers, comJavaScript } of casos)
      for (const forma of FORMAS_DE_CHAMAR) {
        const { tela, campos } = pedidoCerto(acao.nome, noticia, cenario.tituloNovo(caso))
        const resposta = await chamarAcao(quem, NO_AR.origem + tela, acao, forma, campos, headers)
        const aconteceu = await oQueAconteceu(resposta)
        const onde = `${acao.nome}, ${caso}, ${forma}`
        if (forma === 'com JavaScript') expect(aconteceu, onde).toMatch(comJavaScript)
        expect(aconteceu, onde).not.toBe(SALVOU)
        expect(await cenario.noticias(), `${onde}: gravou`).toEqual([noticia])
        vistos.add(`${caso}: ${aconteceu}`)
        chamadas += 1
      }
  console.log(
    `pedidos recusados: ações ${QUE_GRAVAM.length} · casos ${casos.length} · chamadas ${chamadas} · ` +
      `gravaram 0 · ${[...vistos].join(' | ')}`
  )
  expect(QUE_GRAVAM.map(({ nome }) => nome).sort()).toEqual(['criarNoticia', 'salvarNoticia'])
  expect(chamadas).toBe(24)

  /* O que daria um falso 0: com a sessão e a origem, os mesmos campos gravam, das duas formas. */
  for (const forma of FORMAS_DE_CHAMAR)
    for (const acao of QUE_GRAVAM) {
      const [atual = noticia] = await cenario.noticias()
      const { tela, campos } = pedidoCerto(acao.nome, atual, cenario.tituloNovo('Testemunha'))
      const resposta = await chamarAcao(pedinteDaPagina, NO_AR.origem + tela, acao, forma, campos)
      expect(await oQueAconteceu(resposta), `a testemunha ${acao.nome}, ${forma}`).toBe(SALVOU)
      const titulos = (await cenario.noticias()).map(({ titulo }) => titulo)
      expect(titulos, `a testemunha ${acao.nome}, ${forma}`).toContain(campos.titulo)
    }
  expect(await cenario.noticias()).toHaveLength(3)
})

/*
 * A EDIÇÃO TERMINADA COMO IMAGEM, COM O PAINEL LIGADO (Q12 (a); spec publicacao-do-site, "Um endereço do
 * painel terminado como imagem"). Ela responde e age como a edição de verdade: na prévia, é a mesma tela; no
 * endereço do painel, as duas começam por `/painel` e nenhuma existe. No endereço do site e com o painel
 * desligado, está em dois-enderecos.painel.ts e em tests/e2e/painel-desligado.spec.ts.
 *
 * CADA AÇÃO VAI COM O QUE A FAZ AGIR, e o que ela gasta (a sessão, o código do link) é refeito antes.
 */
test('a edição terminada como imagem, no painel e na prévia: os mesmos cabeçalhos e as seis ações com o mesmo resultado', async ({
  pedinte,
  cenario,
  abrirOutro,
}) => {
  test.slow()
  const falhas: string[] = []
  const contagem = { abertas: 0, pares: 0, agiram: 0 }
  const acoes = acoesDoBuild(PASTA_DO_SITE)
  const autora = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(autora)
  const enderecos = [`/painel/noticias/${noticia.id}`, '/painel/noticias/x.png']

  for (const { origem } of [NO_AR, PREVIA]) {
    const inicio = origem + telasEm(origem).inicio
    /** Uma sessão nova, de uma conta nova, noutro navegador. */
    const novaSessao = async () => {
      const page = await abrirOutro({ endereco: cenario.novoEndereco() })
      await entrar(page, await cenario.novaConta('editor'), origem)
      const cookies = await page.context().cookies(inicio)
      await page.context().close()
      return cookies.map(({ name, value }) => `${name}=${value}`).join('; ')
    }
    let cookie = await novaSessao()

    const jeitos: Record<string, string>[] = [{}, { cookie }, { RSC: '1' }, { RSC: '1', cookie }]
    for (const headers of jeitos)
      for (const endereco of enderecos) {
        const resposta = await pedinte.get(origem + endereco, { headers })
        contagem.abertas += 1
        const onde = `${origem}${endereco} (${Object.keys(headers).join(' e ') || 'sem nada'})`
        falhas.push(...problemasDosCabecalhos(resposta).map((problema) => `${onde}: ${problema}`))
      }

    for (const comSessao of [false, true])
      for (const acao of acoes)
        for (const forma of FORMAS_DE_CHAMAR) {
          const lidos: string[] = []
          for (const endereco of enderecos) {
            const conta = await cenario.novaConta('editor')
            const [atual = noticia] = await cenario.noticias()
            const campos: Campos = {
              ...CAMPOS_DAS_NOTICIAS,
              titulo: cenario.tituloNovo('Pela imagem'),
              id: atual.id,
              versao: atual.alterado_em,
              /* No projeto de teste, nenhum link se pede para e-mail com conta: ele iria para fora. */
              email:
                NA_HOSPEDAGEM && acao.nome === 'pedirLink' ? cenario.emailSemConta() : conta.email,
              senha: acao.nome === 'trocarSenha' ? cenario.senhaNova() : conta.senha,
              ...(acao.nome === 'trocarSenha' && { codigo: await cenario.novoCodigo(conta) }),
            }
            const resposta = await chamarAcao(pedinte, origem + endereco, acao, forma, campos, {
              [CABECALHO_DO_ENDERECO]: cenario.novoEndereco(),
              ...(comSessao && { cookie }),
            })
            const cabecalhos = resposta.headers()
            const agiu = 'set-cookie' in cabecalhos || 'x-action-redirect' in cabecalhos
            if (agiu) contagem.agiram += 1
            lidos.push(
              [
                resposta.status(),
                await oQueAconteceu(resposta),
                'set-cookie' in cabecalhos && 'gravou cookie',
                'x-nextjs-action-not-found' in cabecalhos && 'ação não encontrada',
              ]
                .filter(Boolean)
                .join(', ')
            )
            if (comSessao && acao.nome === 'sair' && 'set-cookie' in cabecalhos)
              cookie = await novaSessao()
          }
          contagem.pares += 1
          const onde = `${acao.nome} em ${origem}, ${forma}, ${comSessao ? 'com' : 'sem'} sessão`
          if (lidos[0] !== lidos[1])
            falhas.push(`${onde}: na edição, "${lidos[0]}"; como imagem, "${lidos[1]}"`)
          /* No endereço do painel, nenhum dos dois existe. */
          if (origem === NO_AR.origem && lidos.some((lido) => /foi para|cookie/.test(lido)))
            falhas.push(`${onde}: agiu num endereço que não existe`)
        }
  }
  console.log(
    `edição terminada como imagem: abertas ${contagem.abertas} · pares de chamadas ${contagem.pares} · ` +
      `agiram, na prévia, ${contagem.agiram} · falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(contagem.abertas).toBe(16)
  expect(contagem.pares).toBe(2 * 2 * acoes.length * FORMAS_DE_CHAMAR.length)
  expect(contagem.agiram, 'nenhuma ação agiu: o teste não provou nada').toBeGreaterThan(0)
})

test('com campos a mais no pedido: a situação, a autoria e o identificador não mudam', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const outra = await cenario.novaConta('administrador')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  const aMais = {
    publicado: 'true',
    arquivado: 'true',
    autor_id: outra.id,
    ordem: '-1',
    criado_em: '2001-01-01T00:00:00Z',
    alterado_em: '2001-01-01T00:00:00Z',
    corpo: 'um corpo',
    imagem_url: 'https://exemplo.org/foto.jpg',
  }
  let gravadas = 0
  for (const acao of QUE_GRAVAM)
    for (const forma of FORMAS_DE_CHAMAR) {
      const [atual = noticia] = await cenario.noticias()
      const { tela, campos } = pedidoCerto(
        acao.nome,
        atual,
        cenario.tituloNovo('Com campos a mais')
      )
      const todos = { ...aMais, id: ID_INVENTADO, ...campos }
      const resposta = await chamarAcao(pedinteDaPagina, NO_AR.origem + tela, acao, forma, todos)
      const onde = `${acao.nome}, ${forma}`
      expect(await oQueAconteceu(resposta), onde).toBe(SALVOU)
      const nova = (await cenario.noticias()).find(({ titulo }) => titulo === campos.titulo)
      if (!nova) throw new Error(`${onde}: a notícia não está no banco`)
      expect(nova, onde).toMatchObject({
        publicado: false,
        arquivado: false,
        autor_id: conta.id,
        ordem: 0,
        corpo: null,
        imagem_url: null,
      })
      expect(nova.id, onde).not.toBe(ID_INVENTADO)
      expect(new Date(nova.alterado_em).getFullYear(), onde).toBeGreaterThan(2025)
      gravadas += 1
    }
  console.log(
    `campos a mais: ${Object.keys(aMais).length + 1} em ${gravadas} gravações · 0 mudaram algo`
  )
  expect(gravadas).toBe(4)
})

test('acima de cada limite, e com o que não existe: recusado no campo certo; exatamente no limite, gravado', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  const chamar = async (nome: string, atual: NoticiaNoBanco, mudanca: Campos) => {
    const { tela, campos } = pedidoCerto(nome, atual, cenario.tituloNovo('Limite'))
    const resposta = await chamarAcao(
      pedinteDaPagina,
      NO_AR.origem + tela,
      acaoDoBuild(PASTA_DO_SITE, nome),
      'com JavaScript',
      { ...campos, ...mudanca }
    )
    return oQueAconteceu(resposta)
  }
  /* A marca do teste no começo, para a limpeza achar a linha se ela fosse gravada. */
  const comprido = (tamanho: number) => cenario.tituloNovo().padEnd(tamanho, 'é')
  const url = (tamanho: number) => 'https://exemplo.org/'.padEnd(tamanho, 'a')
  const recusados: [string, string][] = [
    ['titulo', comprido(201)],
    ['titulo', ' \n '],
    ['categoria', 'eventos'],
    ['categoria', ''],
    ['resumo', 'é'.repeat(501)],
    ['resumo', ''],
    ['data_noticia', '2026-02-30'],
    ['data_noticia', '29/12/2026'],
    ['data_noticia', ''],
    ['fonte', 'é'.repeat(121)],
    ['link_externo', url(2001)],
    ['link_externo', 'javascript:alert(1)'],
    ['link_externo', 'http://exemplo.org'],
    ['link_externo', '//exemplo.org'],
  ]
  let chamadas = 0
  for (const { nome } of QUE_GRAVAM) {
    for (const [campo, valor] of recusados) {
      const onde = `${nome}, ${campo} com ${valor.length} caracteres (${valor.slice(0, 12)})`
      expect(await chamar(nome, noticia, { [campo]: valor }), onde).toBe(`invalida ${campo}`)
      chamadas += 1
    }
    const todos = Object.fromEntries(recusados)
    expect(await chamar(nome, noticia, todos), `${nome}, todos`).toMatch(/^invalida( \w+){6}$/)
  }
  /* Os dois escondidos da edição. */
  const daEdicao: [string, Campos, string][] = [
    ['identificador malformado', { id: "x' or 1=1" }, 'recusada'],
    ['versão malformada', { versao: 'ontem' }, 'recusada'],
    ['sem versão', { versao: '' }, 'recusada'],
    ['notícia que não existe', { id: ID_INVENTADO }, 'conflito'],
    ['versão antiga', { versao: CAMPOS_DAS_NOTICIAS.versao }, 'conflito'],
  ]
  for (const [caso, mudanca, aviso] of daEdicao) {
    expect(await chamar('salvarNoticia', noticia, mudanca), caso).toBe(aviso)
    chamadas += 1
  }
  expect(await cenario.noticias(), 'um pedido recusado gravou').toEqual([noticia])
  /* Limite declarado no design: "só para leitura" é regra da tela. O pedido direto a altera, e não a põe
     no site. */
  const arquivada = await cenario.novaNoticia(conta, { arquivado: true })
  expect(await chamar('salvarNoticia', arquivada, {}), 'arquivada').toBe(SALVOU)
  expect((await cenario.noticias())[1]).toMatchObject({ arquivado: true, publicado: false })

  const noLimite = {
    titulo: comprido(200),
    resumo: 'é'.repeat(500),
    fonte: '🦋'.repeat(120),
    link_externo: url(2000),
  }
  expect(await chamar('criarNoticia', noticia, noLimite), 'exatamente no limite').toBe(SALVOU)
  expect((await cenario.noticias())[2]).toMatchObject(noLimite)
  console.log(`fora da forma: chamadas ${chamadas} · gravaram 0 · no limite: 4 campos, 1 gravada`)
  expect(chamadas).toBe(QUE_GRAVAM.length * recusados.length + daEdicao.length)
})

test('com mais de 1 MB: recusado antes da ação, das duas formas, e nada se grava', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  const status: number[] = []
  for (const acao of QUE_GRAVAM)
    for (const forma of FORMAS_DE_CHAMAR) {
      const { tela, campos } = pedidoCerto(acao.nome, noticia, cenario.tituloNovo('Enorme'))
      /* Num campo que a ação não lê: menor, este pedido gravaria. */
      const resposta = await chamarAcao(pedinteDaPagina, NO_AR.origem + tela, acao, forma, {
        ...campos,
        enchimento: 'x'.repeat(1_100_000),
      })
      expect(resposta.status(), `${acao.nome}, ${forma}`).toBeGreaterThanOrEqual(400)
      status.push(resposta.status())
    }
  expect(await cenario.noticias(), 'o pedido enorme gravou').toEqual([noticia])
  console.log(`acima de 1 MB: pedidos ${status.length} · status ${status.join(', ')} · gravaram 0`)
  expect(status).toHaveLength(4)

  const { tela, campos } = pedidoCerto('salvarNoticia', noticia, cenario.tituloNovo('Grande'))
  const quase = await chamarAcao(
    pedinteDaPagina,
    NO_AR.origem + tela,
    acaoDoBuild(PASTA_DO_SITE, 'salvarNoticia'),
    'com JavaScript',
    { ...campos, enchimento: 'x'.repeat(900_000) }
  )
  expect(await oQueAconteceu(quase), 'a testemunha de 0,9 MB').toBe(SALVOU)
})

/* Sem JavaScript, a frase vem no HTML da mesma tela, e a chave do formulário diz em qual. */
test('sem Origin, pelo formulário puro: a tela volta com o aviso e o que foi digitado', async ({
  page,
  pedinteDaPagina,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  let telas = 0
  for (const acao of QUE_GRAVAM) {
    const titulo = cenario.tituloNovo('Sem origem')
    const { tela, campos } = pedidoCerto(acao.nome, noticia, titulo)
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
    const vazia = await enviar({ resumo: '' }, {})
    expect(vazia, acao.nome).toContain(ERROS_DOS_CAMPOS.obrigatorio)
    telas += 1
  }
  expect(await cenario.noticias()).toEqual([noticia])
  expect(telas).toBe(2)
})

/**
 * O que só uma tela com sessão mostra: o e-mail da conta e os textos do menu. "Voltar ao site" fica de
 * fora, porque a tela de entrada também o tem. O "Sair" é de um componente do navegador: nos dados da
 * página só aparece o nome dele.
 */
const DO_MENU = Object.values(TEXTOS_DA_MOLDURA)
const DA_SESSAO = ['o e-mail da conta', TEXTOS_DA_ENTRADA.sair, ...DO_MENU]
function partesDaSessao(corpo: string, { email }: Conta) {
  const semBarras = corpo.replaceAll('\\"', '"')
  const tem = (texto: string) =>
    [
      `>${texto}<`,
      `"children":"${texto}"`,
      `"children":["${texto}"`,
      `aria-label="${texto}"`,
      `"aria-label":"${texto}"`,
    ].some((forma) => semBarras.includes(forma))
  return [
    ...(corpo.includes(email) ? ['o e-mail da conta'] : []),
    ...(tem(TEXTOS_DA_ENTRADA.sair) || semBarras.includes('"FormularioDeSair"')
      ? [TEXTOS_DA_ENTRADA.sair]
      : []),
    ...DO_MENU.filter(tem),
  ]
}

/*
 * "SAIR" ENVIADO A UMA TELA QUE NÃO O CONHECE (D7). A ação existe em todas as telas com sessão e em nenhuma
 * das outras. Com JavaScript, o Next acha uma tela que a conhece e lhe repassa o pedido por dentro. Aqui se
 * confere o efeito: o cookie, para onde se foi e se as sessões da conta continuam, neste aparelho e no outro.
 * E o corpo: nada do site, nem de uma tela com sessão.
 *
 * NO ENDEREÇO DO PAINEL, nada acontece. Na prévia, acontece: os testes seguintes.
 */
for (const [nome, { origem }, telas] of [
  ['no endereço do painel', NO_AR, [ENTRADA, PEDIDO, TROCA, '/nao-existe']],
] as const)
  test(`a ação de sair enviada a uma tela que não a conhece, ${nome}: não acontece nada`, async ({
    page,
    pedinte,
    cenario,
    abrirOutro,
  }) => {
    const conta = await cenario.novaConta('editor')
    const outro = await abrirOutro({ endereco: cenario.novoEndereco() })
    await entrar(page, conta, origem)
    await entrar(outro, conta, origem)
    const inicio = origem + telasEm(origem).inicio
    const cookie = (await page.context().cookies(inicio))
      .map(({ name, value }) => `${name}=${value}`)
      .join('; ')
    const sair = acaoDoBuild(PASTA_DO_SITE, 'sair')
    const vistos: string[] = []
    const comEfeito: string[] = []
    const mostram: string[] = []
    const chamar = (tela: string, forma: FormaDeChamar) =>
      chamarAcao(pedinte, origem + tela, sair, forma, {}, { cookie })
    for (const tela of telas)
      for (const forma of FORMAS_DE_CHAMAR) {
        const resposta = await chamar(tela, forma)
        const cabecalhos = resposta.headers()
        const efeitos = ['set-cookie', 'location', 'x-action-redirect'].filter(
          (c) => c in cabecalhos
        )
        const corpo = await resposta.text()
        const onde = `${tela}, ${forma}: HTTP ${resposta.status()}, ${corpo.length} letras`
        vistos.push(onde)
        const doSite = partesDaMoldura(corpo)
        const daSessao = partesDaSessao(corpo, conta)
        if (doSite.length > 0) mostram.push(`${onde}, do site: ${doSite.join(', ')}`)
        if (daSessao.length > 0) mostram.push(`${onde}, com sessão: ${daSessao.join(', ')}`)
        if (efeitos.length > 0) comEfeito.push(`${onde}, com ${efeitos.join(' e ')}`)
      }
    let abertas = 0
    for (const aparelho of [page, outro]) {
      await aparelho.goto(inicio)
      if (await aparelho.getByRole('main').getByText(conta.email).isVisible()) abertas += 1
    }
    console.log(
      `"sair" em tela que não o conhece, ${nome}: chamadas ${vistos.length} · com efeito ` +
        `${comEfeito.length} · corpos lidos ${vistos.length}, achados do site ou da sessão ${mostram.length} · sessões abertas depois ${abertas} de 2 · ${vistos.join(' | ')}`
    )
    expect(comEfeito, comEfeito.join('\n')).toEqual([])
    expect(mostram, mostram.join('\n')).toEqual([])
    expect(abertas, 'sessões que continuam abertas').toBe(2)
    expect(vistos).toHaveLength(telas.length * FORMAS_DE_CHAMAR.length)

    /* O que daria um falso 0 no corpo: a mesma leitura acusa, inteira, a inicial do site e o início do
       painel com a sessão, em HTML e nos dados da página. */
    for (const { nome: como, headers } of FORMAS_DE_ABRIR) {
      /* Sem o `_rsc`, o Next desvia o pedido dos dados para o mesmo endereço com ele, sem corpo. */
      const raiz = 'RSC' in headers ? '/?_rsc' : '/'
      const doSite = await (await pedinte.get(NO_AR.origemDoSite + raiz, { headers })).text()
      expect(partesDaMoldura(doSite), `a inicial do site, ${como}`).toEqual(DA_MOLDURA)
      const daSessao = await (
        await pedinte.get(origem + raiz, { headers: { ...headers, cookie } })
      ).text()
      expect(partesDaSessao(daSessao, conta), `o início do painel, ${como}`).toEqual(DA_SESSAO)
    }

    /* O que daria um falso 0: na tela que a conhece, a mesma chamada encerra as duas. */
    const certa = await chamar(telasEm(origem).inicio, 'com JavaScript')
    expect('x-action-redirect' in certa.headers(), 'a testemunha não saiu').toBe(true)
    await outro.goto(inicio)
    await expect(outro, 'a testemunha não encerrou o outro').toHaveURL(
      origem + telasEm(origem).entrada
    )
    expect(await cookiesDaSessao(page, origem)).not.toEqual([])
    await page.goto(origem + telasEm(origem).inicio)
    await expect(page).toHaveURL(origem + telasEm(origem).entrada)
  })

/*
 * NA PRÉVIA, O REPASSE CHEGA: limite declarado (Q11 (a), gestor, 29/12/2026; docs/SEGURANCA.md §3; spec
 * entrada-no-painel, "Uma ação enviada a outra tela, na prévia"). No endereço do painel, nada acontece: é o
 * teste de cima. O site e o painel têm ali o mesmo endereço, e o Next encontra a tela que conhece a ação. O que se prova é que a
 * ação repassada roda INTEIRA, com as conferências dela, e só alcança a conta de quem a enviou.
 *
 * SE UM DELES FICAR VERMELHO DEPOIS DE ATUALIZAR O NEXT, leia o que a mensagem diz:
 *   - "não saiu" ou "não gravou": o repasse deixou de chegar. É melhor do que hoje: troque o esperado por
 *     "nada acontece" e tire o limite da SEGURANCA.md;
 *   - qualquer outra: a ação passou a agir sem sessão, de outra origem ou sobre outra conta. Não mude o
 *     teste: é defeito de segurança, e a atualização para.
 */
const TELAS_QUE_NAO_A_CONHECEM = [NA_PREVIA.pedido, '/sobre']
const DE_OUTRA_ORIGEM = 'https://exemplo.org'

test('na prévia, "sair" enviado a uma tela que não o conhece encerra a conta de quem enviou, e só a dela', async ({
  page,
  pedinte,
  pedinteDaPagina,
  cenario,
  abrirOutro,
}) => {
  const { origem } = PREVIA_COM_R2
  const inicio = origem + NA_PREVIA.inicio
  const conta = await cenario.novaConta('editor')
  const outraConta = await cenario.novaConta('administrador')
  const outraPessoa = await abrirOutro({ endereco: cenario.novoEndereco() })
  await entrar(outraPessoa, outraConta, origem)
  const sair = acaoDoBuild(PASTA_DO_SITE, 'sair')
  const falhas: string[] = []
  const contagem = { semSessao: 0, deOutraOrigem: 0, sairam: 0, outraContaAberta: 0 }

  /** Se a sessão deste navegador ainda abre o painel. */
  const aberta = async (aparelho: Page, { email }: Conta) => {
    await aparelho.goto(inicio)
    return aparelho.getByRole('main').getByText(email).isVisible()
  }
  /** Confere quem está dentro: a conta que envia e a outra. */
  const conferir = async (onde: string, esperada: boolean) => {
    if ((await aberta(page, conta)) !== esperada)
      falhas.push(`${onde}: quem enviou ${esperada ? 'perdeu a sessão' : 'não saiu'}`)
    if (await aberta(outraPessoa, outraConta)) contagem.outraContaAberta += 1
    else falhas.push(`${onde}: a OUTRA conta perdeu a sessão`)
  }

  for (const tela of TELAS_QUE_NAO_A_CONHECEM) {
    if (!(await aberta(page, conta))) await entrar(page, conta, origem)
    const chamar = (quem: Pedinte, headers = {}) =>
      chamarAcao(quem, origem + tela, sair, 'com JavaScript', {}, headers)

    const semSessao = await chamar(pedinte)
    if ('set-cookie' in semSessao.headers()) falhas.push(`${tela}, sem sessão: gravou cookie`)
    await conferir(`${tela}, sem sessão`, true)
    contagem.semSessao += 1

    const recusada = await chamar(pedinteDaPagina, { Origin: DE_OUTRA_ORIGEM })
    if (recusada.status() < 400 || 'x-action-redirect' in recusada.headers())
      falhas.push(`${tela}, de outra origem: não foi recusada (HTTP ${recusada.status()})`)
    await conferir(`${tela}, de outra origem`, true)
    contagem.deOutraOrigem += 1

    /* Os cookies ficam como estavam: quem tem de ter encerrado a sessão é o serviço de contas. */
    const cookie = (await page.context().cookies(inicio))
      .map(({ name, value }) => `${name}=${value}`)
      .join('; ')
    const certa = await chamar(pedinte, { cookie })
    const foi = await oQueAconteceu(certa)
    if (foi !== `foi para ${NA_PREVIA.entrada}`) falhas.push(`${tela}, com a sessão: ${foi}`)
    await conferir(`${tela}, com a sessão`, false)
    contagem.sairam += 1
  }
  console.log(
    `"sair" repassado, na prévia: telas ${TELAS_QUE_NAO_A_CONHECEM.length} · sem sessão ` +
      `${contagem.semSessao} · de outra origem ${contagem.deOutraOrigem} · com a sessão ${contagem.sairam} · ` +
      `vezes em que a outra conta foi olhada e continuava aberta ${contagem.outraContaAberta} de 6 · ` +
      `falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(contagem).toEqual({ semSessao: 2, deOutraOrigem: 2, sairam: 2, outraContaAberta: 6 })
})

test('na prévia, "criar" enviado a /sobre: sem sessão e sem Origin não grava, e completo grava uma', async ({
  page,
  pedinte,
  pedinteDaPagina,
  cenario,
}) => {
  const { origem } = PREVIA_COM_R2
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta, origem)
  const criar = (quem: Pedinte, caso: string, headers = {}) =>
    chamarAcao(
      quem,
      `${origem}/sobre`,
      acaoDoBuild(PASTA_DO_SITE, 'criarNoticia'),
      'com JavaScript',
      { ...CAMPOS_DAS_NOTICIAS, titulo: cenario.tituloNovo(caso) },
      headers
    ).then(oQueAconteceu)
  const falhas: string[] = []
  for (const [caso, quem, headers, esperado] of [
    ['sem sessão', pedinte, {}, `foi para ${NA_PREVIA.entrada}`],
    ['com a sessão e sem Origin', pedinteDaPagina, { Origin: undefined }, 'sem-origem'],
  ] as const) {
    const foi = await criar(quem, caso, headers)
    if (foi !== esperado) falhas.push(`${caso}: ${foi}, e não ${esperado}`)
    const gravadas = (await cenario.noticias()).length
    if (gravadas > 0) falhas.push(`${caso}: há ${gravadas} notícia(s) no banco`)
  }
  expect(falhas, falhas.join('\n')).toEqual([])

  /* O que daria um falso 0: com a sessão e a origem, o mesmo pedido chega e grava. */
  expect(await criar(pedinteDaPagina, 'Testemunha'), 'a testemunha não gravou').toBe(
    `foi para ${NA_PREVIA.noticias}`
  )
  const gravadas = await cenario.noticias()
  console.log(
    `"criar" repassado, na prévia: recusadas 2 · gravaram 0 · completa, ${gravadas.length}`
  )
  expect(gravadas).toHaveLength(1)
  expect(gravadas[0]).toMatchObject({ publicado: false, autor_id: conta.id })
})
