import { NO_AR, PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  AVISOS_DO_FORMULARIO,
  CONTEUDO_DOS_EVENTOS,
  ERROS_DOS_CAMPOS,
  EXPLICACAO_DA_SITUACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/eventos/conteudo'
import { ID_INVENTADO } from '../acoes-do-painel'
import { TITULO_DA_404 } from '../e2e/nao-encontrada'
import {
  cookiesDaSessao,
  entrar,
  ENTRADA,
  esperarOJavaScript,
  EVENTO_NOVO,
  EVENTOS,
  expect,
  NA_PREVIA,
  NO_SITE_DOS_EVENTOS,
  test,
} from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import {
  abrirEmOutraAba,
  avisoCom,
  botaoDeSalvar,
  itemDoMenu,
  linhaDe,
  MAIS_DE_4_MB,
} from './apoio-das-noticias'
import {
  AS_19H,
  caixaDoFim,
  campo,
  CAMPOS,
  descricaoDe,
  DIA,
  esperarALista,
  esperarAviso,
  FINS_POR_FORA,
  lerCampos,
  linkDoEvento,
  noBanco,
  noveCampos,
  preencher,
  type Valores,
} from './apoio-dos-eventos'
import { conferirOsTitulos } from './no-site'

/*
 * OS EVENTOS NO PAINEL, PELA TELA (change painel-de-eventos, 4.1). O caminho inteiro está em
 * caminho-dos-eventos.painel.ts; os pedidos sem a tela, em pedidos-dos-eventos.painel.ts; os serviços fora, em
 * eventos-com-o-servico-fora.ts; e as medidas, em telas-dos-eventos.ts.
 */

for (const javaScriptEnabled of [true, false])
  test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
    test.use({ javaScriptEnabled })

    test('duas pessoas no mesmo evento: a segunda não apaga o que a primeira salvou, nem insistindo', async ({
      page,
      cenario,
      abrirOutro,
    }) => {
      const [ana, bia] = await Promise.all([
        cenario.novaConta('editor'),
        cenario.novaConta('administrador'),
      ])
      const evento = await cenario.novoEvento(ana)
      const doEvento = `${EVENTOS}/${evento.id}`
      const outra = await abrirOutro({ endereco: cenario.novoEndereco(), javaScriptEnabled })
      await entrar(page, ana)
      await entrar(outra, bia)
      await page.goto(doEvento)
      await outra.goto(doEvento)

      const daAna = noveCampos(cenario.tituloNovo('Da primeira'))
      await preencher(page, daAna, javaScriptEnabled)
      await botaoDeSalvar(page).click()
      await esperarALista(page)
      const salvo = await cenario.eventos()

      /* Duas vezes: sem JavaScript, a página roda de novo e lê a versão nova, que não pode ir parar no formulário. */
      const daBia = { ...noveCampos(cenario.tituloNovo('Da segunda')), fim: '', local: 'Outro' }
      await preencher(outra, daBia, javaScriptEnabled)
      for (const vez of [1, 2]) {
        await botaoDeSalvar(outra).click()
        await esperarAviso(outra, 'conflito')
        expect(await lerCampos(outra), `o texto dela, na vez ${vez}`).toEqual(daBia)
        expect(await cenario.eventos(), `o banco, na vez ${vez}`).toEqual(salvo)
      }

      /* "Abrir a versão salva" traz a da primeira, em outra aba. Agora, sim, a segunda salva. */
      const abrir = outra.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
      await expect(abrir).toHaveAttribute('href', doEvento)
      const oSalvo = await abrirEmOutraAba(outra, abrir)
      await expect(campo(oSalvo, 'titulo')).toHaveValue(daAna.titulo)
      await expect(avisoCom(oSalvo, AVISOS_DO_FORMULARIO.conflito)).toHaveCount(0)
      expect(await lerCampos(oSalvo), 'a versão salva').toEqual(daAna)
      expect(await lerCampos(outra), 'o texto dela, depois de abrir a salva').toEqual(daBia)
      await preencher(oSalvo, { titulo: daBia.titulo }, javaScriptEnabled)
      await botaoDeSalvar(oSalvo).click()
      await esperarALista(oSalvo)
      const finais = await cenario.eventos()
      expect(finais).toHaveLength(1)
      expect(finais[0]).toMatchObject({
        ...noBanco({ ...daAna, titulo: daBia.titulo }),
        autor_id: ana.id,
      })
      console.log(
        'evento, conflito: recusas 2 · gravados por cima 0 · salvos depois de abrir a nova 1'
      )
    })

    test('o evento arquivado por outra pessoa antes do envio: o aviso, e o que foi digitado fica', async ({
      page,
      cenario,
    }) => {
      const conta = await cenario.novaConta('editor')
      const evento = await cenario.novoEvento(conta)
      await entrar(page, conta)
      await page.goto(`${EVENTOS}/${evento.id}`)
      const digitado = noveCampos(cenario.tituloNovo('Arquivado no meio'))
      await preencher(page, digitado, javaScriptEnabled)
      await cenario.mudarEvento(evento, { arquivado: true })
      const arquivado = await cenario.eventos()
      for (const vez of [1, 2]) {
        await botaoDeSalvar(page).click()
        await esperarAviso(page, 'conflito')
        expect(await lerCampos(page), `o que foi digitado, na vez ${vez}`).toEqual(digitado)
        expect(await cenario.eventos(), `o banco, na vez ${vez}`).toEqual(arquivado)
      }
      const oSalvo = await abrirEmOutraAba(
        page,
        page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
      )
      await expect(oSalvo.getByText(EXPLICACAO_DA_SITUACAO.arquivada)).toBeVisible()
      await expect(oSalvo.getByRole('main')).toContainText(evento.titulo)
      console.log('evento arquivado antes do envio: envios 2 · textos perdidos 0 · gravados 0')
    })

    test('campos fora da forma: o erro em cada um, o digitado fica, e o corrigido é salvo uma vez', async ({
      page,
      cenario,
    }) => {
      await entrar(page, await cenario.novaConta('editor'))
      await page.goto(EVENTO_NOVO)
      let conferidos = 0
      const recusar = async (
        digitado: Valores,
        esperados: Partial<Record<keyof Valores, string>>
      ) => {
        await preencher(page, digitado, javaScriptEnabled)
        await botaoDeSalvar(page).click()
        await esperarAviso(page, 'invalida')
        const comErro = Object.entries(esperados) as [keyof Valores, string][]
        for (const [nome, frase] of comErro) {
          await expect(campo(page, nome), nome).toHaveAttribute('aria-invalid', 'true')
          expect(await descricaoDe(page, nome), `o erro de "${nome}"`).toContain(frase)
          conferidos += 1
        }
        await expect(page.locator('[aria-invalid="true"]')).toHaveCount(comErro.length)
        expect(await lerCampos(page), 'o que foi digitado').toEqual(digitado)
        const primeiro = CAMPOS.find((nome) => esperados[nome])
        if (javaScriptEnabled && primeiro) await expect(campo(page, primeiro)).toBeFocused()
        expect(await cenario.eventos(), 'gravou com erro').toEqual([])
      }
      const certos = noveCampos(cenario.tituloNovo('Evento'))
      await recusar(
        {
          titulo: '   ',
          data: '',
          tipo: 't'.repeat(61),
          descricao: 'd'.repeat(2001),
          local: 'l'.repeat(201),
          inicio: '',
          fim: '',
          observacao: 'o'.repeat(121),
          inscricao_url: 'http://exemplo.org.br',
        },
        {
          titulo: ERROS_DOS_CAMPOS.obrigatorio,
          data: ERROS_DOS_CAMPOS.obrigatorio,
          tipo: ERROS_DOS_CAMPOS.tamanho(60),
          descricao: ERROS_DOS_CAMPOS.tamanho(2000),
          local: ERROS_DOS_CAMPOS.tamanho(200),
          observacao: ERROS_DOS_CAMPOS.tamanho(120),
          inscricao_url: ERROS_DOS_CAMPOS.endereco,
        }
      )
      /* O fim sem início, o fim antes, o igual, e 00h00, que vale como sem hora. */
      await recusar({ ...certos, inicio: '' }, { inicio: ERROS_DOS_CAMPOS.fimSemInicio })
      await recusar({ ...certos, inicio: '00:00' }, { inicio: ERROS_DOS_CAMPOS.fimSemInicio })
      await recusar({ ...certos, fim: '18:59' }, { fim: ERROS_DOS_CAMPOS.fimAntes })
      await recusar({ ...certos, fim: '19:00' }, { fim: ERROS_DOS_CAMPOS.fimAntes })

      /* Corrige: grava uma vez, sem os espaços da ponta. */
      await preencher(page, { ...certos, titulo: `  ${certos.titulo} ` }, javaScriptEnabled)
      await botaoDeSalvar(page).click()
      await esperarALista(page)
      const gravados = await cenario.eventos()
      expect(gravados).toHaveLength(1)
      expect(gravados[0]).toMatchObject(noBanco(certos))
      console.log(`evento, erros nos campos: ${conferidos} conferidos · gravados com erro 0`)
      expect(conferidos).toBe(11)
    })

    /* D4: o fim que o formulário não sabe mostrar não se apaga calado. */
    for (const [caso, { linha, frase }] of Object.entries(FINS_POR_FORA))
      test(`um fim gravado ${caso}: a tela diz ao abrir, salvar sem resposta é recusado, e corrigir ou apagar grava`, async ({
        page,
        cenario,
      }) => {
        const conta = await cenario.novaConta('editor')
        const [aCorrigir, aApagar] = [
          await cenario.novoEvento(conta, linha),
          await cenario.novoEvento(conta, linha),
        ]
        const semInicio = caso === 'sem hora de início'
        await entrar(page, conta)
        const agora = async (id: string) => (await cenario.eventos()).find((um) => um.id === id)
        const abrirERecusar = async (evento: typeof aCorrigir) => {
          await page.goto(`${EVENTOS}/${evento.id}`)
          expect(await descricaoDe(page, 'fim'), 'ao abrir').toContain(frase)
          await expect(campo(page, 'fim')).toHaveValue('')
          await expect(caixaDoFim(page)).not.toBeChecked()
          await expect(avisoCom(page, AVISOS_DO_FORMULARIO.invalida)).toHaveCount(0)
          const tipo = `Mudado ${evento.titulo.slice(-3)}`
          await preencher(page, { tipo }, javaScriptEnabled)
          await botaoDeSalvar(page).click()
          await esperarAviso(page, 'invalida')
          expect(await descricaoDe(page, 'fim'), 'depois de salvar').toContain(frase)
          await expect(campo(page, 'tipo'), 'o digitado').toHaveValue(tipo)
          if (javaScriptEnabled) await expect(campo(page, 'fim')).toBeFocused()
          expect(await agora(evento.id), 'gravou sem resposta').toEqual(evento)
          return tipo
        }

        const corrigido = await abrirERecusar(aCorrigir)
        const horas = semInicio ? { inicio: '18:00', fim: '20:00' } : { fim: '20:00' }
        await preencher(page, horas, javaScriptEnabled)
        await botaoDeSalvar(page).click()
        await esperarALista(page)
        expect(await agora(aCorrigir.id), 'corrigido').toMatchObject({
          tipo: corrigido,
          data_evento: semInicio ? '2031-08-22T21:00:00+00:00' : aCorrigir.data_evento,
          data_fim: '2031-08-22T23:00:00+00:00',
        })

        const apagado = await abrirERecusar(aApagar)
        await caixaDoFim(page).check()
        await botaoDeSalvar(page).click()
        await esperarALista(page)
        expect(await agora(aApagar.id), 'apagado').toMatchObject({
          tipo: apagado,
          data_evento: aApagar.data_evento,
          data_fim: null,
        })
        /* Resolvido, a tela é a de qualquer evento. */
        await page.goto(`${EVENTOS}/${aApagar.id}`)
        await expect(campo(page, 'tipo')).toHaveValue(apagado)
        await expect(caixaDoFim(page)).toHaveCount(0)
        await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0)
        console.log(`fim gravado ${caso}: recusados 2 · corrigidos 1 · apagados 1 · calados 0`)
      })

    test('"Sair" na lista dos eventos, no novo, na edição e na confirmação: sai de todas', async ({
      page,
      cenario,
    }) => {
      const conta = await cenario.novaConta('editor')
      const { id } = await cenario.novoEvento(conta)
      let saidas = 0
      for (const tela of [EVENTOS, EVENTO_NOVO, `${EVENTOS}/${id}`, `${EVENTOS}/${id}/publicar`]) {
        await entrar(page, conta)
        await page.goto(tela)
        await expect(itemDoMenu(page, 'eventos')).toHaveAttribute('aria-current', 'page')
        await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
        await expect(page, `"Sair" em ${tela}`).toHaveURL(ENTRADA)
        expect(await cookiesDaSessao(page), `cookies depois de sair de ${tela}`).toEqual([])
        saidas += 1
      }
      console.log(`"Sair" nos eventos: telas ${saidas} · ficaram com sessão 0`)
      expect(saidas).toBe(4)
    })
  })

