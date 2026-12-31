/*
 * A FOTO DE UMA NOTÍCIA NO ARMAZENAMENTO (change imagem-das-noticias, D2 e D5): enviar, apagar e limpar, com a
 * conta de quem pede, e abrir, com a conta ou como visitante. Quem decide o que cada um pode é o banco (migração
 * 0023).
 *
 * A NOTÍCIA NUNCA FICA SEM A FOTO DELA. Ao trocar, a ordem é: lê qual é a antiga, envia a nova, grava a
 * notícia e só então apaga a antiga. Se algo falha:
 *
 *   ler qual é a antiga              nada é enviado, gravado nem apagado
 *   o envio                          nada é gravado, e a antiga fica
 *   a gravação, com motivo certo     a nova é apagada, e a antiga fica
 *   a gravação, sem resposta         ficam as duas: o banco pode ter gravado, com a nova
 *   apagar uma das duas              ela sobra sem dono, e a limpeza a leva depois
 *
 * O NOME DO ARQUIVO é um identificador sorteado aqui. O do pedido nunca é lido.
 *
 * NO REGISTRO, só linhas fixas: nem o identificador nem o que o armazenamento disse. Todo pedido a ele dura no
 * máximo 5 segundos e é cancelado.
 */
import { after } from 'next/server'
import { abrirBancoDaSessao } from '@/lib/supabase/banco-da-sessao'
import type { ResultadoDaCriacao, ResultadoDeEscrita } from '@/lib/supabase/ciclo-de-vida'
import { lerComASessao } from '@/lib/supabase/conteudo-do-painel'
import { esperarNoMaximo } from '@/lib/supabase/pedido-ao-banco'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { ehIdentificador } from '@/lib/utils/identificador'
import { guardarAlteracoes, guardarNoticiaNova } from './dados'
import { abrirComMemoria, type LeituraComPrazo } from './memoria-da-foto'
import type { ConteudoDaNoticia, LeituraDaFoto, MudancaDaFoto } from './tipos'

const BALDE = 'fotos-das-noticias'

type Balde = ReturnType<Awaited<ReturnType<typeof abrirBancoDaSessao>>['storage']['from']>

const registrar = (oQue: string) => console.error(`[noticias] ${oQue}`)

/* ---------- ABRIR (D2) -------------------------------------------------------------------- */

const NAO_ENCONTRADA = { situacao: 'nao-encontrada' } as const

/** A foto como quem visita a vê, sem ler sessão nem cookie, pela memória curta do servidor. Nunca lança. */
export async function abrirFotoDoSite(arquivo: string): Promise<LeituraComPrazo> {
  if (!ehIdentificador(arquivo)) return { leitura: NAO_ENCONTRADA, segundos: 0 }
  return abrirComMemoria(arquivo, () =>
    abrirFoto(arquivo, async () => criarClienteDeLeituraPublica())
  )
}

/** A foto com a conta de quem pede, sempre lida de novo. Só depois da guarda. Nunca lança. */
export async function abrirFotoDoPainel(arquivo: string): Promise<LeituraDaFoto> {
  if (!ehIdentificador(arquivo)) return NAO_ENCONTRADA
  return abrirFoto(arquivo, () => abrirBancoDaSessao())
}

/**
 * A que o banco esconde e a que não existe voltam iguais do armazenamento, e aqui também. O nome malformado não
 * chega até aqui.
 */
async function abrirFoto(
  arquivo: string,
  abrirCliente: () => Promise<Pick<ReturnType<typeof criarClienteDeLeituraPublica>, 'storage'>>
): Promise<LeituraDaFoto> {
  const cancelar = new AbortController()
  try {
    const { storage } = await abrirCliente()
    const { data, error } = await esperarNoMaximo(
      storage.from(BALDE).download(arquivo, {}, { cache: 'no-store', signal: cancelar.signal }),
      cancelar
    )
    if (data) return { situacao: 'aberta', foto: data }
    /* O armazenamento responde 400 e escreve o 404 no corpo. */
    if (error.statusCode === '404' || error.status === 404) return NAO_ENCONTRADA
  } catch {
    /* Sem rede, sem resposta a tempo ou sem configuração: a linha abaixo vale para todos. */
  }
  registrar('foto nao aberta')
  return { situacao: 'indisponivel' }
}

/* ---------- PÔR, TROCAR E TIRAR (D5) ------------------------------------------------------ */

