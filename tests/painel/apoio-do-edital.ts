/*
 * O APOIO DOS TESTES DO EDITAL NO PAINEL (change edital-como-arquivo, 4.1). Não é teste. Só no banco local.
 *
 * A LINHA DO EDITAL É UMA SÓ, PARA A SUÍTE INTEIRA, e os testes rodam ao mesmo tempo. Quem pede `edital` espera a vez, e só
 * um teste de cada vez a tem: a linha começa vazia, e fica vazia no fim, sem arquivo nenhum no armazenamento.
 *
 * QUEM PREPARA A LINHA É UMA CONTA DA DIRETORIA, porque nem o serviço a altera (migração 0026). O serviço é a testemunha: lê
 * a linha e a lista dos arquivos. Os PDFs são feitos por programa, em tests/banco/pdfs-gerados.ts.
 */
import { randomUUID } from 'node:crypto'
import { mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import {
  AVISOS_DO_EDITAL,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_TELA,
  TEXTOS_NO_SITE,
} from '../../src/features/edital/conteudo'
import {
  CAMPOS_DO_ENVIO,
  type AvisoDoEdital,
  type PassoDoEdital,
} from '../../src/features/edital/regras'
import { comPeso, pdf } from '../banco/pdfs-gerados'
import type { Resposta } from '../pedido-fora-do-navegador'
import { exigir } from '../politicas/ambiente'
import { EDITAIS, nomesNoBalde } from '../politicas/arquivos'
import {
  EDITAL,
  esperarOJavaScript,
  expect,
  NA_HOSPEDAGEM,
  NA_PREVIA,
  servico,
  telasEm,
  test as daSuite,
  type Cenario,
} from './apoio'
import { adiantarORelogio } from './apoio-da-foto'
import { avisoCom } from './apoio-das-noticias'

export const BALDE_DOS_EDITAIS = EDITAIS
/** O arquivo que a renovacao-que-falha.ts põe e tira, ao mesmo tempo que os testes daqui: não é de nenhum deles. */
export const ARQUIVO_DA_RENOVACAO = '5e0e0000-0000-4000-8000-0000000000e1'

export type LinhaDoEdital = {
  readonly numero: string | null
  readonly arquivo: string | null
  readonly tamanho: number | null
  readonly espera_numero: string | null
  readonly espera_arquivo: string | null
  readonly espera_tamanho: number | null
  readonly alterado_em: string
}
export type Pdf = { readonly numero: string; readonly bytes: Buffer }

const VAZIO = {
  numero: null,
  arquivo: null,
  tamanho: null,
  espera_numero: null,
  espera_arquivo: null,
  espera_tamanho: null,
}
const COLUNAS = [...Object.keys(VAZIO), 'alterado_em'].join(', ')

/** Três editais diferentes, com o peso que a tela mostra escrito aqui, e não perguntado a ela. */
export const EDITAIS_DE_TESTE = {
  primeiro: { numero: '01/2026', bytes: comPeso(1_258_291), peso: '1,2 MB' },
  segundo: { numero: '02/2026', bytes: comPeso(204_800), peso: '200 KB' },
  terceiro: { numero: '03/2026', bytes: pdf(), peso: '1 KB' },
} as const
export type EditalDeTeste = (typeof EDITAIS_DE_TESTE)[keyof typeof EDITAIS_DE_TESTE]

/** A linha e os arquivos, durante um teste. */
export class LinhaEArquivos {
  constructor(private readonly diretoria: SupabaseClient) {}

  async linha(): Promise<LinhaDoEdital> {
    const { data, error } = await servico.from('edital').select(COLUNAS).single()
    if (error) throw new Error('a testemunha não leu o edital')
    return data as unknown as LinhaDoEdital
  }

  /** Os nomes do que há no armazenamento, em ordem. */
  async arquivos(): Promise<string[]> {
    const nomes = await nomesNoBalde(servico, '', EDITAIS)
    return nomes.filter((nome) => nome !== ARQUIVO_DA_RENOVACAO).sort()
  }

  /** Tudo o que uma ação pode mudar: a linha, com a versão, e os arquivos. */
  async tudo() {
    return { linha: await this.linha(), arquivos: await this.arquivos() }
  }

  async #guardar({ bytes }: Pdf): Promise<string> {
    const nome = randomUUID()
    const { error } = await this.diretoria.storage
      .from(EDITAIS)
      .upload(nome, bytes, { contentType: 'application/pdf' })
    if (error) throw new Error('a preparação do teste falhou: pôr o PDF')
    return nome
  }

  /** Põe os dois lugares como se pede, sem passar pelo site, e devolve a linha. Sem um deles, o lugar fica vazio. */
  async por({ noSite, aEspera }: { noSite?: Pdf; aEspera?: Pdf }): Promise<LinhaDoEdital> {
    await this.esvaziar()
    const campos = {
      ...VAZIO,
      ...(noSite && {
        numero: noSite.numero,
        arquivo: await this.#guardar(noSite),
        tamanho: noSite.bytes.length,
      }),
      ...(aEspera && {
        espera_numero: aEspera.numero,
        espera_arquivo: await this.#guardar(aEspera),
        espera_tamanho: aEspera.bytes.length,
      }),
    }
    await this.#gravar(campos)
    return this.linha()
  }

  async #gravar(campos: Record<string, string | number | null>) {
    const { data, error } = await this.diretoria
      .from('edital')
      .update(campos)
      .eq('id', 1)
      .select('id')
    if (error || data.length !== 1) throw new Error('a preparação do teste falhou: gravar o edital')
  }

  async esvaziar() {
    await this.#gravar(VAZIO)
    const sobraram = await this.arquivos()
    if (sobraram.length > 0) await servico.storage.from(EDITAIS).remove(sobraram)
    expect(await this.arquivos(), 'arquivos do edital que ficaram').toEqual([])
  }
}

