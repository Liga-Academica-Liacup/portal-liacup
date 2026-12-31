/*
 * OS ARQUIVOS DE TESTE num balde, e a contagem do que uma execução deixa (change
 * imagem-das-noticias, D1). Não é teste. Sem dizer qual, o balde é o das fotos; o do edital é `EDITAIS`.
 *
 * TODO ARQUIVO DE TESTE COMEÇA PELO MESMO PREFIXO, que cabe num uuid: assim a limpeza acha também o que
 * uma execução interrompida deixou, e o que uma regra aberta por engano aceitou, sem tocar em mais nada
 * do projeto. As linhas de `noticias` se acham pela marca (./colecoes.ts), e as contas, pelo e-mail.
 *
 * Só o cliente de serviço entra aqui: é preparação, limpeza e testemunha, nunca o que se verifica.
 */
import { randomUUID } from 'node:crypto'
import type { Cliente } from './clientes'

export const BALDE = 'fotos-das-noticias'
export const EDITAIS = 'editais'
export const PREFIXO = '7e57f070'
const POR_PAGINA = 100

/** Um nome sorteado, na forma que as regras do armazenamento pedem. */
export const nomeDeTeste = () => `${PREFIXO}${randomUUID().slice(PREFIXO.length)}`

/** Os nomes de tudo o que há no balde, página por página e pasta por pasta. */
export async function nomesNoBalde(servico: Cliente, pasta = '', balde = BALDE): Promise<string[]> {
  const nomes: string[] = []
  for (let lidos = 0; ;) {
    const { data, error } = await servico.storage
      .from(balde)
      .list(pasta, { limit: POR_PAGINA, offset: lidos })
    if (error) throw new Error(`o balde não foi listado: ${error.message}`)
    if (data.length === 0) return nomes
    lidos += data.length
    for (const { id, name } of data) {
      const caminho = pasta === '' ? name : `${pasta}/${name}`
      /* A pasta não é arquivo: o serviço a mostra sem identificador. */
      nomes.push(...(id === null ? await nomesNoBalde(servico, caminho, balde) : [caminho]))
    }
  }
}

/** Apaga os arquivos e os baldes de teste. Balde, só se alguma regra deixou criar um. */
export async function apagarArquivosDeTeste(servico: Cliente, balde = BALDE): Promise<void> {
  const ehDeTeste = (nome: string) => nome.toLowerCase().startsWith(PREFIXO)
  const baldes = await servico.storage.listBuckets()
  if (baldes.error) throw new Error(`os baldes não foram listados: ${baldes.error.message}`)
  for (const { id } of baldes.data.filter((um) => ehDeTeste(um.id))) {
    const { error } = await servico.storage.deleteBucket(id)
    if (error) throw new Error(`sobrou balde de teste: ${error.message}`)
  }
  const deTeste = (await nomesNoBalde(servico, '', balde)).filter(ehDeTeste)
  if (deTeste.length === 0) return
  const { data, error } = await servico.storage.from(balde).remove(deTeste)
  if (error || data.length !== deTeste.length) {
    throw new Error(`sobrou arquivo de teste: ${error?.message ?? 'nem todos saíram'}`)
  }
}

async function contas(servico: Cliente) {
  const todas: { id: string; email?: string }[] = []
  for (let pagina = 1; ; pagina += 1) {
    const { data, error } = await servico.auth.admin.listUsers({
      page: pagina,
      perPage: POR_PAGINA,
    })
    if (error) throw new Error(`as contas não foram listadas: ${error.message}`)
    todas.push(...data.users)
    if (data.users.length < POR_PAGINA) return todas
  }
}

/** Apaga as contas destes e-mails, também as de uma execução interrompida. */
export async function apagarContasDe(servico: Cliente, emails: readonly string[]): Promise<void> {
  for (const { id, email } of await contas(servico)) {
    if (email === undefined || !emails.includes(email)) continue
    const { error } = await servico.auth.admin.deleteUser(id)
    if (error) throw new Error(`sobrou conta de teste: ${error.message}`)
  }
}

/** Quantas contas, notícias, baldes e arquivos, os de um balde, há no projeto inteiro. */
export async function oQueHaNoProjeto(servico: Cliente, balde = BALDE) {
  const noticias = await servico.from('noticias').select('id', { count: 'exact', head: true })
  if (noticias.error || noticias.count === null) throw new Error('as notícias não foram contadas')
  const baldes = await servico.storage.listBuckets()
  if (baldes.error) throw new Error('os baldes não foram contados')
  return {
    contas: (await contas(servico)).length,
    noticias: noticias.count,
    baldes: baldes.data.length,
    arquivos: (await nomesNoBalde(servico, '', balde)).length,
  }
}
