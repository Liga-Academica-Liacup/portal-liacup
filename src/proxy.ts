import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { ladoPeloHost, type Lado } from '@/lib/utils/lado-do-pedido'
import { ENDERECO_DO_SITE } from '@/lib/utils/metadados'
import { enderecoForaDoAr } from '@/lib/utils/paginas-publicas'
import {
  caminhoDeDentro,
  ehAPortaDoEdital,
  enderecoDoPainel,
  painelNoAr,
} from '@/lib/utils/painel-publicado'
import { gerarNonce, montarPoliticaDeConteudo } from '@/lib/utils/politica-de-conteudo'
import { sitePublicado } from '@/lib/utils/site-publicado'

/*
 * O interruptor "em construcao".
 *
 * Para quem nao programa: este arquivo roda antes de qualquer pagina, a cada
 * visita, e decide se o visitante ve o site ou so a pagina "Portal em
 * construcao". Quem liga e desliga e a variavel SITE_PUBLICADO, configurada na
 * Vercel (Settings > Environment Variables). So o texto exato `true` publica;
 * qualquer outro valor, ou a variavel ausente, deixa o site escondido. Mudou a
 * variavel na Vercel, e preciso implantar de novo para valer. O passo a passo
 * esta no README, secao "Variaveis de ambiente".
 *
 * PRIMEIRO, O LADO (change painel-em-subdominio, D1 e D2): o pedido chegou pelo
 * endereco do site ou pelo do painel? Quem responde e src/lib/utils/lado-do-pedido.ts.
 *
 *   lado site      a tabela de baixo, e /painel nunca abre: 404, ou o 307 de sempre
 *                  com o site nao publicado
 *   lado painel    no ar: todo endereco mostra a pagina de dentro, que e /painel mais o
 *                  caminho: / mostra /painel, e /entrar mostra /painel/entrar. O que nao
 *                  existe la, como /sobre e /painel/entrar, e 404. /robots.txt passa
 *                  fora do ar: abrir qualquer endereco leva a raiz do site (307), e
 *                  outro metodo recebe 404
 *   lado junto     so na previa da Vercel: a tabela de baixo, com /painel
 *
 * O que ele faz no site, por endereco (design.md, D1):
 *
 *   endereco          site NAO publicado                site publicado
 *   /                 mostra /em-construcao, endereco   passa
 *                     continua / na barra
 *   /em-construcao    passa                             404, a pagina normal
 *                                                       de nao encontrada
 *   /robots.txt       passa: o arquivo diz "nao         passa: o arquivo libera
 *                     indexe nada" (Disallow: /)        o site
 *   /sitemap.xml      passa: responde 404               passa: o mapa da lista
 *   /noticias e       307 (redirecionamento             R2 desligada: 404, a pagina
 *   /eventos, e o     temporario) para /                normal de nao encontrada;
 *   que vem abaixo                                      R2 ligada: passa
 *   ou com extensao
 *   /painel, o que    307 (redirecionamento             404, a pagina normal de nao
 *   vem abaixo ou     temporario) para /                encontrada; na previa, com o
 *   com extensao                                        painel ligado: passa
 *   /processo-        307 (redirecionamento             painel desligado: 404, a
 *   seletivo/edital/  temporario) para /                mesma pagina; ligado: passa
 *   qualquer outro    307 (redirecionamento             passa
 *                     temporario) para /
 *
 * A linha de /noticias e /eventos e o interruptor da R2 (change pagina-noticias, D1): a variavel
 * R2_PUBLICADA, que so liga com o texto exato `true`, lida a cada pedido como o
 * SITE_PUBLICADO. Vale para toda pagina da lista unica marcada com `"release": "R2"`:
 * o endereco dela, `/noticias/...` e `/noticias.<extensao>` (como .rsc e .html). Com a R2
 * desligada, a pagina nem roda, entao nao le o banco; e, se rodasse, ela mesma responderia
 * 404 antes de ler (a segunda trava, change pagina-eventos, D7). Com o site nao publicado, o 307 de
 * sempre ja cobre, e a R2 ligada nao mostra nada. O passo a passo esta no README, secao
 * "R2_PUBLICADA".
 *
 * A linha de /painel e o interruptor do painel (change entrar-no-painel, D1): a variavel
 * PAINEL_PUBLICADO, com a mesma regra (src/lib/utils/painel-publicado.ts). So onde o painel responde,
 * este arquivo renova a sessao de quem entrou, menos nas duas telas da recuperacao da senha
 * (src/lib/supabase/renovar-sessao.ts). E poe os cabecalhos do painel (CABECALHOS_DO_PAINEL) em toda
 * resposta do endereco dele e, na previa, nas de /painel.
 * No endereco do site, a resposta tem o status e a pagina de um endereco que nao existe. So dois cabecalhos
 * que o proprio Next escreve ao trocar a pagina a distinguem, como em /noticias desligada
 * (tests/e2e/painel-desligado.spec.ts). Quem decide se a pessoa pode ver a pagina e a guarda, em cada pagina e acao, e nao este arquivo.
 *
 * As duas linhas de /robots.txt e /sitemap.xml sao as duas excecoes por
 * endereco EXATO da preparar-lancamento (Q3 (a) do gestor; design.md, D5):
 * quem decide o que cada um responde e src/app/robots.ts e src/app/sitemap.ts,
 * que leem o mesmo SITE_PUBLICADO na hora do pedido. Nenhum outro endereco
 * .txt ou .xml escapa: /arquivo.txt continua com 307.
 *
 * Em toda resposta, nos tres caminhos (passa, mostra outra pagina e
 * redireciona), ele poe tambem a politica de conteudo, com um nonce novo a
 * cada pedido (src/lib/utils/politica-de-conteudo.ts; Q1 (a) do gestor). A
 * politica vai no pedido, para o Next aplicar o nonce aos scripts dele, e na
 * resposta, para o navegador cumpri-la. Os outros cabecalhos de seguranca,
 * que nao mudam por pedido, estao no next.config.ts.
 *
 * So escapam do interruptor os estilos e scripts compilados, o otimizador de
 * imagem e os arquivos de imagem ou de fonte. Todo o resto passa por aqui,
 * inclusive endereco com extensao, como /vitrine.rsc, e tudo o que esta abaixo
 * de /painel, ate /painel/noticias/x.png. A lista e o motivo estao no
 * `config.matcher`, no fim do arquivo (D4, Q6).
 */

