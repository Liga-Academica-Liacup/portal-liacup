/*
 * OS ARQUIVOS DO ARMAZENAMENTO, igual na foto das notícias e no edital (changes imagem-das-noticias, D2 e D5, e
 * edital-como-arquivo, D3 e D5): abrir, guardar, apagar e limpar os que ninguém usa. Quem decide o que cada um pode é o
 * banco (migrações 0023 e 0026). Só no servidor. Quem chama é o `dados-….ts` de cada seção, depois da guarda.
 *
 * NADA AQUI ESCREVE NO REGISTRO nem devolve o que o armazenamento disse: a linha fixa é de quem chama. Todo pedido dura
 * no máximo 5 segundos e é cancelado. Nenhuma destas funções lança.
 */
import { abrirBancoDaSessao } from './banco-da-sessao'
import { esperarNoMaximo } from './pedido-ao-banco'
import type { criarClienteDeLeituraPublica } from './servidor'

type Balde = ReturnType<Awaited<ReturnType<typeof abrirBancoDaSessao>>['storage']['from']>

/** Faz um pedido, com a conta de quem pede. `null` se o armazenamento recusou, falhou ou não respondeu a tempo. */
async function noBalde<T>(
  nome: string,
  pedir: (balde: Balde) => Promise<{ data: T | null; error: unknown }>
): Promise<T | null> {
  const cancelar = new AbortController()
  try {
    const { storage } = await abrirBancoDaSessao(cancelar.signal)
    const { data, error } = await esperarNoMaximo(pedir(storage.from(nome)), cancelar)
    return error ? null : data
  } catch {
    return null
  }
}

export type ArquivoAberto =
  | { readonly situacao: 'aberto'; readonly bytes: Blob }
  | { readonly situacao: 'nao-encontrado' | 'indisponivel' }

/**
 * Abre um arquivo com o cliente dado, o de quem visita ou o da sessão. O que o banco esconde e o que não existe voltam
 * iguais do armazenamento, e aqui também.
 */
export async function abrirArquivo(
  balde: string,
  arquivo: string,
  abrirCliente: () => Promise<Pick<ReturnType<typeof criarClienteDeLeituraPublica>, 'storage'>>
): Promise<ArquivoAberto> {
  const cancelar = new AbortController()
  try {
    const { storage } = await abrirCliente()
    const { data, error } = await esperarNoMaximo(
      storage.from(balde).download(arquivo, {}, { cache: 'no-store', signal: cancelar.signal }),
      cancelar
    )
    if (data) return { situacao: 'aberto', bytes: data }
    /* O armazenamento responde 400 e escreve o 404 no corpo. */
    if (error.statusCode === '404' || error.status === 404) return { situacao: 'nao-encontrado' }
  } catch {
    /* Sem rede, sem resposta a tempo ou sem configuração. */
  }
  return { situacao: 'indisponivel' }
}

/**
 * Guarda os bytes com um nome sorteado aqui, e devolve o nome, ou `null`. Sem resposta, o arquivo pode ter ficado lá,
 * sem dono. A validade zero é para a cópia do próprio Supabase: o que sai do site tem de deixar de abrir logo.
 */
export async function guardarArquivo(
  balde: string,
  bytes: Buffer,
  tipo: string
): Promise<string | null> {
  const arquivo = crypto.randomUUID()
  const guardado = await noBalde(balde, (aberto) =>
    aberto.upload(arquivo, bytes, { contentType: tipo, cacheControl: '0' })
  )
  return guardado ? arquivo : null
}

/**
 * Apaga, e diz se todos saíram. Apagar o que o banco não deixa volta SEM erro, com a lista vazia: por isso se conta
 * quantos saíram.
 */
export async function apagarArquivos(balde: string, arquivos: readonly string[]): Promise<boolean> {
  const apagados = await noBalde(balde, (aberto) => aberto.remove([...arquivos]))
  return apagados?.length === arquivos.length
}

/* ---------- OS ARQUIVOS SEM DONO ----------------------------------------------------------- */

const ARQUIVOS_POR_PAGINA = 100
const APAGADOS_POR_VEZ = 20
/** Protege o envio em curso: o arquivo novo existe antes de a linha o usar. */
const IDADE_MINIMA = 24 * 60 * 60 * 1000

/** Dos nomes dados, os que alguma linha usa. `null` se não deu para saber. */
type LerEmUso = (nomes: readonly string[]) => Promise<ReadonlySet<string | null> | null>

/**
 * Apaga até 20 arquivos com mais de 24 horas que nenhuma linha usa, dos mais velhos para os mais novos. Se `emUso` se
 * enganar, o banco ainda recusa apagar o que está em uso. `false`: algo falhou, e a próxima limpeza tenta de novo.
 */
export async function apagarSemDono(
  balde: string,
  emUso: LerEmUso,
  agora: number
): Promise<boolean> {
  const semDono = await acharSemDono(balde, emUso, agora - IDADE_MINIMA)
  if (!semDono) return false
  return semDono.length === 0 || apagarArquivos(balde, semDono)
}

/** Os nomes, ou `null` se algum pedido falhou: sem saber o que está em uso, nada se apaga. */
async function acharSemDono(
  balde: string,
  emUso: LerEmUso,
  criadosAntesDe: number
): Promise<string[] | null> {
  const semDono: string[] = []
  for (let lidos = 0; semDono.length < APAGADOS_POR_VEZ; lidos += ARQUIVOS_POR_PAGINA) {
    const pagina = await noBalde(balde, (aberto) =>
      aberto.list('', {
        limit: ARQUIVOS_POR_PAGINA,
        offset: lidos,
        sortBy: { column: 'created_at', order: 'asc' },
      })
    )
    if (!pagina) return null
    /* Data que não se lê conta como nova, e o arquivo fica. */
    const velhos = pagina
      .filter(({ created_at }) => Date.parse(created_at ?? '') < criadosAntesDe)
      .map(({ name }) => name)
    if (velhos.length > 0) {
      const usados = await emUso(velhos)
      if (!usados) return null
      semDono.push(...velhos.filter((nome) => !usados.has(nome)))
    }
    if (velhos.length < ARQUIVOS_POR_PAGINA) break
  }
  return semDono.slice(0, APAGADOS_POR_VEZ)
}
