/*
 * AS TELAS DAS INSCRIÇÕES MEDIDAS (change estado-das-inscricoes, 4.2): axe, rolagem, texto cortado, alvos, campos e foco nas
 * NOVE JANELAS. Não é teste: usa-o inscricoes.sozinho.painel.ts, no Chromium.
 *
 * O CRONOGRAMA É O QUE OCUPA MAIS LUGAR: dois anos, que põem o ano em toda data, e uma hora que não é 23h59. Ele está aberto
 * agora, e encerrado em 2100.
 *
 * SÓ OS ESTADOS MAIS CHEIOS, por causa do tempo da parte em série. Não se medem aqui: no painel, a tela vazia, a sem erro e
 * o passo que não vale, que têm menos do que as daqui; no site, a inicial com elas encerradas; "marcado", que é "encerrado"
 * com uma frase mais curta; "fechado", que é o do e2e; e o banco fora, com uma frase só. Todos foram medidos uma vez, nos
 * dois motores, na entrega da change.
 */
import type { Locator, Page } from '@playwright/test'
import { R2_LIGADA } from '../../playwright.painel.config'
import {
  AVISOS_AO_SALVAR,
  ERROS_DOS_CAMPOS,
  ROTULOS_DOS_CAMPOS,
} from '../../src/features/processo-seletivo/conteudo-do-painel'
import type { Cronograma } from '../../src/features/processo-seletivo/tipos'
import { EDITAL, entrar, expect, type Cenario } from './apoio'
import {
  botaoDeInscricao,
  botaoDeSalvar,
  cartaoDe,
  cronograma,
  em,
  etapasDe,
  formularioDasInscricoes,
  perguntaDe,
  preencher,
  telaDoPasso,
  type LinhaDoTeste,
} from './apoio-das-inscricoes'
import type { LinhaEArquivos } from './apoio-do-edital'
import { contorno, cores, CONTRASTE_MINIMO, JANELAS, Medicao } from './medir-tela'
import { conferirEstrutura, NO_TETO } from './telas-do-edital'
import { medidorDe } from './telas-dos-eventos'

const LARGO: Cronograma = {
  ...cronograma(0, 0),
  inicio: '2026-12-28',
  fim: '2099-12-28',
  entrevistas_inicio: '2099-12-29',
  entrevistas_fim: '2099-12-30',
  resultado: '2100-12-31',
}

/** A tela com os dois cartões e com erro, e as duas confirmações. */
export async function medirOPainelDasInscricoes(
  page: Page,
  cenario: Cenario,
  inscricoes: LinhaDoTeste
) {
  const { nasJanelas, terminar } = medidorDe(page, 'inscrições')
  await entrar(page, await cenario.novaConta('editor'))

  await inscricoes.por({ noSite: LARGO, rascunho: LARGO })
  await page.goto(EDITAL)
  for (const qual of ['noSite', 'rascunho'] as const)
    await expect(cartaoDe(page, qual).getByRole('link')).toBeVisible()
  await preencher(page, { ...LARGO, fim: '2026-01-01', formulario: 'W'.repeat(300) }, true)
  await botaoDeSalvar(page).click()
  await expect(page.getByText(AVISOS_AO_SALVAR.invalida)).toBeVisible()
  const erros = [ERROS_DOS_CAMPOS.ordem(ROTULOS_DOS_CAMPOS.inicio), ERROS_DOS_CAMPOS.link]
  expect(await conferirEstrutura(page, erros, formularioDasInscricoes(page))).toBe(7)
  await nasJanelas('com erro')

  for (const passo of ['publicar', 'tirar-do-ar'] as const) {
    await page.goto(telaDoPasso('', passo))
    await expect(perguntaDe(page, passo)).toBeVisible()
    await conferirEstrutura(page)
    await nasJanelas(passo)
  }
  terminar(3)
}

