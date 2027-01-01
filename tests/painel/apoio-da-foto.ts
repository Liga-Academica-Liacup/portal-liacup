/*
 * O APOIO DOS TESTES DA FOTO DE UMA NOTÍCIA (change imagem-das-noticias, 4.1). Não é teste. As fotos são feitas
 * por programa (tests/banco/fotos-geradas.ts): nenhuma é de pessoa.
 *
 * QUEM PEDE UMA FOTO são três: quem visita, uma conta sem papel e uma da diretoria. A mesma foto tem duas portas,
 * a do site e a do painel, e `conferirAsPortas` confere as seis respostas de uma vez.
 */
import type { Locator, Page } from '@playwright/test'
import { PREVIA_COM_R2, QUE_CAI, R2_LIGADA } from '../../playwright.painel.config'
import { ERROS_DA_FOTO, TEXTOS_DA_FOTO } from '../../src/features/noticias/conteudo'
import { rodarDocker } from './rodar-docker.mjs'
import { abrirPedinte, type Pedinte } from '../pedido-fora-do-navegador'
import {
  entrar,
  expect,
  NA_HOSPEDAGEM,
  NOME_DO_COOKIE,
  telasEm,
  type Cenario,
  type Conta,
} from './apoio'

export type Lugar = {
  /** O endereço do painel. */
  origem: string
  /** O do site, no mesmo servidor. Na prévia, é o mesmo. */
  origemDoSite: string
}

/* ---------- NO FORMULÁRIO ----------------------------------------------------------------- */

export const campoDaFoto = (page: Page) =>
  page.getByLabel(new RegExp(`^(${TEXTOS_DA_FOTO.escolher}|${TEXTOS_DA_FOTO.trocar})$`))
export const campoDaDescricao = (page: Page) =>
  page.getByLabel(TEXTOS_DA_FOTO.descricao, { exact: true })
export const caixaDeTirar = (page: Page) =>
  page.getByRole('checkbox', { name: TEXTOS_DA_FOTO.tirar, exact: true })
/** A saída de quem escolheu um arquivo e desistiu (change painel-de-eventos, D8). Só com JavaScript, e com um arquivo. */
export const botaoDeNaoUsar = (page: Page) =>
  page.getByRole('button', { name: TEXTOS_DA_FOTO.naoUsar, exact: true })
/** O desenho da foto escolhida. Só existe com JavaScript. */
export const previaDaFoto = (page: Page) =>
  page.getByRole('img', { name: TEXTOS_DA_FOTO.previa, exact: true })

/** O arquivo como sai do aparelho. O nome e o tipo são sempre os de um JPG, também quando mentem. */
export const escolher = (page: Page, bytes: Uint8Array | string) =>
  campoDaFoto(page).setInputFiles({
    name: 'foto.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(bytes),
  })

/** Escolhe a foto e escreve a descrição. Com JavaScript, espera a prévia aparecer. */
export async function porFoto(
  page: Page,
  bytes: Uint8Array,
  descricao: string,
  comJavaScript: boolean
) {
  await escolher(page, bytes)
  await expect(previaDaFoto(page)).toHaveCount(comJavaScript ? 1 : 0)
  await campoDaDescricao(page).fill(descricao)
}

/** O erro escrito junto de um campo, o que o leitor de tela lê com ele. Vazio, sem erro. */
export async function erroDe(campo: Locator): Promise<string> {
  if ((await campo.getAttribute('aria-invalid')) !== 'true') return ''
  const lido = await campo.evaluate((elemento) =>
    (elemento.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
  )
  const todos: readonly string[] = [...Object.values(ERROS_DA_FOTO), 'Use até 200 caracteres.']
  return todos.find((frase) => lido.includes(frase)) ?? `outro erro: ${lido}`
}

/** Espera a foto aparecer, com o endereço e a descrição dados. */
export async function esperarAFoto(onde: Locator, endereco: string, descricao: string) {
  const foto = onde.getByRole('img', { name: descricao, exact: true })
  await expect(foto).toHaveAttribute('src', endereco)
  await foto.scrollIntoViewIfNeeded()
  await expect
    .poll(() => foto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), {
      message: `a foto não carregou: ${descricao}`,
    })
    .toBe(true)
}