test('com as páginas da R2 desligadas: a lista, o evento novo e a edição abrem no painel, e o site não tem a página', async ({
  page,
  pedinte,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const rascunho = await cenario.novoEvento(conta)
  expect((await pedinte.get(NO_AR.origemDoSite + EVENTOS)).status(), 'a página do site').toBe(404)
  await entrar(page, conta)
  await itemDoMenu(page, 'eventos').click()
  await esperarALista(page)
  await linkDoEvento(page, rascunho.titulo, AS_19H).click()
  await expect(campo(page, 'titulo')).toHaveValue(rascunho.titulo)
  await page.goto(EVENTO_NOVO)
  await expect(campo(page, 'titulo')).toHaveValue('')
})

/*
 * O QUE O SITE MOSTRA (spec, "Quem visita o site não vê o rascunho"). Os três eventos estão no banco desde antes do
 * primeiro teste, os escondidos primeiro: o motivo está em apoio.ts, em `NO_SITE_DOS_EVENTOS`.
 */
soNoBancoLocal(
  'o rascunho e o arquivado não aparecem em /eventos do site, e o publicado, sim (só no banco local)',
  async ({ page, pedinte, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const { rascunho, arquivado, publicado } = NO_SITE_DOS_EVENTOS
    /* A sessão vai à mão, que é o caso pior: o navegador não a levaria até aqui. */
    await entrar(page, conta, PREVIA_COM_R2.origem)
    const cookie = (await page.context().cookies(PREVIA_COM_R2.origem + NA_PREVIA.inicio))
      .map(({ name, value }) => `${name}=${value}`)
      .join('; ')
    expect(cookie, 'a segunda visita não levaria sessão nenhuma').not.toBe('')
    let lidas = 0
    /* A inicial do site também mostra a agenda, e quem a confere é o teste das notícias (noticias.painel.ts): abri-la
       daqui guardaria por cinco minutos a lista das notícias, sem a testemunha de lá. */
    for (const origem of [R2_LIGADA.origemDoSite, PREVIA_COM_R2.origem])
      for (const headers of [undefined, { cookie }]) {
        const onde = `${origem}${EVENTOS}, ${headers ? 'com' : 'sem'} sessão`
        const resposta = await pedinte.get(origem + EVENTOS, { headers })
        expect(resposta.status(), onde).toBe(200)
        conferirOsTitulos(await resposta.text(), onde, {
          testemunha: publicado.titulo,
          naoAparecem: [rascunho.titulo, arquivado.titulo],
        })
        lidas += 1
      }
    console.log(
      `eventos no site: páginas lidas ${lidas} · com o publicado ${lidas} · com rascunho 0`
    )
    expect(lidas).toBe(4)

    /* No endereço do painel, o mesmo caminho é a lista, e ela mostra os três. */
    await entrar(page, conta, R2_LIGADA.origem)
    await page.goto(R2_LIGADA.origem + EVENTOS)
    await esperarALista(page, R2_LIGADA.origem)
    for (const { titulo } of [publicado, rascunho, arquivado])
      await expect(linhaDe(page, titulo)).toHaveCount(1)
    await expect(page.getByText(CONTEUDO_DOS_EVENTOS.titulo)).toHaveCount(0)
  }
)

test('o arquivado abre só para leitura, com o fim de outro dia, e o que não existe é a página não encontrada', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const arquivado = await cenario.novoEvento(conta, {
    arquivado: true,
    observacao: 'Vagas limitadas',
    inscricao_url: 'https://exemplo.org.br/inscricao',
    ...FINS_POR_FORA['em outro dia'].linha,
  })
  const semHora = await cenario.novoEvento(conta, {
    arquivado: true,
    data_evento: '2031-08-22T03:00:00Z',
  })
  await entrar(page, conta)
  await page.goto(EVENTOS)
  await expect(linkDoEvento(page, arquivado.titulo, AS_19H)).toHaveCount(0)
  await linkDoEvento(page, arquivado.titulo, AS_19H, TEXTOS_DA_LISTA.abrir).click()
  await expect(
    page.getByRole('heading', { level: 1, name: TEXTOS_DO_FORMULARIO.tituloDoArquivado })
  ).toBeVisible()
  const principal = page.getByRole('main')
  for (const texto of [
    EXPLICACAO_DA_SITUACAO.arquivada,
    ROTULO_DA_SITUACAO.arquivada,
    arquivado.titulo,
    'Vagas limitadas',
    DIA,
    '19h00',
    '23 de agosto de 2031, às 12h00',
    'https://exemplo.org.br/inscricao',
  ])
    await expect(principal).toContainText(texto)
  await expect(page.locator('main form, main input, main textarea')).toHaveCount(0)
  await expect(principal.locator('a[href^="https://exemplo"]'), 'o link se abre daqui').toHaveCount(
    0
  )
  await page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.voltarALista, exact: true }).click()
  await esperarALista(page)
  await page.goto(`${EVENTOS}/${semHora.id}`)
  await expect(principal).toContainText(TEXTOS_DO_FORMULARIO.semHora)

  let naoEncontrados = 0
  for (const id of [ID_INVENTADO, 'malformado', ID_INVENTADO.toUpperCase() + '0']) {
    const resposta = await page.goto(`${EVENTOS}/${id}`)
    expect(resposta?.status(), id).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: TITULO_DA_404 })).toBeVisible()
    naoEncontrados += 1
  }
  console.log(`edição do evento que não existe: ${naoEncontrados} endereços com 404`)
})

