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
 *   - 'unsafe-inline' fora do desenvolvimento: liberaria todo script ou estilo
 *     embutido, que é o que a política existe para barrar;
 *   - 'unsafe-eval' fora do desenvolvimento: o React o usa ali para mostrar
 *     erros (a documentação diz que a produção não precisa);
 *   - upgrade-insecure-requests: os testes servem o site por http em
 *     localhost, e a regra trocaria os pedidos para https. O
 *     Strict-Transport-Security (next.config.ts) já faz esse papel em produção.
 */

import { HASHES_DO_ESTILO_DA_404_DO_NEXT } from './hashes-da-404-do-next'

/*
 * O ESTILO EMBUTIDO DA IMAGEM, LIBERADO PELO VALOR (Q8 (a) do gestor, 16/12/2026)
 *
 * De onde vem: o componente de imagem do Next escreve style="color:transparent"
 * em toda imagem, para esconder o texto alternativo enquanto ela carrega
 * (node_modules/next/dist/shared/lib/get-img-props.js, perto da linha 410).
 * O hash abaixo é o sha256 desse texto exato, `color:transparent`.
 *
 * O que ele libera: só um atributo style com esse valor exato, letra por
 * letra ('unsafe-hashes' é o que deixa o hash valer para atributo). Qualquer
 * outro style escrito na página continua barrado.
 *
 * Se o Next mudar esse texto numa atualização: o detector de violação do teste
 * de ponta a ponta acusa. Recalcule o hash do texto novo com
 *   printf 'color:transparent' | openssl dgst -sha256 -binary | base64
 * (trocando o texto) e leve a troca como decisão ao gestor. Nunca afrouxe a
 * política para fazer o teste passar.
 */
export const HASH_DO_ESTILO_DA_IMAGEM = `'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='`

/** Um valor novo a cada pedido, imprevisível, como na documentação do Next. */
export function gerarNonce(): string {
  return btoa(crypto.randomUUID())
}

/**
 * Monta a política, numa linha, com o nonce do pedido. `ambiente` é o
 * NODE_ENV: só 'development' acrescenta 'unsafe-eval' ao script e libera o
 * estilo embutido (Q9 (a) do gestor); build, produção e teste, não. Fora do
 * desenvolvimento, o único estilo embutido liberado é o da imagem, pelo hash.
 *
 * `doPainel` tira o `data:` das imagens: o painel não usa imagem embutida no
 * documento (change painel-em-subdominio, D6).
 */
export function montarPoliticaDeConteudo(
  nonce: string,
  ambiente: string | undefined,
  { doPainel = false } = {}
): string {
  const emDesenvolvimento = ambiente === 'development'

  const script = [`'self'`, `'nonce-${nonce}'`, `'strict-dynamic'`]
  if (emDesenvolvimento) script.push(`'unsafe-eval'`)

  /*
   * Em desenvolvimento, o estilo é 'self' 'unsafe-inline' e nada mais, como na
   * documentação do Next: o navegador IGNORA 'unsafe-inline' quando a mesma
   * diretiva tem nonce ou hash (medido: 33 violações por página no `npm run
   * dev` com os três juntos). Fora do desenvolvimento, nonce e o hash acima.
   */
  const estilo = emDesenvolvimento
    ? [`'self'`, `'unsafe-inline'`]
    : [`'self'`, `'nonce-${nonce}'`, `'unsafe-hashes'`, HASH_DO_ESTILO_DA_IMAGEM]

  const diretivas: readonly (readonly [string, readonly string[]])[] = [
    ['default-src', [`'self'`]],
    ['script-src', script],
    ['style-src', estilo],
    ['img-src', doPainel ? [`'self'`] : [`'self'`, 'data:']],
    ['font-src', [`'self'`]],
    ['connect-src', [`'self'`]],
    ['object-src', [`'none'`]],
    ['base-uri', [`'self'`]],
    ['form-action', [`'self'`]],
    ['frame-ancestors', [`'none'`]],
  ]

  return diretivas.map(([nome, valores]) => `${nome} ${valores.join(' ')}`).join('; ')
}

/*
 * A POLÍTICA DOS ENDEREÇOS QUE NÃO PASSAM PELO INTERRUPTOR (guardião, A3)
 *
 * Os arquivos de imagem e de fonte, menos abaixo de /painel, _next/static e
 * _next/image escapam do src/proxy.ts (config.matcher), e por isso não ganham
 * a política com nonce.
 * Um endereço desses que não existe, como /qualquer.png, responde a 404 em
 * HTML, e ela precisa do frame-ancestors 'none' como toda página. Esta é a
 * política que o next.config.ts põe só nesses endereços.
 *
 * Sem 'unsafe-inline' em diretiva nenhuma fora do desenvolvimento (Q9 (a) do
 * gestor: a produção não o leva em lugar nenhum; revisor A1 e guardião A1 da
 * segunda rodada). Sem o interruptor não há nonce, então:
 *   - script: só 'self'. CONSEQUÊNCIA ACEITA: a 404 em HTML de um endereço
 *     desses (/qualquer.png) aparece sem rodar o script do framework, que é
 *     embutido. A página é texto e links e se lê inteira; o menu lateral não
 *     abre ali, e o navegador registra a recusa desses scripts no console;
 *   - estilo: 'self', o estilo da imagem pelo hash, como na política com
 *     nonce, e os 5 estilos embutidos da 404 do próprio framework, cada um
 *     pelo hash do texto exato (Q10 (b) do gestor; a origem de cada um está em
 *     hashes-da-404-do-next.ts). Com o site não publicado, a 404 desses
 *     endereços é a do framework, e assim ela sai centralizada como na
 *     produção; continuam as 3 recusas de script, a exceção nomeada na spec.
 * Em desenvolvimento, o 'unsafe-inline' e o 'unsafe-eval' continuam, para o
 * `npm run dev` funcionar.
 *
 * Num endereço que também passa pelo interruptor (/LOGO.PNG: o next.config.ts
 * não diferencia maiúsculas, o matcher sim), a resposta sai com uma política
 * só, a do proxy, que substitui esta (medido com next start).
 */
export function montarPoliticaSemNonce(ambiente: string | undefined): string {
  const emDesenvolvimento = ambiente === 'development'

  const script = emDesenvolvimento ? [`'self'`, `'unsafe-inline'`, `'unsafe-eval'`] : [`'self'`]
  const estilo = emDesenvolvimento
    ? [`'self'`, `'unsafe-inline'`]
    : [`'self'`, `'unsafe-hashes'`, HASH_DO_ESTILO_DA_IMAGEM, ...HASHES_DO_ESTILO_DA_404_DO_NEXT]

  const diretivas: readonly (readonly [string, readonly string[]])[] = [
    ['default-src', [`'self'`]],
    ['script-src', script],
    ['style-src', estilo],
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
