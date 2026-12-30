/*
 * O que vem entre `https://` e o caminho (`/`), a busca (`?`) ou a marca (`#`): é onde o domínio está. A
 * barra invertida também encerra, porque o navegador a lê como `/`.
 */
const ANTES_DO_CAMINHO = /^https:\/\/([^/?#\\]*)/

/** Um ponto com nome dos dois lados: o endereço feito só de pontos não tem. */
const PONTO_ENTRE_NOMES = /[^.]\.[^.]/

/*
 * Com `@`, o que vem antes dele é usuário ou senha, e não o domínio. Os espaços entram porque o navegador
 * apaga a tabulação e a quebra de linha: `https://conhecido.org<tabulação>@outro.example` leva ao outro.
 */
const USUARIO_OU_ESPACO = /[@\s]/

/**
 * O endereço, se for `https://` seguido de um domínio, ou nulo. Vale ao gravar e de novo na leitura do
 * site: com `javascript:`, o link rodaria código no navegador de quem clica (LB-19), e sem domínio
 * (`https://`, `https:///caminho`, `https://...`) ele não leva a lugar nenhum. Com usuário ou senha antes do
 * domínio (`https://conhecido@outro.example`), ele parece levar a um lugar e leva a outro (change
 * imagem-das-noticias, D10). O `@` no caminho não muda nada.
 *
 * É mais estreita que a restrição do banco (migração 0015), que só pede o começo `https://` (change
 * publicar-noticias, D10).
 *
 * Mora em `lib/utils/` desde a change leitura-de-noticias-e-eventos (D5): notícias e
 * eventos usam a mesma regra, e uma feature nunca importa de outra.
 */
export function enderecoSeguro(endereco: string | null): string | null {
  const dominio = ANTES_DO_CAMINHO.exec(endereco ?? '')?.[1]?.trimEnd() ?? ''
  return PONTO_ENTRE_NOMES.test(dominio) && !USUARIO_OU_ESPACO.test(dominio) ? endereco : null
}
