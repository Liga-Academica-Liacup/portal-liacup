/*
 * OS ESTILOS EMBUTIDOS DA 404 DO NEXT, LIBERADOS PELO VALOR (Q10 (b) do gestor, 16/12/2026)
 *
 * Para quem não programa: com o site não publicado, um endereço com extensão
 * de imagem ou de fonte que não existe (/qualquer.png) responde com a página
 * "404 | This page could not be found." do próprio Next. Esse endereço escapa
 * do interruptor (src/proxy.ts), então vem com a política sem nonce, e a página
 * se arruma com estilo embutido. Sem estes hashes, o navegador recusa os 5
 * estilos e a página perde a centralização.
 *
 * De onde vem: node_modules/next/dist/client/components/http-access-fallback/
 * error-fallback.js (o elemento <style> e os atributos style) e
 * node_modules/next/dist/client/components/styles/access-error-styles.js (os
 * objetos que o React escreve como atributo). São 5 textos, cada um com o
 * sha256 do texto exato que o Next 16.4.6 manda no HTML (conferido no HTML de
 * /qualquer.png servido pelo `next start`, com &quot; lido como aspas):
 *   1. o elemento <style>: body{color:#000;...} (as cores claro e escuro e a
 *      linha ao lado do "404");
 *   2. o atributo style do bloco de fora: a fonte do sistema, altura 100vh e o
 *      flex que centraliza;
 *   3. o atributo style do h1 "404";
 *   4. o atributo style do bloco do texto: display:inline-block;
 *   5. o atributo style do h2 "This page could not be found.".
 *
 * Como o hash entra: num elemento <style>, o hash vale sozinho em style-src
 * (é o uso normal de hash). Nos atributos style, o hash só vale com
 * 'unsafe-hashes' na mesma diretiva, que a política sem nonce já leva pelo
 * estilo da imagem. Nenhum dos dois libera outro estilo: só o texto idêntico,
 * letra por letra.
 *
 * Se o Next mudar algum desses textos numa atualização: o detector de violação
 * do teste de ponta a ponta acusa. Recalcule o hash do texto novo com
 *   printf '%s' '<texto>' | openssl dgst -sha256 -binary | base64
 * e leve a troca como decisão ao gestor. Nunca afrouxe a política (nada de
 * 'unsafe-inline') para fazer o teste passar.
 */
export const HASHES_DO_ESTILO_DA_404_DO_NEXT = [
  /* 1. elemento <style> */
  `'sha256-Z5XTK23DFuEMs0PwnyZDO9SWxemQ5HxcpVaBNuUJyWY='`,
  /* 2. atributo do bloco de fora (centraliza) */
  `'sha256-B3Jk7Rws8l6DgOhoy0oMP4k8gk16joGygBpDXz05ZXo='`,
  /* 3. atributo do h1 */
  `'sha256-62bzXi2UhdWpYgtGCqraCZs6PtBsZ0N+iYsYwCmJyFM='`,
  /* 4. atributo do bloco do texto */
  `'sha256-jKE6QZqne5OsrfemNvuLSNoud++NsCOiSlGuIsQns5o='`,
  /* 5. atributo do h2 */
  `'sha256-tdnkoSkLUgRhOgw6H8vgY/Cqyq1n8ju33p/Pple8Dyg='`,
] as const
