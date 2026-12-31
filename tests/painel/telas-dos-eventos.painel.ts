import { EXPLICACAO_DA_SITUACAO } from '../../src/features/eventos/conteudo'
import { entrar, EVENTOS, expect, test } from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { botaoDeSalvar } from './apoio-das-noticias'
import { esperarALista, preencher } from './apoio-dos-eventos'
import { JANELAS, Medicao } from './medir-tela'
import { conferirSalvarDoEvento, medirConfirmacoes, TELAS_DOS_EVENTOS } from './telas-dos-eventos'

/* AS TELAS DOS EVENTOS, MEDIDAS NO CHROMIUM (change painel-de-eventos, 4.2). O que se mede: telas-dos-eventos.ts. */
for (const [nome, medir] of Object.entries(TELAS_DOS_EVENTOS))
  test(nome, ({ page, cenario }) => {
    test.slow()
    return medir(page, cenario)
  })

test('"Salvar" do evento inteiro na primeira tela, em 1280 por 720', ({ page, cenario }) =>
  conferirSalvarDoEvento(page, cenario))

soNoBancoLocal(
  'a confirmação de tirar do ar e de arquivar um publicado, e a de publicar o que já está no site (só no banco local)',
  ({ page, cenario }) => {
    test.slow()
    return medirConfirmacoes([
      ['tirar-do-ar', 'publicada', 'proximos'],
      ['arquivar', 'publicada', 'anteriores'],
      ['publicar', 'publicada', 'proximos'],
    ])(page, cenario)
  }
)

/* No projeto de teste, um evento publicado apareceria nas prévias enquanto o teste o mede. */
soNoBancoLocal(
  'a edição de um publicado, que diz que ele está no site e que a mudança vai para lá (só no banco local)',
  async ({ page, cenario }) => {
    const medicao = new Medicao(page, 'edição do evento publicado')
    const conta = await cenario.novaConta('editor')
    const { id } = await cenario.novoEvento(conta, { publicado: true })
    await entrar(page, conta)
    await page.goto(`${EVENTOS}/${id}`)
    await expect(page.getByText(EXPLICACAO_DA_SITUACAO.publicada)).toBeVisible()
    for (const janela of JANELAS) {
      await page.setViewportSize(janela)
      await medicao.tela(`em ${janela.width}`)
    }
    await medicao.foco('na última')
    console.log(medicao.registro())
    expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
    expect(medicao.estados).toHaveLength(JANELAS.length)

    /* Salvar não o tira do ar. */
    await preencher(page, { local: 'Mudado com ele no site' })
    await botaoDeSalvar(page).click()
    await esperarALista(page)
    expect((await cenario.eventos())[0]).toMatchObject({
      publicado: true,
      local: 'Mudado com ele no site',
    })
  }
)