const RAIZ = '/'
const PAGINA_EM_CONSTRUCAO = '/em-construcao'

/* As duas excecoes da Q3 (a): passam nos dois modos, por endereco exato. */
const ROBOS = '/robots.txt'
const ENDERECOS_DOS_BUSCADORES: readonly string[] = [ROBOS, '/sitemap.xml']

/*
 * Caminho reservado que nao tem pagina nenhuma, de proposito: mandar o pedido
 * para ca faz o Next responder o 404 normal, igual ao de qualquer endereco que
 * nao existe. Comeca com `_` porque pasta com `_` em src/app nunca vira rota,
 * entao ninguem cria uma pagina aqui sem querer (D3).
 */
const CAMINHO_SEM_PAGINA = '/_sem-pagina'

/*
 * Os cabecalhos do painel (change painel-em-subdominio, D6): ninguem guarda nem indexa a
 * resposta; o endereco da pagina, que na troca da senha leva o codigo do link, nao vai a outro
 * endereco; e a janela de outro site nao alcanca a do painel. O Referrer-Policy substitui o do
 * next.config.ts. Ele e `same-origin`, e nao `no-referrer`: com este, o navegador esconderia a
 * origem do envio, e a conferencia de origem do Next barraria as acoes.
 */
const CABECALHOS_DO_PAINEL = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'same-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
}

