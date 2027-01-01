import type { Page } from '@playwright/test'
import { QUE_CAI } from '../../playwright.painel.config'
import {
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO,
} from '../../src/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  CONTEUDO_DAS_NOTICIAS,
  ROTULO_DA_ACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import {
  acoesDoBuild,
  camposDaAcao,
  chamarAcao,
  DAS_INSCRICOES,
  DO_EDITAL,
  DOS_EVENTOS,
  FORMAS_DE_CHAMAR,
  FRASES_DAS_ACOES,
  ENDERECOS_SEM_INTERRUPTOR,
} from '../acoes-do-painel'
import { DO_PAINEL_COMO_IMAGEM, NOMES } from '../dois-enderecos'
import {
  avisoGeral,
  cookiesDaSessao,
  EDITAL,
  entrar,
  ENTRADA,
  esperarAVez,
  esperarOJavaScript,
  esperarSemAcesso,
  EVENTO_NOVO,
  EVENTOS,
  expect,
  lerCookies,
  NA_PREVIA,
  NOTICIA_NOVA,
  NOTICIAS,
  PAINEL,
  PASTA_DO_SITE,
  PUBLICAR_AS_INSCRICOES,
  PUBLICAR_O_EDITAL,
  test,
  type NoticiaNoBanco,
} from './apoio'
import {
  abrirTroca,
  enviarTroca,
  esperarNoCaminho,
  esperarNoPainel,
  PEDIDO,
  soNoBancoLocal,
  TROCA,
} from './apoio-da-recuperacao'
import {
  abrirEmOutraAba,
  avisoCom,
  botaoDaAcao,
  botaoDeSalvar,
  campo,
  esperarALista,
  esperarAviso,
  iconeDe,
  lerCampos,
  linhaDe,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { oEditalComOServicoFora } from './edital-com-o-servico-fora'
import { osEventosComOServicoFora } from './eventos-com-o-servico-fora'
import { aFotoComOServicoFora } from './foto-com-o-servico-fora'
import { abrirIntermediario, type LinhaInventada } from './intermediario'
import { aRenovacaoQueFalha } from './renovacao-que-falha'
import { esperarAssentar } from '../e2e/refluxo'
import { CONTRASTE_MINIMO, cores, dicaSobreOVizinho, JANELAS, Medicao } from './medir-tela'

/*
 * O SERVIÇO DE CONTAS CAI NO MEIO (change recuperar-a-senha, 4.1; spec entrada-no-painel, "O serviço
 * de contas não responde ao sair", "O serviço cai no meio" e "Os outros aparelhos não foram
 * encerrados"). Quem cai é o intermediário do servidor `que-cai`, que é um só: por isso estes testes
 * rodam um de cada vez.
 *
 * O NOME COMEÇA POR "a" PARA ESTE ARQUIVO COMEÇAR ANTES (change imagem-das-noticias, Q15 (a) do gestor, 30/12/2026). Os
 * arquivos entram pela ordem do alfabeto, e este é o mais demorado, porque roda em fila. Quando se chamava
 * servico-fora.painel.ts, entrava no fim, e a suíte inteira esperava por ele com os outros processos parados.
 */
test.describe.configure({ mode: 'default' })
test.use({ baseURL: QUE_CAI.origem })

let servico: Awaited<ReturnType<typeof abrirIntermediario>>
test.beforeAll(async () => {
  servico = await abrirIntermediario()
})
test.afterEach(() => {
  servico.barrar(null)
  servico.calar(null)
  servico.responder(null)
  servico.inventarLista(null)
  servico.inventarEventos(null)
  servico.inventarEdital(null)
})
test.afterAll(() => servico.fechar())

aFotoComOServicoFora(() => servico)
aRenovacaoQueFalha(() => servico)
osEventosComOServicoFora(() => servico)

const sair = { name: TEXTOS_DA_ENTRADA.sair }

for (const javaScriptEnabled of [true, false])
  test(`"Sair" com o serviço fora, ${javaScriptEnabled ? 'com' : 'sem'} JavaScript: sai deste aparelho e avisa dos outros, que continuam abertos`, async ({
    cenario,
    abrirOutro,
  }) => {
    const conta = await cenario.novaConta('editor')
    const este = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
    const outro = await abrirOutro({ endereco: cenario.novoEndereco() })
    await entrar(este, conta)
    await entrar(outro, conta)

    servico.barrar(/ \/auth\//)
    await este.getByRole('button', sair).click()
    await expect(este.getByText(MENSAGENS_DA_RECUPERACAO.saiuMasOutros)).toBeVisible()
    await esperarNoCaminho(este, ENTRADA, 'não chegou à entrada')
    expect(await cookiesDaSessao(este), 'cookies depois de sair').toEqual([])
    expect(servico.barrados(), 'pedidos ao serviço que caíram').toBeGreaterThan(0)

    /* O aviso diz a verdade: o outro continua dentro. E, com o serviço de volta, sair o alcança. */
    servico.barrar(null)
    await outro.goto(PAINEL)
    await expect(outro.getByRole('main').getByText(conta.email)).toBeVisible()
    await entrar(este, conta)
    await este.getByRole('button', sair).click()
    await expect(este).toHaveURL(ENTRADA)
    await esperarSemAcesso(outro, conta)
  })

test('o serviço cai antes de gravar a senha: a tela diz, oferece outro link, e nada muda', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  await abrirTroca(page, await cenario.novoCodigo(conta))
  servico.barrar(/^PUT \/auth\/v1\/user/)
  await enviarTroca(page, cenario.senhaNova())
  await expect(avisoGeral(page)).toContainText(MENSAGENS_DA_RECUPERACAO.trocaIndisponivel)
  await esperarNoCaminho(page, TROCA, 'saiu da tela da troca')
  await expect(page.getByRole('link', { name: TEXTOS_DA_RECUPERACAO.pedirOutro })).toBeVisible()
  expect(await cookiesDaSessao(page), 'cookies depois da falha').toEqual([])
  expect(servico.barrados(), 'pedidos que caíram').toBeGreaterThan(0)
  servico.barrar(null)
  await entrar(page, conta)
})

/* Se o outro aparelho ficou mesmo aberto não se confere: o próprio serviço de contas encerra os outros
   ao mudar a senha, e o aviso só diz que eles podem continuar. */
test('a senha muda, e o fim das outras sessões não se confirma: a pessoa entra, com o aviso', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await abrirTroca(page, await cenario.novoCodigo(conta))
  servico.barrar(/^POST \/auth\/v1\/logout/)
  await enviarTroca(page, cenario.senhaNova())
  await esperarNoPainel(page, conta)
  await expect(page.getByText(MENSAGENS_DA_RECUPERACAO.trocouMasOutros)).toBeVisible()
  expect(servico.barrados(), 'pedidos que caíram').toBeGreaterThan(0)
})

