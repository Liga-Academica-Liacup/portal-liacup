import { NO_AR, PREVIA } from '../../playwright.painel.config'
import {
  AVISOS_DA_LISTA,
  EFEITO_DO_PASSO,
  PASSO_QUE_NAO_VALE,
  PUBLICAR_O_QUE_JA_PASSOU,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/eventos/conteudo'
import type { AcaoDaSituacao } from '../../src/lib/utils/acoes-da-situacao'
import type { PassoComConfirmacao } from '../../src/lib/utils/painel-publicado'
import type { SituacaoDoConteudo } from '../../src/lib/utils/situacao-do-conteudo'
import { ID_INVENTADO } from '../acoes-do-painel'
import { TITULO_DA_404 } from '../e2e/nao-encontrada'
import {
  entrar,
  esperarOJavaScript,
  EVENTO_NOVO,
  EVENTOS,
  expect,
  telasEm,
  test,
  type EventoNoBanco,
} from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { avisoCom, botaoDaAcao, botaoDeSalvar, linhaDe } from './apoio-das-noticias'
import {
  campo,
  esperarALista,
  esperarAviso,
  iconeDoEvento,
  noveCampos,
  preencher,
} from './apoio-dos-eventos'
import { linhaDaAcao, MARCAS } from './pedidos-diretos'

/*
 * PUBLICAR, TIRAR DO AR, ARQUIVAR E RESTAURAR UM EVENTO, PELA TELA (change publicar-eventos, 4.1; spec painel-de-eventos).
 * O caminho feliz, com o site a cada passo, está em publicacao-dos-eventos.sozinho.painel.ts. Os pedidos sem a tela, em
 * acoes-da-situacao.painel.ts e pedidos-das-noticias.painel.ts. Com o banco fora ou mudo, em eventos-com-o-servico-fora.ts.
 *
 * TESTE QUE PÕE EVENTO PUBLICADO NO BANCO SÓ RODA NO BANCO LOCAL: o projeto de teste também serve às prévias.
 */

/** Escrita aqui, e não lida do site: o aviso não pode dizer que foi outra pessoa. */
const MUDOU_ANTES =
  'Este evento mudou depois que você o abriu, e este pedido não fez nada. Confira a situação dele antes de tentar de novo.'
/** O dia já passou, há muito tempo, para o ano nunca ser o corrente. */
const JA_PASSOU = '2020-01-10T22:00:00Z'

const deUm = (eventos: readonly EventoNoBanco[], { id }: EventoNoBanco) =>
  eventos.find((um) => um.id === id)

for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })

    soNoBancoLocal(
      'duas pessoas no mesmo passo do evento: a segunda não muda nada, lê que ele mudou, e a lista mostra o de agora (só no banco local)',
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
        const casos: [AcaoDaSituacao, SituacaoDoConteudo, SituacaoDoConteudo, string][] = [
          ['publicar', 'rascunho', 'publicada', AVISOS_DA_LISTA.publicada],
          ['tirar-do-ar', 'publicada', 'rascunho', AVISOS_DA_LISTA['fora-do-ar']],
          ['arquivar', 'publicada', 'arquivada', AVISOS_DA_LISTA.arquivada],
          ['restaurar', 'arquivada', 'rascunho', AVISOS_DA_LISTA.restaurada],
        ]
        for (const [acao, de, para, frase] of casos) {
          const evento = await cenario.novoEvento(ana, MARCAS[de])
          const { titulo, id } = evento
          const botao = (quem: typeof page) =>
            acao === 'restaurar' ? iconeDoEvento(quem, acao, titulo) : botaoDaAcao(quem, acao)
          for (const quem of [page, outra]) {
            await quem.goto(acao === 'restaurar' ? EVENTOS : `${EVENTOS}/${id}/${acao}`)
            if (javaScriptEnabled) await esperarOJavaScript(botao(quem))
          }
          await botao(page).click()
          await expect(avisoCom(page, frase)).toBeVisible()
          const depois = deUm(await cenario.eventos(), evento)
          expect(depois, `${acao}: a primeira`).toMatchObject(MARCAS[para])

          await botao(outra).click()
          await expect(avisoCom(outra, MUDOU_ANTES), `${acao}: a segunda`).toBeVisible()
          await esperarALista(outra)
          await expect(linhaDe(outra, titulo)).toContainText(ROTULO_DA_SITUACAO[para])
          expect(deUm(await cenario.eventos(), evento), `${acao}: a segunda mudou`).toEqual(depois)
          recusadas += 1
        }

        /* E quem corrige o texto enquanto a confirmação está aberta: não vai ao ar o que ninguém leu. */
        const rascunho = await cenario.novoEvento(ana)
        await outra.goto(`${EVENTOS}/${rascunho.id}/publicar`)
        if (javaScriptEnabled) await esperarOJavaScript(botaoDaAcao(outra, 'publicar'))
        await page.goto(`${EVENTOS}/${rascunho.id}`)
        const corrigido = cenario.tituloNovo('Corrigido no meio')
        await preencher(page, { titulo: corrigido }, javaScriptEnabled)
        await botaoDeSalvar(page).click()
        await esperarALista(page)
        await botaoDaAcao(outra, 'publicar').click()
        await expect(avisoCom(outra, MUDOU_ANTES)).toBeVisible()
        await expect(linhaDe(outra, corrigido)).toContainText(ROTULO_DA_SITUACAO.rascunho)
        expect(deUm(await cenario.eventos(), rascunho)).toMatchObject({
          titulo: corrigido,
          publicado: false,
        })
        recusadas += 1
        console.log(`eventos, duas pessoas: recusadas ${recusadas} · mudaram por cima 0`)
        expect(recusadas).toBe(5)
      }
    )

    soNoBancoLocal(
      'a confirmação de cada passo do evento, cancelada, não muda nada; a do que não vale mostra a situação e a volta; e a do que já passou diz onde ele aparece (só no banco local)',
      async ({ page, cenario }) => {
        test.slow()
        const conta = await cenario.novaConta('editor')
        await entrar(page, conta)
        const valem: Record<PassoComConfirmacao, readonly SituacaoDoConteudo[]> = {
          publicar: ['rascunho'],
          'tirar-do-ar': ['publicada'],
          arquivar: ['rascunho', 'publicada'],
        }
        const contagem = { canceladas: 0, naoValem: 0, titulosDaAba: 0, doPassado: 0 }
        const eventos: Record<SituacaoDoConteudo, EventoNoBanco> = {
          rascunho: await cenario.novoEvento(conta, MARCAS.rascunho),
          publicada: await cenario.novoEvento(conta, MARCAS.publicada),
          arquivada: await cenario.novoEvento(conta, MARCAS.arquivada),
        }
        const inscricao = 'https://exemplo.org.br/inscricao'
        const comLink = { data_evento: JA_PASSOU, inscricao_url: inscricao }
        const passouComLink = await cenario.novoEvento(conta, comLink)
        const passouSemLink = await cenario.novoEvento(conta, { data_evento: JA_PASSOU })
        const futuroComLink = await cenario.novoEvento(conta, { inscricao_url: inscricao })
        const antes = await cenario.eventos()
        const principal = page.getByRole('main')
        const abrir = async (passo: PassoComConfirmacao, id: string) => {
          const resposta = await page.goto(`${EVENTOS}/${id}/${passo}`)
          expect(resposta?.status(), passo).toBe(200)
          const { pergunta } = TEXTOS_DA_CONFIRMACAO[passo]
          await expect(page.getByRole('heading', { level: 1, name: pergunta })).toBeVisible()
          await expect(page).toHaveTitle(new RegExp(`^${pergunta.replace('?', '\\?')} `))
          contagem.titulosDaAba += 1
        }
        for (const [passo, partidas] of Object.entries(valem) as [
          PassoComConfirmacao,
          readonly SituacaoDoConteudo[],
        ][])
          for (const [situacao, { id, titulo }] of Object.entries(eventos) as [
            SituacaoDoConteudo,
            EventoNoBanco,
          ][]) {
            const onde = `${passo} de um evento na situação ${situacao}`
            await abrir(passo, id)
            if (partidas.includes(situacao)) {
              await expect(principal.getByRole('article')).toContainText(titulo)
              await expect(
                principal.getByText(EFEITO_DO_PASSO[passo][situacao] ?? 'sem frase')
              ).toBeVisible()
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
            expect(await cenario.eventos(), `${onde}: abrir e voltar mudou algo`).toEqual(antes)
          }

        /* Publicar o que já passou: onde ele aparece e, só com link gravado, que o link não aparece lá. */
        const { ondeAparece, semInscricao } = PUBLICAR_O_QUE_JA_PASSOU
        for (const [evento, passou, linkCalado, links] of [
          [passouComLink, 1, 1, 0],
          [passouSemLink, 1, 0, 0],
          [futuroComLink, 0, 0, 1],
        ] as const) {
          await abrir('publicar', evento.id)
          await expect(principal.getByRole('article')).toContainText(evento.titulo)
          await expect(principal.getByText(ondeAparece)).toHaveCount(passou)
          await expect(principal.getByText(semInscricao)).toHaveCount(linkCalado)
          /* O cartão é o da aba em que ele está agora: em "Anteriores" não há link. */
          await expect(principal.getByRole('article').getByRole('link')).toHaveCount(links)
          await expect(botaoDaAcao(page, 'publicar')).toBeVisible()
          contagem.doPassado += 1
        }
        expect(await cenario.eventos(), 'abrir mudou algo').toEqual(antes)
        console.log(
          `confirmações do evento: canceladas ${contagem.canceladas} · que não valem ${contagem.naoValem} · do que já ` +
            `passou, com o futuro ao lado, ${contagem.doPassado} · títulos da aba ${contagem.titulosDaAba} · mudaram 0`
        )
        expect(contagem).toEqual({ canceladas: 4, naoValem: 5, titulosDaAba: 12, doPassado: 3 })
      }
    )

    test('"Revisar e publicar" do evento: com um campo vazio, mostra o erro e nada guarda; Enter é "Salvar"; certo, guarda e abre a confirmação', async ({
      page,
      cenario,
    }) => {
      const conta = await cenario.novaConta('editor')
      await entrar(page, conta)
      const revisar = page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar })
      const digitado = { ...noveCampos(cenario.tituloNovo('Revisado')), data: '' }
      await page.goto(EVENTO_NOVO)
      await expect(page.getByText(TEXTOS_DO_FORMULARIO.explicacaoDeRevisar)).toBeVisible()
      await preencher(page, digitado, javaScriptEnabled)
      await revisar.click()
      await esperarAviso(page, 'invalida')
      await expect(campo(page, 'data')).toHaveAttribute('aria-invalid', 'true')
      await expect(campo(page, 'titulo')).toHaveValue(digitado.titulo)
      expect(await cenario.eventos(), 'guardou com erro').toEqual([])

      await campo(page, 'data').fill('2031-08-22')
      await campo(page, 'titulo').press('Enter')
      await esperarALista(page)
      await expect(avisoCom(page, AVISOS_DA_LISTA['rascunho-salvo'])).toBeVisible()
      const [criado] = await cenario.eventos()
      if (!criado) throw new Error('o evento não está no banco')

      /* Na edição do rascunho: o botão guarda o que foi digitado, abre a confirmação, e nada vai ao ar. */
      await page.goto(`${EVENTOS}/${criado.id}`)
      const corrigido = cenario.tituloNovo('Revisado de novo')
      await preencher(page, { titulo: corrigido }, javaScriptEnabled)
      await revisar.click()
      await expect(
        page.getByRole('heading', { level: 1, name: TEXTOS_DA_CONFIRMACAO.publicar.pergunta })
      ).toBeVisible()
      await expect(page).toHaveURL(`${EVENTOS}/${criado.id}/publicar`)
      await expect(page.getByRole('main').getByRole('article')).toContainText(corrigido)
      const gravados = await cenario.eventos()
      expect(gravados).toHaveLength(1)
      expect(gravados[0]).toMatchObject({ titulo: corrigido, publicado: false, arquivado: false })
    })
  })

