/*
 * OS DOIS ENDEREÇOS DO PORTAL (change painel-em-subdominio, D1, D2, D6 e D9). Não é teste.
 *
 * Para quem não programa: aqui moram a lista do que se pede nos dois lados e as leituras que o e2e, com
 * o painel desligado, e a suíte do painel, com ele ligado, fazem igual.
 *
 * O nome do painel está escrito, e não importado do site: se alguém o mudar lá, os testes acusam.
 */
import { PAGINAS_PUBLICAS } from '../src/lib/utils/paginas-publicas'
import type { Pedinte, Resposta } from './pedido-fora-do-navegador'

/** Os nomes pelos quais se chega a cada lado, para um servidor de teste numa porta. */
export const NOMES = {
  painel: (porta: string) => [
    `painel.localhost:${porta}`,
    'painel.liacup.com.br',
    /* Maiúsculas e a porta não contam. */
    'PAINEL.Liacup.com.br:443',
  ],
  site: (porta: string) => [
    `localhost:${porta}`,
    `www.localhost:${porta}`,
    'liacup.com.br',
    'www.liacup.com.br',
    /* Parecidos com o do painel. */
    'painel.liacup.com.br.outro.site',
    'xpainel.liacup.com.br',
    'painel-liacup.com.br',
    `painel.localhost.outro.site:${porta}`,
  ],
}

/** Um código inventado, com a forma dos do link (src/features/entrada/regras.ts). */
export const CODIGO_INVENTADO = 'codigo-inventado-para-o-painel-desligado'

/** Como as telas se chamavam em todo lado, e ainda se chamam na prévia. */
const COM_O_PREFIXO = [
  '/painel',
  '/painel/entrar',
  '/painel/entrar?x=1',
  '/painel/nao-existe',
  '/painel/entrar/abaixo',
  '/painel.html',
  '/painel.rsc',
  '/painel/entrar.html',
  '/painel/entrar.rsc',
  /* Com a barra no fim, e as formas codificadas: %61 é "a", %2F é "/", %65 é "e". */
  '/painel/',
  '/p%61inel',
  '/p%61inel/entrar',
  '/painel/%65ntrar',
  '/painel%2Fentrar',
  '//painel',
  /* As duas telas da recuperação da senha, nas mesmas formas: %72 é "r" e %6E é "n". */
  '/painel/recuperar-senha',
  '/painel/recuperar-senha/',
  '/painel/recuperar-senha/abaixo',
  '/painel/recuperar-senha.html',
  '/painel/recuperar-senha.rsc',
  '/painel/recuperar-senha.segments/_tree.segment.rsc',
  '/painel/%72ecuperar-senha',
  '/p%61inel/recuperar-senha',
  '/painel%2Frecuperar-senha',
  '/painel/nova-senha',
  `/painel/nova-senha?codigo=${CODIGO_INVENTADO}`,
  '/painel/nova-senha?codigo=curto',
  `/painel/nova-senha/?codigo=${CODIGO_INVENTADO}`,
  '/painel/nova-senha/abaixo',
  '/painel/nova-senha.html',
  `/painel/nova-senha.rsc?codigo=${CODIGO_INVENTADO}`,
  '/painel/nova-senha.segments/_tree.segment.rsc',
  '/painel/%6Eova-senha',
  `/p%61inel/nova-senha?codigo=${CODIGO_INVENTADO}`,
  '/painel%2Fnova-senha',
]

/**
 * Como as telas se chamam em painel.liacup.com.br (change enderecos-do-painel, D1), nas mesmas formas.
 * No endereço do site, não são de ninguém: a resposta é a de qualquer outro que não existe.
 */
export const ENDERECOS_CURTOS = [
  '/entrar',
  '/entrar?x=1',
  '/entrar/',
  '/entrar/abaixo',
  '/entrar.html',
  '/entrar.rsc',
  '/%65ntrar',
  '//entrar',
  '/recuperar-senha',
  '/recuperar-senha/',
  '/recuperar-senha.html',
  '/recuperar-senha.rsc',
  '/%72ecuperar-senha',
  '/nova-senha',
  `/nova-senha?codigo=${CODIGO_INVENTADO}`,
  `/nova-senha/?codigo=${CODIGO_INVENTADO}`,
  '/nova-senha.html',
  `/nova-senha.rsc?codigo=${CODIGO_INVENTADO}`,
  '/%6Eova-senha',
]

/** Tudo o que se pede dos dois lados: nenhum responde no endereço do site. */
export const ENDERECOS_DO_PAINEL = [...COM_O_PREFIXO, ...ENDERECOS_CURTOS]

/**
 * A marca que o interruptor põe no pedido, por dentro (change enderecos-do-painel, D1). Escrita aqui, e
 * não importada, como o nome do painel. De fora ela só fecha, e não sai em resposta nenhuma.
 */
export const MARCA_DO_PAINEL = 'x-pedido-do-painel'

