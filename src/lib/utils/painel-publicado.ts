/*
 * O INTERRUPTOR DO PAINEL (change entrar-no-painel, D1), num arquivo só.
 *
 * A variável PAINEL_PUBLICADO segue o desenho da R2 (r2-publicada.ts): só o texto exato `true`
 * liga. `TRUE`, ` true`, `1`, `sim`, vazio ou ausente deixam o painel desligado. O SITE_PUBLICADO
 * vence: com o site não publicado, o painel ligado não abre nada.
 *
 * Quem pergunta é o src/proxy.ts, pelo endereço, e as duas guardas
 * (src/lib/supabase/guarda-do-painel.ts), porque uma ação de servidor pode ser chamada por
 * qualquer endereço do site. O passo a passo está no README.
 */
import { sitePublicado } from './site-publicado'

/** O começo de todo endereço do painel. O domínio dele está em lado-do-pedido.ts. */
export const ENDERECO_DO_PAINEL = '/painel'

/** A tela de entrada: para onde vai quem é recusado. Destino fixo, nunca vindo do pedido. */
export const ENDERECO_DA_ENTRADA = '/painel/entrar'

/** A tela que pede o link de troca da senha (change recuperar-a-senha, D4). */
export const ENDERECO_DO_PEDIDO = '/painel/recuperar-senha'

/** A tela da senha nova, aberta pelo link do e-mail com `?codigo=` (D5). */
export const ENDERECO_DA_TROCA = '/painel/nova-senha'

/** O nome e o único valor do aviso que viaja no endereço (D6). Outro valor é ignorado pela tela. */
export const AVISO_DOS_OUTROS_APARELHOS = 'outros-aparelhos'

/** Saiu deste aparelho, e o serviço de contas não confirmou os outros. */
export const ENTRADA_COM_AVISO = `${ENDERECO_DA_ENTRADA}?aviso=${AVISO_DOS_OUTROS_APARELHOS}`

/** Trocou a senha, e o serviço de contas não confirmou que os outros saíram. */
export const PAINEL_COM_AVISO = `${ENDERECO_DO_PAINEL}?aviso=${AVISO_DOS_OUTROS_APARELHOS}`

/** Diz se o valor da variável PAINEL_PUBLICADO liga o painel. */
export function painelPublicado(valor: string | undefined): boolean {
  return valor === 'true'
}

/** Diz se o painel está no ar: o site publicado e o painel ligado, lidos a cada chamada. */
export function painelNoAr(
  valorDoSite: string | undefined = process.env.SITE_PUBLICADO,
  valorDoPainel: string | undefined = process.env.PAINEL_PUBLICADO
): boolean {
  return sitePublicado(valorDoSite) && painelPublicado(valorDoPainel)
}

/**
 * O caminho decodificado, parte por parte: um pedaço que não decodifica (`%zz`) fica como veio,
 * sem esconder os outros.
 */
function decodificar(caminho: string): string {
  return caminho.replace(/(?:%[0-9a-f]{2})+/gi, (trecho) => {
    try {
      return decodeURIComponent(trecho)
    } catch {
      return trecho
    }
  })
}

/**
 * Diz se o caminho é do painel: `/painel`, o que vem abaixo (`/painel/...`) e os arquivos dele
 * (`/painel.rsc`, `/painel.html`), também em forma codificada (`/p%61inel`).
 */
export function enderecoDoPainel(caminho: string): boolean {
  return [caminho, decodificar(caminho)].some(
    (forma) =>
      forma === ENDERECO_DO_PAINEL ||
      forma.startsWith(`${ENDERECO_DO_PAINEL}/`) ||
      forma.startsWith(`${ENDERECO_DO_PAINEL}.`)
  )
}

/** O caminho para comparar com um endereço exato: decodificado e sem a barra do fim. */
const paraComparar = (caminho: string) => decodificar(caminho).replace(/\/$/, '')

/** Diz se o caminho é o da tela de entrada. */
export function ehAEntradaDoPainel(caminho: string): boolean {
  return paraComparar(caminho) === ENDERECO_DA_ENTRADA
}

/** Diz se o caminho é o de uma das duas telas da recuperação: pedir o link e criar a senha nova. */
export function ehDaRecuperacao(caminho: string): boolean {
  const endereco = paraComparar(caminho)
  return endereco === ENDERECO_DO_PEDIDO || endereco === ENDERECO_DA_TROCA
}