/*
 * CADA AÇÃO PELO ENDEREÇO DO SITE, COM O PAINEL NO AR (change painel-em-subdominio, D3). Mora aqui
 * porque é o intermediário que conta os pedidos ao serviço de contas. A conta, a senha, o código do
 * link e a sessão são de verdade, e o `Origin` é o do próprio nome: se algo deixasse a ação começar,
 * ela aconteceria. Um caso por forma de chamar (change imagem-das-noticias, Q17 (b)), e as dos eventos, as do edital e as
 * das inscrições à parte, para os dois primeiros não crescerem. Uma ação nova cai nos dois primeiros sozinha.
 */
const DO_SEGUNDO_GRUPO = [...DOS_EVENTOS, ...DO_EDITAL, ...DAS_INSCRICOES]
const EM_DOIS_GRUPOS = [
  {
    grupo: '',
    dela: (nome: string) => !DO_SEGUNDO_GRUPO.includes(nome),
    telas: [NOTICIAS, NOTICIA_NOVA],
  },
  {
    grupo: ', as dos eventos, do edital e das inscrições',
    dela: (nome: string) => DO_SEGUNDO_GRUPO.includes(nome),
    telas: [EVENTOS, EVENTO_NOVO, NOTICIA_NOVA, EDITAL, PUBLICAR_O_EDITAL, PUBLICAR_AS_INSCRICOES],
  },
].flatMap((um) => FORMAS_DE_CHAMAR.map((forma) => ({ ...um, forma })))
for (const { grupo, dela, telas, forma } of EM_DOIS_GRUPOS)
  test(`cada ação do painel${grupo}, chamada pelo endereço do site, ${forma}: nenhuma acontece`, async ({
    page,
    pedinte,
    cenario,
  }) => {
    const conta = await cenario.novaConta('administrador')
    await entrar(page, conta)
    const entrou = await cenario.ultimaEntrada(conta)
    const sessao = await page.context().cookies(QUE_CAI.origem + PAINEL)
    const cookie = sessao.map(({ name, value }) => `${name}=${value}`).join('; ')
    const codigo = await cenario.novoCodigo(conta)
    /* Uma notícia de verdade, na versão certa: se "salvar" começasse, ela mudaria. */
    const noticia = await cenario.novaNoticia(conta)
    const evento = await cenario.novoEvento(conta)
    const daEdicao = telas.includes(EVENTOS)
      ? `${EVENTOS}/${evento.id}`
      : `${NOTICIAS}/${noticia.id}`
    const doEvento = { id: evento.id, versao: evento.alterado_em }
    const campos = {
      titulo: cenario.tituloNovo('Pelo endereço do site'),
      id: noticia.id,
      versao: noticia.alterado_em,
      email: conta.email,
      senha: cenario.senhaNova(),
      codigo,
    }
    const contados = [
      cenario.resumos(conta.email).doEmail,
      cenario.resumos(conta.email, cenario.endereco, 'recuperar').doEmail,
      cenario.resumoDaTroca(),
    ]
    const contar = () => Promise.all(contados.map((resumo) => cenario.tentativas(resumo)))
    const antes = await contar()
    const pedidosAntes = servico.recebidos()

    const todas = acoesDoBuild(PASTA_DO_SITE)
    const acoes = todas.filter(({ nome }) => dela(nome))
    expect(acoes.length, 'ações do grupo').toBeGreaterThan(1)
    const nomes = NOMES.site(String(QUE_CAI.porta))
    const enderecos = [
      '/',
      '/sobre',
      ENTRADA,
      PEDIDO,
      TROCA,
      ...telas,
      daEdicao,
      NA_PREVIA.inicio,
      NA_PREVIA.entrada,
      NA_PREVIA.pedido,
      NA_PREVIA.troca,
      ...telas.map((tela) => `/painel${tela}`),
      `/painel${daEdicao}`,
      ...DO_PAINEL_COMO_IMAGEM,
      ...ENDERECOS_SEM_INTERRUPTOR,
    ]
    const falhas: string[] = []
    let chamadas = 0
    const porNome = acoes.flatMap((acao) => enderecos.map((endereco) => ({ acao, endereco })))
    const chamar = async (host: string, { acao, endereco }: (typeof porNome)[number]) => {
      const headers = { host, Origin: `http://${host}`, ...(cookie && { cookie }) }
      const url = QUE_CAI.origemDoSite + endereco
      const dela = camposDaAcao(acao.nome, campos, doEvento)
      const resposta = await chamarAcao(pedinte, url, acao, forma, dela, headers)
      const corpo = await resposta.text()
      const onde = `${acao.nome} em ${host}${endereco}, ${forma}`
      chamadas += 1
      for (const nome of ['set-cookie', 'location', 'x-action-redirect'])
        if (nome in resposta.headers()) falhas.push(`${onde}: trouxe ${nome}`)
      if (
        /"(situacao|erros?|aviso)":/.test(corpo) ||
        FRASES_DAS_ACOES.some((f) => corpo.includes(f))
      )
        falhas.push(`${onde}: a ação respondeu`)
    }
    /* Os nomes ao mesmo tempo, e as chamadas de cada um em fila. */
    await Promise.all(
      nomes.map(async (host) => {
        for (const chamada of porNome) {
          /* Com um defeito, cada chamada demora: dez falhas já dizem qual é. */
          if (falhas.length >= 10) return
          await chamar(host, chamada)
        }
      })
    )
    /* O e-mail do link sai depois da resposta: a folga é para um pedido atrasado ser contado. */
    await new Promise((pronto) => setTimeout(pronto, 1000))
    const pedidos = servico.recebidos() - pedidosAntes
    console.log(
      `ações pelo endereço do site: ações ${acoes.length} · nomes ${nomes.length} · endereços ` +
        `${enderecos.length} · forma ${forma} · chamadas ${chamadas} · pedidos ao ` +
        `serviço de contas ${pedidos} · com efeito ${falhas.length}`
    )
    expect(falhas, falhas.join('\n')).toEqual([])
    expect(pedidos, 'pedidos ao serviço de contas').toBe(0)
    expect(chamadas).toBe(nomes.length * porNome.length)
    expect(await cenario.noticias(), 'as notícias').toEqual([noticia])
    expect(await cenario.eventos(), 'os eventos').toEqual([evento])
    expect(await contar(), 'tentativas contadas').toEqual(antes)
    expect(await cenario.ultimaEntrada(conta), 'a conta entrou').toBe(entrou)
    await page.goto(PAINEL)
    await expect(page.getByRole('main').getByText(conta.email), 'a sessão caiu').toBeVisible()

    /* O que daria um falso 0: pelo endereço do painel, a mesma chamada entra, e se conta. */
    const daEntrada = todas.find(({ nome }) => nome === 'entrar')
    if (!daEntrada) throw new Error('a ação de entrar não está no build')
    const certos = { ...campos, senha: conta.senha }
    const ate = servico.recebidos()
    await esperarAVez()
    const resposta = await chamarAcao(pedinte, QUE_CAI.origem + ENTRADA, daEntrada, forma, certos)
    expect('set-cookie' in resposta.headers(), `a testemunha não entra, ${forma}`).toBe(true)
    expect(servico.recebidos() - ate, `a testemunha não conta, ${forma}`).toBeGreaterThan(0)
  })