test('um evento que já passou: corrigir o local grava só o local, e ele continua em "Anteriores" e rascunho', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  const haUmMes = new Date(Date.now() - 30 * 24 * 60 * 60_000).toISOString().slice(0, 10)
  const evento = await cenario.novoEvento(conta, { data_evento: `${haUmMes}T22:00:00Z` })
  await entrar(page, conta)
  await page.goto(EVENTOS)
  const linha = linhaDe(page, evento.titulo)
  const naLista = async (local: string) => {
    for (const texto of [TEXTOS_DA_LISTA.lados.anteriores, ROTULO_DA_SITUACAO.rascunho, local])
      await expect(linha).toContainText(texto)
    await expect(linha).not.toContainText(TEXTOS_DA_LISTA.lados.proximos)
  }
  await naLista(evento.local ?? '')
  await linha.getByRole('link', { name: `Editar: ${evento.titulo}` }).click()
  const local = 'O lugar corrigido'
  await preencher(page, { local })
  await botaoDeSalvar(page).click()
  await esperarALista(page)
  await expect(avisoCom(page, AVISOS_DA_LISTA['alteracoes-salvas'])).toBeVisible()
  await naLista(local)
  const [salvo, ...outros] = await cenario.eventos()
  expect(outros).toEqual([])
  expect(salvo?.alterado_em, 'a versão não mudou').not.toBe(evento.alterado_em)
  expect(salvo).toEqual({ ...evento, local, alterado_em: salvo?.alterado_em })
  console.log(`evento de ${haUmMes}: corrigido 1 · mudou de lado 0 · mudou de situação 0`)
})

