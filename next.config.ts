import type { NextConfig } from 'next'
import { montarPoliticaSemNonce } from './src/lib/utils/politica-de-conteudo'

/*
 * Os cabeçalhos de segurança que não mudam por pedido, em toda resposta
 * (preparar-lancamento, design.md, D1). A política de conteúdo, que muda a
 * cada pedido por causa do nonce, fica no interruptor (src/proxy.ts); aqui
 * fica só a dos endereços que escapam dele (ENDERECOS_FORA_DO_INTERRUPTOR).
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

/*
 * Os endereços que escapam do interruptor: o espelho do config.matcher de
 * src/proxy.ts (_next/static, _next/image e as 9 extensões de imagem e fonte,
 * menos abaixo de /painel, onde o interruptor roda sempre).
 * Só eles levam a política sem nonce; o resto já leva a com nonce do proxy, e
 * uma política a mais lá dobraria a regra (as duas valeriam). Quem confere que
 * as duas listas combinam é o src/alcance-do-interruptor.test.ts.
 *
 * Aqui, maiúsculas e minúsculas são iguais, e o endereço não é decodificado. Em
 * /x.PNG e em /painel%2Fx.png as duas políticas se encontram, e a do proxy
 * substitui esta (medido com next start).
 *
 * Por que aqui e não no proxy (guardião, A3): a 404 de /qualquer.png é HTML e
 * precisa do frame-ancestors 'none'. Pôr esses endereços no proxy faria ele
 * rodar a cada imagem e fonte; o headers() do config já chega a toda resposta,
 * inclusive a 404, e a política sem nonce é a da documentação do Next.
 */
const ENDERECOS_FORA_DO_INTERRUPTOR =
  '/:caminho(_next/(?:static|image).*|(?!painel/).*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|woff|woff2))'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Desligado de propósito (Q4 (c) da endurecer-agentes-e-git-local). Ligado, o `next dev` escreve
  // um AGENTS.md com instruções a agentes de IA, na 16.5.3 sempre, com agente na sessão ou não, e
  // esse arquivo é configuração de agente fora da revisão (AS-17). Com `false`, o Next apaga o bloco
  // dele e o arquivo, se ficar vazio. O `experimental.agentFeedback`, que escreve no mesmo arquivo,
  // já vem desligado e fica fora deste config. Voltar este valor a verdadeiro, tirá-lo ou ligar
  // aquele é decisão do Gabriel (AS-17).
  agentRules: false,
  // Outra opção que escreve no AGENTS.md, ligada por padrão. Ela existe desde o Next 16.4.0; o novo
  // na 16.5 é escrever a cada `next dev`: sem esta linha, ele grava ali instruções a agentes para
  // seguirem os lembretes de atualização do Next, mesmo com `agentRules: false` (Q8 (a) da
  // atualizar-dependencias, AS-17). Tirá-la ou ligá-la também é decisão do Gabriel.
  //
  // `bodySizeLimit`: o tamanho do pedido de uma ação, com a foto da notícia e os textos (Q3 (a) da
  // imagem-das-noticias). O padrão é 1 MB, e a Vercel não aceita mais que 4,5 MB. NÃO VALE SÓ PARA AS AÇÕES:
  // o Next lê o corpo até este limite em todo envio `multipart` a qualquer página, também as públicas, antes de
  // saber se ele chama uma ação, e por isso antes da guarda. Aumentar é decisão que passa pelo guardião de
  // segurança (docs/SEGURANCA.md).
  experimental: { agentUpgrade: false, serverActions: { bodySizeLimit: '4mb' } },
  // O redimensionador de imagens do Next, /_next/image, aceita SÓ estes dois arquivos de public/ (change
  // imagem-das-noticias, D2). Sem a lista, qualquer visitante pediria por ele a foto de uma notícia, e ele a
  // guardaria por 4 horas, também depois de retirada. Imagem nova em <Image> precisa entrar aqui, com o
  // endereço inteiro e sem `*`; o teste é tests/barreiras/otimizador-de-imagens.test.ts.
  images: {
    localPatterns: [
      { pathname: '/logo-liacup-256.png', search: '' },
      { pathname: '/icone-email-gmail.png', search: '' },
    ],
  },
  async headers() {
    return [
      { source: '/:path*', headers: CABECALHOS_DE_SEGURANCA },
      {
        source: ENDERECOS_FORA_DO_INTERRUPTOR,
        headers: [
          {
            key: 'Content-Security-Policy',
            value: montarPoliticaSemNonce(process.env.NODE_ENV),
          },
        ],
      },
    ]
  },
}

export default nextConfig