/*
 * O BANCO E O SERVIÇO DE CONTAS FORA NAS NOTÍCIAS (change painel-de-noticias, 4.1), e a lista em cada
 * estado, medida (4.2): aqui as linhas vêm do intermediário, e são sempre as mesmas.
 */
const { indisponivel, acoes: acoesDaLista } = CONTEUDO_DAS_NOTICIAS.estadosDaLista
const ESCREVER = /^(POST|PATCH) \/rest\/v1\/noticias/
/** Escritas aqui, e não lidas do site: com a frase de antes, o teste fica vermelho (Q5 (a) da publicar-noticias). */
const SEM_CONFIRMACAO_AO_EDITAR =
  'Não recebemos a confirmação. A mudança pode ter sido salva: abra a versão salva antes de tentar de novo.'
const NA_SEGUNDA_TENTATIVA =
  'Esta notícia mudou depois que você a abriu, e este envio não foi gravado. Se você já tinha tentado salvar, a mudança pode ser a sua.'
/** Na lista, depois de uma das quatro ações (D9). */
const SEM_CONFIRMACAO_NA_LISTA =
  'Não recebemos a confirmação. Confira a situação da notícia antes de tentar de novo.'
const MUDOU_ANTES =
  'Esta notícia mudou depois que você a abriu, e este pedido não fez nada. Confira a situação dela antes de tentar de novo.'
/** O banco inteiro fora: nem grava, nem se lê. */
const TUDO = /^(GET|POST|PATCH) \/rest\/v1\/noticias/
const tentarDeNovo = { name: acoesDaLista.tentarDeNovo }

