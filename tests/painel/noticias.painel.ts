import { NO_AR, PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { TEXTOS_DA_MOLDURA } from '../../src/app/(painel)/textos-da-moldura'
import {
  AVISOS_DA_LISTA,
  AVISOS_DO_FORMULARIO,
  CONTEUDO_DAS_NOTICIAS,
  ERROS_DOS_CAMPOS,
  EXPLICACAO_DA_SITUACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import { ID_INVENTADO } from '../acoes-do-painel'
import { LINK_PARA_A_INICIAL, TITULO_DA_404 } from '../e2e/nao-encontrada'
import {
  abrirMenu,
  cookiesDaSessao,
  entrar,
  ENTRADA,
  esperarOJavaScript,
  EVENTOS,
  expect,
  NA_PREVIA,
  NO_SITE_DOS_EVENTOS,
  NOTICIA_NOVA,
  NOTICIAS,
  PAINEL,
  test,
} from './apoio'
import { campoDaDescricao, campoDaFoto } from './apoio-da-foto'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import {
  abrirEmOutraAba,
  avisoCom,
  botaoDeSalvar,
  campo,
  esperarALista,
  esperarAviso,
  itemDoMenu,
  lerCampos,
  linhaDe,
  linkDaEdicao,
  MAIS_DE_4_MB,
  menuDoPainel,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { conferirOsTitulos } from './no-site'

/*
 * AS NOTÍCIAS NO PAINEL, PELA TELA (change painel-de-noticias, 4.1). O caminho inteiro está em
 * caminho-das-noticias.painel.ts; os pedidos sem a tela, em pedidos-das-noticias.painel.ts; o serviço
 * fora, em a-servico-fora.painel.ts; e as medidas, em telas-das-noticias.painel.ts.
 */

for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })

    test('duas pessoas na mesma notícia: a segunda não apaga o que a primeira salvou, nem insistindo', async ({
      page,
      cenario,
      abrirOutro,
    }) => {
      const [ana, bia] = await Promise.all([
        cenario.novaConta('editor'),
        cenario.novaConta('administrador'),
      ])
      const noticia = await cenario.novaNoticia(ana)
      const daNoticia = `${NOTICIAS}/${noticia.id}`
      const outra = await abrirOutro({ endereco: cenario.novoEndereco(), javaScriptEnabled })
      await entrar(page, ana)
      await entrar(outra, bia)
      await page.goto(daNoticia)
      await outra.goto(daNoticia)

      const daAna = seisCampos(cenario.tituloNovo('Da primeira'))
      await preencher(page, daAna, javaScriptEnabled)
      await botaoDeSalvar(page).click()
      await esperarALista(page)
      const salva = await cenario.noticias()

      /* A segunda, com a versão antiga: o aviso, o texto dela na tela, e o banco como estava. DUAS VEZES:
         sem JavaScript, a página roda de novo e lê a versão nova, que não pode ir parar no formulário. */
      const daBia = seisCampos(cenario.tituloNovo('Da segunda'))
      await preencher(outra, daBia, javaScriptEnabled)
      for (const vez of [1, 2]) {
        await botaoDeSalvar(outra).click()
        await esperarAviso(outra, 'conflito')
        expect(await lerCampos(outra), `o texto dela, na vez ${vez}`).toEqual(daBia)
        expect(await cenario.noticias(), `o banco, na vez ${vez}`).toEqual(salva)
      }

      /* "Abrir a versão salva" traz a da primeira, em outra aba, e o que ela digitou fica nesta. Agora, sim,
         a segunda salva. */
      const abrir = outra.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
      await expect(abrir).toHaveAttribute('href', daNoticia)
      const aSalva = await abrirEmOutraAba(outra, abrir)
      await expect(campo(aSalva, 'titulo')).toHaveValue(daAna.titulo)
      await expect(avisoCom(aSalva, AVISOS_DO_FORMULARIO.conflito)).toHaveCount(0)
      expect(await lerCampos(aSalva), 'a versão salva').toEqual(daAna)
      expect(await lerCampos(outra), 'o texto dela, depois de abrir a salva').toEqual(daBia)
      await preencher(aSalva, { titulo: daBia.titulo }, javaScriptEnabled)
      await botaoDeSalvar(aSalva).click()
      await esperarALista(aSalva)
      const [final, ...outras] = await cenario.noticias()
      expect(outras).toEqual([])
      expect(final).toMatchObject({ ...daAna, titulo: daBia.titulo, autor_id: ana.id })
      console.log('conflito: recusas 2 · gravadas por cima 0 · salvas depois de abrir a nova 1')
    })

    /* Sem JavaScript, a página roda de novo depois do envio e já lê a notícia arquivada, que só se lê: o
       texto de quem escrevia não pode ir embora com o formulário. */
    test('a notícia arquivada por outra pessoa antes do envio: o aviso, e o que foi digitado fica', async ({
      page,
      cenario,
    }) => {
      const conta = await cenario.novaConta('editor')
      const noticia = await cenario.novaNoticia(conta)
      await entrar(page, conta)
      await page.goto(`${NOTICIAS}/${noticia.id}`)
      const digitado = seisCampos(cenario.tituloNovo('Arquivada no meio'))
      await preencher(page, digitado, javaScriptEnabled)
      await cenario.mudarNoticia(noticia, { arquivado: true })
      const arquivada = await cenario.noticias()
      for (const vez of [1, 2]) {
        await botaoDeSalvar(page).click()
        await esperarAviso(page, 'conflito')
        expect(await lerCampos(page), `o que foi digitado, na vez ${vez}`).toEqual(digitado)
        expect(await cenario.noticias(), `o banco, na vez ${vez}`).toEqual(arquivada)
      }
      const aSalva = await abrirEmOutraAba(
        page,
        page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
      )
      await expect(aSalva.getByText(EXPLICACAO_DA_SITUACAO.arquivada)).toBeVisible()
      await expect(aSalva.getByRole('main')).toContainText(noticia.titulo)
      expect(await lerCampos(page), 'o digitado, depois de abrir a salva').toEqual(digitado)
      console.log('arquivada antes do envio: envios 2 · textos perdidos 0 · gravadas por cima 0')
    })

    test('campo vazio, só com espaços, comprido ou com endereço errado: o erro em cada um, e o digitado fica', async ({
      page,
      cenario,
    }) => {
      await entrar(page, await cenario.novaConta('editor'))
      await page.goto(NOTICIA_NOVA)
      const digitado = {
        titulo: '   ',
        categoria: '',
        resumo: 'r'.repeat(501),
        data_noticia: '',
        fonte: 'f'.repeat(121),
        link_externo: 'http://exemplo.org.br',
      }
      await preencher(page, digitado, javaScriptEnabled)
      await botaoDeSalvar(page).click()
      await esperarAviso(page, 'invalida')
      const esperados = {
        titulo: ERROS_DOS_CAMPOS.obrigatorio,
        categoria: ERROS_DOS_CAMPOS.categoria,
        resumo: ERROS_DOS_CAMPOS.tamanho(500),
        data_noticia: ERROS_DOS_CAMPOS.obrigatorio,
        fonte: ERROS_DOS_CAMPOS.tamanho(120),
        link_externo: ERROS_DOS_CAMPOS.endereco,
      }
      let conferidos = 0
      for (const [nome, frase] of Object.entries(esperados)) {
        const oCampo = campo(page, nome as keyof typeof esperados)
        const descricao = await oCampo.evaluate((elemento) =>
          (elemento.getAttribute('aria-describedby') ?? '')
            .split(' ')
            .map((id) => document.getElementById(id)?.textContent ?? '')
            .join(' ')
        )
        expect(descricao, `o erro de "${nome}"`).toContain(frase)
        await expect(oCampo, nome).toHaveAttribute('aria-invalid', 'true')
        conferidos += 1
      }
      expect(await lerCampos(page), 'o que foi digitado').toEqual(digitado)
      if (javaScriptEnabled) await expect(campo(page, 'titulo')).toBeFocused()

      /* Corrige tudo: grava uma vez, sem os espaços da ponta. */
      const certos = seisCampos(cenario.tituloNovo())
      await preencher(
        page,
        { ...certos, titulo: `  ${certos.titulo} `, resumo: 'é'.repeat(500) },
        javaScriptEnabled
      )
      await botaoDeSalvar(page).click()
      await esperarALista(page)
      const gravadas = await cenario.noticias()
      expect(gravadas).toHaveLength(1)
      expect(gravadas[0]).toMatchObject({ ...certos, resumo: 'é'.repeat(500) })
      console.log(`erros nos campos: ${conferidos} conferidos · gravadas com erro 0 · corrigida 1`)
    })

    test('"Sair" no início, na lista, na notícia nova e na edição: sai de todas', async ({
      page,
      cenario,
    }) => {
      const conta = await cenario.novaConta('editor')
      const { id } = await cenario.novaNoticia(conta)
      const telas = [PAINEL, NOTICIAS, NOTICIA_NOVA, `${NOTICIAS}/${id}`]
      let saidas = 0
      for (const tela of telas) {
        await entrar(page, conta)
        await page.goto(tela)
        const sair = page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair })
        await sair.click()
        await expect(page, `"Sair" em ${tela}`).toHaveURL(ENTRADA)
        expect(await cookiesDaSessao(page), `cookies depois de sair de ${tela}`).toEqual([])
        saidas += 1
      }
      console.log(`"Sair": telas ${saidas} · ficaram com sessão 0`)
      expect(saidas).toBe(4)
    })
  })