/** O que é só do site: no endereço do painel, com ele no ar, nada disto responde. */
export const ENDERECOS_SO_DO_SITE = [
  ...PAGINAS_PUBLICAS.map(({ endereco }) => endereco).filter((endereco) => endereco !== '/'),
  '/sobre.html',
  '/sobre.rsc',
  '/vitrine',
  '/em-construcao',
  '/sitemap.xml',
  '/imagem-de-compartilhamento',
  '/endereco-que-nao-existe',
  '/PAINEL',
]

/** Cada nome e o que não existe, do mesmo tamanho. Só o primeiro achado se troca. */
const PARES = [
  ['inel', 'inex'],
  ['ntrar', 'ntrax'],
  ['-senha', '-senhx'],
] as const

/** O mesmo endereço com um nome que não existe, do mesmo tamanho. */
export function gemeo(endereco: string): string {
  const par = PARES.find(([nome]) => endereco.includes(nome))
  if (!par) throw new Error(`${endereco} não tem um par que não existe`)
  return endereco.replace(par[0], par[1])
}

export const FORMAS_DE_ABRIR = [
  { nome: 'documento', headers: {} as Record<string, string> },
  { nome: 'troca de página', headers: { RSC: '1' } as Record<string, string> },
]

const DA_REESCRITA = ['x-middleware-rewrite', 'x-nextjs-rewritten-path']

/**
 * A resposta inteira, com o nome trocado e sem o que muda a cada pedido: a hora, o nonce e a chave
 * que o Next sorteia para o cabeçalho da página na troca de página.
 */
export async function lerResposta(
  pedinte: Pick<Pedinte, 'get'>,
  url: string,
  headers: Record<string, string>
) {
  const resposta = await pedinte.get(url, { maxRedirects: 0, headers: { ...headers } })
  const lidos = resposta.headersArray().map(({ name, value }) => [name.toLowerCase(), value])
  const cabecalhos = lidos
    .filter(([nome = '']) => nome !== 'date' && !DA_REESCRITA.includes(nome))
    .map(([nome, valor]) => `${nome}: ${valor}`)
    .sort()
  const texto = `${cabecalhos.join('\n')}\n\n${await resposta.text()}`
    .replace(/nonce(-|=\\?"|\\?":\\?")[\w+/=-]+/g, 'nonce')
    .replace(/"[\w-]{21}([vmh])"/g, '"sorteada-$1"')
    .replace(/inex|ntrax|-senhx/g, (trocado) => PARES.find(([, par]) => par === trocado)?.[0] ?? '')
  const daReescrita = lidos
    .filter(([nome = '']) => DA_REESCRITA.includes(nome))
    .map(([nome, valor]) => `${nome}: ${valor}`)
  return {
    status: resposta.status(),
    destino: resposta.headers()['location'],
    texto,
    daReescrita: daReescrita.sort().join(' · ') || 'nenhum',
  }
}

/** Tudo o que uma resposta diz: o código, cada cabeçalho e o corpo. */
export const tudoDe = async (resposta: Resposta) =>
  [
    resposta.status(),
    ...resposta.headersArray().map(({ name, value }) => `${name}: ${value}`),
    await resposta.text(),
  ].join('\n')

type Regra = readonly [nome: string, serve: (valor: string) => boolean]
const igualA = (certo: string) => (valor: string) => valor === certo

/** Os cabeçalhos do painel (D6). Os três do fim são os do site, que continuam. */
export const CABECALHOS_DO_PAINEL: readonly Regra[] = [
  ['cache-control', (v) => ['private', 'no-store'].every((t) => v.split(/,\s*/).includes(t))],
  ['x-robots-tag', igualA('noindex, nofollow')],
  ['referrer-policy', igualA('same-origin')],
  ['cross-origin-opener-policy', igualA('same-origin')],
  [
    'content-security-policy',
    (v) =>
      !v.includes('data:') &&
      !v.includes(`'unsafe-inline'`) &&
      v.includes(`img-src 'self';`) &&
      v.includes(`frame-ancestors 'none'`) &&
      /'nonce-[^']+'/.test(v),
  ],
  ['strict-transport-security', igualA('max-age=63072000')],
  ['x-content-type-options', igualA('nosniff')],
  ['permissions-policy', (v) => v.includes('camera=()')],
]

/** O que falta, se repete ou tem outro valor nos cabeçalhos de uma resposta do painel, em frases. */
export function problemasDosCabecalhos(resposta: Resposta): string[] {
  return CABECALHOS_DO_PAINEL.flatMap(([nome, serve]) => {
    const valores = resposta
      .headersArray()
      .filter(({ name }) => name.toLowerCase() === nome)
      .map(({ value }) => value)
    if (valores.length !== 1) return [`${nome} saiu ${valores.length} vezes`]
    return serve(valores[0] ?? '') ? [] : [`${nome} é "${valores[0]}"`]
  })
}
