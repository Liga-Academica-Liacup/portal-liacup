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
 * NO REGISTRO, só linhas fixas: nem o identificador nem o que o armazenamento disse. Os pedidos a ele são de
 * lib/supabase/armazenamento.ts, iguais nas notícias e no edital.
 */
import { after } from 'next/server'
import {
  abrirArquivo,
  apagarArquivos,
  apagarSemDono,
  guardarArquivo,
} from '@/lib/supabase/armazenamento'
import { abrirBancoDaSessao } from '@/lib/supabase/banco-da-sessao'
import type { ResultadoDaCriacao, ResultadoDeEscrita } from '@/lib/supabase/ciclo-de-vida'
import { lerComASessao } from '@/lib/supabase/conteudo-do-painel'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { ehIdentificador } from '@/lib/utils/identificador'
import { guardarAlteracoes, guardarNoticiaNova } from './dados'
import { abrirComMemoria, type LeituraComPrazo } from './memoria-da-foto'
import type { ConteudoDaNoticia, LeituraDaFoto, MudancaDaFoto } from './tipos'

const BALDE = 'fotos-das-noticias'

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

async function abrirFoto(
  arquivo: string,
  abrirCliente: Parameters<typeof abrirArquivo>[2]
): Promise<LeituraDaFoto> {
  const aberto = await abrirArquivo(BALDE, arquivo, abrirCliente)
  if (aberto.situacao === 'aberto') return { situacao: 'aberta', foto: aberto.bytes }
  if (aberto.situacao === 'nao-encontrado') return NAO_ENCONTRADA
  registrar('foto nao aberta')
  return { situacao: 'indisponivel' }
}

/* ---------- PÔR, TROCAR E TIRAR (D5) ------------------------------------------------------ */

/** Guarda a foto já tratada e devolve o identificador, ou `null`. */
async function enviarFoto(webp: Buffer): Promise<string | null> {
  const arquivo = await guardarArquivo(BALDE, webp, 'image/webp')
  if (!arquivo) registrar('foto nao guardada')
  return arquivo
}

async function apagarFoto(arquivo: string): Promise<void> {
  if (!(await apagarArquivos(BALDE, [arquivo]))) registrar('foto nao apagada')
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
  if (!(await apagarSemDono(BALDE, fotosEmUso, agora))) registrar('fotos sem dono nao apagadas')
}

async function fotosEmUso(nomes: readonly string[]): Promise<Set<string | null> | null> {
  const resposta = await lerComASessao('noticias', (banco, sinal) =>
    banco.from('noticias').select('foto_arquivo').in('foto_arquivo', nomes).abortSignal(sinal)
  )
  return resposta?.data ? new Set(resposta.data.map(({ foto_arquivo }) => foto_arquivo)) : null
}