/* ---------- AS DUAS PORTAS ---------------------------------------------------------------- */

/** O caminho da foto no endereço do painel, ou na prévia. O do site é sempre `/noticias/foto/`. */
export const noPainel = (origem: string, arquivo: string) =>
  `${telasEm(origem).noticias}/foto/${arquivo}`
export const naPorta = (arquivo: string) => `/noticias/foto/${arquivo}`

/** A sessão aberta numa página, para mandar à mão: assim uma recusa não a apaga. */
export async function sessaoDe(page: Page, origem: string): Promise<string> {
  const cookies = await page.context().cookies(origem + telasEm(origem).inicio)
  const daSessao = cookies.filter(({ name }) => name.startsWith(NOME_DO_COOKIE))
  if (daSessao.length === 0) throw new Error('a página não tem sessão')
  return daSessao.map(({ name, value }) => `${name}=${value}`).join('; ')
}

export type QuemPede = { readonly diretoria: string; readonly semPapel: string }

/** Uma conta que entrou e perdeu o papel. Sem papel desde o começo, ninguém entra. */
export async function sessaoSemPapel(
  page: Page,
  cenario: Cenario,
  origem: string
): Promise<string> {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta, origem)
  const sessao = await sessaoDe(page, origem)
  await cenario.mudarPapel(conta, null)
  return sessao
}

/** `no-ar`: a notícia está publicada. `escondida`: não está, e a foto existe. `apagada`: a foto não existe mais. */
export type SituacaoDaFoto = 'no-ar' | 'escondida' | 'apagada'

const SEM_COPIA = 'private, no-store'

/**
 * Pede a foto pelas duas portas, como os três, e confere cada resposta. Devolve quantas conferiu. A do site promete de
 * 1 a 60 segundos, e nunca mais do que resta da leitura.
 */
export async function conferirAsPortas(
  { origem, origemDoSite }: Lugar,
  { diretoria, semPapel }: QuemPede,
  arquivo: string,
  situacao: SituacaoDaFoto,
  quando: string
): Promise<number> {
  const pedinte = abrirPedinte()
  const entrada = telasEm(origem).entrada
  const conferirOPrazo = vigiarOPrazo()
  let conferidas = 0
  for (const [quem, cookie] of [
    ['quem visita', undefined],
    ['a conta sem papel', semPapel],
    ['a diretoria', diretoria],
  ] as const) {
    const headers: Record<string, string> = cookie ? { cookie } : {}
    const site = await pedinte.get(origemDoSite + naPorta(arquivo), { headers })
    const onde = `${quando}: ${quem}`
    const lidaNoSite = await comoVeio(site)
    /* No site, todo mundo é visitante, também quem é da diretoria. */
    expect(lidaNoSite, `${onde}, no site`).toEqual(
      situacao === 'no-ar' ? ABRIU(lidaNoSite.copia) : NAO_HA
    )
    if (situacao === 'no-ar')
      conferirOPrazo(prazoDe(lidaNoSite.copia, `${onde}, no site`), `${onde}, no site`)
    const painel = await pedinte.get(origem + noPainel(origem, arquivo), { headers })
    const lidaNoPainel = await comoVeio(painel)
    if (quem !== 'a diretoria')
      expect(lidaNoPainel, `${onde}, no painel`).toMatchObject({ status: 307, para: entrada })
    else
      expect(lidaNoPainel, `${onde}, no painel`).toEqual(
        situacao === 'apagada' ? NAO_HA : ABRIU(SEM_COPIA)
      )
    conferidas += 2
  }
  return conferidas
}

const ABRIU = (copia: string) => ({
  status: 200,
  tipo: 'image/webp',
  copia,
  ehWebp: true,
  para: '',
})
const NAO_HA = { status: 404, tipo: '', copia: SEM_COPIA, ehWebp: false, para: '' }

