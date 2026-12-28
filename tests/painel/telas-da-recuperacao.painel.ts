import type { Page, Route } from '@playwright/test'
import { SEM_SAL } from '../../playwright.painel.config'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO,
} from '../../src/features/entrada/conteudo'
import { AVISO_DOS_OUTROS_APARELHOS } from '../../src/lib/utils/painel-publicado'
import {
  abrirEntrada,
  avisoGeral,
  botaoDeEntrar,
  campoDaSenha,
  campoDoEmail,
  digitar,
  ENTRADA,
  esperarAVez,
  expect,
  test,
} from './apoio'
import {
  abrirTroca,
  enviarTroca,
  esperarNoCaminho,
  esperarNoPainel,
  PEDIDO,
  TROCA,
} from './apoio-da-recuperacao'
import { JANELAS, Medicao } from './medir-tela'

/*
 * AS DUAS TELAS DA RECUPERAÇÃO MEDIDAS (change recuperar-a-senha, 4.1), como a entrada, em
 * telas.painel.ts. Nenhum estado daqui chega ao serviço de contas: o código da troca é inventado, e
 * quem responde "indisponível" é o servidor sem o sal.
 */

const { mostrar, ocultar, esqueci } = TEXTOS_DA_ENTRADA
const {
  enviando,
  senhaNova,
  pedirOutro,
  trocando,
  tituloDaTroca,
  tituloDoPedido,
  voltarParaEntrada,
} = TEXTOS_DA_RECUPERACAO
const { respostaUnica, pedidoIndisponivel, senhaCurta, linkVencido, trocaIndisponivel } =
  MENSAGENS_DA_RECUPERACAO

/** Segura o próximo envio da tela: o servidor não o recebe. Devolve como derrubá-lo. */
async function segurarEnvio(page: Page, tela: string) {
  let soltar: (rota: Route) => void = () => {}
  const preso = new Promise<Route>((pronto) => (soltar = pronto))
  await page.route(
    (url) => url.pathname === tela,
    (rota) => (rota.request().method() === 'POST' ? soltar(rota) : rota.continue())
  )
  return async () => (await preso).abort()
}

/** Mede uma tela que tem de ter o caminho para a entrada (painel-em-subdominio, D8). */
async function medirComSaida(medicao: Medicao, page: Page, estado: string) {
  const voltar = page.getByRole('link', { name: voltarParaEntrada })
  await expect(voltar, `${estado}: sem saída`).toBeVisible()
  await expect(voltar).toHaveAttribute('href', ENTRADA)
  await medicao.tela(estado)
}

function conferir(medicao: Medicao, estados: number) {
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(estados)
}