for (const javaScriptEnabled of [true, false])
  test(`o banco fora ao salvar, ${javaScriptEnabled ? 'com' : 'sem'} JavaScript: o aviso, o que foi digitado fica, e com ele de volta salva`, async ({
    cenario,
    abrirOutro,
  }) => {
    const conta = await cenario.novaConta('editor')
    const noticia = await cenario.novaNoticia(conta)
    const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
    await entrar(page, conta)
    let caidos = 0
    let telas = 0
    /* Ao criar, ninguém sabe se o banco gravou antes de cair: a frase manda olhar a lista. Na edição
       também não se sabe, e ela manda abrir a versão salva (publicar-noticias, Q5). Uma
       vez só a gravação cai, e na outra, a leitura também: sem JavaScript, a página roda de novo depois do
       envio e lê a notícia, e o texto não pode ir embora com essa leitura. */
    for (const [tela, fora, aviso, titulo] of [
      [NOTICIA_NOVA, TUDO, 'sem-confirmacao', 'Criada'],
      [`${NOTICIAS}/${noticia.id}`, ESCREVER, 'indisponivel', 'Mudada'],
      [`${NOTICIAS}/${noticia.id}`, TUDO, 'indisponivel', 'Mudada de novo'],
    ] as const) {
      await page.goto(tela)
      const digitado = seisCampos(cenario.tituloNovo(titulo))
      await preencher(page, digitado, javaScriptEnabled)
      const antes = await cenario.noticias()
      servico.barrar(fora)
      await botaoDeSalvar(page).click()
      await esperarAviso(page, aviso)
      if (aviso === 'indisponivel') {
        await expect(avisoCom(page, SEM_CONFIRMACAO_AO_EDITAR)).toBeVisible()
        await expect(
          page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
        ).toBeVisible()
      }
      expect(await lerCampos(page), `o que foi digitado em ${tela}`).toEqual(digitado)
      /* Sem JavaScript, a leitura da edição tem de ter caído também: senão, nada disso foi provado. */
      const leituraCai = fora === TUDO && tela !== NOTICIA_NOVA && !javaScriptEnabled
      expect(servico.barrados(), 'pedidos ao banco que caíram').toBeGreaterThan(leituraCai ? 1 : 0)
      caidos += servico.barrados()
      telas += 1
      expect(await cenario.noticias(), 'gravou com o banco fora').toEqual(antes)

      servico.barrar(null)
      await botaoDeSalvar(page).click()
      await esperarALista(page)
      await expect(linhaDe(page, digitado.titulo)).toHaveCount(1)
    }
    console.log(
      `banco fora ao salvar: envios ${telas} · pedidos que caíram ${caidos} · textos perdidos 0`
    )
    expect(telas).toBe(3)
  })

test('o banco grava e não responde a tempo, ao criar: a tela manda olhar a lista, onde a notícia está', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  await page.goto(NOTICIA_NOVA)
  const digitado = seisCampos(cenario.tituloNovo('Sem resposta'))
  await preencher(page, digitado)
  servico.calar(ESCREVER)
  await botaoDeSalvar(page).click()
  await expect(
    avisoCom(page, 'Olhe a lista antes de tentar de novo'),
    'o aviso de quando o tempo acaba'
  ).toBeVisible({ timeout: 15_000 })
  expect(await lerCampos(page), 'o que foi digitado').toEqual(digitado)
  expect(servico.barrados(), 'pedidos sem resposta').toBe(1)
  servico.calar(null)
  expect(await cenario.noticias(), 'gravadas').toHaveLength(1)
  await page.goto(NOTICIAS)
  await expect(linhaDe(page, digitado.titulo)).toHaveCount(1)
})

/*
 * O BANCO GRAVA E NÃO RESPONDE, E A PESSOA TENTA DE NOVO (change publicar-noticias, 4.1; spec
 * painel-de-noticias, "A segunda tentativa da mesma pessoa" e "O banco grava e não responde"). O aviso da
 * segunda não pode acusar outra pessoa: quem mudou foi ela mesma.
 */
const DAS_QUATRO = [
  ['publicar', { publicado: false, arquivado: false }, { publicado: true, arquivado: false }],
  ['tirar-do-ar', { publicado: true, arquivado: false }, { publicado: false, arquivado: false }],
  ['arquivar', { publicado: false, arquivado: false }, { publicado: false, arquivado: true }],
  ['restaurar', { publicado: false, arquivado: true }, { publicado: false, arquivado: false }],
] as const
/** O botão da ação, na tela dela. */
const abrirAAcao = async (
  page: Page,
  acao: (typeof DAS_QUATRO)[number][0],
  { id, titulo }: NoticiaNoBanco,
  comJavaScript: boolean
) => {
  await page.goto(acao === 'restaurar' ? NOTICIAS : `${NOTICIAS}/${id}/${acao}`)
  const botao = acao === 'restaurar' ? iconeDe(page, acao, titulo) : botaoDaAcao(page, acao)
  if (comJavaScript) await esperarOJavaScript(botao)
  return botao
}