async function comoVeio(resposta: Awaited<ReturnType<Pedinte['get']>>) {
  const cabecalhos = resposta.headers()
  const corpo = await resposta.body()
  if (resposta.status() === 404) expect(corpo.length, 'o 404 traz um corpo').toBe(0)
  return {
    status: resposta.status(),
    tipo: cabecalhos['content-type'] ?? '',
    copia: cabecalhos['cache-control'] ?? '',
    ehWebp: corpo.toString('latin1', 0, 4) === 'RIFF' && corpo.toString('latin1', 8, 12) === 'WEBP',
    para: new URL(cabecalhos['location'] ?? '', 'http://sem.destino').pathname.replace(/^\/$/, ''),
  }
}

/* ---------- O PRAZO DA FOTO PÚBLICA -------------------------------------------------------- */

/*
 * Quanto uma foto fica na memória do servidor, em segundos, contados da leitura (design D15). Escrito aqui, e não lido
 * do código do site: se ele aumentar lá, o teste falha.
 */
const PRAZO = 60

/** Quantos segundos a resposta deixa guardar a foto: de 1 a 60, e os mesmos no navegador e na Vercel. */
export function prazoDe(copia: string | undefined, onde: string): number {
  const [, navegador, vercel] = /^public, max-age=(\d+), s-maxage=(\d+)$/.exec(copia ?? '') ?? []
  const segundos = Number(navegador)
  expect(navegador !== undefined && navegador === vercel, `${onde}: a cópia é "${copia}"`).toBe(
    true
  )
  expect(segundos, `${onde}: o prazo`).toBeGreaterThanOrEqual(1)
  expect(segundos, `${onde}: o prazo`).toBeLessThanOrEqual(PRAZO)
  return segundos
}

/**
 * Confere que os prazos prometidos são o que RESTA de uma leitura só, e nunca 60 novos. O segundo a mais é o
 * arredondamento: a resposta diz segundos inteiros, para baixo.
 */
export function vigiarOPrazo() {
  let primeira: { segundos: number; quando: number } | undefined
  return (segundos: number, onde: string) => {
    const agora = performance.now()
    const passaram = primeira ? (agora - primeira.quando) / 1000 : 0
    /* A leitura de antes venceu no meio, e esta é outra. */
    if (!primeira || passaram >= primeira.segundos) primeira = { segundos, quando: agora }
    else
      expect(segundos, `${onde}: prometeu mais do que resta`).toBeLessThanOrEqual(
        primeira.segundos + 1 - passaram
      )
  }
}

/** Fala com tempo-e-fila-no-servidor.mjs. Só nos três servidores que o carregam, e só num teste que roda sozinho. */
export async function mandarNoServidor(
  origem: string,
  ordem: string
): Promise<{ esperando: boolean }> {
  const resposta = await abrirPedinte().get(`${origem}/__tempo-e-fila?${ordem}`)
  expect(resposta.status(), 'o servidor não deixa mexer no relógio e na fila').toBe(200)
  return JSON.parse(await resposta.text())
}

/**
 * Adianta o relógio dos dois servidores com a R2 ligada e do que cai, SEMPRE JUNTOS: eles dividem as listas que o Next
 * guarda em disco. Com um só adiantado, o outro receberia listas com data do futuro, e serviria a velha.
 */
export async function adiantarORelogio(milissegundos: number) {
  for (const { origem } of [R2_LIGADA, PREVIA_COM_R2, QUE_CAI])
    await mandarNoServidor(origem, `adiantar=${Math.ceil(milissegundos)}`)
}

/** A vez na fila das fotos de um servidor. */
export const filaDasFotos = (origem: string) => ({
  segurar: () => mandarNoServidor(origem, 'fila=segurar'),
  soltar: () => mandarNoServidor(origem, 'fila=soltar'),
  alguemEspera: async () => (await mandarNoServidor(origem, '')).esperando,
})

/**
 * Faz a ação que tira a foto do site, e confere até quando ela ainda abre, sem cópia nenhuma no meio. Para não esperar
 * o minuto, o relógio dos servidores é adiantado: antes, para a leitura ser nova; e depois, até completar o prazo dela.
 *
 * Logo depois da ação, a foto ainda abre, da memória, e promete só o que resta. Completado o prazo da LEITURA, e não o
 * do último pedido, fecha: a folga é de um segundo, o do arredondamento. Devolve o que se mediu, em segundos.
 */
