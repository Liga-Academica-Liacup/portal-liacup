import { QUE_CAI } from '../../playwright.painel.config'
import {
  AVISOS_DO_FORMULARIO,
  TEXTOS_DA_FOTO,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import { lisa, VERMELHO } from '../banco/fotos-geradas'
import {
  cookiesDaSessao,
  entrar,
  esperarOJavaScript,
  expect,
  mudarSessao,
  NOTICIA_NOVA,
  NOTICIAS,
  test,
} from './apoio'
import {
  arquivosDe,
  caixaDeTirar,
  campoDaDescricao,
  escolher,
  esperarAFoto,
  naPorta,
  porFoto,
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
import type { abrirIntermediario } from './intermediario'

/*
 * A FOTO COM UM SERVIÇO FORA (change imagem-das-noticias, 4.1; design D5): o armazenamento, o banco e o serviço de
 * contas, um de cada vez. A tabela de falhas do D5 se prova em tests/banco/; aqui, o que a pessoa lê e o que não
 * perde. Não é um arquivo de teste: o intermediário é um só, e quem registra estes casos, com os outros que o usam, é
 * a-servico-fora.painel.ts.
 */
type Servico = Awaited<ReturnType<typeof abrirIntermediario>>

const O_ARMAZENAMENTO = / \/storage\//
const O_ENVIO = /^POST \/storage\/v1\/object\//
const ESCREVER = /^(POST|PATCH) \/rest\/v1\/noticias/
/** O banco inteiro: nem grava, nem se lê. */
const O_BANCO = / \/rest\/v1\/noticias/
const DESCRICAO = 'Uma mancha azul.'
const boa = () => lisa(640, 480).jpeg().toBuffer()
const guardada = () => lisa(320, 200, VERMELHO).webp().toBuffer()

/** Registra os casos. `pegar` devolve o intermediário aberto, e o arquivo que chama o solta depois de cada um. */
export function aFotoComOServicoFora(pegar: () => Servico) {
  let servico: Servico
  test.beforeEach(() => {
    servico = pegar()
  })

  for (const javaScriptEnabled of [true, false]) {
    const como = `${javaScriptEnabled ? 'com' : 'sem'} JavaScript`

    soNoBancoLocal(
      `o armazenamento fora ao salvar, ${como}: nada é salvo, a frase diz da foto, o texto fica, e com ele de volta salva (só no banco local)`,
      async ({ cenario, abrirOutro }) => {
        test.slow()
        const conta = await cenario.novaConta('editor')
        const foto_arquivo = await cenario.novaFoto(await guardada())
        const noticia = await cenario.novaNoticia(conta, { foto_arquivo, foto_descricao: 'Antes.' })
        const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
        await entrar(page, conta)
        let casos = 0
        for (const [tela, jeito] of [
          [NOTICIA_NOVA, 'fora'],
          [`${NOTICIAS}/${noticia.id}`, 'fora'],
          [NOTICIA_NOVA, 'mudo'],
        ] as const) {
          await page.goto(tela)
          const digitado = seisCampos(cenario.tituloNovo('Sem armazenamento'))
          await preencher(page, digitado, javaScriptEnabled)
          await porFoto(page, await boa(), DESCRICAO, javaScriptEnabled)
          const antes = await cenario.noticias()
          if (jeito === 'fora') servico.barrar(O_ARMAZENAMENTO)
          else servico.calar(O_ENVIO)
          await botaoDeSalvar(page).click()
          await expect(avisoCom(page, TEXTOS_DA_FOTO.naoGuardada)).toBeVisible({ timeout: 15_000 })
          expect(servico.barrados(), `${jeito}: pedidos que caíram`).toBeGreaterThan(0)
          expect(await lerCampos(page), `${jeito}: o que foi digitado em ${tela}`).toEqual(digitado)
          await expect(campoDaDescricao(page)).toHaveValue(DESCRICAO)
          expect(await cenario.noticias(), `${jeito}: gravou sem a foto`).toEqual(antes)

          servico.barrar(null)
          servico.calar(null)
          /* Mudo, o armazenamento guardou o arquivo e não disse: ele fica sem dono, e a limpeza o leva. */
          cenario.usarFotos(arquivosDe(conta))
          /* Sem JavaScript, o navegador não guarda a escolha. Com ele, basta tentar de novo. */
          if (!javaScriptEnabled) await escolher(page, await boa())
          await botaoDeSalvar(page).click()
          await esperarALista(page)
          const salva = (await cenario.noticias()).find(({ titulo }) => titulo === digitado.titulo)
          expect(salva, `${jeito}: não salvou depois`).toMatchObject({ foto_descricao: DESCRICAO })
          casos += 1
        }
        console.log(`armazenamento fora ao salvar, ${como}: envios ${casos} · textos perdidos 0`)
        expect(casos).toBe(3)
      }
    )

    soNoBancoLocal(
      `o banco inteiro fora ao trocar e ao tirar a foto, ${como}: sem confirmação, com a versão salva, nada gravado, nenhum arquivo a mais nem a menos, e o texto fica (só no banco local)`,
      async ({ cenario, abrirOutro }) => {
        test.slow()
        const conta = await cenario.novaConta('editor')
        const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
        await entrar(page, conta)
        let casos = 0
        for (const passo of ['trocar', 'tirar'] as const) {
          const foto_arquivo = await cenario.novaFoto(await guardada())
          const { id } = await cenario.novaNoticia(conta, {
            foto_arquivo,
            foto_descricao: 'Antes.',
          })
          const lida = async () => (await cenario.noticias()).find((noticia) => noticia.id === id)
          await page.goto(`${NOTICIAS}/${id}`)
          const digitado = seisCampos(cenario.tituloNovo(`Banco fora ao ${passo}`))
          await preencher(page, digitado, javaScriptEnabled)
          if (passo === 'trocar') await porFoto(page, await boa(), DESCRICAO, javaScriptEnabled)
          else await caixaDeTirar(page).check()
          const antes = await lida()
          const arquivosAntes = arquivosDe(conta, foto_arquivo)
          expect(arquivosAntes, 'a foto da notícia').toContain(foto_arquivo)

          servico.barrar(O_BANCO)
          await botaoDeSalvar(page).click()
          await expect(avisoCom(page, AVISOS_DO_FORMULARIO.indisponivel)).toBeVisible()
          await expect(
            page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.abrirVersaoSalva })
          ).toBeVisible()
          expect(servico.barrados(), `${passo}: pedidos ao banco que caíram`).toBeGreaterThan(0)
          expect(await lerCampos(page), `${passo}: o que foi digitado`).toEqual(digitado)
          if (passo === 'trocar') await expect(campoDaDescricao(page)).toHaveValue(DESCRICAO)
          else await expect(caixaDeTirar(page), 'a escolha de tirar').toBeChecked()
          expect(await lida(), `${passo}: gravou com o banco fora`).toEqual(antes)
          expect(arquivosDe(conta, foto_arquivo), `${passo}: os arquivos no armazenamento`).toEqual(
            arquivosAntes
          )

          servico.barrar(null)
          if (passo === 'trocar' && !javaScriptEnabled) await escolher(page, await boa())
          await botaoDeSalvar(page).click()
          await esperarALista(page)
          const salva = await lida()
          expect(salva?.titulo, `${passo}: não salvou depois`).toBe(digitado.titulo)
          if (passo === 'trocar') {
            expect(salva?.foto_descricao).toBe(DESCRICAO)
            expect(salva?.foto_arquivo).not.toBe(foto_arquivo)
          } else expect(salva).toMatchObject({ foto_arquivo: null, foto_descricao: null })
          casos += 1
        }
        console.log(
          `banco fora com a foto, ${como}: envios ${casos} · gravaram 0 · arquivos a mais ou a menos 0`
        )
        expect(casos).toBe(2)
      }
    )

    soNoBancoLocal(
      `o banco grava a troca da foto e não responde, ${como}: a notícia fica com a nova, e a segunda tentativa não a apaga (só no banco local)`,
      async ({ cenario, abrirOutro }) => {
        test.slow()
        const conta = await cenario.novaConta('editor')
        const antiga = await cenario.novaFoto(await guardada())
        const noticia = await cenario.novaNoticia(conta, {
          foto_arquivo: antiga,
          foto_descricao: 'Antes.',
        })
        const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
        await entrar(page, conta)

        /* Ao criar. */
        await page.goto(NOTICIA_NOVA)
        const nova = seisCampos(cenario.tituloNovo('Sem resposta'))
        await preencher(page, nova, javaScriptEnabled)
        await porFoto(page, await boa(), DESCRICAO, javaScriptEnabled)
        servico.calar(ESCREVER)
        await botaoDeSalvar(page).click()
        await expect(avisoCom(page, AVISOS_DO_FORMULARIO['sem-confirmacao'])).toBeVisible({
          timeout: 15_000,
        })
        servico.calar(null)
        expect(await lerCampos(page), 'o que foi digitado').toEqual(nova)
        const criada = (await cenario.noticias()).find(({ titulo }) => titulo === nova.titulo)
        expect(criada).toMatchObject({ foto_descricao: DESCRICAO })
        expect(arquivosDe(conta), 'a foto da criada').toEqual([criada?.foto_arquivo])
        await page.goto(`${NOTICIAS}/${criada?.id}`)
        await esperarAFoto(page.getByRole('main'), naPorta(criada?.foto_arquivo ?? ''), DESCRICAO)

        /* Ao trocar. */
        await page.goto(`${NOTICIAS}/${noticia.id}`)
        if (javaScriptEnabled) await esperarOJavaScript(page.locator('main form'))
        await porFoto(page, await boa(), DESCRICAO, javaScriptEnabled)
        servico.calar(ESCREVER)
        await botaoDeSalvar(page).click()
        await expect(avisoCom(page, AVISOS_DO_FORMULARIO.indisponivel)).toBeVisible({
          timeout: 15_000,
        })
        servico.calar(null)
        const trocada = (await cenario.noticias()).find(({ id }) => id === noticia.id)
        expect(trocada?.foto_descricao, 'a troca não foi gravada').toBe(DESCRICAO)
        expect(trocada?.foto_arquivo).not.toBe(antiga)
        /* Sem contar com a ordem em que o armazenamento diz que os recebeu: ela vem do relógio do banco. */
        const depois = arquivosDe(conta)
        expect(depois.toSorted()).toEqual([criada?.foto_arquivo, trocada?.foto_arquivo].toSorted())

        if (!javaScriptEnabled) await escolher(page, await boa())
        await botaoDeSalvar(page).click()
        await expect(avisoCom(page, AVISOS_DO_FORMULARIO.conflito)).toBeVisible()
        expect(arquivosDe(conta), 'a segunda tentativa deixou ou apagou uma foto').toEqual(depois)
        await page.goto(`${NOTICIAS}/${noticia.id}`)
        await esperarAFoto(page.getByRole('main'), naPorta(trocada?.foto_arquivo ?? ''), DESCRICAO)
        console.log(
          `o banco grava e não responde, ${como}: notícias sem a foto delas 0 · acusadas 0`
        )
      }
    )

    soNoBancoLocal(
      `o armazenamento fora ao abrir a edição, ${como}: a descrição aparece no lugar da foto, e salvar o texto funciona (só no banco local)`,
      async ({ cenario, abrirOutro }) => {
        const conta = await cenario.novaConta('editor')
        const foto_arquivo = await cenario.novaFoto(await guardada())
        const noticia = await cenario.novaNoticia(conta, { foto_arquivo, foto_descricao: 'Antes.' })
        const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
        await entrar(page, conta)
        servico.barrar(O_ARMAZENAMENTO)
        await page.goto(`${NOTICIAS}/${noticia.id}`)
        const noLugar = page
          .getByRole('group', { name: TEXTOS_DA_FOTO.titulo, exact: true })
          .locator('span[aria-hidden="true"]', { hasText: 'Antes.' })
        await expect(noLugar).toBeVisible()
        await expect
          .poll(() => noLugar.evaluate((texto) => Number(getComputedStyle(texto).opacity)))
          .toBe(1)
        expect(servico.barrados(), 'pedidos que caíram').toBeGreaterThan(0)
        const titulo = cenario.tituloNovo('Só o texto')
        await preencher(page, { titulo }, javaScriptEnabled)
        await botaoDeSalvar(page).click()
        await esperarALista(page)
        expect(await cenario.noticias()).toMatchObject([{ titulo, foto_arquivo }])
      }
    )
  }

  /*
   * O SERVIÇO DE CONTAS FALHA SÓ ENQUANTO A FOTO CARREGA, e volta antes de a pessoa salvar. Sem foto, essa falha não
   * tem efeito nenhum: ninguém perguntou nada ao serviço. Com ela, a página já está aberta, e quem recebe a falha é o
   * pedido da foto. A pessoa não pode perder a sessão por isso, porque só saberia ao salvar, e perderia o texto.
   *
   * Com o token vencido entre a página e a foto, quem cai é a renovação dele, no src/proxy.ts, antes da guarda
   * (Q12). O teste o vence mudando a validade guardada no cookie do navegador, só na memória.
   */
  for (const [quando, comFoto, vencido] of [
    ['sem foto', false, false],
    ['enquanto a foto carrega', true, false],
    ['enquanto a foto carrega e com o token vencido', true, true],
  ] as const)
    soNoBancoLocal(
      `o serviço de contas falha por um instante com a edição já aberta, ${quando}: a sessão continua, e o que foi escrito é salvo (só no banco local)`,
      async ({ page, cenario }) => {
        const conta = await cenario.novaConta('editor')
        const foto_arquivo = comFoto ? await cenario.novaFoto(await guardada()) : null
        const noticia = await cenario.novaNoticia(conta, {
          foto_arquivo,
          foto_descricao: comFoto ? 'Antes.' : null,
        })
        await entrar(page, conta)
        /* Com o token válido, o que cai é a pergunta sobre a conta. Com ele vencido, só a renovação. */
        const AS_CONTAS = vencido
          ? /^POST \/auth\/v1\/token\?grant_type=refresh_token/
          : / \/auth\//
        const respostas: { status: number; levaCookie: boolean }[] = []
        await page.route(`**${naPorta('*')}`, async (rota) => {
          if (vencido)
            await mudarSessao(
              page,
              { expires_at: Math.floor(Date.now() / 1000) - 60 },
              QUE_CAI.origem
            )
          servico.barrar(AS_CONTAS)
          await rota.continue()
        })
        page.on('response', async (resposta) => {
          if (new URL(resposta.url()).pathname === naPorta(foto_arquivo ?? ''))
            respostas.push({
              status: resposta.status(),
              levaCookie: (await resposta.headerValue('set-cookie')) !== null,
            })
        })
        await page.goto(`${NOTICIAS}/${noticia.id}`, { waitUntil: 'networkidle' })
        if (!comFoto) servico.barrar(AS_CONTAS)
        const caidos = servico.barrados()
        if (vencido) expect(caidos, 'renovações que caíram').toBeGreaterThan(0)
        else expect(caidos, 'pedidos ao serviço de contas que caíram').toBe(comFoto ? 1 : 0)
        servico.barrar(null)
        await expect
          .poll(() => respostas, { message: 'a resposta da foto' })
          .toEqual(comFoto ? [{ status: 404, levaCookie: false }] : [])

        const titulo = cenario.tituloNovo('Escrito com calma')
        await preencher(page, { titulo })
        const sessao = await cookiesDaSessao(page, QUE_CAI.origem)
        await botaoDeSalvar(page).click()
        await expect
          .poll(() => new URL(page.url()).pathname, { message: 'para onde "Salvar" levou' })
          .not.toBe(`${NOTICIAS}/${noticia.id}`)
        const [depois] = await cenario.noticias()
        console.log(
          `falha das contas, ${quando}: pedidos que caíram ${caidos} · cookies da sessão ${sessao.length} · "Salvar" ` +
            `levou a ${new URL(page.url()).pathname} · salvou ${depois?.titulo === titulo ? 1 : 0}`
        )
        expect(sessao, 'a falha da foto encerrou a sessão').toHaveLength(1)
        expect(depois?.titulo, 'o que foi escrito se perdeu').toBe(titulo)
        await esperarALista(page)
      }
    )
}