for (const javaScriptEnabled of [true, false]) {
  const como = `${javaScriptEnabled ? 'com' : 'sem'} JavaScript`

  test(`o banco grava a edição e não responde, ${como}: a tela diz que pode ter sido salva, e a segunda tentativa não grava nem acusa ninguém`, async ({
    cenario,
    abrirOutro,
  }) => {
    test.slow()
    const conta = await cenario.novaConta('editor')
    const noticia = await cenario.novaNoticia(conta)
    const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
    await entrar(page, conta)
    await page.goto(`${NOTICIAS}/${noticia.id}`)
    const digitado = seisCampos(cenario.tituloNovo('Gravada sem resposta'))
    await preencher(page, digitado, javaScriptEnabled)
    servico.calar(ESCREVER)
    await botaoDeSalvar(page).click()
    await expect(avisoCom(page, SEM_CONFIRMACAO_AO_EDITAR)).toBeVisible({ timeout: 15_000 })
    expect(servico.barrados(), 'pedidos sem resposta').toBe(1)
    expect(await lerCampos(page), 'o que foi digitado').toEqual(digitado)
    servico.calar(null)
    const gravada = await cenario.noticias()
    expect(gravada[0], 'a edição não foi gravada').toMatchObject({ titulo: digitado.titulo })

    await botaoDeSalvar(page).click()
    await expect(avisoCom(page, NA_SEGUNDA_TENTATIVA)).toBeVisible()
    await expect(page.getByText(/outra pessoa/)).toHaveCount(0)
    expect(await cenario.noticias(), 'a segunda tentativa gravou').toEqual(gravada)
    const aSalva = await abrirEmOutraAba(
      page,
      page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
    )
    await expect(campo(aSalva, 'titulo')).toHaveValue(digitado.titulo)
    expect(await lerCampos(page), 'o digitado, depois de abrir a salva').toEqual(digitado)
  })

  soNoBancoLocal(
    `o banco faz a mudança e não responde, nas quatro ações, ${como}: a lista diz que não houve confirmação, e a segunda tentativa não muda nada (só no banco local)`,
    async ({ cenario, abrirOutro }) => {
      test.slow()
      const conta = await cenario.novaConta('editor')
      const primeira = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
      await entrar(primeira, conta)
      /* As quatro ao mesmo tempo, cada uma na sua aba: a espera do banco, de 5 segundos, é uma só. */
      const prontas = []
      for (const [acao, parte, fica] of DAS_QUATRO) {
        const noticia = await cenario.novaNoticia(conta, parte)
        /* A outra aba, aberta antes: é de onde vem a segunda tentativa. */
        const [page, deAntes] = [
          await primeira.context().newPage(),
          await primeira.context().newPage(),
        ]
        const outraVez = await abrirAAcao(deAntes, acao, noticia, javaScriptEnabled)
        const botao = await abrirAAcao(page, acao, noticia, javaScriptEnabled)
        prontas.push({ acao, fica, noticia, page, deAntes, outraVez, botao })
      }
      servico.calar(ESCREVER)
      await Promise.all(
        prontas.map(async ({ acao, page, botao }) => {
          await botao.click()
          await expect(avisoCom(page, SEM_CONFIRMACAO_NA_LISTA), acao).toBeVisible({
            timeout: 15_000,
          })
          await esperarALista(page)
        })
      )
      expect(servico.barrados(), 'pedidos sem resposta').toBe(4)
      servico.calar(null)

      let provadas = 0
      for (const { acao, fica, noticia, deAntes, outraVez } of prontas) {
        const linha = async () =>
          (await cenario.noticias()).find(({ id }) => id === noticia.id) ?? noticia
        const depois = await linha()
        expect(depois, `${acao}: o banco não mudou`).toMatchObject(fica)
        expect(depois.alterado_em, `${acao}: a versão`).not.toBe(noticia.alterado_em)

        await outraVez.click()
        await expect(avisoCom(deAntes, MUDOU_ANTES), `${acao}, outra vez`).toBeVisible()
        await expect(deAntes.getByText(/outra pessoa/)).toHaveCount(0)
        expect(await linha(), `${acao}: a segunda tentativa mudou`).toEqual(depois)
        provadas += 1
      }
      console.log(`grava e não responde, ${como}: ações ${provadas} · segundas que mudaram 0`)
      expect(provadas).toBe(4)
    }
  )

  soNoBancoLocal(
    `o banco fora nas quatro ações, ${como}: a lista diz que não houve confirmação, nada muda, e com ele de volta a ação acontece (só no banco local)`,
    async ({ cenario, abrirOutro }) => {
      test.slow()
      const conta = await cenario.novaConta('editor')
      const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
      await entrar(page, conta)
      let provadas = 0
      for (const [acao, parte, fica] of DAS_QUATRO) {
        const noticia = await cenario.novaNoticia(conta, parte)
        for (const fora of [ESCREVER, TUDO]) {
          const botao = await abrirAAcao(page, acao, noticia, javaScriptEnabled)
          const antes = await cenario.noticias()
          servico.barrar(fora)
          await botao.click()
          await expect(avisoCom(page, SEM_CONFIRMACAO_NA_LISTA), acao).toBeVisible()
          /* Com a leitura fora também, a lista diz que não carregou, e nunca que está vazia. */
          await expect(page.getByRole('heading', { name: indisponivel.titulo })).toHaveCount(
            fora === TUDO ? 1 : 0
          )
          await expect(page.getByText(TEXTOS_DA_LISTA.vazia)).toHaveCount(0)
          expect(servico.barrados(), `${acao}: pedidos que caíram`).toBeGreaterThan(0)
          servico.barrar(null)
          expect(await cenario.noticias(), `${acao}: mudou com o banco fora`).toEqual(antes)
          provadas += 1
        }
        await (await abrirAAcao(page, acao, noticia, javaScriptEnabled)).click()
        await esperarALista(page)
        await expect
          .poll(async () => (await cenario.noticias()).find(({ id }) => id === noticia.id))
          .toMatchObject(fica)
      }
      console.log(`banco fora, ${como}: ações 4 · envios ${provadas} · mudaram 0`)
      expect(provadas).toBe(8)
    }
  )
}