/** As duas páginas do site, com o edital mais largo ao lado do botão. */
export async function medirOSiteDasInscricoes(
  page: Page,
  inscricoes: LinhaDoTeste,
  edital: LinhaEArquivos
) {
  const { origemDoSite } = R2_LIGADA
  await edital.por({ noSite: NO_TETO })
  await inscricoes.por({ noSite: LARGO })
  /* Quem gravou foi o apoio, e o site não foi avisado: a primeira visita ainda pode receber a resposta de antes. */
  await expect(async () => {
    await page.goto(origemDoSite + EDITAL)
    await expect(botaoDeInscricao(page)).toBeVisible({ timeout: 1_000 })
    await expect(botaoDoEdital(page)).toBeVisible({ timeout: 1_000 })
  }).toPass({ timeout: 15_000 })

  const medicao = new Medicao(page, 'as inscrições no site')
  const contrastes: string[] = []
  const baixos: string[] = []
  let aneis = 0
  const INICIAL = ['a inicial', '/'] as const
  const PAGINA = ['a página', EDITAL] as const
  for (const [instante, estado, paginas] of [
    ['2099-12-28T18:00:30', 'abertas', [INICIAL, PAGINA]],
    ['2100-12-31T23:59:30', 'encerradas', [PAGINA]],
  ] as const)
    await em(instante, async () => {
      for (const [nome, endereco] of paginas) {
        await page.goto(origemDoSite + endereco)
        const selo = page
          .getByRole('main')
          .getByText(estado === 'abertas' ? /^Inscrições abertas/ : 'Inscrições fechadas')
        await expect(selo.first()).toBeVisible()
        await conferirEstrutura(page)
        for (const janela of JANELAS) {
          await page.setViewportSize(janela)
          await page.evaluate(() => scrollTo(0, 0))
          const onde = `${nome}, ${estado}, em ${janela.width}`
          await medicao.tela(onde)
          /* O círculo da faixa é outro elemento por baixo, e o axe deixa de ler estes. O selo e o botão têm fundo próprio, que o
             cobre; o título e a frase da inicial ficam sobre o cartão, e o círculo, mais escuro, só aumenta o contraste deles. */
          const lidos: [string, Locator][] = [['o selo', selo.first()]]
          if (endereco === '/') {
            const faixa = page.getByRole('region', { name: 'Processo seletivo' })
            lidos.push(['o título da inicial', faixa.getByRole('heading')])
            lidos.push(['a frase da inicial', faixa.getByText(/^Aberto a estudantes/)])
            lidos.push(['o botão da inicial', faixa.getByRole('link')])
          }
          for (const etapa of endereco === '/' ? [] : etapasDe(LARGO)) {
            const nome = page.getByRole('listitem').filter({ hasText: etapa }).locator('p').first()
            lidos.push(['a etapa com data', nome])
          }
          if (endereco !== '/' && estado === 'abertas') {
            lidos.push(['o botão', botaoDeInscricao(page)])
            aneis += await conferirOsAneis(page, onde)
          }
          for (const [oQue, alvo] of lidos) {
            const { cor, superficie, contraste } = await cores(alvo)
            contrastes.push(`${oQue} ${cor} sobre ${superficie} ${contraste.toFixed(2)}`)
            if (contraste < CONTRASTE_MINIMO) baixos.push(`${onde}: ${oQue}, ${contraste}`)
          }
        }
      }
    })
  console.log(medicao.registro())
  console.log(
    `contraste no site: lidos ${contrastes.length} · diferentes: ${[...new Set(contrastes)].join(', ')} · anéis ${aneis}`
  )
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(baixos, baixos.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(3 * JANELAS.length)
  expect({ contrastes: contrastes.length, aneis }).toEqual({
    contrastes: (4 + 4 + 5) * JANELAS.length,
    aneis: 2 * JANELAS.length,
  })
}

const botaoDoEdital = (page: Page) =>
  page.getByRole('main').getByRole('link', { name: /^Baixar o edital \(PDF\)/ })

/** Os dois botões da faixa pelo Tab, um depois do outro, com o anel à vista. Devolve quantos leu. */
async function conferirOsAneis(page: Page, onde: string) {
  await botaoDeInscricao(page).focus()
  await page.keyboard.press('Shift+Tab')
  let lidos = 0
  for (const botao of [botaoDeInscricao(page), botaoDoEdital(page)]) {
    await page.keyboard.press('Tab')
    await expect(botao, `${onde}: o Tab`).toBeFocused()
    const anel = await contorno(botao)
    expect(anel.desenhado, `${onde}: o anel`).toBe(true)
    expect(anel.contraste, `${onde}: o anel`).toBeGreaterThanOrEqual(3)
    lidos += 1
  }
  await botaoDoEdital(page).blur()
  return lidos
}
