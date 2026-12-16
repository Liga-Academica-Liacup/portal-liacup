/*
 * A POLÍTICA DE CONTEÚDO (Content-Security-Policy) DO SITE
 *
 * Para quem não programa: é a regra que o site manda ao navegador junto de
 * cada página, dizendo de onde a página pode carregar script, estilo, imagem e
 * fonte. Script que não veio do próprio site, ou que não traz a "senha" desta
 * resposta, não roda. É a defesa contra script injetado.
 *
 * A "senha" é o nonce: um valor aleatório novo a cada pedido. O interruptor
 * (src/proxy.ts) gera o valor, monta a política com esta função e a põe no
 * pedido, para o Next aplicar o nonce aos scripts dele, e na resposta, para o
 * navegador cumprir (Q1 (a) do gestor, preparar-lancamento; design.md, D1 e
 * D2; node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md).
 *
 * O que fica de fora, de propósito:
 *   - 'unsafe-inline': liberaria todo script embutido, que é o que a política
 *     existe para barrar;
 *   - 'unsafe-eval': só em desenvolvimento, porque o React o usa ali para
 *     mostrar erros (a documentação diz que a produção não precisa);
 *   - upgrade-insecure-requests: os testes servem o site por http em
 *     localhost, e a regra trocaria os pedidos para https. O
 *     Strict-Transport-Security (next.config.ts) já faz esse papel em produção.
 */

/** Um valor novo a cada pedido, imprevisível, como na documentação do Next. */
export function gerarNonce(): string {
  return btoa(crypto.randomUUID())
}

/**
 * Monta a política, numa linha, com o nonce do pedido. `emDesenvolvimento`
 * acrescenta 'unsafe-eval' ao script, e só ali.
 */
export function montarPoliticaDeConteudo(nonce: string, emDesenvolvimento: boolean): string {
  const script = [`'self'`, `'nonce-${nonce}'`, `'strict-dynamic'`]
  if (emDesenvolvimento) script.push(`'unsafe-eval'`)

  const diretivas: readonly (readonly [string, readonly string[]])[] = [
    ['default-src', [`'self'`]],
    ['script-src', script],
    ['style-src', [`'self'`, `'nonce-${nonce}'`]],
    ['img-src', [`'self'`, 'data:']],
    ['font-src', [`'self'`]],
    ['connect-src', [`'self'`]],
    ['object-src', [`'none'`]],
    ['base-uri', [`'self'`]],
    ['form-action', [`'self'`]],
    ['frame-ancestors', [`'none'`]],
  ]

  return diretivas.map(([nome, valores]) => `${nome} ${valores.join(' ')}`).join('; ')
}