test('a confirmação do evento que não existe é a página não encontrada do painel', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const { id } = await cenario.novoEvento(conta)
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
    const resposta = await page.goto(`${EVENTOS}/${endereco}`)
    expect(resposta?.status(), endereco).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: TITULO_DA_404 })).toBeVisible()
    naoEncontradas += 1
  }
  console.log(`confirmação do evento que não existe: ${naoEncontradas} endereços · 404 em todos`)
  expect(naoEncontradas).toBe(7)
})

/* Nos dois endereços, pelo motivo escrito em acoes-da-situacao.painel.ts. */
for (const { origem } of [NO_AR, PREVIA])
  test(`restaurar dois eventos seguidos, com JavaScript, em ${new URL(origem).hostname}: cada um tem o próprio aviso, que não volta ao recarregar`, async ({
    page,
    cenario,
  }) => {
    const conta = await cenario.novaConta('editor')
    const [um, dois] = [
      await cenario.novoEvento(conta, MARCAS.arquivada),
      await cenario.novoEvento(conta, MARCAS.arquivada),
    ]
    const lista = origem + telasEm(origem).eventos
    await entrar(page, conta, origem)
    await page.goto(lista)
    const aviso = avisoCom(page, AVISOS_DA_LISTA.restaurada)
    await esperarOJavaScript(iconeDoEvento(page, 'restaurar', um.titulo))
    await iconeDoEvento(page, 'restaurar', um.titulo).click()
    await expect(aviso).toBeVisible()
    await expect(page).toHaveURL(lista)
    await esperarOJavaScript(iconeDoEvento(page, 'restaurar', dois.titulo))
    await aviso.evaluate((elemento) => elemento.setAttribute('data-visto', ''))
    await iconeDoEvento(page, 'restaurar', dois.titulo).click()
    /* Outro elemento: só assim o leitor de tela anuncia o segundo. */
    const novo = page.locator('[role="alert"]:not([data-visto])')
    await expect(novo.filter({ hasText: AVISOS_DA_LISTA.restaurada })).toHaveCount(1)
    await expect(aviso).toHaveCount(1)
    await expect(page).toHaveURL(lista)
    await page.reload()
    await esperarALista(page, origem)
    await expect(aviso).toHaveCount(0)
    for (const evento of [um, dois])
      expect(await linhaDaAcao(cenario, 'restaurarEvento', evento)).toMatchObject(MARCAS.rascunho)
  })
