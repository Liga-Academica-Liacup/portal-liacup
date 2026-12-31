/*
 * O QUE QUEM VISITA O SITE VÊ, E O QUE NÃO VÊ (change imagem-das-noticias, 1.3). Não é teste.
 *
 * DIZER QUE UMA NOTÍCIA NÃO ESTÁ NO SITE SÓ PROVA ALGO SE A LISTA CARREGOU: com o banco fora, a página responde
 * 200 e não mostra notícia nenhuma, e o teste ficaria verde. Por isso aqui se passa sempre uma TESTEMUNHA, que
 * está publicada, e ela é procurada primeiro.
 */
import type { Page } from '@playwright/test'
import { acaoDoBuild, chamarAcao } from '../acoes-do-painel'
import { abrirPedinte, comOsCookiesDe } from '../pedido-fora-do-navegador'
import {
  expect,
  PASTA_DO_SITE,
  telasEm,
  type Cenario,
  type Conta,
  type NoticiaNoBanco,
} from './apoio'

/** As páginas em que as notícias aparecem. A testemunha é da categoria `paliativos`. */
export const NO_SITE = ['/', '/noticias', '/noticias?categoria=paliativos'] as const

type OQueSeEspera = {
  /** O título de uma notícia publicada, que não é a do caso. */
  testemunha: string
  aparecem?: readonly string[]
  naoAparecem?: readonly string[]
}

/** Confere os títulos no texto de uma página do site: a testemunha, os que têm de estar e os que não. */
export function conferirOsTitulos(texto: string, onde: string, espera: OQueSeEspera) {
  const { testemunha, aparecem = [], naoAparecem = [] } = espera
  expect(texto.includes(testemunha), `${onde}: a lista não carregou, e nada fica provado`).toBe(
    true
  )
  for (const titulo of aparecem)
    expect(texto.includes(titulo), `${onde}: não mostra o que está no ar`).toBe(true)
  for (const titulo of naoAparecem)
    expect(texto.includes(titulo), `${onde}: mostra o que não está no ar`).toBe(false)
}

/** Abre uma página do site e confere os títulos no que se lê nela. */
export async function visitar(
  visita: Page,
  origemDoSite: string,
  endereco: string,
  quando: string,
  espera: OQueSeEspera
) {
  await visita.goto(origemDoSite + endereco)
  const principal = visita.getByRole('main')
  await expect(principal.getByRole('heading').first()).toBeVisible()
  const texto = (await principal.innerText()).replace(/\s+/g, ' ')
  conferirOsTitulos(texto, `${quando}: ${endereco}`, espera)
}

/**
 * Põe no ar a testemunha das visitas, com a data dada. Ela é PUBLICADA PELA AÇÃO, com a sessão da página, e não
 * direto no banco: só a ação faz o site largar a lista que ele guardou.
 */
export async function publicarATestemunha(
  page: Page,
  cenario: Cenario,
  conta: Conta,
  origem: string,
  data_noticia: string
): Promise<NoticiaNoBanco> {
  const testemunha = await cenario.novaNoticia(conta, {
    titulo: cenario.tituloNovo('Testemunha'),
    categoria: 'paliativos',
    data_noticia,
  })
  await chamarAcao(
    comOsCookiesDe(page.context(), abrirPedinte()),
    origem + telasEm(origem).noticias,
    acaoDoBuild(PASTA_DO_SITE, 'publicarNoticia'),
    'com JavaScript',
    { id: testemunha.id, versao: testemunha.alterado_em }
  )
  const noAr = (await cenario.noticias()).find(({ id }) => id === testemunha.id)
  expect(noAr?.publicado, 'a testemunha não foi publicada').toBe(true)
  return testemunha
}
