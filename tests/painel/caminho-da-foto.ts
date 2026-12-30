/*
 * A FOTO DE UMA NOTÍCIA, DO FORMULÁRIO AO SITE, E DE VOLTA (change imagem-das-noticias, 4.1; specs
 * foto-das-noticias, painel-de-noticias e pagina-noticias). Não é teste: usam-no foto.sozinho.painel.ts, no
 * Chromium, e a-foto-no-webkit.sozinho.painel.ts, no motor do iPhone.
 *
 * Escreve, põe a foto, revisa, publica, vê no site, troca, tira, põe outra, tira do ar, publica de novo, arquiva e
 * restaura, sempre pela tela. DEPOIS DE CADA PASSO, a foto é pedida pelas duas portas, por quem visita, por uma
 * conta sem papel e pela diretoria. Onde ela deixa de abrir, confere-se o prazo: a memória do servidor ainda a mostra, e
 * a fecha aos 60 segundos da leitura (ateDeixarDeAbrir). O rascunho aberto no painel continua fechado no site.
 *
 * SÓ NO BANCO LOCAL e UM DE CADA VEZ, como caminho-da-publicacao.ts, e pelo mesmo motivo.
 */
import type { Page } from '@playwright/test'
import {
  AVISOS_DA_LISTA,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_FOTO,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import type { AcaoSobreANoticia } from '../../src/lib/supabase/ciclo-de-vida'
import { dadosEscondidos, fotoComDados, lisa, VERMELHO } from '../banco/fotos-geradas'
import { abrirPedinte } from '../pedido-fora-do-navegador'
import {
  entrar,
  esperarOJavaScript,
  expect,
  telasEm,
  type Cenario,
  type NoticiaNoBanco,
} from './apoio'
import {
  ateDeixarDeAbrir,
  caixaDeTirar,
  campoDaDescricao,
  conferirAsPortas,
  esperarAFoto,
  naPorta,
  noPainel,
  porFoto,
  sessaoDe,
  vigiarAPolitica,
  type Lugar,
  type SituacaoDaFoto,
} from './apoio-da-foto'
import {
  avisoCom,
  botaoDaAcao,
  botaoDeSalvar,
  esperarALista,
  iconeDe,
  linkDaEdicao,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { NO_SITE, publicarATestemunha, visitar } from './no-site'

const AVISO_DA_ACAO: Readonly<Record<AcaoSobreANoticia, string>> = {
  publicar: AVISOS_DA_LISTA.publicada,
  'tirar-do-ar': AVISOS_DA_LISTA['fora-do-ar'],
  arquivar: AVISOS_DA_LISTA.arquivada,
  restaurar: AVISOS_DA_LISTA.restaurada,
}

type QuemAnda = {
  /** O navegador da diretoria. */
  page: Page
  /** O de quem visita o site, sem sessão. */
  visita: Page
  /** A sessão de uma conta que perdeu o papel. */
  semPapel: string
}

export async function levarAFotoAoSite(
  { page, visita, semPapel }: QuemAnda,
  cenario: Cenario,
  lugar: Lugar,
  comJavaScript: boolean
) {
  const { origem, origemDoSite } = lugar
  const telas = telasEm(origem)
  const politicas = [vigiarAPolitica(page), vigiarAPolitica(visita)]
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta, origem)
  const quem = { diretoria: await sessaoDe(page, origem), semPapel }
  const testemunha = await publicarATestemunha(page, cenario, conta, origem, '2999-12-30')
  const nova = { ...seisCampos(cenario.tituloNovo('Com foto')), data_noticia: '2999-12-31' }
  const { titulo } = nova
  const tempos: string[] = []
  let respostas = 0
  let visitas = 0

  const noBanco = async (): Promise<NoticiaNoBanco> => {
    const achada = (await cenario.noticias()).find((noticia) => noticia.titulo === titulo)
    if (!achada) throw new Error('a notícia não está no banco')
    return achada
  }
  /** A foto que a notícia tem agora no banco, com a descrição dada. */
  const fotoNoBanco = async (descricao: string): Promise<string> => {
    const { foto_arquivo, foto_descricao } = await noBanco()
    expect(foto_descricao).toBe(descricao)
    if (!foto_arquivo) throw new Error('a notícia não tem foto no banco')
    return foto_arquivo
  }
  const asPortas = async (arquivo: string, situacao: SituacaoDaFoto, quando: string) => {
    respostas += await conferirAsPortas(lugar, quem, arquivo, situacao, quando)
  }
  /** Quem visita abre as três páginas. `foto` é a do cartão; `null`, o cartão sem foto; sem nada, sem cartão. */
  const noSite = async (quando: string, foto?: { arquivo: string; descricao: string } | null) => {
    for (const endereco of NO_SITE) {
      await visitar(visita, origemDoSite, endereco, quando, {
        testemunha: testemunha.titulo,
        ...(foto === undefined ? { naoAparecem: [titulo] } : { aparecem: [titulo] }),
      })
      visitas += 1
      if (foto === undefined) continue
      const cartao = visita.getByRole('article').filter({ hasText: titulo })
      if (foto) await esperarAFoto(cartao, naPorta(foto.arquivo), foto.descricao)
      else await expect(cartao.locator('img'), `${quando}: ${endereco}`).toHaveCount(0)
    }
  }
  const abrirAEdicao = async (atual?: { arquivo: string; descricao: string }) => {
    await linkDaEdicao(page, titulo).click()
    if (comJavaScript) await esperarOJavaScript(page.locator('main form'))
    if (!atual) return expect(caixaDeTirar(page)).toHaveCount(0)
    await esperarAFoto(
      page.getByRole('group', { name: TEXTOS_DA_FOTO.titulo, exact: true }),
      noPainel(origem, atual.arquivo),
      atual.descricao
    )
    await expect(campoDaDescricao(page)).toHaveValue(atual.descricao)
  }
  const salvar = async () => {
    await botaoDeSalvar(page).click()
    await esperarALista(page, origem)
    await expect(avisoCom(page, AVISOS_DA_LISTA['alteracoes-salvas'])).toBeVisible()
  }
  /** Uma ação da lista. Se a foto sai do ar com ela, confere até quando ela ainda abre. */
  const fazer = async (acao: AcaoSobreANoticia, foto: string, fechou: boolean) => {
    const botao = acao === 'restaurar' ? iconeDe(page, acao, titulo) : botaoDaAcao(page, acao)
    if (acao !== 'restaurar') await iconeDe(page, acao, titulo).click()
    if (comJavaScript) await esperarOJavaScript(botao)
    const agir = async () => {
      await botao.click()
      await esperarALista(page, origem)
      await expect(avisoCom(page, AVISO_DA_ACAO[acao])).toBeVisible()
    }
    if (!fechou) return agir()
    tempos.push(`${acao}: ${await ateDeixarDeAbrir(origemDoSite, foto, agir)}`)
  }

  /* Escreve, põe a foto e revisa. A foto leva o lugar, o aparelho e a data escondidos. */
  const primeira = { arquivo: '', descricao: 'Uma mancha azul com um canto vermelho.' }
  const doAparelho = await fotoComDados()
  expect(await dadosEscondidos(doAparelho), 'a foto não tem o que tirar').toMatchObject({
    aparelho: 'Aparelho de teste',
    data: '2026:12:30 10:00:00',
    graus: 15,
  })
  await page.goto(origem + telas.nova)
  await preencher(page, nova, comJavaScript)
  await porFoto(page, doAparelho, primeira.descricao, comJavaScript)
  await page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: TEXTOS_DA_CONFIRMACAO.publicar.pergunta })
  ).toBeVisible()
  expect(await noBanco()).toMatchObject({ ...nova, publicado: false, arquivado: false })
  primeira.arquivo = await fotoNoBanco(primeira.descricao)
  /* A confirmação mostra a foto antes de ir ao ar, pela porta do painel. Aberta ali, ela não passa a abrir no site. */
  await esperarAFoto(
    page.getByRole('main').getByRole('article'),
    noPainel(origem, primeira.arquivo),
    primeira.descricao
  )
  await asPortas(primeira.arquivo, 'escondida', 'em rascunho')
  await noSite('em rascunho')

  /* Publica. O 404 de antes não ficou guardado: a foto abre logo. */
  if (comJavaScript) await esperarOJavaScript(botaoDaAcao(page, 'publicar'))
  await botaoDaAcao(page, 'publicar').click()
  await esperarALista(page, origem)
  await asPortas(primeira.arquivo, 'no-ar', 'publicada')
  await noSite('publicada', primeira)
  const publicada = await (
    await abrirPedinte().get(origemDoSite + naPorta(primeira.arquivo))
  ).body()
  expect(await dadosEscondidos(publicada), 'a foto do site traz dados escondidos').toMatchObject({
    aparelho: undefined,
    data: undefined,
    graus: undefined,
    outros: 0,
  })

  /* Troca. */
  const segunda = { arquivo: '', descricao: 'Uma mancha vermelha.' }
  await abrirAEdicao(primeira)
  const vermelha = await lisa(900, 600, VERMELHO).png().toBuffer()
  await porFoto(page, vermelha, segunda.descricao, comJavaScript)
  tempos.push(`trocar: ${await ateDeixarDeAbrir(origemDoSite, primeira.arquivo, salvar)}`)
  segunda.arquivo = await fotoNoBanco(segunda.descricao)
  await asPortas(primeira.arquivo, 'apagada', 'trocada, a antiga')
  await asPortas(segunda.arquivo, 'no-ar', 'trocada, a nova')
  await noSite('trocada', segunda)

  /* Tira. A notícia continua no site, sem foto. */
  await abrirAEdicao(segunda)
  await caixaDeTirar(page).check()
  tempos.push(`tirar: ${await ateDeixarDeAbrir(origemDoSite, segunda.arquivo, salvar)}`)
  expect(await noBanco()).toMatchObject({ foto_arquivo: null, foto_descricao: null })
  await asPortas(segunda.arquivo, 'apagada', 'tirada')
  await noSite('tirada', null)

  /* Põe outra, e percorre as situações com ela. */
  const terceira = { arquivo: '', descricao: 'Outra mancha, azul.' }
  await abrirAEdicao()
  await porFoto(page, await lisa(900, 600).webp().toBuffer(), terceira.descricao, comJavaScript)
  await salvar()
  terceira.arquivo = await fotoNoBanco(terceira.descricao)
  await asPortas(terceira.arquivo, 'no-ar', 'posta de novo')
  await noSite('posta de novo', terceira)
  for (const [acao, situacao] of [
    ['tirar-do-ar', 'escondida'],
    ['publicar', 'no-ar'],
    ['arquivar', 'escondida'],
    ['restaurar', 'escondida'],
  ] as const) {
    await fazer(acao, terceira.arquivo, acao === 'tirar-do-ar' || acao === 'arquivar')
    await asPortas(terceira.arquivo, situacao, `depois de ${acao}`)
    await noSite(`depois de ${acao}`, situacao === 'no-ar' ? terceira : undefined)
    expect(await fotoNoBanco(terceira.descricao), `${acao} mudou a foto`).toBe(terceira.arquivo)
  }

  const barradas = [await politicas[0]?.provar(), await politicas[1]?.provar()]
  console.log(
    `a foto em ${new URL(origem).hostname}, ${comJavaScript ? 'com' : 'sem'} JavaScript: respostas ` +
      `das portas ${respostas} · visitas ao site ${visitas} · até deixar de abrir, pela memória: ` +
      `${tempos.join(' · ')} · violações da política ${barradas.join(' e ')}`
  )
  expect(respostas).toBe(10 * 6)
  expect(visitas).toBe(9 * NO_SITE.length)
  expect(tempos).toHaveLength(4)
  expect(barradas).toEqual([0, 0])
}