/** Faz um pedido ao armazenamento. `null` se ele recusou, falhou ou não respondeu a tempo. */
async function noBalde<T>(
  pedir: (balde: Balde) => Promise<{ data: T | null; error: unknown }>
): Promise<T | null> {
  const cancelar = new AbortController()
  try {
    const { storage } = await abrirBancoDaSessao(cancelar.signal)
    const { data, error } = await esperarNoMaximo(pedir(storage.from(BALDE)), cancelar)
    return error ? null : data
  } catch {
    return null
  }
}

/**
 * Guarda a foto já tratada e devolve o identificador, ou `null`. Sem resposta, o arquivo pode ter ficado lá, sem
 * dono. A validade zero é para a cópia do próprio Supabase: a foto retirada tem de deixar de abrir logo.
 */
async function enviarFoto(webp: Buffer): Promise<string | null> {
  const arquivo = crypto.randomUUID()
  const guardada = await noBalde((balde) =>
    balde.upload(arquivo, webp, { contentType: 'image/webp', cacheControl: '0' })
  )
  if (guardada) return arquivo
  registrar('foto nao guardada')
  return null
}

/** Apagar o que o banco não deixa volta SEM erro, com a lista vazia: por isso se conta quantos saíram. */
async function apagarFoto(arquivo: string): Promise<void> {
  const apagados = await noBalde((balde) => balde.remove([arquivo]))
  if (apagados?.length !== 1) registrar('foto nao apagada')
}

/** O identificador da foto que a notícia tem, ou `null` nele se não tem. */
type FotoNoBanco = { readonly arquivo: string | null }

const lerFoto = (id: string, versao?: string) =>
  lerComASessao('noticias', (banco, sinal) => {
    const daNoticia = banco.from('noticias').select('foto_arquivo').eq('id', id)
    const pedida = versao === undefined ? daNoticia : daNoticia.eq('alterado_em', versao)
    return pedida.limit(1).abortSignal(sinal)
  })

/** A foto que a notícia tem agora, em qualquer versão. `null`: não deu para ler. */
async function fotoGuardadaDe(id: string): Promise<FotoNoBanco | null> {
  const resposta = await lerFoto(id)
  if (!resposta?.data) return null
  /* A notícia que não existe não tem foto, e gravar nela dá `conflito`. */
  return { arquivo: resposta.data[0]?.foto_arquivo ?? null }
}

/**
 * A foto que a notícia tem, se ela ainda está na versão que a pessoa abriu. `conflito`: mudou, ou não existe
 * mais. `null`: não deu para ler. Quem compara a versão é o banco, como na gravação, e isto não a substitui:
 * a notícia ainda pode mudar entre as duas.
 */
export async function fotoDaVersao(
  id: string,
  versao: string
): Promise<FotoNoBanco | 'conflito' | null> {
  const resposta = await lerFoto(id, versao)
  if (!resposta?.data) return null
  const [linha] = resposta.data
  return linha ? { arquivo: linha.foto_arquivo } : 'conflito'
}

type FotoNaoGuardada = { readonly ok: false; readonly motivo: 'foto-nao-guardada' }
type CamposDaFoto = Pick<ConteudoDaNoticia, 'foto_arquivo' | 'foto_descricao'>

/** O que se grava quando não há foto nova. Sem mexer na foto, nenhum dos dois campos vai ao banco. */
function camposSemEnvio(foto: Exclude<MudancaDaFoto, { fazer: 'por' }>): CamposDaFoto {
  if (foto.fazer === 'tirar') return { foto_arquivo: null, foto_descricao: null }
  return foto.fazer === 'descrever' ? { foto_descricao: foto.descricao } : {}
}

/** Envia a foto nova, se há uma, e grava a notícia com ela. */
async function gravarComFoto<Resultado extends { ok: true } | { ok: false; motivo: string }>(
  foto: MudancaDaFoto,
  gravar: (campos: CamposDaFoto) => Promise<Resultado>
): Promise<Resultado | FotoNaoGuardada> {
  if (foto.fazer !== 'por') return gravar(camposSemEnvio(foto))
  const arquivo = await enviarFoto(foto.webp)
  if (!arquivo) return { ok: false, motivo: 'foto-nao-guardada' }
  const resultado = await gravar({ foto_arquivo: arquivo, foto_descricao: foto.descricao })
  if (resultado.ok) limparDepoisDaResposta()
  /* Sem resposta, o banco pode ter gravado, e a notícia ficaria sem a foto dela. */
  else if (resultado.motivo !== 'indisponivel') await apagarFoto(arquivo)
  return resultado
}