export async function ateDeixarDeAbrir(
  origemDoSite: string,
  arquivo: string,
  acao: () => Promise<unknown>
): Promise<string> {
  const pedinte = abrirPedinte()
  const pedir = () => pedinte.get(origemDoSite + naPorta(arquivo))
  await adiantarORelogio(PRAZO * 1000)
  const antes = await pedir()
  const leitura = performance.now()
  expect(antes.status(), 'a foto não abria antes: não há o que medir').toBe(200)
  const noComeco = prazoDe(antes.headers()['cache-control'], 'antes da ação')
  expect(noComeco, 'a leitura não é nova').toBeGreaterThanOrEqual(PRAZO - 5)

  /* Dez segundos a mais: sem eles, uma ação rápida não mostraria a diferença entre o que resta e 60 novos. */
  await adiantarORelogio(10_000)
  const desdeALeitura = () => 10_000 + performance.now() - leitura
  await acao()
  const passaram = desdeALeitura() / 1000
  const logoDepois = await pedir()
  expect(logoDepois.status(), 'logo depois da ação, a foto não veio da memória').toBe(200)
  const resta = prazoDe(logoDepois.headers()['cache-control'], 'logo depois da ação')
  expect(resta, 'prometeu mais do que resta').toBeLessThanOrEqual(noComeco + 1 - passaram)

  /* Da leitura até aqui são, no servidor, `noComeco` segundos e mais um: o prazo inteiro, e nada além. */
  await adiantarORelogio((noComeco + 1) * 1000 - desdeALeitura())
  const noFim = await pedir()
  expect(noFim.status(), `a foto ainda abre ${noComeco + 1} s depois da leitura`).toBe(404)
  return `restavam ${resta} s, fechou aos ${noComeco + 1}`
}

/* ---------- SÓ NO BANCO LOCAL ------------------------------------------------------------- */

/**
 * O nome de cada arquivo que uma conta enviou e ainda está no armazenamento. `aMais` é uma foto posta pelo
 * próprio teste, que não é de conta nenhuma: entra na lista enquanto existir.
 */
export function arquivosDe({ id }: Conta, aMais = id): string[] {
  if (NA_HOSPEDAGEM || ![id, aMais].every((valor) => /^[0-9a-f-]{36}$/.test(valor)))
    throw new Error('só no banco local')
  const { codigo, saida } = rodarDocker(
    [
      ...['exec', '-i', '-e', 'PGPASSWORD=postgres', 'supabase_db_portal-liacup'],
      ...['psql', '-h', '127.0.0.1', '-U', 'postgres', '-d', 'postgres', '-w', '-q', '-A', '-t'],
    ],
    `select 'arquivo ' || name from storage.objects where owner_id = '${id}' or name = '${aMais}' order by created_at;`
  )
  if (codigo !== 0) throw new Error(`o armazenamento não foi lido (código ${codigo})`)
  return saida
    .split(/\r?\n/)
    .filter((linha) => linha.startsWith('arquivo '))
    .map((linha) => linha.slice('arquivo '.length))
}

/* ---------- A POLÍTICA DE CONTEÚDO -------------------------------------------------------- */

const DE_VIOLACAO = /content.security.policy|refused to/i

/**
 * Conta o que a política de conteúdo barrou numa página, em todas as telas por onde ela passar, com e sem
 * JavaScript: o navegador o escreve no console. `provar`, no fim, põe na página uma imagem que a política recusa
 * e espera a mesma escuta a ver: sem isso, o 0 poderia ser de quem não ouve.
 */
export function vigiarAPolitica(page: Page) {
  const barradas: string[] = []
  page.on('console', (mensagem) => {
    if (DE_VIOLACAO.test(mensagem.text())) barradas.push(mensagem.text().slice(0, 200))
  })
  return {
    async provar(): Promise<number> {
      const quantas = barradas.length
      expect(barradas, barradas.join('\n')).toEqual([])
      await page.evaluate(() => {
        const proibida = document.createElement('img')
        proibida.src = 'https://exemplo.org/proibida.png'
        document.body.append(proibida)
      })
      await expect.poll(() => barradas.length, { message: 'a escuta não ouve' }).toBeGreaterThan(0)
      return quantas
    },
  }
}
