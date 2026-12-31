import { PREVIA_COM_R2, R2_LIGADA } from '../../playwright.painel.config'
import {
  AVISOS_DA_LISTA,
  CONTEUDO_DOS_EVENTOS,
  ROTULO_DA_SITUACAO,
} from '../../src/features/eventos/conteudo'
import { entrar, EVENTOS, expect, NO_SITE_DOS_EVENTOS, servico, test } from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { avisoCom, linhaDe } from './apoio-das-noticias'
import { esperarALista } from './apoio-dos-eventos'
import {
  agirSemATela,
  diaDeBrasilia,
  publicarATestemunhaDoEvento,
  publicarEDesfazerOEvento,
} from './caminho-da-publicacao-dos-eventos'
import { comOFixoNoPassado, type BancoDoFixo } from './evento-fixo'
import { conferirOsTitulos } from './no-site'
import { MARCAS } from './pedidos-diretos'

/*
 * PUBLICAR UM EVENTO, VISTO NO SITE, NO CHROMIUM (change publicar-eventos, 4.1). O caminho, e por que é um de cada vez e
 * só no banco local, estão em caminho-da-publicacao-dos-eventos.ts. Sem JavaScript vem primeiro: o aviso ao site se repete
 * segundos depois, e o do caso com JavaScript, no mesmo servidor, cobriria a falta do aviso deste.
 */
for (const [nome, lugar] of [
  ['no endereço do painel', R2_LIGADA],
  ['na prévia', { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem }],
] as const)
  for (const javaScriptEnabled of [false, true])
    test.describe(javaScriptEnabled ? 'com JavaScript' : 'sem JavaScript', () => {
      test.use({ javaScriptEnabled })
      soNoBancoLocal(
        `eventos, ${nome}: revisar, publicar, corrigir, tirar do ar, mudar a data, arquivar e restaurar, e o site a cada passo (só no banco local)`,
        async ({ page, abrirOutro, cenario }) => {
          test.slow()
          const visita = await abrirOutro({ endereco: cenario.novoEndereco() })
          await publicarEDesfazerOEvento(page, visita, cenario, lugar, javaScriptEnabled)
        }
      )
    })