/*
 * A marca do pedido interno (change enderecos-do-painel, D1). Quando uma acao leva a outra tela, o
 * Next busca essa tela por dentro, e no `next start` a busca vai a `localhost`, que e o lado do site:
 * sem a marca, entrar mostraria a pagina inicial do site no lugar do painel. O Next copia nessa busca
 * os cabecalhos do pedido. O lado do site, ao ver a marca, responde 404 sem corpo, e o navegador busca
 * a tela pelo endereco certo. Ela so fecha: quem a escrever de fora ganha esse 404, e mais nada.
 */
const MARCA_DO_PAINEL = 'x-pedido-do-painel'

export async function proxy(request: NextRequest) {
  const lado = ladoPeloHost(request.headers.get('host'))
  const { pathname } = request.nextUrl
  /* O caminho da pagina em src/app. So no endereco do painel ele e diferente do que foi pedido. */
  const caminho = lado === 'painel' && pathname !== ROBOS ? caminhoDeDentro(pathname) : pathname
  const abreOPainel = lado !== 'site' && enderecoDoPainel(caminho) && painelNoAr()
  const doPainel = lado === 'painel' || abreOPainel
  /* Antes de copiar os cabecalhos: a renovacao troca o cookie do proprio pedido. */
  const gravarSessao = abreOPainel ? await cuidarDaSessaoDo(request, caminho) : undefined

  const politica = montarPoliticaDeConteudo(gerarNonce(), process.env.NODE_ENV, { doPainel })
  const cabecalhosDoPedido = new Headers(request.headers)
  cabecalhosDoPedido.set('Content-Security-Policy', politica)
  if (lado === 'painel') cabecalhosDoPedido.set(MARCA_DO_PAINEL, '1')

  const comPolitica = { request: { headers: cabecalhosDoPedido } }
  const resposta =
    lado === 'painel'
      ? decidirNoPainel(request, caminho, comPolitica)
      : decidir(request, lado, comPolitica)
  resposta.headers.set('Content-Security-Policy', politica)
  if (doPainel) {
    for (const [nome, valor] of Object.entries(CABECALHOS_DO_PAINEL)) {
      resposta.headers.set(nome, valor)
    }
  }
  gravarSessao?.(resposta)
  return resposta
}

/** So o painel carrega a biblioteca de contas: as paginas publicas nao pagam por ela. */
async function cuidarDaSessaoDo(request: NextRequest, caminho: string) {
  const { cuidarDaSessao } = await import('@/lib/supabase/renovar-sessao')
  return cuidarDaSessao(request, caminho)
}

type ComPolitica = { request: { headers: Headers } }

const semPagina = (request: NextRequest, comPolitica: ComPolitica) =>
  NextResponse.rewrite(new URL(CAMINHO_SEM_PAGINA, request.url), comPolitica)

/** O que cada endereco recebe em painel.liacup.com.br. */
function decidirNoPainel(
  request: NextRequest,
  caminho: string,
  comPolitica: ComPolitica
): NextResponse {
  if (!painelNoAr()) {
    /* O destino e fixo e nao leva nada do pedido: nada nesta resposta diz que ha um painel aqui. */
    if (request.method === 'GET' || request.method === 'HEAD')
      return NextResponse.redirect(new URL(RAIZ, ENDERECO_DO_SITE), 307)
    /* O 307 repetiria o envio no destino, com o e-mail e a senha de quem estava na tela de entrada.
       O 404 sai daqui, sem corpo, e o envio nem chega a uma pagina. */
    return new NextResponse(null, { status: 404 })
  }
  if (caminho === ROBOS) return NextResponse.next(comPolitica)
  /* So o caminho muda: a origem e a busca (?codigo=, ?aviso=) sao as do pedido. */
  const deDentro = new URL(request.url)
  deDentro.pathname = caminho
  return NextResponse.rewrite(deDentro, comPolitica)
}