test('com as páginas da R2 desligadas: a lista, a notícia nova e a edição abrem no painel, e o site não tem a página', async ({
  page,
  pedinte,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const rascunho = await cenario.novaNoticia(conta)
  expect((await pedinte.get(NO_AR.origemDoSite + NOTICIAS)).status(), 'a página do site').toBe(404)
  await entrar(page, conta)
  await itemDoMenu(page, 'noticias').click()
  await esperarALista(page)
  await expect(linhaDe(page, rascunho.titulo)).toContainText(ROTULO_DA_SITUACAO.rascunho)
  await linkDaEdicao(page, rascunho.titulo).click()
  await expect(campo(page, 'titulo')).toHaveValue(rascunho.titulo)
  await page.goto(NOTICIA_NOVA)
  await expect(campo(page, 'titulo')).toHaveValue('')
})

/*
 * O QUE O SITE MOSTRA (spec, "Quem visita o site não vê o rascunho"). UM TESTE SÓ, de propósito: a
 * leitura pública fica guardada cinco minutos, igual para todo servidor desta cópia do site, e uma visita
 * antes de a testemunha estar no banco guardaria a lista sem ela. Só no banco local: a testemunha é uma
 * notícia publicada, e o projeto de teste também serve às prévias.
 */
soNoBancoLocal(
  'o rascunho e a arquivada não aparecem em /noticias nem na inicial do site, e a publicada, sim (só no banco local)',
  async ({ page, pedinte, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const publicada = await cenario.novaNoticia(conta, {
      titulo: cenario.tituloNovo('Publicada'),
      publicado: true,
      data_noticia: '2999-12-31',
    })
    const escondidas = [
      await cenario.novaNoticia(conta, { data_noticia: '2999-12-31' }),
      await cenario.novaNoticia(conta, { data_noticia: '2999-12-31', arquivado: true }),
    ]
    /* O navegador não levaria a sessão até aqui: ela é de outro nome, ou só de `/painel`. Vai à mão, que é o
       caso pior. */
    await entrar(page, conta, PREVIA_COM_R2.origem)
    const cookie = (await page.context().cookies(PREVIA_COM_R2.origem + NA_PREVIA.inicio))
      .map(({ name, value }) => `${name}=${value}`)
      .join('; ')
    expect(cookie, 'a terceira visita não levaria sessão nenhuma').not.toBe('')
    let lidas = 0
    let comAgenda = 0
    /* A inicial espera pouco pelo banco. Com a página dos eventos já lida, a agenda dela vem da resposta guardada. */
    expect((await pedinte.get(R2_LIGADA.origemDoSite + EVENTOS)).status()).toBe(200)
    for (const origem of [R2_LIGADA.origemDoSite, PREVIA_COM_R2.origem])
      for (const endereco of ['/', NOTICIAS, `${NOTICIAS}?categoria=liga`])
        /* A segunda visita é a resposta guardada. A terceira leva a sessão da diretoria. */
        for (const [visita, sessao] of [null, null, cookie].entries()) {
          const onde = `${origem}${endereco}, visita ${visita + 1}`
          const headers = sessao ? { cookie: sessao } : undefined
          const resposta = await pedinte.get(origem + endereco, { headers })
          const html = await resposta.text()
          expect(resposta.status(), onde).toBe(200)
          conferirOsTitulos(html, onde, {
            testemunha: publicada.titulo,
            naoAparecem: escondidas.map(({ titulo }) => titulo),
          })
          /* A agenda da inicial, aqui para a inicial se abrir num teste só (change painel-de-eventos, 4.1). */
          if (endereco === '/') {
            const { publicado, rascunho, arquivado } = NO_SITE_DOS_EVENTOS
            conferirOsTitulos(html, `a agenda, ${onde}`, {
              testemunha: publicado.titulo,
              naoAparecem: [rascunho.titulo, arquivado.titulo],
            })
            comAgenda += 1
          }
          lidas += 1
        }
    console.log(`páginas do site lidas: ${lidas} · com a publicada ${lidas} · com rascunho 0`)
    expect(lidas).toBe(18)
    expect(comAgenda, 'iniciais com a agenda').toBe(6)

    /* No endereço do painel, o mesmo caminho é a lista, e ela mostra as três. */
    await entrar(page, conta, R2_LIGADA.origem)
    await page.goto(R2_LIGADA.origem + NOTICIAS)
    await esperarALista(page, R2_LIGADA.origem)
    for (const { titulo } of [publicada, ...escondidas])
      await expect(linhaDe(page, titulo)).toHaveCount(1)
    await expect(page.getByText(CONTEUDO_DAS_NOTICIAS.titulo)).toHaveCount(0)
  }
)

test('a arquivada abre só para leitura, e a que não existe é a página não encontrada', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const arquivada = await cenario.novaNoticia(conta, { arquivado: true, fonte: 'Setor de antes' })
  await entrar(page, conta)
  await page.goto(NOTICIAS)
  await expect(linhaDe(page, arquivada.titulo)).toContainText(ROTULO_DA_SITUACAO.arquivada)
  await expect(linkDaEdicao(page, arquivada.titulo)).toHaveCount(0)
  await page
    .getByRole('link', { name: `${TEXTOS_DA_LISTA.abrir}: ${arquivada.titulo}`, exact: true })
    .click()
  await expect(
    page.getByRole('heading', { level: 1, name: TEXTOS_DO_FORMULARIO.tituloDaArquivada })
  ).toBeVisible()
  await expect(page.getByText(EXPLICACAO_DA_SITUACAO.arquivada)).toBeVisible()
  await expect(page.getByRole('main')).toContainText(arquivada.titulo)
  await expect(page.getByRole('main')).toContainText('Setor de antes')
  await expect(page.locator('main form, main input, main textarea, main select')).toHaveCount(0)
  await page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.voltarALista, exact: true }).click()
  await esperarALista(page)

  let naoEncontradas = 0
  for (const id of [ID_INVENTADO, 'malformado', ID_INVENTADO.toUpperCase() + '0']) {
    const resposta = await page.goto(`${NOTICIAS}/${id}`)
    expect(resposta?.status(), id).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: TITULO_DA_404 })).toBeVisible()
    await expect(page.getByRole('link', { name: LINK_PARA_A_INICIAL })).toBeVisible()
    naoEncontradas += 1
  }
  console.log(`edição do que não existe: ${naoEncontradas} endereços · 404 em ${naoEncontradas}`)
})

