/*
 * Um nome com ponto logo depois de `https://`, antes do caminho (`/`), da busca (`?`) ou da marca (`#`).
 * A barra invertida também encerra o nome, porque o navegador a lê como `/`.
 */
const COM_DOMINIO = /^https:\/\/[^\s/?#\\]+\.[^\s/?#\\]+/

/**
 * O endereço, se for `https://` seguido de um domínio, ou nulo. Vale ao gravar e de novo na leitura do
 * site: com `javascript:`, o link rodaria código no navegador de quem clica (LB-19), e sem domínio
 * (`https://`, `https:///caminho`) ele não leva a lugar nenhum.
 *
 * É mais estreita que a restrição do banco (migração 0015), que só pede o começo `https://` (change
 * publicar-noticias, D10).
 *
 * Mora em `lib/utils/` desde a change leitura-de-noticias-e-eventos (D5): notícias e
 * eventos usam a mesma regra, e uma feature nunca importa de outra.
 */
export function enderecoSeguro(endereco: string | null): string | null {
  return endereco && COM_DOMINIO.test(endereco) ? endereco : null
}
