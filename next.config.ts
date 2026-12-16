import type { NextConfig } from 'next'

/*
 * Os cabeçalhos de segurança que não mudam por pedido, em toda resposta
 * (preparar-lancamento, design.md, D1). A política de conteúdo, que muda a
 * cada pedido por causa do nonce, fica no interruptor (src/proxy.ts).
 *
 *   - Strict-Transport-Security: o navegador só fala com o site por https,
 *     por dois anos. Sem includeSubDomains e sem preload, de propósito: não se
 *     sabe que subdomínios a liga usa, e o preload é difícil de desfazer.
 *   - X-Content-Type-Options: o navegador não adivinha o tipo do arquivo.
 *   - Referrer-Policy: para outro site, vai só o endereço do portal, sem o
 *     caminho da página.
 *   - Permissions-Policy: o site não usa câmera, microfone, localização,
 *     pagamento nem USB, e nenhuma página pode pedi-los.
 *
 * Tirar ou afrouxar um destes é decisão que passa pelo guardião de segurança
 * (docs/SEGURANCA.md); o teste de ponta a ponta dos cabeçalhos fica vermelho.
 */
const CABECALHOS_DE_SEGURANCA = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Desligado de propósito (Q4 (c) da endurecer-agentes-e-git-local). Ligado, o `next dev` escreve
  // um AGENTS.md com instruções a agentes de IA sempre que detecta um na sessão, e esse arquivo é
  // configuração de agente fora da revisão (AS-17). Com `false`, o Next apaga o bloco dele e o
  // arquivo, se ficar vazio. A opção experimental de feedback de agente, que escreve no mesmo
  // arquivo, fica fora deste config, desligada. Voltar este valor a verdadeiro, tirá-lo ou ligar
  // aquela é decisão do Gabriel (AS-17).
  agentRules: false,
  async headers() {
    return [{ source: '/:path*', headers: CABECALHOS_DE_SEGURANCA }]
  },
}

export default nextConfig