test('o aviso de depois de salvar só sai da lista fechada: o que se escreve no endereço não aparece', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  await page.goto(`${NOTICIAS}?aviso=alteracoes-salvas`)
  await expect(avisoCom(page, AVISOS_DA_LISTA['alteracoes-salvas'])).toBeVisible()
  for (const aviso of [
    'Sua+senha+venceu',
    'constructor',
    'rascunho-salvo&aviso=alteracoes-salvas',
  ]) {
    await page.goto(`${NOTICIAS}?aviso=${aviso}`)
    await esperarALista(page)
    await expect(page.getByRole('alert').filter({ hasText: /./ }), aviso).toHaveCount(0)
  }
})

/* O Next recusa o corpo de mais de 4 MB antes da ação, e quem avisa é a tela. */
test('um texto de mais de 4 MB, pela tela: o aviso, e nada do que foi escrito se perde', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  await page.goto(NOTICIA_NOVA)
  const enorme = { ...seisCampos(cenario.tituloNovo()), resumo: 'x'.repeat(MAIS_DE_4_MB) }
  await preencher(page, enorme)
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'sem-confirmacao')
  expect((await lerCampos(page)).resumo.length).toBe(MAIS_DE_4_MB)
  expect(await cenario.noticias(), 'o texto enorme foi gravado').toEqual([])
})

