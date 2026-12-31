import type { Page } from '@playwright/test'
import {
  AVISOS_DA_LISTA,
  AVISOS_DO_FORMULARIO,
  TEXTOS_DA_FOTO,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import { fotoDeMuitoDetalhe, lisa, VERMELHO } from '../banco/fotos-geradas'
import { contorno } from '../e2e/r2-ligada'
import { entrar, esperarOJavaScript, expect, NOTICIA_NOVA, NOTICIAS, test } from './apoio'
import {
  arquivosDe,
  botaoDeNaoUsar,
  caixaDeTirar,
  campoDaDescricao,
  campoDaFoto,
  erroDe,
  escolher,
  esperarAFoto,
  naPorta,
  porFoto,
  previaDaFoto,
} from './apoio-da-foto'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import {
  avisoCom,
  botaoDeSalvar,
  campo,
  esperarALista,
  esperarAviso,
  lerCampos,
  MAIS_DE_4_MB,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { quemSeVe } from './medir-tela'
import { boa, DESCRICAO, RECUSAS } from './recusas-da-foto'
import { conferirMotivoAVista } from './motivo-a-vista'
import { conferirNaoUsar } from './nao-usar-esta-foto'
import { conferirSalvarAVista, conferirUmControleSo } from './salvar-e-o-controle-da-foto'
import { salvarSemAFuncaoNova } from './sem-a-funcao-nova'

/*
 * A FOTO NO FORMULÁRIO DE UMA NOTÍCIA, PELA TELA (change imagem-das-noticias, 4.1; spec painel-de-noticias): cada
 * recusa, com o texto digitado conferido campo a campo; duas pessoas; e só pelo teclado. O caminho inteiro está em
 * caminho-da-foto.ts; as portas e os pedidos sem a tela, em portas-da-foto.painel.ts; e o armazenamento fora, em
 * a-servico-fora.painel.ts.
 */

/** O que se vê da parte da foto depois do envio. */
const lerAFoto = async (page: Page) => ({
  descricao: await campoDaDescricao(page).inputValue(),
  erroDaFoto: await erroDe(campoDaFoto(page)),
  erroDaDescricao: await erroDe(campoDaDescricao(page)),
})

for (const javaScriptEnabled of [true, false]) {
  const como = `${javaScriptEnabled ? 'com' : 'sem'} JavaScript`
  test.describe(como, () => {
    test.use({ javaScriptEnabled })

    test('cada recusa da foto: a frase no campo certo, tudo o que foi digitado no lugar, e nada gravado', async ({
      page,
      cenario,
    }) => {
      test.slow()
      const conta = await cenario.novaConta('editor')
      await entrar(page, conta)
      const casos = RECUSAS.filter((recusa) => !(javaScriptEnabled && recusa.soSemJavaScript))
      let campos = 0
      for (const recusa of casos) {
        const { caso, arquivo, descricao, erroDaFoto = '', erroDaDescricao = '' } = recusa
        await page.goto(NOTICIA_NOVA)
        const digitado = seisCampos(cenario.tituloNovo('Recusada'))
        await preencher(page, digitado, javaScriptEnabled)
        if (arquivo) await escolher(page, await arquivo())
        await campoDaDescricao(page).fill(descricao)
        await botaoDeSalvar(page).click()
        await esperarAviso(page, 'invalida')
        expect(await lerCampos(page), `${caso}: o que foi digitado`).toEqual(digitado)
        /* O navegador envia a quebra de linha como dois caracteres, e o campo a lê como um. */
        expect(await lerAFoto(page), caso).toEqual({ descricao, erroDaFoto, erroDaDescricao })
        campos += Object.keys(digitado).length + 1
        /* O foco vai ao primeiro campo errado. Sem JavaScript, a página abre do começo. */
        if (javaScriptEnabled)
          await expect(erroDaFoto ? campoDaFoto(page) : campoDaDescricao(page), caso).toBeFocused()
        /* Sem JavaScript, o navegador não devolve o arquivo, e a tela diz. */
        await expect(page.getByText(TEXTOS_DA_FOTO.escolherDeNovo), caso).toHaveCount(
          arquivo && !javaScriptEnabled ? 1 : 0
        )
        expect(await cenario.noticias(), `${caso}: gravou`).toEqual([])
      }

      /* O que daria um falso 0: na mesma tela da última recusa, com uma foto boa, salva. */
      await porFoto(page, await boa(), DESCRICAO, javaScriptEnabled)
      await botaoDeSalvar(page).click()
      await esperarALista(page)
      const [salva, ...outras] = await cenario.noticias()
      expect(outras).toEqual([])
      expect(salva).toMatchObject({ foto_descricao: DESCRICAO, publicado: false })
      expect(salva?.foto_arquivo).toMatch(/^[\da-f-]{36}$/)
      console.log(
        `recusas da foto, ${como}: casos ${casos.length} · campos conferidos ${campos} · gravaram 0 · ` +
          'e com uma foto boa, 1'
      )
      expect(casos).toHaveLength(javaScriptEnabled ? 9 : 10)
    })

    soNoBancoLocal(
      'duas pessoas trocando a foto: a segunda não grava, a foto dela não fica guardada, e a da primeira abre (só no banco local)',
      async ({ page, abrirOutro, cenario }) => {
        const [ana, bia] = await Promise.all([
          cenario.novaConta('editor'),
          cenario.novaConta('administrador'),
        ])
        const antiga = await cenario.novaFoto(await lisa(320, 200).webp().toBuffer())
        const noticia = await cenario.novaNoticia(ana, {
          foto_arquivo: antiga,
          foto_descricao: 'A de antes.',
        })
        const outra = await abrirOutro({ endereco: cenario.novoEndereco(), javaScriptEnabled })
        await entrar(page, ana)
        await entrar(outra, bia)
        for (const pagina of [page, outra]) {
          await pagina.goto(`${NOTICIAS}/${noticia.id}`)
          await esperarAFoto(pagina.getByRole('main'), naPorta(antiga), 'A de antes.')
          if (javaScriptEnabled) await esperarOJavaScript(pagina.locator('main form'))
        }

        await porFoto(page, await boa(), 'A da primeira.', javaScriptEnabled)
        await botaoDeSalvar(page).click()
        await esperarALista(page)
        const [daAna] = await cenario.noticias()
        expect(daAna).toMatchObject({ foto_descricao: 'A da primeira.' })
        expect(arquivosDe(ana), 'as fotos da primeira').toEqual([daAna?.foto_arquivo])

        const daBia = seisCampos(cenario.tituloNovo('Da segunda'))
        await preencher(outra, daBia, javaScriptEnabled)
        const vermelha = await lisa(640, 480, VERMELHO).jpeg().toBuffer()
        await porFoto(outra, vermelha, 'A da segunda.', javaScriptEnabled)
        await botaoDeSalvar(outra).click()
        await esperarAviso(outra, 'conflito')
        expect(await lerCampos(outra), 'o que a segunda digitou').toEqual(daBia)
        await expect(campoDaDescricao(outra)).toHaveValue('A da segunda.')
        expect(await cenario.noticias(), 'a segunda gravou por cima').toEqual([daAna])
        expect(arquivosDe(bia), 'a foto da segunda ficou guardada').toEqual([])
        await page.goto(`${NOTICIAS}/${noticia.id}`)
        await esperarAFoto(
          page.getByRole('main'),
          naPorta(daAna?.foto_arquivo ?? ''),
          'A da primeira.'
        )
        console.log(`duas pessoas trocando a foto, ${como}: gravou 1 · recusada 1 · fotos a mais 0`)
      }
    )

    /*
     * A OUTRA PESSOA MEXEU SÓ NA FOTO, E ESTA NÃO ESCOLHEU NENHUMA (change imagem-das-noticias, D14 e Q16). Sem a
     * conferência da versão, a tela diria que falta a foto ou a descrição, e a causa seria outra.
     */
    for (const passo of ['tirou', 'pôs'] as const)
      soNoBancoLocal(
        `mudar só o título, enquanto a outra pessoa ${passo} a foto: a tela diz que a notícia mudou, tudo fica no lugar, e nada se grava (só no banco local)`,
        async ({ page, abrirOutro, cenario }) => {
          const [ana, bia] = await Promise.all([
            cenario.novaConta('editor'),
            cenario.novaConta('administrador'),
          ])
          const antiga =
            passo === 'tirou'
              ? await cenario.novaFoto(await lisa(320, 200).webp().toBuffer())
              : null
          const descricao = antiga ? 'A de antes.' : ''
          const { id } = await cenario.novaNoticia(ana, {
            foto_arquivo: antiga,
            foto_descricao: antiga && descricao,
          })
          const outra = await abrirOutro({ endereco: cenario.novoEndereco(), javaScriptEnabled })
          await entrar(page, ana)
          await entrar(outra, bia)
          for (const pagina of [page, outra]) {
            await pagina.goto(`${NOTICIAS}/${id}`)
            if (javaScriptEnabled) await esperarOJavaScript(pagina.locator('main form'))
          }

          if (antiga) await caixaDeTirar(outra).check()
          else await porFoto(outra, await boa(), 'A da outra.', javaScriptEnabled)
          await botaoDeSalvar(outra).click()
          await esperarALista(outra)
          const depoisDaOutra = await cenario.noticias()
          expect(depoisDaOutra).toMatchObject([
            { id, foto_descricao: antiga ? null : 'A da outra.' },
          ])
          const arquivos = () => [arquivosDe(ana, antiga ?? ana.id), arquivosDe(bia)]
          const guardados = arquivos()
          expect(guardados).toEqual([[], antiga ? [] : [depoisDaOutra[0]?.foto_arquivo]])

          const digitado = {
            ...(await lerCampos(page)),
            titulo: cenario.tituloNovo('Só o título'),
          }
          await campo(page, 'titulo').fill(digitado.titulo)
          await botaoDeSalvar(page).click()
          /* Primeiro o que se lê junto da foto: se a tela acusasse a foto, a falha mostraria a frase. */
          const [conflito, invalida] = [
            AVISOS_DO_FORMULARIO.conflito,
            AVISOS_DO_FORMULARIO.invalida,
          ]
          await expect(avisoCom(page, conflito).or(avisoCom(page, invalida))).toBeVisible()
          expect(await lerAFoto(page), 'a parte da foto').toEqual({
            descricao,
            erroDaFoto: '',
            erroDaDescricao: '',
          })
          await esperarAviso(page, 'conflito')
          await expect(
            page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
          ).toBeVisible()
          expect(await lerCampos(page), 'o que foi digitado').toEqual(digitado)
          expect(await cenario.noticias(), 'gravou por cima').toEqual(depoisDaOutra)
          expect(arquivos(), 'os arquivos guardados').toEqual(guardados)
          console.log(
            `a outra pessoa ${passo} a foto, ${como}: recusadas 1 · gravadas 0 · arquivos a mais ou a menos 0`
          )
        }
      )

    test('um controle só para a foto, com o nome do arquivo escolhido à vista', ({
      page,
      cenario,
    }) => conferirUmControleSo(page, cenario, javaScriptEnabled))

    test('mudar só a descrição: a foto continua a mesma', async ({ page, cenario }) => {
      const conta = await cenario.novaConta('editor')
      const foto_arquivo = await cenario.novaFoto(await lisa(320, 200).webp().toBuffer())
      const noticia = await cenario.novaNoticia(conta, { foto_arquivo, foto_descricao: 'Antes.' })
      await entrar(page, conta)
      await page.goto(`${NOTICIAS}/${noticia.id}`)
      if (javaScriptEnabled) await esperarOJavaScript(page.locator('main form'))
      await campoDaDescricao(page).fill('Depois.')
      await botaoDeSalvar(page).click()
      await esperarALista(page)
      const [depois] = await cenario.noticias()
      expect(depois).toMatchObject({ foto_arquivo, foto_descricao: 'Depois.' })
      await page.goto(`${NOTICIAS}/${noticia.id}`)
      await esperarAFoto(page.getByRole('main'), naPorta(foto_arquivo), 'Depois.')
    })
  })
}

/* A ordem mudou por decisão do Gabriel (31/12/2026 03:01): era a foto depois de "Salvar". */
test('"Salvar" inteiro na primeira tela, em 1280 por 720, e a foto antes dele no teclado e no celular', ({
  page,
  cenario,
}) => conferirSalvarAVista(page, cenario))

test('com um campo recusado, ele e o motivo ficam à vista, no computador e no celular', ({
  page,
  cenario,
}) => {
  test.slow()
  return conferirMotivoAVista(page, cenario)
})

test('num navegador sem `Promise.withResolvers`: a prévia aparece, e a foto e o texto são salvos', ({
  page,
  cenario,
}) => salvarSemAFuncaoNova(page, cenario))

test('"Não usar esta foto": esvazia o campo, apaga o erro, devolve o foco, não envia o arquivo e não mexe na foto guardada', ({
  page,
  cenario,
}) => conferirNaoUsar(page, cenario))

test('uma foto pesada de celular, com JavaScript: vai reduzida, e a notícia é salva', async ({
  page,
  cenario,
}) => {
  test.slow()
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  await page.goto(NOTICIA_NOVA)
  await preencher(page, seisCampos(cenario.tituloNovo('Pesada')))
  /* Acima dos 4 MB que o pedido inteiro pode ter: se o original fosse, nada se salvaria. */
  const doCelular = Buffer.concat([await fotoDeMuitoDetalhe(), Buffer.alloc(2_000_000)])
  expect(doCelular.length).toBeGreaterThan(MAIS_DE_4_MB)
  const envio = page.waitForEvent('requestfinished', (pedido) => pedido.method() === 'POST')
  await porFoto(page, doCelular, DESCRICAO, true)
  await botaoDeSalvar(page).click()
  await esperarALista(page)
  await expect(avisoCom(page, AVISOS_DA_LISTA['rascunho-salvo'])).toBeVisible()
  const enviados = Number((await (await envio).allHeaders())['content-length'])
  const [salva] = await cenario.noticias()
  expect(salva?.foto_descricao).toBe(DESCRICAO)
  console.log(`foto do celular: ${doCelular.length} bytes no aparelho · ${enviados} no envio`)
  expect(enviados, 'o pedido não levou a foto').toBeGreaterThan(50_000)
  expect(enviados, 'o original foi enviado').toBeLessThan(doCelular.length)
})

test('só pelo teclado: escolher a foto, descrever, tirar e salvar, com o foco visível em cada parada', async ({
  page,
  cenario,
}) => {
  /* Uma escuta desde o começo: a lista de arquivos do aparelho abriria antes de a primeira espera a pegar. */
  page.on('filechooser', () => {})
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  await page.goto(NOTICIA_NOVA)
  const { keyboard } = page
  await preencher(page, seisCampos(cenario.tituloNovo('Pelo teclado')))
  await campo(page, 'link_externo').focus()
  const paradas: string[] = []
  const parar = async (onde: ReturnType<typeof campoDaFoto>, nome: string) => {
    await expect(onde, nome).toBeFocused()
    /* O campo da foto é transparente: o anel que vale é o do botão que se vê. */
    expect(await contorno(await quemSeVe(onde)), nome).not.toBe('sem contorno')
    paradas.push(nome)
  }

  /* Dos campos à foto, e dela a "Salvar": mudou por decisão do Gabriel (31/12/2026 03:01). A foto vinha por último. */
  await keyboard.press('Tab')
  await parar(campoDaFoto(page), 'o campo da foto')
  const [aberta] = await Promise.all([page.waitForEvent('filechooser'), keyboard.press('Enter')])
  await aberta.setFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: await boa() })
  await expect(previaDaFoto(page)).toBeVisible()
  await expect(campoDaFoto(page), 'o foco saiu do campo ao escolher').toBeFocused()

  /* "Não usar esta foto" fica entre o campo e a descrição, e some ao ser usado: o foco volta ao campo. Numa notícia sem
     foto guardada, não há a caixa de tirar (change painel-de-eventos, D8 e D10). */
  await keyboard.press('Tab')
  await parar(botaoDeNaoUsar(page), '"Não usar esta foto"')
  await expect(caixaDeTirar(page)).toHaveCount(0)
  await keyboard.press('Enter')
  await expect(previaDaFoto(page)).toHaveCount(0)
  await expect(botaoDeNaoUsar(page)).toHaveCount(0)
  await expect(campoDaFoto(page), 'o foco se perdeu com o botão').toBeFocused()
  const escolherDeNovo = async () => {
    const [deNovo] = await Promise.all([page.waitForEvent('filechooser'), keyboard.press('Space')])
    await deNovo.setFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: await boa() })
    await expect(previaDaFoto(page)).toBeVisible()
  }
  await escolherDeNovo()
  await keyboard.press('Tab')
  await keyboard.press('Tab')
  await parar(campoDaDescricao(page), 'a descrição')
  await keyboard.type(DESCRICAO)
  await keyboard.press('Tab')
  await parar(botaoDeSalvar(page), '"Salvar"')
  await keyboard.press('Enter')
  await esperarALista(page)
  const [salva] = await cenario.noticias()
  expect(salva).toMatchObject({ foto_descricao: DESCRICAO })

  /* Com a foto guardada, a caixa vem depois da descrição. Marcar solta a foto escolhida, e a caixa não some com o foco
     dentro. */
  await page.goto(`${NOTICIAS}/${salva?.id}`)
  await esperarOJavaScript(page.locator('main form'))
  await campoDaFoto(page).focus()
  await escolherDeNovo()
  for (let i = 0; i < 3; i += 1) await keyboard.press('Tab')
  await parar(caixaDeTirar(page), 'a caixa de tirar')
  await keyboard.press('Space')
  await expect(previaDaFoto(page)).toHaveCount(0)
  await expect(caixaDeTirar(page)).toBeFocused()
  await keyboard.press('Shift+Tab')
  await keyboard.press('Shift+Tab')
  await expect(campoDaFoto(page)).toBeFocused()
  await escolherDeNovo()
  await expect(caixaDeTirar(page), 'a foto nova não desmarcou a caixa').not.toBeChecked()
  console.log(`a foto pelo teclado: paradas ${paradas.length} · sem foco visível 0`)
  expect(paradas).toHaveLength(5)
})
