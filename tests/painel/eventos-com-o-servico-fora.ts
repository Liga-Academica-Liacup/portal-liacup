/*
 * OS EVENTOS COM O BANCO OU O SERVIÇO DE CONTAS FORA (changes painel-de-eventos, 4.1, D7, e publicar-eventos, 4.1: as
 * quatro que mudam a situação e "Revisar e publicar"), e a lista em cada estado, medida (4.2): aqui as linhas vêm do intermediário, e são sempre as mesmas. Não é um arquivo de teste: quem registra
 * estes casos é a-servico-fora.painel.ts, porque o intermediário é um só.
 */
import type { Page } from '@playwright/test'
import { QUE_CAI } from '../../playwright.painel.config'
import {
  AVISOS_DA_LISTA,
  FORA_DO_AR,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/eventos/conteudo'
import { esperarAssentar } from '../e2e/refluxo'
import type { AcaoDaSituacao } from '../../src/lib/utils/acoes-da-situacao'
import {
  entrar,
  ENTRADA,
  esperarOJavaScript,
  EVENTO_NOVO,
  EVENTOS,
  expect,
  lerCookies,
  test,
  type EventoNoBanco,
} from './apoio'
import { esperarNoCaminho, soNoBancoLocal } from './apoio-da-recuperacao'
import {
  abrirEmOutraAba,
  avisoCom,
  botaoDaAcao,
  botaoDeSalvar,
  linhaDe,
} from './apoio-das-noticias'
import {
  campo,
  esperarALista,
  esperarAviso,
  FINS_POR_FORA,
  caixaDoFim,
  descricaoDe,
  iconeDoEvento,
  lerCampos,
  noBanco,
  noveCampos,
  preencher,
} from './apoio-dos-eventos'
import type { abrirIntermediario, EventoInventado } from './intermediario'
import { CONTRASTE_MINIMO, cores, dicaSobreOVizinho, JANELAS, Medicao } from './medir-tela'
import { MARCAS } from './pedidos-diretos'

type Servico = Awaited<ReturnType<typeof abrirIntermediario>>

const ESCREVER = /^(POST|PATCH) \/rest\/v1\/eventos/
const LER = /^GET \/rest\/v1\/eventos/
const TUDO = /^(GET|POST|PATCH) \/rest\/v1\/eventos/
const CONTAS = / \/auth\//
/** Escritas aqui, e não lidas do site. */
const SEM_CONFIRMACAO_AO_CRIAR =
  'Não recebemos a confirmação. Olhe a lista antes de tentar de novo: o evento pode ter sido salvo.'
const SEM_CONFIRMACAO_AO_EDITAR =
  'Não recebemos a confirmação. A mudança pode ter sido salva: abra a versão salva antes de tentar de novo.'
const NA_SEGUNDA_TENTATIVA =
  'Este evento mudou depois que você o abriu, e este envio não foi gravado. Se você já tinha tentado salvar, a mudança pode ser a sua.'

/** Na lista, depois de uma das quatro ações (publicar-eventos, D9). */
const SEM_CONFIRMACAO_NA_LISTA =
  'Não recebemos a confirmação. Confira a situação do evento antes de tentar de novo.'
const MUDOU_ANTES =
  'Este evento mudou depois que você o abriu, e este pedido não fez nada. Confira a situação dele antes de tentar de novo.'

const DAS_QUATRO: readonly [
  acao: AcaoDaSituacao,
  parte: keyof typeof MARCAS,
  fica: keyof typeof MARCAS,
][] = [
  ['publicar', 'rascunho', 'publicada'],
  ['tirar-do-ar', 'publicada', 'rascunho'],
  ['arquivar', 'rascunho', 'arquivada'],
  ['restaurar', 'arquivada', 'rascunho'],
]
/** O botão do passo, na tela dele. */
const abrirOPasso = async (
  page: Page,
  acao: AcaoDaSituacao,
  { id, titulo }: EventoNoBanco,
  comJavaScript: boolean
) => {
  await page.goto(acao === 'restaurar' ? EVENTOS : `${EVENTOS}/${id}/${acao}`)
  const botao = acao === 'restaurar' ? iconeDoEvento(page, acao, titulo) : botaoDaAcao(page, acao)
  if (comJavaScript) await esperarOJavaScript(botao)
  return botao
}
const botaoDeRevisar = (page: Page) =>
  page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar })

