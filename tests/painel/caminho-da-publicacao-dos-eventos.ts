/*
 * UM EVENTO DO RASCUNHO AO SITE, E DE VOLTA (change publicar-eventos, 4.1; D5 e D8; specs publicacao-do-site,
 * leitura-de-noticias-e-eventos e painel-de-eventos). Não é teste: usam-no publicacao-dos-eventos.sozinho.painel.ts, no
 * Chromium, e a-publicacao-dos-eventos-no-webkit.sozinho.painel.ts, no motor do iPhone.
 *
 * Escreve, revisa, para no meio, publica, corrige, tira do ar, publica de novo, muda a data, arquiva, restaura e sai,
 * sempre pela tela. São DOIS EVENTOS JUNTOS: o da tela, de amanhã, e um de ontem, que recebe os mesmos passos pela mesma
 * ação, sem a tela. No passo da data os dois trocam de lado. DEPOIS DE CADA PASSO, quem visita o site abre os lugares em
 * que um evento aparece, e em cada um há uma TESTEMUNHA publicada pela ação: sem ela à vista, a visita reprova. Os
 * "últimos" da inicial, que só aparecem sem nenhum evento futuro, têm o próprio caso.
 *
 * O AVISO AO SITE DE UM ENVIO NÃO PODE SER COBERTO PELO DE OUTRO (edital-como-arquivo, 1.2). Por isso quem visita lê os
 * lugares logo depois de cada envio da tela, antes de o de ontem receber o passo. E sem JavaScript o de ontem também o
 * recebe pelo formulário: cada aviso se repete segundos depois, e o de um envio com JavaScript cobriria os seguintes.
 *
 * Só no banco local, um de cada vez, e com a visita de antes provando a de depois, como em caminho-da-publicacao.ts.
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
} from '../../src/features/eventos/conteudo'
import type { AcaoDaSituacao } from '../../src/lib/utils/acoes-da-situacao'
import type { PassoComConfirmacao } from '../../src/lib/utils/painel-publicado'
import type { SituacaoDoConteudo } from '../../src/lib/utils/situacao-do-conteudo'
import { acaoDoBuild, chamarAcao, type FormaDeChamar } from '../acoes-do-painel'
import { hojeEmBrasilia } from '../e2e/eventos-de-exemplo'
import { abrirPedinte, comOsCookiesDe } from '../pedido-fora-do-navegador'
import {
  abrirMenu,
  cookiesDaSessao,
  entrar,
  esperarOJavaScript,
  expect,
  PASTA_DO_SITE,
  telasEm,
  type Cenario,
  type Conta,
  type EventoNoBanco,
} from './apoio'
import { avisoCom, botaoDaAcao, botaoDeSalvar, linhaDe } from './apoio-das-noticias'
import { esperarALista, noBanco, noveCampos, preencher } from './apoio-dos-eventos'
import { conferirOsTitulos, visitar } from './no-site'
import { MARCAS, pedidoCerto, type Campos } from './pedidos-diretos'
import { vigiarEnderecos } from './vigiar-enderecos'

type Lugar = {
  /** O endereço do painel. */
  origem: string
  /** O do site, no mesmo servidor. Na prévia, é o mesmo. */
  origemDoSite: string
}
type LadoDoSite = 'proximos' | 'anteriores'

/** Onde um evento aparece, com um de hoje em diante no ar, e de que lado é cada lugar. */
const LUGARES: readonly [endereco: string, lado: LadoDoSite][] = [
  ['/', 'proximos'],
  ['/eventos', 'proximos'],
  ['/eventos?lista=anteriores', 'anteriores'],
]

/** O dia de Brasília, contado a partir de hoje. */
export const diaDeBrasilia = (dias: number) =>
  new Date(Date.parse(`${hojeEmBrasilia()}T12:00:00Z`) + dias * 86_400_000)
    .toISOString()
    .slice(0, 10)
const as = (dia: string, hora: string) => `${dia}T${hora}:00-03:00`

/**
 * Faz uma ação num evento sem a tela, com a sessão da página, e confere no banco que ela agiu. Pela ação, e não direto no
 * banco: só ela faz o site largar a lista que ele guardou.
 */
export function agirSemATela(
  page: Page,
  cenario: Cenario,
  origem: string,
  forma: FormaDeChamar = 'com JavaScript'
) {
  const quem = comOsCookiesDe(page.context(), abrirPedinte())
  return async (nome: string, { id }: Pick<EventoNoBanco, 'id'>, campos: Campos = {}) => {
    const agora = async () => {
      const linha = (await cenario.eventos()).find((evento) => evento.id === id)
      if (!linha) throw new Error('o evento não está no banco')
      return linha
    }
    const antes = await agora()
    const certo = pedidoCerto(nome, antes, antes.titulo)
    const lista = telasEm(origem).eventos
    const url = origem + certo.tela.replace(/^\/eventos/, lista)
    const acao = acaoDoBuild(PASTA_DO_SITE, nome)
    await chamarAcao(quem, url, acao, forma, { ...certo.campos, ...campos })
    const depois = await agora()
    expect(depois.alterado_em, `${nome}, sem a tela: não agiu`).not.toBe(antes.alterado_em)
    return depois
  }
}

