import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { ERROS_DA_FOTO, TEXTOS_DA_FOTO } from '../../src/features/noticias/conteudo'
import { entrar, expect, NOTICIA_NOVA, test } from './apoio'
import {
  adiantarORelogio,
  arquivosDe,
  campoDaDescricao,
  campoDaFoto,
  erroDe,
  escolher,
  filaDasFotos,
  porFoto,
  sessaoSemPapel,
} from './apoio-da-foto'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import {
  avisoCom,
  botaoDeSalvar,
  esperarALista,
  lerCampos,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { levarAFotoAoSite } from './caminho-da-foto'
import { boa, DESCRICAO } from './recusas-da-foto'

/*
 * A FOTO, DO FORMULÁRIO AO SITE, NO CHROMIUM (change imagem-das-noticias, 4.1). O caminho, e por que é um de cada
 * vez e só no banco local, estão em caminho-da-foto.ts.
 */
for (const [nome, lugar] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem }],
] as const)
  for (const javaScriptEnabled of [true, false])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      soNoBancoLocal(
        `${nome}: a foto posta, publicada, trocada, tirada, fora do ar, arquivada e restaurada, com as duas portas a cada passo (só no banco local)`,
        async ({ page, abrirOutro, cenario }) => {
          test.slow()
          const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
          const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
          const semPapel = await sessaoSemPapel(outra, cenario, lugar.origem)
          await levarAFotoAoSite({ page, visita, semPapel }, cenario, lugar, javaScriptEnabled)
        }
      )
    })

/*
 * A FILA DAS FOTOS OCUPADA (change imagem-das-noticias, 4.6; Q20). A vez é segurada no servidor, e o relógio dele,
 * adiantado: ninguém espera os 20 segundos (tempo-e-fila-no-servidor.mjs). O problema não é da foto, e a tela não a culpa.
 */
for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })
    soNoBancoLocal(
      'a fila das fotos ocupada: a frase diz que não foi possível guardar agora, o texto fica, nada é salvo, e com a vez livre salva (só no banco local)',
      async ({ page, cenario }) => {
        const { origem } = R2_LIGADA
        const conta = await cenario.novaConta('editor')
        await entrar(page, conta, origem)
        await page.goto(origem + NOTICIA_NOVA)
        const digitado = seisCampos(cenario.tituloNovo('Na fila'))
        await preencher(page, digitado, javaScriptEnabled)
        await porFoto(page, await boa(), DESCRICAO, javaScriptEnabled)

        const fila = filaDasFotos(origem)
        await fila.segurar()
        try {
          await botaoDeSalvar(page).click({ noWaitAfter: true })
          await expect
            .poll(fila.alguemEspera, {
              message: 'a foto não entrou na fila',
            })
            .toBe(true)
          await adiantarORelogio(21_000)
        } finally {
          await fila.soltar()
        }
        await expect(avisoCom(page, TEXTOS_DA_FOTO.naoGuardada)).toBeVisible()
        expect(await lerCampos(page), 'o que foi digitado').toEqual(digitado)
        await expect(campoDaDescricao(page)).toHaveValue(DESCRICAO)
        expect(await erroDe(campoDaFoto(page)), 'a tela culpou a foto').toBe('')
        await expect(page.getByText(ERROS_DA_FOTO['nao-abre'])).toHaveCount(0)
        expect(await cenario.noticias(), 'gravou').toEqual([])
        expect(arquivosDe(conta), 'a foto ficou guardada').toEqual([])

        /* O que daria um falso 0: na mesma tela, com a vez livre, salva. */
        if (!javaScriptEnabled) await escolher(page, await boa())
        await botaoDeSalvar(page).click()
        await esperarALista(page, origem)
        const [salva, ...outras] = await cenario.noticias()
        expect(outras).toEqual([])
        expect(salva).toMatchObject({ titulo: digitado.titulo, foto_descricao: DESCRICAO })
        console.log(
          `a fila ocupada, ${javaScriptEnabled ? 'com' : 'sem'} JavaScript: envios 1 · gravaram 0 · arquivos 0 · com a vez livre, salvou 1`
        )
      }
    )
  })