test('só pelo teclado: da lista à notícia nova, os seis campos, salvar com Enter, e a edição', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  const { keyboard } = page
  const titulo = cenario.tituloNovo('Pelo teclado')
  await itemDoMenu(page, 'noticias').focus()
  await keyboard.press('Enter')
  await esperarALista(page)
  await page.getByRole('link', { name: TEXTOS_DA_LISTA.nova }).focus()
  await keyboard.press('Enter')
  await expect(campo(page, 'titulo')).toBeVisible()
  await esperarOJavaScript(page.locator('main form'))

  await campo(page, 'titulo').focus()
  await keyboard.type(titulo)
  await keyboard.press('Tab')
  await expect(campo(page, 'categoria')).toBeFocused()
  await expect(campo(page, 'categoria')).toHaveValue('')
  await expect(campo(page, 'categoria').locator('option:checked')).toHaveText(
    TEXTOS_DO_FORMULARIO.semCategoria
  )
  await keyboard.press('ArrowDown')
  await expect(campo(page, 'categoria')).toHaveValue('liga')
  await keyboard.press('Tab')
  await expect(campo(page, 'resumo')).toBeFocused()
  await keyboard.type('Escrito sem o mouse.')
  await keyboard.press('Tab')
  await expect(campo(page, 'fonte')).toBeFocused()
  await keyboard.press('Tab')
  await expect(campo(page, 'data_noticia')).toBeFocused()
  /* O campo de data tem uma parada para o dia, o mês, o ano e o calendário. */
  for (
    let i = 0;
    i < 5 && !(await campo(page, 'link_externo').evaluate((e) => e.matches(':focus')));
    i += 1
  )
    await keyboard.press('Tab')
  await expect(campo(page, 'link_externo')).toBeFocused()
  /* O cartão "Imagem" vem antes do de salvar. Mudou por decisão do Gabriel (31/12/2026 03:01): vinha por último. */
  await keyboard.press('Tab')
  await expect(campoDaFoto(page)).toBeFocused()
  await keyboard.press('Tab')
  await expect(campoDaDescricao(page)).toBeFocused()
  await keyboard.press('Tab')
  await expect(botaoDeSalvar(page)).toBeFocused()
  /* No cartão dele, "Salvar" vem primeiro (change publicar-noticias, D4). */
  await keyboard.press('Tab')
  await expect(page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar })).toBeFocused()
  await keyboard.press('Tab')
  await expect(page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.cancelar })).toBeFocused()
  for (let i = 0; i < 2; i += 1) await keyboard.press('Shift+Tab')
  await expect(botaoDeSalvar(page)).toBeFocused()
  await keyboard.press('Enter')
  await esperarALista(page)

  /* O ícone tem nome para quem ouve, e a dica para quem vê. */
  const editar = linkDaEdicao(page, titulo)
  await editar.focus()
  await keyboard.press('Shift+Tab')
  await keyboard.press('Tab')
  await expect(editar).toBeFocused()
  await expect(
    linhaDe(page, titulo).getByText(TEXTOS_DA_LISTA.editar, { exact: true })
  ).toBeVisible()
  await keyboard.press('Enter')
  await expect(campo(page, 'titulo')).toHaveValue(titulo)
})