const inventado = (i: number, resto: Partial<EventoInventado> = {}): EventoInventado => ({
  id: `00000000-0000-4000-9000-${String(i).padStart(12, '0')}`,
  titulo: '[EXEMPLO] Roda de conversa',
  data_evento: `2031-08-${String((i % 28) + 1).padStart(2, '0')}T22:00:00+00:00`,
  local: 'Auditório 3',
  publicado: false,
  arquivado: false,
  alterado_em: '2026-12-01T12:00:00+00:00',
  ...resto,
})
const PALAVRA = 'anticonstitucionalissimamente'
const EM_CADA_SITUACAO = [
  inventado(1),
  inventado(2, {
    titulo: `[EXEMPLO] ${`${PALAVRA} no título, `.repeat(5)}`.slice(0, 200).trim(),
    local: `Lugar com o nome comprido, ${PALAVRA} `.repeat(3).trim(),
    publicado: true,
  }),
  inventado(3, { arquivado: true, local: null, data_evento: '2020-01-10T03:00:00+00:00' }),
]

export function osEventosComOServicoFora(pegar: () => Servico) {
  for (const javaScriptEnabled of [true, false]) {
    const como = `${javaScriptEnabled ? 'com' : 'sem'} JavaScript`

    test(`eventos, o banco fora ao salvar, ${como}: o aviso, o que foi digitado fica, e com ele de volta salva`, async ({
      cenario,
      abrirOutro,
    }) => {
      const servico = pegar()
      const conta = await cenario.novaConta('editor')
      const evento = await cenario.novoEvento(conta)
      const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
      await entrar(page, conta)
      let telas = 0
      let caidos = 0
      /* Na edição, a leitura do fim gravado vem antes da gravação: com a leitura fora, nada foi gravado, e com só a
         gravação fora não se sabe. O aviso é o mesmo. */
      for (const [tela, fora, frase] of [
        [EVENTO_NOVO, ESCREVER, SEM_CONFIRMACAO_AO_CRIAR],
        [`${EVENTOS}/${evento.id}`, ESCREVER, SEM_CONFIRMACAO_AO_EDITAR],
        [`${EVENTOS}/${evento.id}`, TUDO, SEM_CONFIRMACAO_AO_EDITAR],
      ] as const) {
        await page.goto(tela)
        const digitado = noveCampos(cenario.tituloNovo('Banco fora'))
        await preencher(page, digitado, javaScriptEnabled)
        const antes = await cenario.eventos()
        servico.barrar(fora)
        await botaoDeSalvar(page).click()
        await expect(avisoCom(page, frase)).toBeVisible()
        expect(await lerCampos(page), `o que foi digitado em ${tela}`).toEqual(digitado)
        expect(servico.barrados(), 'pedidos ao banco que caíram').toBeGreaterThan(0)
        caidos += servico.barrados()
        expect(await cenario.eventos(), 'gravou com o banco fora').toEqual(antes)
        servico.barrar(null)
        await botaoDeSalvar(page).click()
        await esperarALista(page)
        await expect(linhaDe(page, digitado.titulo)).toHaveCount(1)
        telas += 1
      }
      console.log(
        `eventos, banco fora ao salvar, ${como}: envios ${telas} · pedidos que caíram ${caidos} · textos perdidos 0`
      )
      expect(telas).toBe(3)
    })

    /* Sem JavaScript, a página se monta de novo, e com o banco fora não sabe que há um fim gravado: quem lembra é o envio. */
    test(`eventos, "Apagar o fim gravado" marcada e o banco fora já na leitura, ${como}: a caixa volta marcada, nada se grava, e o segundo "Salvar" apaga`, async ({
      cenario,
      abrirOutro,
    }) => {
      const servico = pegar()
      const conta = await cenario.novaConta('editor')
      const evento = await cenario.novoEvento(conta, FINS_POR_FORA['em outro dia'].linha)
      const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
      await entrar(page, conta)
      await page.goto(`${EVENTOS}/${evento.id}`)
      const digitado = { ...noveCampos(cenario.tituloNovo('Apagar o fim')), fim: '' }
      await preencher(page, digitado, javaScriptEnabled)
      await caixaDoFim(page).check()
      servico.barrar(TUDO)
      await botaoDeSalvar(page).click()
      await expect(avisoCom(page, SEM_CONFIRMACAO_AO_EDITAR)).toBeVisible()
      const caidos = servico.barrados()
      expect(caidos, 'pedidos ao banco que caíram').toBeGreaterThan(0)
      await expect(caixaDoFim(page), 'a escolha de apagar').toBeChecked()
      expect(await lerCampos(page), 'o que foi digitado').toEqual(digitado)
      expect(await cenario.eventos(), 'gravou com o banco fora').toEqual([evento])

      servico.barrar(null)
      await botaoDeSalvar(page).click()
      await esperarALista(page)
      const [salvo] = await cenario.eventos()
      expect(salvo).toMatchObject({ ...noBanco(digitado), data_fim: null })
      console.log(
        `eventos, apagar o fim com o banco fora, ${como}: pedidos que caíram ${caidos} · escolhas perdidas 0 · apagados na segunda 1`
      )
    })

    test(`eventos, o banco grava e não responde, ao criar e ao editar, ${como}: a tela diz, e a segunda tentativa da edição não grava nem acusa ninguém`, async ({
      cenario,
      abrirOutro,
    }) => {
      test.slow()
      const servico = pegar()
      const conta = await cenario.novaConta('editor')
      const evento = await cenario.novoEvento(conta)
      const editando = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
      await entrar(editando, conta)
      const criando = await editando.context().newPage()
      await editando.goto(`${EVENTOS}/${evento.id}`)
      await criando.goto(EVENTO_NOVO)
      const mudado = noveCampos(cenario.tituloNovo('Mudado sem resposta'))
      const novo = noveCampos(cenario.tituloNovo('Criado sem resposta'))
      await preencher(editando, mudado, javaScriptEnabled)
      await preencher(criando, novo, javaScriptEnabled)
      /* Os dois ao mesmo tempo: a espera do banco, de 5 segundos, é uma só. */
      servico.calar(ESCREVER)
      await Promise.all(
        (
          [
            [editando, mudado, SEM_CONFIRMACAO_AO_EDITAR],
            [criando, novo, SEM_CONFIRMACAO_AO_CRIAR],
          ] as const
        ).map(async ([page, digitado, frase]) => {
          await botaoDeSalvar(page).click()
          await expect(avisoCom(page, frase)).toBeVisible({ timeout: 15_000 })
          expect(await lerCampos(page), 'o que foi digitado').toEqual(digitado)
        })
      )
      expect(servico.barrados(), 'pedidos sem resposta').toBe(2)
      servico.calar(null)
      const gravados = await cenario.eventos()
      expect(gravados).toHaveLength(2)
      const editado = gravados.find(({ id }) => id === evento.id)
      const criado = gravados.find(({ id }) => id !== evento.id)
      expect(editado, 'a edição não foi gravada').toMatchObject(noBanco(mudado))
      expect(criado, 'o novo não foi gravado').toMatchObject(noBanco(novo))
      await criando.goto(EVENTOS)
      await expect(linhaDe(criando, novo.titulo)).toHaveCount(1)

      await botaoDeSalvar(editando).click()
      await expect(avisoCom(editando, NA_SEGUNDA_TENTATIVA)).toBeVisible()
      await expect(editando.getByText(/outra pessoa/)).toHaveCount(0)
      expect(await cenario.eventos(), 'a segunda tentativa gravou').toEqual(gravados)
      const oSalvo = await abrirEmOutraAba(
        editando,
        editando.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
      )
      await expect(campo(oSalvo, 'titulo')).toHaveValue(mudado.titulo)
      console.log(`eventos, grava e não responde, ${como}: 2 ações · segundas que gravaram 0`)
    })

    soNoBancoLocal(
      `eventos, o banco faz a mudança e não responde, nas quatro ações, ${como}: a lista diz que não houve confirmação, e a segunda tentativa não muda nada (só no banco local)`,
      async ({ cenario, abrirOutro }) => {
        test.slow()
        const servico = pegar()
        const conta = await cenario.novaConta('editor')
        const primeira = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
        await entrar(primeira, conta)
        /* As quatro ao mesmo tempo, cada uma na sua aba: a espera do banco, de 5 segundos, é uma só. */
        const prontas = []
        for (const [acao, parte, fica] of DAS_QUATRO) {
          const evento = await cenario.novoEvento(conta, MARCAS[parte])
          /* A outra aba, aberta antes: é de onde vem a segunda tentativa. */
          const [page, deAntes] = [
            await primeira.context().newPage(),
            await primeira.context().newPage(),
          ]
          const outraVez = await abrirOPasso(deAntes, acao, evento, javaScriptEnabled)
          const botao = await abrirOPasso(page, acao, evento, javaScriptEnabled)
          prontas.push({ acao, fica, evento, page, deAntes, outraVez, botao })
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
        for (const { acao, fica, evento, deAntes, outraVez } of prontas) {
          const linha = async () =>
            (await cenario.eventos()).find(({ id }) => id === evento.id) ?? evento
          const depois = await linha()
          expect(depois, `${acao}: o banco não mudou`).toMatchObject(MARCAS[fica])
          expect(depois.alterado_em, `${acao}: a versão`).not.toBe(evento.alterado_em)

          await outraVez.click()
          await expect(avisoCom(deAntes, MUDOU_ANTES), `${acao}, outra vez`).toBeVisible()
          await expect(deAntes.getByText(/outra pessoa/)).toHaveCount(0)
          expect(await linha(), `${acao}: a segunda tentativa mudou`).toEqual(depois)
          provadas += 1
        }
        console.log(
          `eventos, grava e não responde, ${como}: ações ${provadas} · segundas que mudaram 0`
        )
        expect(provadas).toBe(4)
      }
    )

    soNoBancoLocal(
      `eventos, o banco fora nas quatro ações, ${como}: a lista diz que não houve confirmação, nada muda, e com ele de volta a ação acontece (só no banco local)`,
      async ({ cenario, abrirOutro }) => {
        test.slow()
        const servico = pegar()
        const conta = await cenario.novaConta('editor')
        const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
        await entrar(page, conta)
        let provadas = 0
        for (const [acao, parte, fica] of DAS_QUATRO) {
          const evento = await cenario.novoEvento(conta, MARCAS[parte])
          for (const fora of [ESCREVER, TUDO]) {
            const botao = await abrirOPasso(page, acao, evento, javaScriptEnabled)
            const antes = await cenario.eventos()
            servico.barrar(fora)
            await botao.click()
            await expect(avisoCom(page, SEM_CONFIRMACAO_NA_LISTA), acao).toBeVisible()
            /* Com a leitura fora também, a lista diz que não carregou, e nunca que está vazia. */
            await expect(page.getByRole('heading', { name: FORA_DO_AR.titulo })).toHaveCount(
              fora === TUDO ? 1 : 0
            )
            await expect(page.getByText(TEXTOS_DA_LISTA.vazia)).toHaveCount(0)
            expect(servico.barrados(), `${acao}: pedidos que caíram`).toBeGreaterThan(0)
            servico.barrar(null)
            expect(await cenario.eventos(), `${acao}: mudou com o banco fora`).toEqual(antes)
            provadas += 1
          }
          await (await abrirOPasso(page, acao, evento, javaScriptEnabled)).click()
          await esperarALista(page)
          await expect
            .poll(async () => (await cenario.eventos()).find(({ id }) => id === evento.id))
            .toMatchObject(MARCAS[fica])
        }
        console.log(`eventos, banco fora, ${como}: ações 4 · envios ${provadas} · mudaram 0`)
        expect(provadas).toBe(8)
      }
    )
  }

  soNoBancoLocal(
    'eventos, sem internet, na lista e na confirmação: o aviso, a tela continua, e com ela de volta a ação acontece (só no banco local)',
    async ({ page, cenario }) => {
      test.slow()
      const conta = await cenario.novaConta('editor')
      await entrar(page, conta)
      let provadas = 0
      for (const [acao, parte, fica] of DAS_QUATRO) {
        const evento = await cenario.novoEvento(conta, MARCAS[parte])
        const botao = await abrirOPasso(page, acao, evento, true)
        const tela = page.url()
        const antes = await cenario.eventos()
        await page.context().setOffline(true)
        await botao.click()
        const aviso = avisoCom(page, SEM_CONFIRMACAO_NA_LISTA)
        await expect(aviso, acao).toBeVisible()
        await expect(aviso, `${acao}: o aviso fora da janela`).toBeInViewport()
        expect(page.url(), `${acao}: saiu da tela`).toBe(tela)
        await expect(botao).toBeVisible()
        await page.context().setOffline(false)
        expect(await cenario.eventos(), `${acao}: mudou sem internet`).toEqual(antes)
        await botao.click()
        await esperarALista(page)
        await expect(aviso, `${acao}: o aviso antigo`).toHaveCount(0)
        await expect
          .poll(async () => (await cenario.eventos()).find(({ id }) => id === evento.id))
          .toMatchObject(MARCAS[fica])
        provadas += 1
      }
      console.log(
        `eventos, sem internet: ações ${provadas} · mudaram 0 · com ela de volta, ${provadas}`
      )
      expect(provadas).toBe(4)
    }
  )

  /* D7: com JavaScript, a tela não sai do formulário, e a sessão fica. Também com o fim que a tela não mostra. */
  test('eventos, o serviço de contas fora ao salvar e ao revisar, com JavaScript: nada se grava, o texto e a sessão ficam, e a segunda tentativa grava', async ({
    page,
    cenario,
  }) => {
    const servico = pegar()
    const conta = await cenario.novaConta('editor')
    const evento = await cenario.novoEvento(conta)
    const comFim = await cenario.novoEvento(conta, FINS_POR_FORA['em outro dia'].linha)
    await entrar(page, conta)
    let provadas = 0
    for (const [tela, botaoDe] of [
      [EVENTO_NOVO, botaoDeSalvar],
      [`${EVENTOS}/${evento.id}`, botaoDeSalvar],
      [`${EVENTOS}/${comFim.id}`, botaoDeSalvar],
      [EVENTO_NOVO, botaoDeRevisar],
      [`${EVENTOS}/${evento.id}`, botaoDeRevisar],
    ] as const) {
      const temFim = tela.endsWith(comFim.id)
      await page.goto(tela)
      const digitado = noveCampos(cenario.tituloNovo('Contas fora'))
      if (temFim) digitado.fim = ''
      await preencher(page, digitado)
      const antes = await cenario.eventos()
      const sessao = await lerCookies(page, QUE_CAI.origem)
      expect(sessao.length, 'cookies da sessão antes').toBeGreaterThan(0)
      servico.barrar(CONTAS)
      await botaoDe(page).click()
      await esperarAviso(page, 'sem-conta')
      /* Uma pergunta só, a da ação: a página não foi montada de novo, e a guarda dela não rodou. */
      expect(servico.barrados(), 'pedidos ao serviço que caíram').toBe(1)
      expect(new URL(page.url()).pathname).toBe(tela)
      expect(await lerCampos(page), `o que foi digitado em ${tela}`).toEqual(digitado)
      expect(await lerCookies(page, QUE_CAI.origem), 'a sessão mudou').toEqual(sessao)
      expect(await cenario.eventos(), `gravou em ${tela}`).toEqual(antes)

      servico.barrar(null)
      if (temFim) {
        /* O fim gravado não some com a resposta: a caixa e o erro continuam ali. */
        expect(await descricaoDe(page, 'fim')).toContain('Há um fim gravado')
        await caixaDoFim(page).check()
      }
      await botaoDe(page).click()
      if (botaoDe === botaoDeRevisar) {
        /* A confirmação do que se digitou, que continua rascunho. */
        await expect(botaoDaAcao(page, 'publicar')).toBeVisible()
        await expect(page.getByRole('main').getByRole('article')).toContainText(digitado.titulo)
        expect(
          (await cenario.eventos()).find(({ titulo }) => titulo === digitado.titulo)
        ).toMatchObject(MARCAS.rascunho)
      } else {
        await esperarALista(page)
        await expect(linhaDe(page, digitado.titulo)).toHaveCount(1)
      }
      provadas += 1
    }
    console.log(
      `eventos, contas fora ao salvar e ao revisar: envios ${provadas} · textos perdidos 0 · sessões mudadas 0`
    )
    expect(provadas).toBe(5)
  })

  /* Sem JavaScript, a página teria de ser montada de novo, e ela não abre sem conta: limite declarado (Q8). */
  test('eventos, o serviço de contas fora ao salvar e ao revisar, sem JavaScript: nada se grava, e a tela é a de entrada', async ({
    abrirOutro,
    cenario,
  }) => {
    const servico = pegar()
    const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled: false })
    const conta = await cenario.novaConta('editor')
    const evento = await cenario.novoEvento(conta)
    await entrar(page, conta)
    for (const [tela, botaoDe] of [
      [EVENTO_NOVO, botaoDeSalvar],
      [`${EVENTOS}/${evento.id}`, botaoDeSalvar],
      [EVENTO_NOVO, botaoDeRevisar],
      [`${EVENTOS}/${evento.id}`, botaoDeRevisar],
    ] as const) {
      await page.goto(tela)
      await preencher(page, noveCampos(cenario.tituloNovo('Contas fora')), false)
      servico.barrar(CONTAS)
      await botaoDe(page).click()
      await esperarNoCaminho(page, ENTRADA, 'não chegou à entrada')
      expect(servico.barrados(), 'pedidos ao serviço que caíram').toBeGreaterThan(0)
      expect(await cenario.eventos(), `gravou em ${tela}`).toEqual([evento])
      servico.barrar(null)
      await entrar(page, conta)
    }
  })

  test('eventos, o banco fora ao abrir a lista, a busca e a edição: a tela diz, nunca que não há eventos, e "Tentar de novo" traz', async ({
    page,
    cenario,
  }) => {
    const servico = pegar()
    const conta = await cenario.novaConta('editor')
    const evento = await cenario.novoEvento(conta)
    await entrar(page, conta)
    const busca = evento.titulo.slice(-24)
    for (const tela of [
      EVENTOS,
      `${EVENTOS}?busca=${encodeURIComponent(busca)}&situacao=rascunho`,
      `${EVENTOS}/${evento.id}`,
    ]) {
      servico.barrar(LER)
      await page.goto(tela)
      await expect(page.getByRole('heading', { name: FORA_DO_AR.titulo })).toBeVisible()
      await expect(page.getByText(TEXTOS_DA_LISTA.vazia)).toHaveCount(0)
      await expect(page.getByText(TEXTOS_DA_LISTA.semResultado.titulo)).toHaveCount(0)
      await expect(page.getByText(/(item|itens) (nesta seção|encontrados?)/)).toHaveCount(0)
      expect(servico.barrados(), 'pedidos que caíram').toBeGreaterThan(0)
      servico.barrar(null)
      await page.getByRole('link', { name: FORA_DO_AR.tentarDeNovo }).click()
      await expect(page.getByText(FORA_DO_AR.titulo)).toHaveCount(0)
      if (!tela.includes('?')) continue
      await expect(page.getByText(TEXTOS_DA_LISTA.encontradas(1))).toBeVisible()
      await expect(page.getByLabel(TEXTOS_DA_BUSCA.rotulo)).toHaveValue(busca)
    }
    await expect(campo(page, 'titulo')).toHaveValue(evento.titulo)
  })

  test('a lista dos eventos medida nas nove janelas: com as três situações e o aviso, vazia e fora do ar', async ({
    page,
    cenario,
  }) => {
    test.slow()
    const servico = pegar()
    const medicao = new Medicao(page, 'lista dos eventos')
    await entrar(page, await cenario.novaConta('editor'))
    const nasJanelas = async (estado: string) => {
      for (const janela of JANELAS) {
        await page.setViewportSize(janela)
        await medicao.tela(`${estado} em ${janela.width}`)
      }
      await medicao.foco(estado)
    }

    servico.inventarEventos(EM_CADA_SITUACAO)
    await page.goto(`${EVENTOS}?aviso=rascunho-salvo`)
    await expect(avisoCom(page, AVISOS_DA_LISTA['rascunho-salvo'])).toBeVisible()
    await expect(page.getByText(TEXTOS_DA_LISTA.quantas(3))).toBeVisible()
    for (const rotulo of Object.values(ROTULO_DA_SITUACAO))
      await expect(page.getByRole('cell', { name: rotulo, exact: true })).toHaveCount(1)
    await nasJanelas('três situações, com o aviso')

    /* O nome falado de cada linha, escrito aqui: com a hora, se há, e só com o dia, se não. */
    const icones = [
      ['Editar', 0, '2 de agosto de 2031, 19h00'],
      ['Publicar', 0, '2 de agosto de 2031, 19h00'],
      ['Arquivar', 0, '2 de agosto de 2031, 19h00'],
      ['Editar', 1, '3 de agosto de 2031, 19h00'],
      ['Tirar do ar', 1, '3 de agosto de 2031, 19h00'],
      ['Arquivar', 1, '3 de agosto de 2031, 19h00'],
      ['Abrir', 2, '10 de janeiro de 2020'],
      ['Restaurar', 2, '10 de janeiro de 2020'],
    ].map(([acao, linha, quando]) =>
      page.getByRole(acao === 'Restaurar' ? 'button' : 'link', {
        name: `${acao}: ${EM_CADA_SITUACAO[Number(linha)]?.titulo}, ${quando}`,
        exact: true,
      })
    )
    for (const [i, quantos] of [3, 3, 2].entries())
      await expect(
        page
          .getByRole('row')
          .nth(i + 1)
          .locator('a, button'),
        `os ícones da linha ${i + 1}`
      ).toHaveCount(quantos)
    let dicas = 0
    let menor = Infinity
    for (const janela of JANELAS) {
      await page.setViewportSize(janela)
      for (const [i, icone] of icones.entries()) {
        await expect(icone, `o ícone ${i + 1}`).toHaveCount(1)
        await icone.focus()
        await page.keyboard.press('Shift+Tab')
        await page.keyboard.press('Tab')
        await expect(icone).toBeFocused()
        await esperarAssentar(page)
        const onde = `a dica do ícone ${i + 1}, em ${janela.width}`
        const { visivel, cabe, inteira, lidos, cobertos } = await dicaSobreOVizinho(icone)
        expect({ visivel, cabe, inteira, cobertos }, onde).toEqual({
          visivel: true,
          cabe: true,
          inteira: true,
          cobertos: [],
        })
        expect(lidos, onde).toBeGreaterThan(10)
        const { contraste } = await cores(icone.locator('svg'))
        expect(contraste, onde).toBeGreaterThanOrEqual(CONTRASTE_MINIMO)
        menor = Math.min(menor, contraste)
        dicas += 1
      }
    }
    console.log(`eventos, dicas ${dicas} · cobertas 0 · menor contraste ${menor.toFixed(2)}:1`)
    expect(dicas).toBe(8 * JANELAS.length)

    servico.inventarEventos([])
    await page.goto(EVENTOS)
    await expect(page.getByRole('heading', { name: TEXTOS_DA_LISTA.vazia })).toBeVisible()
    await expect(page.getByRole('link', { name: TEXTOS_DA_LISTA.novo })).toBeVisible()
    await expect(page.getByRole('search'), 'a busca, sem ter o que buscar').toHaveCount(0)
    await nasJanelas('vazia')

    servico.inventarEventos(null)
    servico.barrar(LER)
    await page.goto(EVENTOS)
    await expect(page.getByRole('link', { name: FORA_DO_AR.tentarDeNovo })).toBeVisible()
    await nasJanelas('fora do ar')
    servico.barrar(null)

    /* Com mais de cem, as cem e quantos existem. */
    servico.inventarEventos(
      Array.from({ length: 100 }, (_, i) => inventado(i + 1)),
      1234
    )
    await page.goto(EVENTOS)
    await expect(
      page.getByText(`${TEXTOS_DA_LISTA.quantas(1234)} · ${TEXTOS_DA_LISTA.quaisVieram}`)
    ).toBeVisible()
    await expect(page.getByRole('row')).toHaveCount(101)

    console.log(medicao.registro())
    expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
    expect(medicao.estados).toHaveLength(3 * JANELAS.length)
  })

  test('o formulário do evento, medido nas nove janelas: sem confirmação, com o serviço de contas fora e a edição fora do ar', async ({
    page,
    cenario,
  }) => {
    test.slow()
    const servico = pegar()
    const medicao = new Medicao(page, 'formulário do evento')
    const conta = await cenario.novaConta('editor')
    const { id } = await cenario.novoEvento(conta)
    await entrar(page, conta)
    const nasJanelas = async (estado: string) => {
      for (const janela of JANELAS) {
        await page.setViewportSize(janela)
        await medicao.tela(`${estado} em ${janela.width}`)
      }
      await medicao.foco(estado)
    }
    await page.goto(`${EVENTOS}/${id}`)
    await preencher(page, { titulo: cenario.tituloNovo('Medido') })
    servico.barrar(ESCREVER)
    await botaoDeSalvar(page).click()
    await esperarAviso(page, 'indisponivel')
    await nasJanelas('sem confirmação')
    servico.barrar(CONTAS)
    await botaoDeSalvar(page).click()
    await esperarAviso(page, 'sem-conta')
    await nasJanelas('contas fora')
    servico.barrar(LER)
    await page.goto(`${EVENTOS}/${id}`)
    await expect(page.getByRole('link', { name: FORA_DO_AR.tentarDeNovo })).toBeVisible()
    await nasJanelas('edição fora do ar')
    console.log(medicao.registro())
    expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
    expect(medicao.estados).toHaveLength(3 * JANELAS.length)
  })
}