soNoBancoLocal(
  'sem internet, na lista e na confirmação: o aviso, a tela continua, e com ela de volta a ação acontece (só no banco local)',
  async ({ page, cenario }) => {
    test.slow()
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    let provadas = 0
    for (const [acao, parte, fica] of DAS_QUATRO) {
      const noticia = await cenario.novaNoticia(conta, parte)
      const botao = await abrirAAcao(page, acao, noticia, true)
      const tela = page.url()
      const antes = await cenario.noticias()
      await page.context().setOffline(true)
      await botao.click()
      const aviso = avisoCom(page, SEM_CONFIRMACAO_NA_LISTA)
      await expect(aviso, acao).toBeVisible()
      await expect(aviso, `${acao}: o aviso fora da janela`).toBeInViewport()
      expect(page.url(), `${acao}: saiu da tela`).toBe(tela)
      await expect(botao).toBeVisible()
      await page.context().setOffline(false)
      expect(await cenario.noticias(), `${acao}: mudou sem internet`).toEqual(antes)
      await botao.click()
      await esperarALista(page)
      await expect(aviso, `${acao}: o aviso antigo`).toHaveCount(0)
      await expect
        .poll(async () => (await cenario.noticias()).find(({ id }) => id === noticia.id))
        .toMatchObject(fica)
      provadas += 1
    }
    console.log(`sem internet: ações ${provadas} · mudaram 0 · com ela de volta, ${provadas}`)
    expect(provadas).toBe(4)
  }
)

test('o banco fora com uma busca: a tela diz, nunca que nada foi encontrado, e "Tentar de novo" mantém a busca', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  const outra = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  /* O fim do título, que só esta tem. */
  const busca = noticia.titulo.slice(-24)
  servico.barrar(/^GET \/rest\/v1\/noticias/)
  await page.goto(`${NOTICIAS}?busca=${encodeURIComponent(busca)}&situacao=rascunho`)
  await expect(page.getByRole('heading', { name: indisponivel.titulo })).toBeVisible()
  await expect(page.getByText(TEXTOS_DA_BUSCA.semResultado.titulo)).toHaveCount(0)
  await expect(page.getByText(TEXTOS_DA_LISTA.vazia)).toHaveCount(0)
  await expect(page.getByText(/(item|itens) (nesta seção|encontrados?)/)).toHaveCount(0)
  servico.barrar(null)
  await page.getByRole('link', tentarDeNovo).click()
  await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(1))).toBeVisible()
  await expect(linhaDe(page, noticia.titulo)).toHaveCount(1)
  await expect(linhaDe(page, outra.titulo)).toHaveCount(0)
  await expect(page.getByLabel(TEXTOS_DA_BUSCA.rotulo)).toHaveValue(busca)
})

/* Change painel-de-eventos, D7 e D10: com JavaScript, a tela não sai do formulário, e a sessão fica. */
test('o serviço de contas fora ao salvar, com JavaScript: nada se grava, o texto e a sessão ficam, e com ele de volta salva', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  for (const tela of [NOTICIA_NOVA, `${NOTICIAS}/${noticia.id}`]) {
    await page.goto(tela)
    const digitado = seisCampos(cenario.tituloNovo('Contas fora'))
    await preencher(page, digitado)
    const antes = await cenario.noticias()
    const sessao = await lerCookies(page, QUE_CAI.origem)
    expect(sessao.length, 'cookies da sessão antes').toBeGreaterThan(0)
    servico.barrar(/ \/auth\//)
    await botaoDeSalvar(page).click()
    await esperarAviso(page, 'sem-conta')
    /* Uma pergunta só, a da ação: a página não foi montada de novo, e a guarda dela não rodou. */
    expect(servico.barrados(), 'pedidos ao serviço que caíram').toBe(1)
    expect(new URL(page.url()).pathname).toBe(tela)
    expect(await lerCampos(page), `o que foi digitado em ${tela}`).toEqual(digitado)
    expect(await lerCookies(page, QUE_CAI.origem), 'a sessão mudou').toEqual(sessao)
    expect(await cenario.noticias(), `gravou em ${tela}`).toEqual(antes)

    servico.barrar(null)
    await botaoDeSalvar(page).click()
    await esperarALista(page)
    await expect(linhaDe(page, digitado.titulo)).toHaveCount(1)
  }
})