test.describe('no celular, em 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('o menu: abre pelo botão e pelo teclado, prende o foco, fecha de quatro jeitos e devolve o foco', async ({
    page,
    cenario,
  }) => {
    await entrar(page, await cenario.novaConta('editor'))
    const { keyboard } = page
    const abrir = page.getByRole('button', { name: TEXTOS_DA_MOLDURA.abrirMenu })
    const fechar = page.getByRole('button', { name: TEXTOS_DA_MOLDURA.fecharMenu })
    const sair = page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair })
    await esperarOJavaScript(abrir)
    await expect(sair).toBeHidden()

    const fechamentos = {
      Esc: () => keyboard.press('Escape'),
      'o botão': () => keyboard.press('Enter'),
      'o toque fora': () => page.touchscreen.tap(385, 700),
    }
    for (const [nome, fecharComo] of Object.entries(fechamentos)) {
      await abrir.focus()
      await keyboard.press('Enter')
      await expect(fechar, 'o foco ao abrir').toBeFocused()
      await expect(sair).toBeVisible()
      /* O Tab dá a volta dentro do menu, nos dois sentidos. */
      await keyboard.press('Shift+Tab')
      await expect(sair, 'a volta para trás').toBeFocused()
      await keyboard.press('Tab')
      await expect(fechar, 'a volta para a frente').toBeFocused()
      await fecharComo()
      await expect(menuDoPainel(page), nome).toBeHidden()
      await expect(abrir, `o foco depois de ${nome}`).toBeFocused()
    }
    /* Escolher a tela em que já se está também fecha. */
    await abrir.tap()
    await expect(itemDoMenu(page, 'inicio')).toHaveAttribute('aria-current', 'page')
    await itemDoMenu(page, 'inicio').tap()
    await expect(menuDoPainel(page), 'escolher um destino').toBeHidden()
    await abrir.tap()
    await itemDoMenu(page, 'noticias').tap()
    await esperarALista(page)
    await expect(menuDoPainel(page)).toBeHidden()
    console.log(`menu no celular: fechamentos ${Object.keys(fechamentos).length + 1}`)
  })

  test.describe('sem JavaScript', () => {
    test.use({ javaScriptEnabled: false })
    test('o menu abre, fecha pelo Esc, leva às notícias e sai', async ({ page, cenario }) => {
      await entrar(page, await cenario.novaConta('editor'))
      const sair = page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair })
      await expect(sair).toBeHidden()
      await abrirMenu(page)
      await page.keyboard.press('Escape')
      await expect(sair).toBeHidden()
      await abrirMenu(page)
      await itemDoMenu(page, 'noticias').click()
      await esperarALista(page)
      await abrirMenu(page)
      await expect(itemDoMenu(page, 'noticias')).toHaveAttribute('aria-current', 'page')
      await sair.click()
      await expect(page).toHaveURL(ENTRADA)
      expect(await cookiesDaSessao(page), 'cookies depois de sair').toEqual([])
    })
  })
})