/** O interruptor do site: o que cada endereco recebe, em cada modo. */
function decidir(
  request: NextRequest,
  lado: Exclude<Lado, 'painel'>,
  comPolitica: ComPolitica
): NextResponse {
  const { pathname } = request.nextUrl

  if (lado === 'site' && request.headers.has(MARCA_DO_PAINEL)) {
    return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }

  if (sitePublicado(process.env.SITE_PUBLICADO)) {
    if (
      pathname === PAGINA_EM_CONSTRUCAO ||
      enderecoForaDoAr(pathname, process.env.R2_PUBLICADA) ||
      (enderecoDoPainel(pathname) && (lado === 'site' || !painelNoAr())) ||
      (ehAPortaDoEdital(pathname) && !painelNoAr())
    ) {
      return semPagina(request, comPolitica)
    }
    return NextResponse.next(comPolitica)
  }

  if (pathname === RAIZ) {
    return NextResponse.rewrite(new URL(PAGINA_EM_CONSTRUCAO, request.url), comPolitica)
  }
  if (pathname === PAGINA_EM_CONSTRUCAO || ENDERECOS_DOS_BUSCADORES.includes(pathname)) {
    return NextResponse.next(comPolitica)
  }
  /* Sem a busca original (?x=1): a raiz nao usa nenhuma. */
  return NextResponse.redirect(new URL(RAIZ, request.url), 307)
}

/*
 * Onde o interruptor NAO roda, nos dois modos (D4, Q6):
 *   - _next/static: os estilos, scripts e fontes compilados;
 *   - _next/image: o otimizador de imagem, por onde a logo passa;
 *   - endereco terminado em uma destas 9 extensoes de imagem ou fonte:
 *     png, jpg, jpeg, webp, avif, svg, ico, woff, woff2. Ex.:
 *     /logo-liacup-256.png, da pasta public/. Abaixo de /painel, nao vale.
 * Sem isso, a pagina em construcao perderia a logo e o estilo. Esses
 * enderecos levam a politica sem nonce do next.config.ts, por causa da 404 em
 * HTML de um arquivo que nao existe, como /qualquer.png (guardiao, A3). Quem
 * mudar esta lista muda tambem ENDERECOS_FORA_DO_INTERRUPTOR, la; quem confere
 * as duas e o alcance-do-interruptor.test.ts.
 *
 * ABAIXO DE /painel, RODA SEMPRE (change painel-de-noticias, Q12 (a)): e o
 * segundo endereco da lista. A tela da edicao tem endereco variavel, e
 * /painel/noticias/x.png chegava a ela sem passar por aqui. Nao ha arquivo de
 * public/ ali, e nao pode haver. No endereco do painel, a tela se pede sem o
 * /painel: /noticias/x.png continua de fora, e como so este arquivo poe o
 * /painel na frente, ele nao chega a tela nenhuma e recebe 404.
 *
 * Por que so essas, e nao "qualquer arquivo": o Next guarda o conteudo das
 * paginas tambem em arquivos com extensao, como /vitrine.rsc e /vitrine.html.
 * Se toda extensao escapasse, a vitrine ou a pagina inicial poderiam vazar por
 * esses enderecos antes do lancamento. Por isso .rsc, .html, .txt, .xml e
 * qualquer outra extensao passam pelo interruptor, e so /robots.txt e
 * /sitemap.xml, pelo endereco exato, passam por ele sem 307.
 *
 * Consequencia para quem mantem o site: um arquivo de outra extensao posto na
 * pasta public/, como um PDF, leva 307 para / enquanto o site nao estiver
 * publicado. Publicado, ele abre normalmente.
 *
 * Maiusculas contam: a comparacao diferencia maiusculas de minusculas. Um
 * endereco como /LOGO.PNG nao esta na lista, entao passa pelo interruptor e,
 * com o site nao publicado, leva 307 para / (falha fechada: esconde, nao
 * vaza). Nomeie os arquivos de public/ com extensao em minusculas. So o
 * /painel aceita as duas formas: o next.config.ts nao as distingue, e sem isso
 * /PAINEL/x.png ficaria sem politica nenhuma.
 */
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|woff|woff2)$).*)',
    '/([pP][aA][iI][nN][eE][lL]/.*)',
  ],
}