/* A guarda não confirma a sessão, e leva à entrada: o que foi digitado se perde. É o limite declarado. */
test('o serviço de contas fora ao salvar, sem JavaScript: nada se grava, e a tela é a de entrada', async ({
  abrirOutro,
  cenario,
}) => {
  const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled: false })
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  for (const tela of [NOTICIA_NOVA, `${NOTICIAS}/${noticia.id}`]) {
    await page.goto(tela)
    await preencher(page, seisCampos(cenario.tituloNovo('Contas fora')), false)
    servico.barrar(/ \/auth\//)
    await botaoDeSalvar(page).click()
    await esperarNoCaminho(page, ENTRADA, 'não chegou à entrada')
    expect(servico.barrados(), 'pedidos ao serviço que caíram').toBeGreaterThan(0)
    expect(await cenario.noticias(), `gravou em ${tela}`).toEqual([noticia])
    servico.barrar(null)
    await entrar(page, conta)
  }
})

test('o banco fora ao abrir a lista e a edição: a tela diz, nunca que não há notícias, e "Tentar de novo" traz', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const noticia = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  for (const tela of [NOTICIAS, `${NOTICIAS}/${noticia.id}`]) {
    servico.barrar(/^GET \/rest\/v1\/noticias/)
    await page.goto(tela)
    await expect(page.getByRole('heading', { name: indisponivel.titulo })).toBeVisible()
    await expect(page.getByText(TEXTOS_DA_LISTA.vazia)).toHaveCount(0)
    await expect(page.getByText(/(item|itens) nesta seção/)).toHaveCount(0)
    expect(servico.barrados(), 'pedidos que caíram').toBeGreaterThan(0)
    servico.barrar(null)
    await page.getByRole('link', tentarDeNovo).click()
    await expect(page.getByText(indisponivel.titulo)).toHaveCount(0)
  }
  await expect(campo(page, 'titulo')).toHaveValue(noticia.titulo)
})

const PALAVRA = 'anticonstitucionalissimamente'
const linhaInventada = (i: number, resto: Partial<LinhaInventada> = {}): LinhaInventada => ({
  id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
  titulo: `[EXEMPLO] Roda de conversa ${i}`,
  categoria: i % 2 ? 'liga' : 'paliativos',
  fonte: null,
  link_externo: null,
  publicado: false,
  arquivado: false,
  alterado_em: '2026-12-01T12:00:00+00:00',
  ...resto,
})
const EM_CADA_SITUACAO = [
  linhaInventada(1, { fonte: 'Comunicação da UnB', link_externo: 'https://exemplo.org.br' }),
  linhaInventada(2, {
    titulo: `[EXEMPLO] ${`${PALAVRA} no título, `.repeat(5)}`.slice(0, 200),
    fonte: `Setor com o nome comprido, ${PALAVRA} `.repeat(3).slice(0, 120),
    publicado: true,
  }),
  linhaInventada(3, { arquivado: true, link_externo: 'https://exemplo.org.br' }),
]

