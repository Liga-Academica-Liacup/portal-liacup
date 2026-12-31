/*
 * ENVIAR, PUBLICAR, TIRAR DO AR E DESCARTAR (change edital-como-arquivo, D3 e D8): a ordem entre a linha do banco e o
 * arquivo. Só numa ação, depois da guarda e da origem.
 *
 * PRIMEIRO A GRAVAÇÃO, DEPOIS O APAGAR, para o site nunca oferecer um arquivo que já não existe. Se algo falha:
 *
 *   ler a linha, ou guardar o arquivo     nada é gravado, e o de antes continua
 *   a gravação, com motivo certo          o arquivo novo é apagado, e o de antes continua
 *   a gravação, sem resposta              nada é apagado: o banco pode ter gravado
 *   apagar o antigo                       sobra um arquivo sem dono, que o site não oferece, e a tela diz
 *
 * QUAL ARQUIVO SAI vem da leitura na mesma versão que a gravação confere: se outra pessoa mudar no meio, a gravação não
 * acontece, e nada se apaga. Só publicar e tirar do ar avisam o site; os outros dois mexem só no que está à espera.
 *
 * O ARQUIVO SEM DONO sai na limpeza, pedida depois de toda mudança gravada, nos quatro passos.
 */
import { avisarOSite } from '@/lib/supabase/resposta-guardada'
import { DOMINIO } from './dados'
import { apagarPdf, guardarPdf, limparDepoisDaResposta } from './dados-do-arquivo'
import { gravarNaVersao, lerNaVersao, type Gravacao } from './dados-do-painel'
import { editalDoPasso, type AvisoDoEdital, type PassoDoEdital } from './regras'
import type { EditalNoPainel } from './tipos'

type NaoMudou = {
  readonly ok: false
  readonly motivo: Extract<
    AvisoDoEdital,
    'nao-feito' | 'sem-confirmacao' | 'mudou-antes' | 'nao-vale'
  >
}
export type ResultadoDaMudanca =
  /** `apagou`: o arquivo que saiu deixou de existir. Também quando não havia nenhum a apagar. */
  { readonly ok: true; readonly apagou: boolean } | NaoMudou

const naoMudou = (motivo: NaoMudou['motivo']): NaoMudou => ({ ok: false, motivo })

const MOTIVO_DA_GRAVACAO = {
  conflito: 'mudou-antes',
  recusada: 'nao-feito',
  invalida: 'nao-feito',
  indisponivel: 'sem-confirmacao',
} as const satisfies Record<Extract<Gravacao, { ok: false }>['motivo'], NaoMudou['motivo']>

const apagarSeHa = async (arquivo: string | undefined) =>
  arquivo === undefined ? true : apagarPdf(arquivo)

const SEM_NO_SITE = { numero: null, arquivo: null, tamanho: null }
const SEM_A_ESPERA = { espera_numero: null, espera_arquivo: null, espera_tamanho: null }

/** Guarda o PDF, já conferido, no lugar da espera. O site não muda. Nunca lança. */
export async function guardarAEspera(
  versao: string,
  { numero, bytes }: { readonly numero: string; readonly bytes: Buffer }
): Promise<ResultadoDaMudanca> {
  const linha = await lerNaVersao(versao)
  if (linha === null) return naoMudou('nao-feito')
  if (linha === 'mudou') return naoMudou('mudou-antes')

  const arquivo = await guardarPdf(bytes)
  if (!arquivo) return naoMudou('nao-feito')
  const gravacao = await gravarNaVersao(versao, {
    espera_numero: numero,
    espera_arquivo: arquivo,
    espera_tamanho: bytes.length,
  })
  if (!gravacao.ok) {
    if (gravacao.motivo !== 'indisponivel') await apagarPdf(arquivo)
    return naoMudou(MOTIVO_DA_GRAVACAO[gravacao.motivo])
  }
  limparDepoisDaResposta()
  return { ok: true, apagou: await apagarSeHa(linha.aEspera?.arquivo) }
}

/** O que cada passo grava, e que arquivo sai. Publicar é uma gravação só: nunca há dois no site, nem um instante sem. */
function mudancaDo(passo: PassoDoEdital, { noSite, aEspera }: EditalNoPainel) {
  if (passo === 'tirar-do-ar') return { campos: SEM_NO_SITE, sai: noSite }
  if (passo === 'descartar') return { campos: SEM_A_ESPERA, sai: aEspera }
  return { campos: { ...aEspera, ...SEM_A_ESPERA }, sai: noSite }
}

/** Publica, tira do ar ou descarta, se a linha ainda está na versão que a pessoa viu e o passo vale. Nunca lança. */
export async function mudarOEdital(
  passo: PassoDoEdital,
  versao: string
): Promise<ResultadoDaMudanca> {
  const linha = await lerNaVersao(versao)
  if (linha === null) return naoMudou('nao-feito')
  if (linha === 'mudou') return naoMudou('mudou-antes')
  if (!editalDoPasso(passo, linha)) return naoMudou('nao-vale')

  const { campos, sai } = mudancaDo(passo, linha)
  const gravacao = await gravarNaVersao(versao, campos)
  /* Antes de apagar, que pode demorar ou falhar: a visita seguinte já tem de ver a mudança. */
  if (passo !== 'descartar') avisarOSite(DOMINIO, gravacao)
  if (!gravacao.ok) return naoMudou(MOTIVO_DA_GRAVACAO[gravacao.motivo])
  limparDepoisDaResposta()
  return { ok: true, apagou: await apagarSeHa(sai?.arquivo) }
}