const VEZ = join(process.env.SUITE_DO_PAINEL_PASTA ?? '', 'edital-em-uso')
/** Só um processo consegue criar a pasta: é ele quem tem a vez. */
async function esperarAVezDoEdital() {
  for (;;)
    try {
      mkdirSync(VEZ)
      return
    } catch (erro) {
      if ((erro as NodeJS.ErrnoException).code !== 'EEXIST') throw erro
      await new Promise((pronto) => setTimeout(pronto, 50))
    }
}

export async function entrarComoDiretoria(cenario: Cenario): Promise<SupabaseClient> {
  const { email, senha } = await cenario.novaConta('editor')
  const cliente = createClient(exigir('SUPABASE_TESTE_URL'), exigir('SUPABASE_TESTE_ANON_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { error } = await cliente.auth.signInWithPassword({ email, password: senha })
  if (error) throw new Error('a preparação do teste falhou: entrar como diretoria')
  return cliente
}

/** Como o `test` da suíte, com a vez no edital. Só no banco local: no projeto de teste, sai como pulado. */
export const test = daSuite.extend<{ edital: LinhaEArquivos }>({
  edital: async ({ cenario }, usar) => {
    await esperarAVezDoEdital()
    try {
      const edital = new LinhaEArquivos(await entrarComoDiretoria(cenario))
      await edital.esvaziar()
      try {
        await usar(edital)
      } finally {
        await edital.esvaziar()
      }
    } finally {
      rmSync(VEZ, { recursive: true, force: true })
    }
  },
})
export const soNoBancoLocal = NA_HOSPEDAGEM ? test.skip : test

/**
 * Espera o site largar o edital de outro arquivo de teste (encurtar-os-testes, D5). Quem esvazia a linha é o apoio, direto no
 * banco, e o site não é avisado: a resposta guardada, com um edital, vale por 5 minutos. Aqui o relógio dos servidores passa
 * deles, e as visitas se repetem, porque a primeira ainda recebe a resposta velha enquanto a nova é buscada. Só num teste que
 * roda sozinho: o relógio é do servidor inteiro.
 */
export async function esperarOSiteSemEdital(visita: Page, origemDoSite: string) {
  await adiantarORelogio(301_000)
  await expect(async () => {
    await visita.goto(origemDoSite + EDITAL)
    const principal = visita.getByRole('main')
    await expect(principal.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 2_000 })
    const texto = (await principal.innerText()).replace(/\s+/g, ' ')
    expect(texto.includes(TEXTOS_NO_SITE.indisponivel), 'o site não leu o banco').toBe(false)
    expect(
      await principal.getByRole('link', { name: /Baixar o edital/ }).count(),
      'o site ainda mostra um edital que já saiu do banco'
    ).toBe(0)
  }).toPass({ timeout: 10_000 })
}

/* ---------- A TELA -------------------------------------------------------------------------- */

const { enviar } = TEXTOS_DA_TELA
export const campoDoNumero = (page: Page) => page.getByLabel(enviar.numero)
export const campoDoPdf = (page: Page) => page.getByLabel(enviar.arquivo)
export const botaoDeEnviar = (page: Page) =>
  page.getByRole('button', { name: enviar.botao, exact: true })
/** O formulário do envio. A tela tem outro, o das inscrições (change estado-das-inscricoes, D7). */
export const formularioDoEdital = (page: Page) =>
  page.locator('main form').filter({ has: campoDoNumero(page) })
/** Um dos cartões ao lado do formulário, pelo título. */
export const cartao = (page: Page, qual: 'noSite' | 'aEspera') =>
  page
    .getByRole('main')
    .locator('section, div')
    .filter({ has: page.getByRole('heading', { name: TEXTOS_DA_TELA[qual].titulo, exact: true }) })
    .last()
export const avisoDoEdital = (page: Page, qual: AvisoDoEdital) =>
  avisoCom(page, AVISOS_DO_EDITAL[qual])
export const botaoDoPasso = (page: Page, passo: PassoDoEdital) =>
  page
    .getByRole('main')
    .getByRole('button', { name: TEXTOS_DA_CONFIRMACAO[passo].botao, exact: true })
export const perguntaDe = (page: Page, passo: PassoDoEdital) =>
  page.getByRole('heading', {
    level: 1,
    name: TEXTOS_DA_CONFIRMACAO[passo].pergunta,
    exact: true,
  })
/** A tela de cada passo, num servidor. */
export const telaDoPasso = (origem: string, passo: PassoDoEdital) => {
  const { publicarOEdital, tirarOEdital, descartarOEdital } = telasEm(origem)
  return { publicar: publicarOEdital, 'tirar-do-ar': tirarOEdital, descartar: descartarOEdital }[
    passo
  ]
}

/** Preenche e envia, sem esperar o resultado. O nome do aparelho vai junto, e não pode aparecer em lugar nenhum. */
export async function mandarOEdital(
  page: Page,
  { numero, bytes }: Pdf,
  comJavaScript: boolean,
  nome = 'nome-do-aparelho.pdf'
) {
  if (comJavaScript) await esperarOJavaScript(formularioDoEdital(page))
  await campoDoNumero(page).fill(numero)
  await campoDoPdf(page).setInputFiles({ name: nome, mimeType: 'application/pdf', buffer: bytes })
  await botaoDeEnviar(page).click()
}

/** Os campos de cada ação, sem a tela. */
export const camposCom = (
  versao: string,
  { numero, bytes }: Pdf = EDITAIS_DE_TESTE.terceiro
): Record<string, string | Blob> => ({
  [CAMPOS_DO_ENVIO.numero]: numero,
  [CAMPOS_DO_ENVIO.arquivo]: new File([new Uint8Array(bytes)], 'edital.pdf', {
    type: 'application/pdf',
  }),
  [CAMPOS_DO_ENVIO.versao]: versao,
})

/* ---------- AS DUAS PORTAS ------------------------------------------------------------------ */

/** Tudo o que a resposta de uma porta pode trazer no cabeçalho. O do armazenamento não está aqui. */
const DA_RESPOSTA = [
  ...['content-type', 'content-disposition', 'content-length', 'transfer-encoding', 'location'],
  ...['cache-control', 'vary', 'date', 'connection', 'keep-alive', 'allow'],
]
/** Os que o site e o painel põem em toda resposta. */
const DE_TODAS = [
  ...['x-content-type-options', 'strict-transport-security', 'referrer-policy'],
  ...['permissions-policy', 'content-security-policy', 'x-frame-options', 'x-robots-tag'],
  ...['cross-origin-opener-policy'],
]
const CONHECIDOS = {
  publica: [...DA_RESPOSTA, ...DE_TODAS],
  /* No painel, abrir qualquer endereço com sessão grava de novo o cookie dela (só a porta da foto não), e o Next escreve para onde o src/proxy.ts mandou. */
  painel: [...DA_RESPOSTA, ...DE_TODAS, 'set-cookie', 'x-middleware-rewrite'],
} as const

/** O que há de errado nos cabeçalhos de uma porta: `nosniff` uma vez, e nenhum que ela não ponha. */
function problemasDaPorta(resposta: Resposta, porta: keyof typeof CONHECIDOS): string[] {
  const nomes = resposta.headersArray().map(({ name }) => name.toLowerCase())
  const deFora = nomes.filter((nome) => !(CONHECIDOS[porta] as readonly string[]).includes(nome))
  const tudo = JSON.stringify(resposta.headersArray())
  return [
    ...deFora.map((nome) => `cabeçalho de fora: ${nome}`),
    ...(/supabase|storage|editais/i.test(tudo) ? ['um cabeçalho cita o armazenamento'] : []),
    ...(resposta.headers()['x-content-type-options'] === 'nosniff' ? [] : ['sem nosniff']),
  ]
}

const COPIA = {
  /** A cópia de 60 segundos é a da Vercel: aqui só se confere que a porta a pede. */
  publica: 'public, max-age=0, must-revalidate, s-maxage=60',
  painel: 'private, no-store',
} as const

/** Confere que a porta entregou o PDF inteiro, como anexo, com o nome montado do número, e mais nada. */
export async function conferirOPdf(
  resposta: Resposta,
  { numero, bytes }: Pdf,
  porta: keyof typeof COPIA,
  onde: string
) {
  const cabecalhos = resposta.headers()
  expect(resposta.status(), onde).toBe(200)
  expect(
    {
      tipo: cabecalhos['content-type'],
      anexo: cabecalhos['content-disposition'],
      copia: cabecalhos['cache-control'],
      problemas: problemasDaPorta(resposta, porta),
    },
    onde
  ).toEqual({
    tipo: 'application/pdf',
    anexo: `attachment; filename="edital-liacup-${numero.replace('/', '-')}.pdf"`,
    copia: COPIA[porta],
    problemas: [],
  })
  expect((await resposta.body()).equals(bytes), `${onde}: os bytes não são os enviados`).toBe(true)
}

/**
 * Confere que a porta não entregou nada, com a conta certa: levou à página do site, ou à tela do edital no painel, sem corpo e
 * sem cópia.
 */
export async function conferirQueNaoAbriu(
  resposta: Resposta,
  porta: keyof typeof COPIA,
  onde: string
) {
  const { location = 'nenhum', 'cache-control': copia } = resposta.headers()
  const { pathname } = new URL(location, 'http://x')
  const doPainel = pathname === NA_PREVIA.edital ? NA_PREVIA.edital : EDITAL
  expect(
    {
      status: resposta.status(),
      destino: pathname,
      bytes: (await resposta.body()).length,
      copia,
      problemas: problemasDaPorta(resposta, porta),
    },
    onde
  ).toEqual({
    status: 307,
    destino: porta === 'publica' ? EDITAL : doPainel,
    bytes: 0,
    copia: 'private, no-store',
    problemas: [],
  })
}