test('a lista medida nas nove janelas: com as três situações e o aviso, vazia, sem resultado e fora do ar', async ({
  page,
  cenario,
}) => {
  test.slow()
  const medicao = new Medicao(page, 'lista')
  await entrar(page, await cenario.novaConta('editor'))
  const nasJanelas = async (estado: string) => {
    for (const janela of JANELAS) {
      await page.setViewportSize(janela)
      await medicao.tela(`${estado} em ${janela.width}`)
    }
    await medicao.foco(estado)
  }

  servico.inventarLista(EM_CADA_SITUACAO)
  await page.goto(`${NOTICIAS}?aviso=rascunho-salvo`)
  await expect(avisoCom(page, AVISOS_DA_LISTA['rascunho-salvo'])).toBeVisible()
  await expect(page.getByText(TEXTOS_DA_LISTA.quantas(3))).toBeVisible()
  for (const rotulo of Object.values(ROTULO_DA_SITUACAO))
    await expect(page.getByRole('cell', { name: rotulo, exact: true })).toHaveCount(1)
  await nasJanelas('três situações, com o aviso')

  /* Cada ícone das três linhas: dois ou três por linha, com a dica embaixo (publicar-noticias, D8). */
  const { editar, abrir } = TEXTOS_DA_LISTA
  const { publicar, arquivar, restaurar } = ROTULO_DA_ACAO
  const daLinha = [
    [editar, publicar, arquivar],
    [editar, ROTULO_DA_ACAO['tirar-do-ar'], arquivar],
    [abrir, restaurar],
  ]
  const icones = daLinha.flatMap((rotulos, i) =>
    rotulos.map((rotulo) => ({
      nome: `${rotulo}, linha ${i + 1}`,
      icone: page.getByLabel(`${rotulo}: ${EM_CADA_SITUACAO[i]!.titulo.trim()}`, { exact: true }),
    }))
  )
  for (const [i, rotulos] of daLinha.entries())
    await expect(
      page
        .getByRole('row')
        .nth(i + 1)
        .locator('a, button'),
      `os ícones da linha ${i + 1}`
    ).toHaveCount(rotulos.length)

  /* A dica, com o foco do teclado, em cada janela: à vista, inteira, sem encostar em texto nem em ícone. */
  let dicas = 0
  let textos = 0
  let vizinhos = 0
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    for (const { nome, icone } of icones) {
      await icone.focus()
      await page.keyboard.press('Shift+Tab')
      await page.keyboard.press('Tab')
      await expect(icone).toBeFocused()
      const onde = `a dica de ${nome}, em ${janela.width}`
      await esperarAssentar(page)
      const { visivel, cabe, inteira, lidos, controles, cobertos } = await dicaSobreOVizinho(icone)
      expect(visivel, `${onde}: não aparece`).toBe(true)
      expect(cabe, `${onde}: passa da janela`).toBe(true)
      expect(cobertos, `${onde}: cobre o vizinho`).toEqual([])
      expect(inteira, `${onde}: algo a corta ou a cobre`).toBe(true)
      expect(lidos, onde).toBeGreaterThan(10)
      expect(controles, onde).toBeGreaterThan(10)
      dicas += 1
      textos += lidos
      vizinhos += controles
    }
  }
  console.log(
    `dica: ${dicas} medidas · textos comparados ${textos} · controles comparados ${vizinhos} · cobertos 0`
  )
  expect(dicas).toBe(8 * JANELAS.length)

  /* As cores de cada ícone, na tabela e no cartão, em quatro estados, e as da dica. */
  let lidas = 0
  let menor = Infinity
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const { nome, icone } of icones) {
      const vistas: string[] = []
      const ler = async (estado: string, alvo: typeof icone) => {
        await esperarAssentar(page)
        const { cor, superficie, contraste } = await cores(alvo)
        vistas.push(`${estado} ${cor} sobre ${superficie} ${contraste.toFixed(2)}:1`)
        expect(contraste, `${nome}, ${estado}, ${width} px`).toBeGreaterThanOrEqual(
          CONTRASTE_MINIMO
        )
        lidas += 1
        menor = Math.min(menor, contraste)
      }
      const desenho = icone.locator('svg')
      await page.mouse.move(0, 0)
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      await ler('em repouso', desenho)
      await icone.focus()
      await page.keyboard.press('Shift+Tab')
      await page.keyboard.press('Tab')
      expect(await icone.evaluate((e) => e.matches(':focus-visible')), nome).toBe(true)
      await ler('com foco', desenho)
      await icone.hover()
      await ler('com o ponteiro', desenho)
      await ler('dica', icone.locator('xpath=following-sibling::span[1]/span'))
      /* Aperta, lê e solta fora do ícone, para o toque não acontecer. */
      await page.mouse.down()
      expect(await icone.evaluate((e) => e.matches(':active')), nome).toBe(true)
      await ler('pressionado', desenho)
      await page.mouse.move(0, 0)
      await page.mouse.up()
      console.log(`${nome}, ${width} px: ${vistas.join(' · ')}`)
    }
  }
  console.log(`cores dos ícones: ${lidas} lidas · a menor ${menor.toFixed(2)}:1`)
  expect(lidas).toBe(2 * 8 * 5)

  servico.inventarLista([])
  await page.goto(NOTICIAS)
  await expect(page.getByRole('heading', { name: TEXTOS_DA_LISTA.vazia })).toBeVisible()
  await expect(page.getByRole('link', { name: TEXTOS_DA_LISTA.nova })).toBeVisible()
  await expect(page.getByRole('search'), 'a busca, sem ter o que buscar').toHaveCount(0)
  await nasJanelas('vazia')

  await page.goto(`${NOTICIAS}?busca=nada&situacao=rascunho`)
  await expect(
    page.getByRole('heading', { name: TEXTOS_DA_BUSCA.semResultado.titulo })
  ).toBeVisible()
  await expect(page.getByText(TEXTOS_DA_LISTA.vazia)).toHaveCount(0)
  await nasJanelas('sem resultado')

  servico.inventarLista(null)
  servico.barrar(/^GET \/rest\/v1\/noticias/)
  await page.goto(NOTICIAS)
  await expect(page.getByRole('link', tentarDeNovo)).toBeVisible()
  await nasJanelas('fora do ar')

  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(4 * JANELAS.length)
})

test('a edição sem confirmação do banco, medida nas nove janelas', async ({ page, cenario }) => {
  test.slow()
  const medicao = new Medicao(page, 'edição sem confirmação')
  const conta = await cenario.novaConta('editor')
  const { id } = await cenario.novaNoticia(conta)
  await entrar(page, conta)
  await page.goto(`${NOTICIAS}/${id}`)
  await preencher(page, { titulo: cenario.tituloNovo('Sem confirmação') })
  servico.barrar(ESCREVER)
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'indisponivel')
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`em ${janela.width}`)
  }
  await medicao.foco('na última')
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(JANELAS.length)
})

test('mais de cem notícias: a lista mostra as cem mais novas e diz quantas existem, em 390 e 1280', async ({
  page,
  cenario,
}) => {
  const medicao = new Medicao(page, 'lista com cem')
  await entrar(page, await cenario.novaConta('editor'))
  servico.inventarLista(
    Array.from({ length: 100 }, (_, i) => linhaInventada(i + 1)),
    1234
  )
  await page.goto(NOTICIAS)
  await expect(
    page.getByText(`${TEXTOS_DA_LISTA.quantas(1234)} · ${TEXTOS_DA_LISTA.soAsMaisNovas}`)
  ).toBeVisible()
  await expect(page.getByRole('row')).toHaveCount(101)
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await medicao.tela(`em ${width}`)
  }
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(2)
})

/* No fim: ele espera a vez de quem está mexendo na linha do edital, que a esta altura já acabou. */
oEditalComOServicoFora(() => servico)