for (const janela of JANELAS)
  test.describe(`em ${janela.width} × ${janela.height}`, () => {
    test.use({ viewport: janela })
    const onde = `${janela.width} × ${janela.height}`

    test('o pedido do link, em seis estados', async ({ page, cenario }) => {
      const quem = cenario.emailSemConta()
      const { doEmail } = cenario.resumos(quem, cenario.endereco, 'recuperar')
      await cenario.plantarTentativas(doEmail, 3)
      const medicao = new Medicao(page, `pedido, ${onde}`)
      const pedir = async (email: string) => {
        await digitar(campoDoEmail(page), email)
        await botaoDeEntrar(page).click()
      }

      await page.goto(SEM_SAL.origem + PEDIDO)
      await pedir(quem)
      await expect(avisoGeral(page)).toContainText(pedidoIndisponivel)
      await medirComSaida(medicao, page, 'indisponível')

      await page.goto(PEDIDO)
      await expect(botaoDeEntrar(page)).toBeVisible()
      await medirComSaida(medicao, page, 'vazio')
      await medicao.foco('vazio')
      await pedir('sem-arroba')
      await expect(page.getByText(MENSAGENS_DA_ENTRADA.emailInvalido)).toBeVisible()
      await medirComSaida(medicao, page, 'erro no campo')

      const derrubar = await segurarEnvio(page, PEDIDO)
      await pedir(quem)
      await expect(botaoDeEntrar(page)).toHaveText(enviando)
      await medirComSaida(medicao, page, 'enviando')
      await derrubar()
      await expect(page.getByRole('link', { name: tituloDoPedido })).toBeFocused()
      /* Aqui não há "Voltar para a entrada": a spec o pede só na tela da troca. */
      await medicao.tela('sem internet')
      await medicao.foco('sem internet')

      await page.unrouteAll()
      await page.goto(PEDIDO)
      await pedir(quem)
      await expect(page.getByText(respostaUnica)).toBeFocused()
      await medirComSaida(medicao, page, 'resposta')
      await medicao.foco('resposta')
      conferir(medicao, 6)
    })

    test('a troca da senha, em seis estados', async ({ page, cenario }) => {
      const codigo = cenario.codigoInventado()
      const medicao = new Medicao(page, `troca, ${onde}`)
      const semGastar = { consulta: false }

      await abrirTroca(page, codigo, SEM_SAL.origem)
      await enviarTroca(page, cenario.senhaNova(), semGastar)
      await expect(avisoGeral(page)).toContainText(trocaIndisponivel)
      await expect(page.getByRole('link', { name: pedirOutro })).toBeVisible()
      await medirComSaida(medicao, page, 'indisponível')
      await medicao.foco('indisponível')

      await abrirTroca(page, codigo)
      await expect(page.getByRole('button', { name: mostrar })).toBeVisible()
      await medirComSaida(medicao, page, 'vazia')
      await medicao.foco('vazia')
      await enviarTroca(page, 'curta', semGastar)
      await expect(campoDaSenha(page)).toBeFocused()
      await expect(campoDaSenha(page)).toHaveAccessibleDescription(new RegExp(senhaCurta))
      await medirComSaida(medicao, page, 'erro no campo')

      const derrubar = await segurarEnvio(page, TROCA)
      await enviarTroca(page, cenario.senhaNova(), semGastar)
      await expect(botaoDeEntrar(page)).toHaveText(trocando)
      await medirComSaida(medicao, page, 'enviando')
      await derrubar()
      await expect(page.getByRole('link', { name: tituloDaTroca })).toBeFocused()
      await medirComSaida(medicao, page, 'sem internet')
      await medicao.foco('sem internet')

      await page.unrouteAll()
      await page.goto(TROCA)
      await expect(page.getByText(linkVencido)).toBeVisible()
      await medirComSaida(medicao, page, 'link que não vale')
      await medicao.foco('link que não vale')
      conferir(medicao, 6)
    })
  })

test('nas mesmas janelas: a entrada com o aviso de quem saiu com o serviço fora', async ({
  page,
}) => {
  const medicao = new Medicao(page, `${JANELAS.length} janelas`)
  await page.goto(`${ENTRADA}?aviso=${AVISO_DOS_OUTROS_APARELHOS}`)
  await expect(page.getByText(MENSAGENS_DA_RECUPERACAO.saiuMasOutros)).toBeVisible()
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`entrada com aviso em ${janela.width}`)
  }
  conferir(medicao, JANELAS.length)
})

test('só pelo teclado: pedir o link, ver a senha nova, errar, trocar e chegar ao painel', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const { keyboard } = page
  await abrirEntrada(page)
  await page.getByRole('link', { name: esqueci }).focus()
  await keyboard.press('Enter')
  await expect(page).toHaveURL(PEDIDO)
  await expect(botaoDeEntrar(page)).toBeVisible()
  await campoDoEmail(page).focus()
  await keyboard.type(cenario.emailSemConta())
  await keyboard.press('Tab')
  await expect(botaoDeEntrar(page)).toBeFocused()
  await keyboard.press('Enter')
  await expect(page.getByText(respostaUnica)).toBeFocused()

  await abrirTroca(page, await cenario.novoCodigo(conta))
  const olho = page.getByRole('button', { name: new RegExp(`^(${mostrar}|${ocultar})$`) })
  await expect(olho).toBeVisible()
  await keyboard.press('Tab')
  await expect(page.getByLabel(senhaNova)).toBeFocused()
  await keyboard.type('curta')
  await keyboard.press('Tab')
  await expect(olho).toBeFocused()
  await keyboard.press('Space')
  await expect(campoDaSenha(page)).toHaveAttribute('type', 'text')
  await expect(olho).toHaveAccessibleName(ocultar)
  await keyboard.press('Space')
  await expect(campoDaSenha(page)).toHaveAttribute('type', 'password')
  await keyboard.press('Tab')
  await expect(botaoDeEntrar(page)).toBeFocused()
  await keyboard.press('Enter')
  await expect(campoDaSenha(page)).toBeFocused()
  await expect(campoDaSenha(page)).toHaveAccessibleDescription(new RegExp(senhaCurta))

  await digitar(campoDaSenha(page), cenario.senhaNova())
  await esperarAVez('link')
  await keyboard.press('Enter')
  await esperarNoPainel(page, conta)
  await esperarNoCaminho(page, '/painel', 'não chegou ao painel')
})