/** Guarda uma notícia nova, com ou sem foto. Só numa ação, depois da guarda. Nunca lança. */
export function criarComFoto(
  conteudo: ConteudoDaNoticia,
  foto: MudancaDaFoto
): Promise<ResultadoDaCriacao | FotoNaoGuardada> {
  return gravarComFoto(foto, (campos) => guardarNoticiaNova({ ...conteudo, ...campos }))
}

/**
 * Guarda a mudança de uma notícia e põe, troca, tira ou descreve a foto dela. Só numa ação, depois da guarda.
 * Nunca lança.
 */
export async function salvarComFoto(
  id: string,
  versao: string,
  conteudo: ConteudoDaNoticia,
  foto: MudancaDaFoto
): Promise<ResultadoDeEscrita<ConteudoDaNoticia> | FotoNaoGuardada> {
  const saiAAntiga = foto.fazer === 'por' || foto.fazer === 'tirar'
  /* Lida antes de gravar. Se outra pessoa trocar a foto depois disto, a versão já não bate, e nada se apaga. */
  const antiga = saiAAntiga ? await fotoGuardadaDe(id) : null
  /* Nada foi enviado nem gravado. A leitura não diz por que falhou: vale a frase do banco sem resposta. */
  if (saiAAntiga && !antiga) return { ok: false, motivo: 'indisponivel' }

  const resultado = await gravarComFoto(foto, (campos) =>
    guardarAlteracoes(id, versao, { ...conteudo, ...campos })
  )
  if (resultado.ok && antiga?.arquivo) await apagarFoto(antiga.arquivo)
  return resultado
}

/* ---------- OS ARQUIVOS SEM DONO (Q6 (a)) ------------------------------------------------- */

const FOTOS_POR_PAGINA = 100
const APAGADAS_POR_VEZ = 20
/** Protege o envio em curso: a foto nova existe antes de a notícia a usar. */
const IDADE_MINIMA = 24 * 60 * 60 * 1000

/** A foto já está salva: nada daqui pode dizer à pessoa o contrário. */
function limparDepoisDaResposta(): void {
  try {
    after(() => apagarFotosSemDono())
  } catch {
    registrar('fotos sem dono nao apagadas')
  }
}

/**
 * Apaga até 20 arquivos com mais de 24 horas que nenhuma notícia usa, dos mais velhos para os mais novos. A
 * notícia em rascunho, a tirada do ar e a arquivada também contam como uso, e o banco recusa apagar o arquivo
 * em uso. Se algo falhar, a próxima foto salva tenta de novo. `agora` só se passa no teste. Nunca lança.
 */
export async function apagarFotosSemDono(agora: number = Date.now()): Promise<void> {
  const semDono = await acharFotosSemDono(agora - IDADE_MINIMA)
  if (semDono?.length === 0) return
  const apagadas = semDono ? await noBalde((balde) => balde.remove(semDono)) : null
  if (!apagadas || apagadas.length !== semDono?.length) registrar('fotos sem dono nao apagadas')
}

/** Os nomes, ou `null` se algum pedido falhou: sem saber o que está em uso, nada se apaga. */
async function acharFotosSemDono(criadasAntesDe: number): Promise<string[] | null> {
  const semDono: string[] = []
  for (let lidas = 0; semDono.length < APAGADAS_POR_VEZ; lidas += FOTOS_POR_PAGINA) {
    const pagina = await noBalde((balde) =>
      balde.list('', {
        limit: FOTOS_POR_PAGINA,
        offset: lidas,
        sortBy: { column: 'created_at', order: 'asc' },
      })
    )
    if (!pagina) return null
    /* Data que não se lê conta como nova, e o arquivo fica. */
    const velhas = pagina
      .filter(({ created_at }) => Date.parse(created_at ?? '') < criadasAntesDe)
      .map(({ name }) => name)
    if (velhas.length > 0) {
      const emUso = await fotosEmUso(velhas)
      if (!emUso) return null
      semDono.push(...velhas.filter((nome) => !emUso.has(nome)))
    }
    if (velhas.length < FOTOS_POR_PAGINA) break
  }
  return semDono.slice(0, APAGADAS_POR_VEZ)
}

async function fotosEmUso(nomes: readonly string[]): Promise<Set<string | null> | null> {
  const resposta = await lerComASessao('noticias', (banco, sinal) =>
    banco.from('noticias').select('foto_arquivo').in('foto_arquivo', nomes).abortSignal(sinal)
  )
  return resposta?.data ? new Set(resposta.data.map(({ foto_arquivo }) => foto_arquivo)) : null
}