/** Põe no ar a testemunha de um lado, publicada pela ação. */
export async function publicarATestemunhaDoEvento(
  agir: ReturnType<typeof agirSemATela>,
  cenario: Cenario,
  conta: Conta,
  dias: number
) {
  const testemunha = await cenario.novoEvento(conta, {
    titulo: cenario.tituloNovo('Testemunha'),
    data_evento: as(diaDeBrasilia(dias), '11:00'),
  })
  const noAr = await agir('publicarEvento', testemunha)
  expect(noAr, 'a testemunha não foi publicada').toMatchObject(MARCAS.publicada)
  return noAr
}

export async function publicarEDesfazerOEvento(
  page: Page,
  /** O navegador de quem visita o site, sem sessão. */
  visita: Page,
  cenario: Cenario,
  { origem, origemDoSite }: Lugar,
  comJavaScript: boolean
) {
  const [ontem, amanha] = [diaDeBrasilia(-1), diaDeBrasilia(1)]
  const novo = {
    ...noveCampos(cenario.tituloNovo('Encontro')),
    data: amanha,
    /* Antes da testemunha e do fixo: os três cabem na inicial. */
    inicio: '10:00',
    fim: '11:30',
  }
  const { telas, contagem, naTela, terminar } = vigiarEnderecos(page, origem, comJavaScript, {
    acoes: 10,
    paraFora: [novo.inscricao_url],
  })
  const cabeca = (nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
  /* As testemunhas são publicadas com JavaScript, antes de todo passo. O outro evento vai na forma do caso. */
  const agir = agirSemATela(page, cenario, origem)
  const forma = comJavaScript ? 'com JavaScript' : 'pelo formulário'
  const agirNoOutro = agirSemATela(page, cenario, origem, forma)
  /** O link ou o botão de um passo na linha, seja qual for o dia escrito no nome falado dele. */
  const icone = (acao: AcaoDaSituacao | 'editar', titulo: string) => {
    const rotulos = {
      publicar: 'Publicar',
      'tirar-do-ar': 'Tirar do ar',
      arquivar: 'Arquivar',
      restaurar: 'Restaurar',
      editar: TEXTOS_DA_LISTA.editar,
    }
    return linhaDe(page, titulo).getByRole(acao === 'restaurar' ? 'button' : 'link', {
      name: `${rotulos[acao]}: ${titulo}, `,
    })
  }

  const conta = await cenario.novaConta('editor')
  await page.goto(origem + telas.eventos)
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  await entrar(page, conta, origem)
  const testemunhas = {
    proximos: await publicarATestemunhaDoEvento(agir, cenario, conta, 1),
    anteriores: await publicarATestemunhaDoEvento(agir, cenario, conta, -1),
  }
  /** O que recebe os mesmos passos sem a tela. */
  let outro = await cenario.novoEvento(conta, {
    titulo: cenario.tituloNovo('De ontem'),
    data_evento: as(ontem, '10:00'),
  })
  const deApoio = [testemunhas.proximos.id, testemunhas.anteriores.id, outro.id]

  /** Todo título que os dois já tiveram: em cada lugar, o que não é esperado não pode estar. */
  const titulos = new Set([novo.titulo, outro.titulo])
  let visitas = 0
  /** A visita seguinte, uma vez em cada lugar: quem aparece de cada lado, e mais ninguém. */
  const noSite = async (quando: string, noAr: Partial<Record<LadoDoSite, string>> = {}) => {
    for (const [endereco, lado] of LUGARES) {
      const aqui = noAr[lado]
      await visitar(visita, origemDoSite, endereco, quando, {
        testemunha: testemunhas[lado].titulo,
        aparecem: aqui ? [aqui] : [],
        naoAparecem: [...titulos].filter((titulo) => titulo !== aqui),
      })
      visitas += 1
    }
  }
  const quemLe = abrirPedinte()
  let leituras = 0
  /** Logo depois do envio da tela, antes de qualquer outro: o da tela já mudou no site, e o outro está como estava. */
  const logoDepois = async (
    passo: string,
    titulo: string,
    situacao: SituacaoDoConteudo,
    lado: LadoDoSite
  ) => {
    const ladoDoOutro = Date.parse(outro.data_evento) < Date.now() ? 'anteriores' : 'proximos'
    for (const [endereco, aqui] of LUGARES) {
      const aparecem = [
        ...(situacao === 'publicada' && lado === aqui ? [titulo] : []),
        ...(outro.publicado && ladoDoOutro === aqui ? [outro.titulo] : []),
      ]
      const resposta = await quemLe.get(origemDoSite + endereco)
      expect(resposta.status()).toBe(200)
      conferirOsTitulos(await resposta.text(), `logo depois de ${passo}, pela tela: ${endereco}`, {
        testemunha: testemunhas[aqui].titulo,
        aparecem,
        naoAparecem: [...titulos].filter((um) => !aparecem.includes(um)),
      })
      leituras += 1
    }
  }
  const linha = async (): Promise<EventoNoBanco> => {
    const [unico, ...mais] = (await cenario.eventos()).filter(({ id }) => !deApoio.includes(id))
    if (!unico) throw new Error('o evento não está no banco')
    expect(mais, 'eventos a mais no banco').toEqual([])
    return unico
  }
  /** Na lista, com o aviso, que não volta ao recarregar, e a situação e o lado escritos na linha. */
  const naLista = async (
    frase: string,
    titulo: string,
    situacao: SituacaoDoConteudo,
    lado: LadoDoSite
  ) => {
    await naTela(telas.eventos, avisoCom(page, frase))
    await esperarALista(page, origem)
    if (comJavaScript) {
      await expect(page).toHaveURL(origem + telas.eventos)
      await page.reload()
      await expect(cabeca(TEXTOS_DA_LISTA.titulo)).toBeVisible()
      await expect(avisoCom(page, frase), 'o aviso voltou').toHaveCount(0)
      await esperarOJavaScript(page.getByRole('search'))
    }
    await expect(linhaDe(page, titulo)).toContainText(ROTULO_DA_SITUACAO[situacao])
    await expect(linhaDe(page, titulo)).toContainText(TEXTOS_DA_LISTA.lados[lado])
  }
  /** A confirmação: a pergunta, o título, o efeito e o cartão como o site o mostra. */
  const naConfirmacao = async (
    passo: PassoComConfirmacao,
    { id }: Pick<EventoNoBanco, 'id'>,
    titulo: string,
    partida: SituacaoDoConteudo
  ) => {
    const { pergunta, voceVai } = TEXTOS_DA_CONFIRMACAO[passo]
    await naTela(`${telas.eventos}/${id}/${passo}`, cabeca(pergunta))
    const principal = page.getByRole('main')
    await expect(principal.getByText(`${voceVai} ${titulo}`)).toBeVisible()
    await expect(principal.getByText(EFEITO_DO_PASSO[passo][partida] ?? 'sem frase')).toBeVisible()
    const cartao = principal.getByRole('article')
    for (const texto of [titulo, novo.tipo, novo.local, '10h00 – 11h30', novo.observacao])
      await expect(cartao).toContainText(texto)
    if (comJavaScript) await esperarOJavaScript(botaoDaAcao(page, passo))
  }
  /** Um passo inteiro nos dois: o da tela, do ícone da lista à lista, com a linha no banco; e o outro, sem ela. */
  const fazer = async (
    acao: AcaoDaSituacao,
    titulo: string,
    de: SituacaoDoConteudo,
    lado: LadoDoSite
  ) => {
    const antes = await linha()
    await icone(acao, titulo).click()
    if (acao !== 'restaurar') {
      await naConfirmacao(acao, antes, titulo, de)
      expect(await linha(), `abrir a confirmação de ${acao} mudou algo`).toEqual(antes)
      await botaoDaAcao(page, acao).click()
    }
    const { frase, situacao, nome } = DEPOIS[acao]
    await naLista(frase, titulo, situacao, lado)
    const depois = await linha()
    expect(depois, `${acao}: a linha no banco`).toEqual({
      ...antes,
      ...MARCAS[situacao],
      alterado_em: depois.alterado_em,
    })
    await logoDepois(acao, titulo, situacao, lado)
    outro = await agirNoOutro(nome, outro)
    expect(outro, `${acao}, sem a tela`).toMatchObject(MARCAS[situacao])
  }
  /** Muda o do formulário pela tela, com ele no ar: sem "Revisar e publicar", porque a mudança já vai ao site. */
  const editar = async (titulo: string, mudanca: Partial<typeof novo>, lado: LadoDoSite) => {
    const { id } = await linha()
    await icone('editar', titulo).click()
    await naTela(`${telas.eventos}/${id}`, page.getByText(EXPLICACAO_DA_SITUACAO.publicada))
    await expect(page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar })).toHaveCount(0)
    await preencher(page, mudanca, comJavaScript)
    await botaoDeSalvar(page).click()
    const agora = mudanca.titulo ?? titulo
    await naLista(AVISOS_DA_LISTA['alteracoes-salvas'], agora, 'publicada', lado)
    await logoDepois('salvar', agora, 'publicada', lado)
  }
  await noSite('antes de tudo')

  /* Escreve e revisa: é um rascunho, e ninguém o vê. Para no meio: continua guardado. */
  await page.goto(origem + telas.eventoNovo)
  await preencher(page, novo, comJavaScript)
  await page.getByRole('button', { name: TEXTOS_DO_FORMULARIO.revisar }).click()
  await expect(cabeca(TEXTOS_DA_CONFIRMACAO.publicar.pergunta)).toBeVisible()
  const rascunho = await linha()
  expect(rascunho).toMatchObject({ ...noBanco(novo), ...MARCAS.rascunho })
  await naConfirmacao('publicar', rascunho, novo.titulo, 'rascunho')
  await noSite('depois de revisar')
  await page.getByRole('link', { name: TEXTOS_DO_FORMULARIO.cancelar, exact: true }).click()
  await naTela(telas.eventos, cabeca(TEXTOS_DA_LISTA.titulo))
  expect(await linha(), 'cancelar mudou algo').toEqual(rascunho)
  await noSite('depois de cancelar')

  await fazer('publicar', novo.titulo, 'rascunho', 'proximos')
  await noSite('depois de publicar', { proximos: novo.titulo, anteriores: outro.titulo })

  /* Corrige os dois no ar. No do formulário direto, o destino vai junto, e no publicado ele não leva à confirmação. */
  const corrigido = cenario.tituloNovo('Corrigido')
  titulos.add(corrigido)
  await editar(novo.titulo, { titulo: corrigido }, 'proximos')
  expect(await linha()).toMatchObject({
    ...noBanco({ ...novo, titulo: corrigido }),
    ...MARCAS.publicada,
  })
  const doOutro = { data: ontem, inicio: '10:00', fim: '11:00' }
  const outroCorrigido = cenario.tituloNovo('De ontem, corrigido')
  titulos.add(outroCorrigido)
  outro = await agirNoOutro('salvarEvento', outro, {
    ...doOutro,
    titulo: outroCorrigido,
    destino: 'revisar-e-publicar',
  })
  expect(outro).toMatchObject({ titulo: outroCorrigido, ...MARCAS.publicada })
  await noSite('depois de corrigir', { proximos: corrigido, anteriores: outroCorrigido })

  await fazer('tirar-do-ar', corrigido, 'publicada', 'proximos')
  await noSite('depois de tirar do ar')
  await fazer('publicar', corrigido, 'rascunho', 'proximos')
  await noSite('depois de publicar de novo', { proximos: corrigido, anteriores: outroCorrigido })

  /* A data, com os dois no ar: o de amanhã vai para ontem, e o de ontem, para amanhã. */
  await editar(corrigido, { data: ontem }, 'anteriores')
  expect(await linha()).toMatchObject(noBanco({ ...novo, titulo: corrigido, data: ontem }))
  outro = await agirNoOutro('salvarEvento', outro, { ...doOutro, data: amanha })
  await noSite('depois de mudar a data', { proximos: outroCorrigido, anteriores: corrigido })

  await fazer('arquivar', corrigido, 'publicada', 'anteriores')
  await noSite('depois de arquivar')
  await fazer('restaurar', corrigido, 'arquivada', 'anteriores')
  await noSite('depois de restaurar')

  await abrirMenu(page)
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await naTela(telas.entrada, page.getByRole('link', { name: TEXTOS_DA_ENTRADA.esqueci }))
  expect(await cookiesDaSessao(page, origem), 'cookies depois de sair').toEqual([])

  await terminar(
    'o caminho da publicação dos eventos',
    `passos 10, em 2 eventos · visitas ao site ${visitas}, e ${leituras} logo depois do envio, todas com a testemunha à vista`
  )
  expect(visitas).toBe(10 * LUGARES.length)
  /* Os sete envios da tela que mudam um evento que já existe. */
  expect(leituras).toBe(7 * LUGARES.length)
  expect(contagem.telas).toBe(17)
}

/** Como o evento fica depois de cada passo, a frase da lista e a ação que o faz. */
const DEPOIS: Readonly<
  Record<AcaoDaSituacao, { frase: string; situacao: SituacaoDoConteudo; nome: string }>
> = {
  publicar: { frase: AVISOS_DA_LISTA.publicada, situacao: 'publicada', nome: 'publicarEvento' },
  'tirar-do-ar': {
    frase: AVISOS_DA_LISTA['fora-do-ar'],
    situacao: 'rascunho',
    nome: 'tirarEventoDoAr',
  },
  arquivar: { frase: AVISOS_DA_LISTA.arquivada, situacao: 'arquivada', nome: 'arquivarEvento' },
  restaurar: { frase: AVISOS_DA_LISTA.restaurada, situacao: 'rascunho', nome: 'restaurarEvento' },
}