/* Arquivado antes da regra de hoje, pode ter ficado marcado como publicado no banco. ESTA PROVA NÃO SAI (gestor). */
soNoBancoLocal(
  'dois eventos arquivados antigos, ainda marcados como publicados, voltam como rascunho, e o site não os mostra em lugar nenhum (só no banco local)',
  async ({ page, pedinte, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const { origem, origemDoSite } = R2_LIGADA
    const antigo = (dias: number) =>
      cenario.novoEvento(conta, {
        publicado: true,
        arquivado: true,
        data_evento: `${diaDeBrasilia(dias)}T10:00:00-03:00`,
      })
    const antigos = [await antigo(1), await antigo(-1)]
    await entrar(page, conta, origem)
    const agir = agirSemATela(page, cenario, origem)
    const testemunhas = [
      await publicarATestemunhaDoEvento(agir, cenario, conta, 1),
      await publicarATestemunhaDoEvento(agir, cenario, conta, -1),
    ] as const
    for (const { id, titulo } of antigos) {
      await page.goto(origem + EVENTOS)
      await expect(linhaDe(page, titulo)).toContainText(ROTULO_DA_SITUACAO.arquivada)
      await linhaDe(page, titulo)
        .getByRole('button', { name: `Restaurar: ${titulo}, ` })
        .click()
      await expect(avisoCom(page, AVISOS_DA_LISTA.restaurada)).toBeVisible()
      await esperarALista(page, origem)
      await expect(linhaDe(page, titulo)).toContainText(ROTULO_DA_SITUACAO.rascunho)
      const depois = (await cenario.eventos()).find((evento) => evento.id === id)
      expect(depois).toMatchObject({ ...MARCAS.rascunho, titulo })
    }
    let lidas = 0
    for (const [endereco, testemunha] of [
      ['/', testemunhas[0]],
      [EVENTOS, testemunhas[0]],
      [`${EVENTOS}?lista=anteriores`, testemunhas[1]],
    ] as const) {
      const resposta = await pedinte.get(origemDoSite + endereco)
      expect(resposta.status()).toBe(200)
      conferirOsTitulos(await resposta.text(), endereco, {
        testemunha: testemunha.titulo,
        naoAparecem: antigos.map(({ titulo }) => titulo),
      })
      lidas += 1
    }
    console.log(`eventos arquivados antigos: restaurados 2 · publicados 0 · páginas lidas ${lidas}`)
    expect(lidas).toBe(3)
  }
)

/*
 * OS "ÚLTIMOS EVENTOS" DA INICIAL (D8). A página só os mostra sem nenhum evento de hoje em diante, e o fixo da suíte é de
 * amanhã: a data dele vai para o passado e volta, com a trava de evento-fixo.ts.
 */
soNoBancoLocal(
  'os últimos eventos da inicial: publicar mostra, tirar do ar e arquivar tiram, restaurar não devolve; e a data do evento fixo volta (só no banco local)',
  async ({ page, pedinte, cenario }) => {
    /* A trava, primeiro: com o endereço de outro banco, recusa sem tocar em linha nenhuma. */
    let tocadas = 0
    let feitas = 0
    const queConta: BancoDoFixo = {
      mudarAData: async () => {
        tocadas += 1
        return { error: null }
      },
    }
    for (const endereco of [
      'https://projeto.supabase.co',
      'https://127.0.0.1:54321',
      'http://127.0.0.1.exemplo.org',
    ])
      await expect(
        comOFixoNoPassado('2020-01-10T22:00:00Z', async () => void (feitas += 1), {
          endereco,
          banco: queConta,
        }),
        endereco
      ).rejects.toThrow('nada foi tocado')
    expect({ tocadas, feitas }, 'com outro banco').toEqual({ tocadas: 0, feitas: 0 })

    const conta = await cenario.novaConta('editor')
    const { origem, origemDoSite } = R2_LIGADA
    await entrar(page, conta, origem)
    const agir = agirSemATela(page, cenario, origem)

    const evento = await cenario.novoEvento(conta, {
      titulo: cenario.tituloNovo('Dos últimos'),
      data_evento: `${diaDeBrasilia(-1)}T10:00:00-03:00`,
    })
    const lidas: string[] = []
    await comOFixoNoPassado(`${diaDeBrasilia(-30)}T22:00:00Z`, async () => {
      /* Publicada pela ação, ela também faz o site largar a lista que tem o fixo no futuro. */
      const testemunha = await publicarATestemunhaDoEvento(agir, cenario, conta, -1)
      const ler = async (quando: string, aparece: boolean) => {
        const resposta = await pedinte.get(`${origemDoSite}/`)
        expect(resposta.status()).toBe(200)
        const texto = await resposta.text()
        expect(texto, `${quando}: a inicial não mostra os últimos`).toContain(
          CONTEUDO_DOS_EVENTOS.blocoDaInicial.tituloSemProximos
        )
        conferirOsTitulos(texto, `os últimos, ${quando}`, {
          testemunha: testemunha.titulo,
          aparecem: aparece ? [evento.titulo] : [],
          naoAparecem: aparece ? [] : [evento.titulo],
        })
        lidas.push(quando)
      }
      await ler('antes', false)
      for (const [nome, aparece] of [
        ['publicarEvento', true],
        ['tirarEventoDoAr', false],
        ['publicarEvento', true],
        ['arquivarEvento', false],
        ['restaurarEvento', false],
      ] as const) {
        await agir(nome, evento)
        await ler(`depois de ${nome}`, aparece)
      }
    })
    const { id, data_evento } = NO_SITE_DOS_EVENTOS.publicado
    const { data } = await servico.from('eventos').select('data_evento').eq('id', id).single()
    expect(Date.parse(data?.data_evento), 'a data do evento fixo não voltou').toBe(
      Date.parse(data_evento)
    )
    console.log(
      `últimos da inicial: leituras ${lidas.length}, todas com a testemunha · a trava recusou 3 bancos, linhas tocadas ${tocadas}`
    )
    expect(lidas).toHaveLength(6)
  }
)
