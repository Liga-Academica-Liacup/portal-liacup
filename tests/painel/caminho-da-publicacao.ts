/*
 * DO RASCUNHO AO SITE, E DE VOLTA (change publicar-noticias, 4.1; spec publicacao-do-site e
 * painel-de-noticias). Não é teste: usam-no publicacao.sozinho.painel.ts, no Chromium, e
 * a-publicacao-no-webkit.sozinho.painel.ts, no motor do iPhone.
 *
 * Escreve, revisa, para no meio, publica, corrige, tira do ar, publica de novo, arquiva, restaura e sai,
 * sempre pela tela. DEPOIS DE CADA PASSO, QUEM VISITA O SITE ABRE a inicial, `/noticias` e a categoria.
 *
 * A VISITA DE ANTES É O QUE PROVA A DE DEPOIS: ela deixa a resposta guardada há poucos segundos, e sem a
 * expiração o site continuaria com ela por cinco minutos. O site é o do MESMO servidor em que se agiu. EM TODA
 * VISITA HÁ UMA TESTEMUNHA NO AR, e sem ela à vista a visita reprova (no-site.ts).
 *
 * SÓ NO BANCO LOCAL, porque a notícia fica publicada, e UM DE CADA VEZ (`.sozinho`): por alguns segundos
 * depois de cada mudança, uma leitura que já estava em curso ainda pode guardar a versão de antes (limite
 * declarado, design D5), e outro teste a faria.
 */
import type { Page } from '@playwright/test'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  EFEITO_DO_PASSO,
  EXPLICACAO_DA_SITUACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '../../src/features/noticias/conteudo'
import type { SituacaoDaNoticia } from '../../src/features/noticias/tipos'
import type { AcaoSobreANoticia } from '../../src/lib/supabase/ciclo-de-vida'
import type { PassoComConfirmacao } from '../../src/lib/utils/painel-publicado'
import {
  abrirMenu,
  cookiesDaSessao,
  entrar,
  esperarOJavaScript,
  expect,
  type Cenario,
  type NoticiaNoBanco,
} from './apoio'
import {
  avisoCom,
  botaoDaAcao,
  botaoDeSalvar,
  esperarALista,
  iconeDe,
  linhaDe,
  linkDaEdicao,
  preencher,
  seisCampos,
} from './apoio-das-noticias'
import { NO_SITE, publicarATestemunha, visitar } from './no-site'
import { vigiarEnderecos } from './vigiar-enderecos'

type Lugar = {
  /** O endereço do painel. */
  origem: string
  /** O do site, no mesmo servidor. Na prévia, é o mesmo. */
  origemDoSite: string
}

