/*
 * As regras do edital (change edital-como-arquivo), sem banco e sem React. Servem também ao navegador. O que torna um
 * arquivo um PDF aceito está em `lib/utils/conferir-pdf.ts`.
 */
import type { Edital, EditalNoPainel, EstadoDoEnvio } from './tipos'

/** O `name` de cada campo do formulário de enviar. As três confirmações só têm o `versao`. */
export const CAMPOS_DO_ENVIO = { numero: 'numero', arquivo: 'arquivo', versao: 'versao' } as const

/* A mesma forma do banco (migração 0026). O nome do anexo sai daqui: só número e barra passam. */
const FORMA_DO_NUMERO = /^[0-9]{2}\/[0-9]{4}$/

/** Diz se o texto é um número de edital, como `02/2026`. */
export function ehNumeroDeEdital(valor: unknown): valor is string {
  return typeof valor === 'string' && FORMA_DO_NUMERO.test(valor)
}

/** O nome com que o arquivo desce, montado só do número: `edital-liacup-02-2026.pdf`. */
export const nomeDoAnexo = (numero: string) => `edital-liacup-${numero.replace('/', '-')}.pdf`

const KB = 1024
const MB = KB * KB

/** O tamanho para a pessoa ler: `900 KB`, `1,2 MB`. A conta é a do limite, em que 3.670.016 bytes são 3,5 MB. */
export function pesoParaMostrar(bytes: number): string {
  const emKb = Math.max(1, Math.round(bytes / KB))
  if (emKb < 1000) return `${emKb} KB`
  return `${(bytes / MB).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
}

/** Os três passos que pedem confirmação. Cada um é o fim do endereço da tela dele. */
export const PASSOS_DO_EDITAL = ['publicar', 'tirar-do-ar', 'descartar'] as const
export type PassoDoEdital = (typeof PASSOS_DO_EDITAL)[number]

/**
 * O edital sobre o qual o passo age, ou `null` se ele não vale agora: publicar e descartar pedem um à espera, e tirar do ar,
 * um no site. A confirmação e a ação usam esta mesma regra.
 */
export function editalDoPasso(
  passo: PassoDoEdital,
  { noSite, aEspera }: Pick<EditalNoPainel, 'noSite' | 'aEspera'>
): Edital | null {
  return passo === 'tirar-do-ar' ? noSite : aEspera
}

/**
 * Os avisos da tela, pelo nome que vai no endereço (`?aviso=`). A frase é de `AVISOS_DO_EDITAL`, no conteudo.ts, e nunca vem
 * do endereço.
 *
 * - `publicado`, `fora-do-ar`, `descartado`: feito, e o arquivo que saiu, se havia um, foi apagado.
 * - os três com `-sem-apagar`: feito, mas o arquivo que saiu ainda não foi apagado.
 * - `nao-feito`: nada foi feito, com certeza.
 * - `sem-confirmacao`: o banco não respondeu, e a mudança PODE ter acontecido.
 * - `mudou-antes`: o edital já não era o que a pessoa viu. Nada foi feito.
 * - `nao-vale`: o passo não vale para o estado de agora. Nada foi feito.
 */
export const NOMES_DOS_AVISOS = [
  'publicado',
  'publicado-sem-apagar',
  'fora-do-ar',
  'fora-do-ar-sem-apagar',
  'descartado',
  'descartado-sem-apagar',
  'nao-feito',
  'sem-confirmacao',
  'mudou-antes',
  'nao-vale',
] as const

export type AvisoDoEdital = (typeof NOMES_DOS_AVISOS)[number]

/** O aviso que o endereço da tela pede, se for um dos daqui; senão, nenhum. */
export function avisoDoEndereco(valor: unknown): AvisoDoEdital | null {
  return NOMES_DOS_AVISOS.find((nome) => nome === valor) ?? null
}

/** O formulário de enviar sem nada, com a versão que a página leu. */
export function estadoInicialDoEnvio(versao: string): EstadoDoEnvio {
  return { numero: '', versao, erros: { numero: null, arquivo: null }, aviso: null }
}