test('o aviso da lista dos eventos só sai da lista fechada, e o que não existe em nenhuma seção não vale', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  await page.goto(`${EVENTOS}?aviso=alteracoes-salvas`)
  await expect(avisoCom(page, AVISOS_DA_LISTA['alteracoes-salvas'])).toBeVisible()
  for (const aviso of ['Sua+senha+venceu', 'constructor', 'apagada', 'PUBLICADA']) {
    await page.goto(`${EVENTOS}?aviso=${aviso}`)
    await esperarALista(page)
    await expect(page.getByRole('alert').filter({ hasText: /./ }), aviso).toHaveCount(0)
  }
})

test('um evento com mais de 4 MB, pela tela: o aviso, e nada do que foi escrito se perde', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  await page.goto(EVENTO_NOVO)
  const enorme = {
    ...noveCampos(cenario.tituloNovo('Evento')),
    descricao: 'x'.repeat(MAIS_DE_4_MB),
  }
  await preencher(page, enorme)
  await botaoDeSalvar(page).click()
  await esperarAviso(page, 'sem-confirmacao')
  expect((await lerCampos(page)).descricao.length).toBe(MAIS_DE_4_MB)
  expect(await cenario.eventos(), 'o texto enorme foi gravado').toEqual([])
})

test('só pelo teclado: da lista ao evento novo, os nove campos, salvar com Enter, e a edição', async ({
  page,
  cenario,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  const { keyboard } = page
  const titulo = cenario.tituloNovo('Pelo teclado')
  await itemDoMenu(page, 'eventos').focus()
  await keyboard.press('Enter')
  await esperarALista(page)
  await page.getByRole('link', { name: TEXTOS_DA_LISTA.novo }).focus()
  await keyboard.press('Enter')
  await expect(campo(page, 'titulo')).toBeVisible()
  await esperarOJavaScript(page.locator('main form'))

  await campo(page, 'titulo').focus()
  const paradas: string[] = []
  const digitado = noveCampos(titulo)
  for (const nome of CAMPOS) {
    /* Os campos de data e de hora têm uma parada para cada parte, e uma para o calendário ou o relógio. */
    for (
      let i = 0;
      i < 5 && !(await campo(page, nome).evaluate((e) => e.matches(':focus')));
      i += 1
    )
      await keyboard.press('Tab')
    await expect(campo(page, nome), `o Tab não chegou a "${nome}"`).toBeFocused()
    paradas.push(nome)
    /* O que se digita na data e na hora depende da língua do navegador: ali, o valor entra pronto. */
    if (['data', 'inicio', 'fim'].includes(nome)) await campo(page, nome).fill(digitado[nome])
    else if (nome !== 'descricao') await keyboard.type(digitado[nome])
  }
  /* Os botões, na ordem da tela, um Tab de cada um para o seguinte. */
  const botoes = [
    botaoDeSalvar(page),
    page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar }),
    page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.cancelar }),
  ]
  for (const [i, botao] of botoes.entries()) {
    await keyboard.press('Tab')
    await expect(botao, `o botão ${i + 1} depois dos campos`).toBeFocused()
  }
  /* Enter num campo é "Salvar", e não "Revisar e publicar": guarda o rascunho e vai à lista. */
  await campo(page, 'titulo').focus()
  await keyboard.press('Enter')
  await esperarALista(page)
  await expect(avisoCom(page, AVISOS_DA_LISTA['rascunho-salvo'])).toBeVisible()
  const [salvo] = await cenario.eventos()
  expect(salvo).toMatchObject({ ...noBanco({ ...digitado, descricao: '' }), publicado: false })

  /* O ícone tem nome para quem ouve, com a data e a hora, e a dica para quem vê. */
  const editar = linkDoEvento(page, titulo, AS_19H)
  await editar.focus()
  await keyboard.press('Shift+Tab')
  await keyboard.press('Tab')
  await expect(editar).toBeFocused()
  await expect(
    linhaDe(page, titulo).getByText(TEXTOS_DA_LISTA.editar, { exact: true })
  ).toBeVisible()
  await keyboard.press('Enter')
  await expect(campo(page, 'titulo')).toHaveValue(titulo)
  console.log(
    `evento pelo teclado: campos ${paradas.length} · botões ${botoes.length} · fora da ordem 0`
  )
  expect(paradas).toHaveLength(9)
})
