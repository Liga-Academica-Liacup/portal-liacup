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

/** O começo de todo endereço do painel. É também o caminho do cookie da sessão. */
export const ENDERECO_DO_PAINEL = '/painel'

/** A tela de entrada: para onde vai quem é recusado. Destino fixo, nunca vindo do pedido. */
export const ENDERECO_DA_ENTRADA = '/painel/entrar'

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

/** Diz se o caminho é o da tela de entrada. */
export function ehAEntradaDoPainel(caminho: string): boolean {
  return decodificar(caminho).replace(/\/$/, '') === ENDERECO_DA_ENTRADA
}