export async function publicarEDesfazer(
  page: Page,
  /** O navegador de quem visita o site, sem sessão. */
  visita: Page,
  cenario: Cenario,
  { origem, origemDoSite }: Lugar,
  comJavaScript: boolean
) {
  const nova = {
    ...seisCampos(cenario.tituloNovo('Encontro')),
    /* A primeira das três da inicial. */
    data_noticia: '2999-12-31',
  }
  const { telas, contagem, naTela, terminar } = vigiarEnderecos(page, origem, comJavaScript, {
    acoes: 9,
    paraFora: [nova.link_externo],
  })
  const cabeca = (nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
  let visitas = 0
  /** Está no ar em toda visita. Só existe depois de entrar. */
  const noAr: { testemunha?: NoticiaNoBanco } = {}

  /** A visita seguinte, uma vez em cada página: quais títulos aparecem, e quais não. */
  const noSite = async (quando: string, aparecem: string[], naoAparecem: string[]) => {
    const { testemunha } = noAr
    if (!testemunha) throw new Error('sem testemunha, a visita não prova nada')
    const espera = { testemunha: testemunha.titulo, aparecem, naoAparecem }
    for (const endereco of NO_SITE) {
      await visitar(visita, origemDoSite, endereco, quando, espera)
      visitas += 1
    }
  }
  const noBanco = async (): Promise<NoticiaNoBanco> => {
    const todas = await cenario.noticias()
    const [unica, ...outras] = todas.filter(({ id }) => id !== noAr.testemunha?.id)
    if (!unica) throw new Error('a notícia não está no banco')
    expect(outras, 'notícias a mais no banco').toEqual([])
    return unica
  }
  /**
   * Na lista, com o aviso, que não volta ao recarregar, e a situação escrita. Quem diz que a lista é a nova é o aviso
   * do passo: "Restaurar" sai da própria lista, e a de antes já tem o mesmo título e o mesmo endereço.
   */
  const naLista = async (frase: string, titulo: string, situacao: SituacaoDaNoticia) => {
    await naTela(telas.noticias, avisoCom(page, frase))
    await esperarALista(page, origem)
    if (comJavaScript) {
      await expect(page).toHaveURL(origem + telas.noticias)
      await page.reload()
      await expect(cabeca(TEXTOS_DA_LISTA.titulo)).toBeVisible()
      await expect(avisoCom(page, frase), 'o aviso voltou').toHaveCount(0)
      await esperarOJavaScript(page.getByRole('search'))
    }
    await expect(linhaDe(page, titulo)).toContainText(ROTULO_DA_SITUACAO[situacao])
  }
  /** A confirmação: a pergunta, o título, o efeito e o cartão como o site o mostra. */
  const naConfirmacao = async (
    passo: PassoComConfirmacao,
    { id }: Pick<NoticiaNoBanco, 'id'>,
    titulo: string,
    partida: SituacaoDaNoticia
  ) => {
    const { pergunta, voceVai } = TEXTOS_DA_CONFIRMACAO[passo]
    await naTela(`${telas.noticias}/${id}/${passo}`, cabeca(pergunta))
    await expect(page).toHaveTitle(new RegExp(`^${pergunta.replace('?', '\\?')}`))
    const principal = page.getByRole('main')
    await expect(principal.getByText(`${voceVai} ${titulo}`)).toBeVisible()
    await expect(principal.getByText(EFEITO_DO_PASSO[passo][partida] ?? 'sem frase')).toBeVisible()
    const cartao = principal.getByRole('article')
    for (const texto of [titulo, '31 dez 2999 · Comunicação da UnB', 'Paliativos no geral'])
      await expect(cartao).toContainText(texto)
    if (comJavaScript) await esperarOJavaScript(botaoDaAcao(page, passo))
  }
  /** Um passo inteiro, do ícone da lista à lista, e a linha no banco. */
  const fazer = async (acao: AcaoSobreANoticia, titulo: string, de: SituacaoDaNoticia) => {
    const antes = await noBanco()
    await iconeDe(page, acao, titulo).click()
    if (acao !== 'restaurar') {
      await naConfirmacao(acao, antes, titulo, de)
      expect(await noBanco(), `abrir a confirmação de ${acao} mudou algo`).toEqual(antes)
      await botaoDaAcao(page, acao).click()
    }
    const { frase, situacao, marcas } = DEPOIS[acao]
    await naLista(frase, titulo, situacao)
    const depois = await noBanco()
    expect(depois, `${acao}: a linha no banco`).toEqual({
      ...antes,
      ...marcas,
      alterado_em: depois.alterado_em,
    })
  }

  const conta = await cenario.novaConta('editor')
  await page.goto(origem + telas.noticias)
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  await entrar(page, conta, origem)
  noAr.testemunha = await publicarATestemunha(page, cenario, conta, origem, '2999-12-30')
  await noSite('antes de tudo', [], [nova.titulo])

  /* Escreve e revisa: é um rascunho, e ninguém o vê. Para no meio: continua guardado. */
  await page.goto(origem + telas.nova)
  await preencher(page, nova, comJavaScript)
  await page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar }).click()
  await expect(cabeca(TEXTOS_DA_CONFIRMACAO.publicar.pergunta)).toBeVisible()
  const rascunho = await noBanco()
  expect(rascunho).toMatchObject({ ...nova, publicado: false, arquivado: false })
  await naConfirmacao('publicar', rascunho, nova.titulo, 'rascunho')
  await noSite('depois de revisar', [], [nova.titulo])
  await page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.cancelar, exact: true }).click()
  await naTela(telas.noticias, cabeca(TEXTOS_DA_LISTA.titulo))
  expect(await noBanco(), 'cancelar mudou algo').toEqual(rascunho)
  await noSite('depois de cancelar', [], [nova.titulo])

  await fazer('publicar', nova.titulo, 'rascunho')
  await noSite('depois de publicar', [nova.titulo], [])

  /* Corrige com ela no ar. */
  const corrigido = cenario.tituloNovo('Corrigido')
  await linkDaEdicao(page, nova.titulo).click()
  await naTela(`${telas.noticias}/${rascunho.id}`, page.getByText(EXPLICACAO_DA_SITUACAO.publicada))
  await expect(page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar })).toHaveCount(0)
  await preencher(page, { titulo: corrigido }, comJavaScript)
  await botaoDeSalvar(page).click()
  await naLista(AVISOS_DA_LISTA['alteracoes-salvas'], corrigido, 'publicada')
  expect(await noBanco()).toMatchObject({ ...nova, titulo: corrigido, publicado: true })
  await noSite('depois de corrigir', [corrigido], [nova.titulo])

  await fazer('tirar-do-ar', corrigido, 'publicada')
  await noSite('depois de tirar do ar', [], [corrigido])
  await fazer('publicar', corrigido, 'rascunho')
  await noSite('depois de publicar de novo', [corrigido], [])
  await fazer('arquivar', corrigido, 'publicada')
  await noSite('depois de arquivar', [], [corrigido])
  await fazer('restaurar', corrigido, 'arquivada')
  await noSite('depois de restaurar', [], [corrigido])

  await abrirMenu(page)
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  expect(await cookiesDaSessao(page, origem), 'cookies depois de sair').toEqual([])

  await terminar(
    'o caminho da publicação',
    `passos 9 · visitas ao site ${visitas}, todas com a testemunha à vista`
  )
  expect(visitas).toBe(9 * NO_SITE.length)
  expect(contagem.telas).toBe(15)
}

const DEPOIS: Readonly<
  Record<
    AcaoSobreANoticia,
    { frase: string; situacao: SituacaoDaNoticia; marcas: Partial<NoticiaNoBanco> }
  >
> = {
  publicar: {
    frase: AVISOS_DA_LISTA.publicada,
    situacao: 'publicada',
    marcas: { publicado: true, arquivado: false },
  },
  'tirar-do-ar': {
    frase: AVISOS_DA_LISTA['fora-do-ar'],
    situacao: 'rascunho',
    marcas: { publicado: false, arquivado: false },
  },
  arquivar: {
    frase: AVISOS_DA_LISTA.arquivada,
    situacao: 'arquivada',
    marcas: { publicado: false, arquivado: true },
  },
  restaurar: {
    frase: AVISOS_DA_LISTA.restaurada,
    situacao: 'rascunho',
    marcas: { publicado: false, arquivado: false },
  },
}
