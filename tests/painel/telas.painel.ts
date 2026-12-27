import type { Route } from '@playwright/test'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO,
  TEXTOS_DA_ENTRADA,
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
  entrar,
  enviar,
  esperarAVez,
  esperarRecusa,
  expect,
  PAINEL,
  test,
} from './apoio'
import { JANELAS, Medicao } from './medir-tela'

/*
 * A ENTRADA E A PÁGINA DO PAINEL MEDIDAS como as páginas públicas (spec entrada-no-painel, "As telas
 * do painel cumprem as medidas das páginas públicas"). As outras duas telas estão em
 * telas-da-recuperacao.painel.ts.
 */

const { email, entrando, entrar: enviarForm, mostrar, ocultar, sair } = TEXTOS_DA_ENTRADA

for (const janela of JANELAS)
  test.describe(`em ${janela.width} × ${janela.height}`, () => {
    test.use({ viewport: janela })

    test('a entrada, em cinco estados: axe, rolagem, alvos, campos e foco', async ({
      page,
      cenario,
    }) => {
      const quem = cenario.emailSemConta()
      await cenario.plantarTentativas(cenario.resumos(quem).par, 5)
      const medicao = new Medicao(page, `${janela.width} × ${janela.height}`)

      await abrirEntrada(page)
      await expect(page.getByRole('button', { name: mostrar })).toBeVisible()
      await medicao.tela('entrada vazia')
      await medicao.foco('entrada vazia')

      await botaoDeEntrar(page).click()
      await expect(page.getByText(MENSAGENS_DA_ENTRADA.semSenha)).toBeVisible()
      await medicao.tela('erro nos campos')

      await enviar(page, quem, 'x', { consulta: false })
      await esperarRecusa(page, MENSAGENS_DA_ENTRADA.limite)
      await medicao.tela('recusada')
      await medicao.foco('recusada')

      /* O envio seguro no caminho: o servidor não o recebe. */
      let soltar: (rota: Route) => void = () => {}
      const preso = new Promise<Route>((pronto) => (soltar = pronto))
      await page.route(`**${ENTRADA}`, (rota) =>
        rota.request().method() === 'POST' ? soltar(rota) : rota.continue()
      )
      await enviar(page, quem, 'x', { consulta: false })
      await expect(botaoDeEntrar(page)).toHaveText(entrando)
      await medicao.tela('enviando')

      await (await preso).abort()
      await expect(page.getByRole('link', { name: enviarForm })).toBeFocused()
      await medicao.tela('sem internet')
      await medicao.foco('sem internet')

      console.log(medicao.registro())
      expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
      expect(medicao.estados).toHaveLength(5)
    })
  })

/* Estas duas pedem uma entrada de verdade: uma vez só, e a janela muda de tamanho. */
test('nas mesmas janelas: a página do painel, e a entrada com o aviso mais comprido', async ({
  page,
  cenario,
}) => {
  const medicao = new Medicao(page, `${JANELAS.length} janelas`)
  const semPapel = await cenario.novaConta()
  await abrirEntrada(page)
  await enviar(page, semPapel.email, semPapel.senha)
  await esperarRecusa(page, MENSAGENS_DA_ENTRADA.semAcesso)
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`aviso em ${janela.width}`)
  }
  await entrar(page, await cenario.novaConta('administrador'))
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`painel em ${janela.width}`)
    await medicao.foco(`painel em ${janela.width}`)
  }
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(2 * JANELAS.length)
})

test('nas mesmas janelas: a página do painel com os dois avisos, o dos outros aparelhos e o de sair sem internet', async ({
  page,
  cenario,
}) => {
  const medicao = new Medicao(page, `${JANELAS.length} janelas`)
  await entrar(page, await cenario.novaConta('administrador'))
  await page.goto(`${PAINEL}?aviso=${AVISO_DOS_OUTROS_APARELHOS}`)
  await expect(page.getByText(MENSAGENS_DA_RECUPERACAO.trocouMasOutros)).toBeVisible()
  await page.context().setOffline(true)
  await page.getByRole('button', { name: sair }).click()
  await expect(page.getByText(MENSAGENS_DA_RECUPERACAO.aindaNaoSaiu)).toBeVisible()
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`painel com avisos em ${janela.width}`)
  }
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(JANELAS.length)
})

test('só pelo teclado: entrar, mostrar a senha, errar, corrigir e sair', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const { keyboard } = page
  await abrirEntrada(page)
  const controle = page.getByRole('button', { name: new RegExp(`^${mostrar}|^${ocultar}`) })
  await expect(controle).toBeVisible()

  await keyboard.press('Tab')
  await expect(page.getByLabel(email)).toBeFocused()
  await keyboard.type(conta.email)
  await keyboard.press('Tab')
  await expect(campoDaSenha(page)).toBeFocused()
  await keyboard.type('errada')

  /* Mostrar e ocultar: o texto aparece, e o nome do controle diz o que ele faz agora. */
  await keyboard.press('Tab')
  await expect(controle).toBeFocused()
  await expect(controle).toHaveAccessibleName(mostrar)
  await expect(campoDaSenha(page)).toHaveAttribute('type', 'password')
  await keyboard.press('Space')
  await expect(campoDaSenha(page)).toHaveAttribute('type', 'text')
  await expect(controle).toHaveAccessibleName(ocultar)
  await keyboard.press('Enter')
  await expect(campoDaSenha(page)).toHaveAttribute('type', 'password')

  await keyboard.press('Tab')
  await expect(botaoDeEntrar(page)).toBeFocused()
  await esperarAVez()
  await keyboard.press('Enter')
  await esperarRecusa(page, MENSAGENS_DA_ENTRADA.recusada)
  await expect(botaoDeEntrar(page), 'o foco saiu do botão').toBeFocused()

  await keyboard.press('Shift+Tab')
  await keyboard.press('Shift+Tab')
  await expect(campoDaSenha(page)).toBeFocused()
  await digitar(campoDaSenha(page), conta.senha)
  await esperarAVez()
  await keyboard.press('Enter')
  await expect(page).toHaveURL(PAINEL)

  await expect(page.getByRole('button', { name: sair })).toBeVisible()
  await keyboard.press('Tab')
  await expect(page.getByRole('button', { name: sair })).toBeFocused()
  await keyboard.press('Enter')
  await expect(page).toHaveURL(ENTRADA)
})

test('o erro é anunciado: o geral, na região que já existia, e o do campo, com o foco nele', async ({
  page,
  cenario,
}) => {
  await abrirEntrada(page)
  const regiao = await avisoGeral(page).elementHandle()
  await expect(page.getByRole('alert').filter({ hasNotText: /./ }).first()).toBeAttached()
  await enviar(page, cenario.emailSemConta(), 'x')
  await esperarRecusa(page, MENSAGENS_DA_ENTRADA.recusada)
  expect(
    await regiao?.evaluate((elemento) => elemento.isConnected && elemento.textContent),
    'a região do aviso foi trocada por outra'
  ).toContain(MENSAGENS_DA_ENTRADA.recusada)

  await enviar(page, 'sem-arroba', '', { consulta: false })
  await expect(campoDoEmail(page)).toBeFocused()
  await expect(campoDoEmail(page)).toHaveAccessibleDescription(
    new RegExp(MENSAGENS_DA_ENTRADA.emailInvalido)
  )
  await expect(campoDoEmail(page)).toHaveAttribute('aria-invalid', 'true')
  await expect(campoDaSenha(page)).toHaveAccessibleDescription(
    new RegExp(MENSAGENS_DA_ENTRADA.semSenha)
  )
})
