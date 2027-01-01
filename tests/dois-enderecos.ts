/*
 * OS DOIS ENDEREÇOS DO PORTAL (change painel-em-subdominio, D1, D2, D6 e D9). Não é teste.
 *
 * Para quem não programa: aqui moram a lista do que se pede nos dois lados e as leituras que o e2e, com
 * o painel desligado, e a suíte do painel, com ele ligado, fazem igual.
 *
 * O nome do painel está escrito, e não importado do site: se alguém o mudar lá, os testes acusam.
 */
import { TODAS_AS_PAGINAS } from '../src/lib/utils/paginas-publicas'
import { ID_INVENTADO } from './acoes-do-painel'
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

/**
 * Endereços do painel terminados como imagem ou fonte (change painel-de-noticias, Q12 (a)). No resto do
 * site, quem termina assim escapa do interruptor; aqui, não. O segundo cai na tela da edição, com "x.png"
 * no lugar do identificador: sem o interruptor, ela respondia com o painel desligado, e o citava.
 */
export const DO_PAINEL_COMO_IMAGEM = [
  '/painel/x.png',
  '/painel/noticias/x.png',
  '/painel/noticias/x.woff2',
  '/painel/eventos/x.png',
  /* A porta do edital no painel, que também tem a guarda (change edital-como-arquivo, D5). */
  '/painel/processo-seletivo/arquivo/x.png',
]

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
  /* As telas das notícias (change painel-de-noticias, D6). */
  '/painel/noticias',
  '/painel/noticias/',
  '/painel/noticias.rsc',
  '/painel/noti%63ias',
  '/painel/noticias/nova',
  '/painel/noticias/nova.rsc',
  `/painel/noticias/${ID_INVENTADO}`,
  '/painel/noticias/malformado',
  /* A confirmação (change publicar-noticias, D3), e um passo que não existe: %70 é "p". */
  `/painel/noticias/${ID_INVENTADO}/publicar`,
  `/painel/noticias/${ID_INVENTADO}/publicar.rsc`,
  `/painel/noticias/${ID_INVENTADO}/%70ublicar`,
  `/painel/noticias/${ID_INVENTADO}/tirar-do-ar`,
  `/painel/noticias/${ID_INVENTADO}/arquivar`,
  `/painel/noticias/${ID_INVENTADO}/restaurar`,
  ...DO_PAINEL_COMO_IMAGEM,
]

/** As telas dos eventos (changes painel-de-eventos, D2, e publicar-eventos, D4), com o prefixo: %65 é "e", e %70, "p". */
const EVENTOS_COM_O_PREFIXO = [
  '/painel/eventos',
  '/painel/eventos/',
  '/painel/eventos.rsc',
  '/painel/%65ventos',
  '/painel/eventos/novo',
  '/painel/eventos/novo.rsc',
  `/painel/eventos/${ID_INVENTADO}`,
  `/painel/eventos/${ID_INVENTADO}.rsc`,
  '/painel/eventos/malformado',
  `/painel/eventos/${ID_INVENTADO}/publicar`,
  `/painel/eventos/${ID_INVENTADO}/publicar.rsc`,
  `/painel/eventos/${ID_INVENTADO}/%70ublicar`,
  `/painel/eventos/${ID_INVENTADO}/tirar-do-ar`,
  `/painel/eventos/${ID_INVENTADO}/arquivar`,
  `/painel/eventos/${ID_INVENTADO}/restaurar`,
]

/** As telas do edital e a porta dele, com o prefixo (change edital-como-arquivo, D5 e D8): %70 é "p". */
const EDITAL_COM_O_PREFIXO = [
  '/painel/processo-seletivo',
  '/painel/processo-seletivo/',
  '/painel/processo-seletivo.rsc',
  '/painel/%70rocesso-seletivo',
  '/painel/processo-seletivo/publicar',
  '/painel/processo-seletivo/publicar.rsc',
  '/painel/processo-seletivo/%70ublicar',
  '/painel/processo-seletivo/tirar-do-ar',
  '/painel/processo-seletivo/descartar',
  `/painel/processo-seletivo/arquivo/${ID_INVENTADO}`,
  '/painel/processo-seletivo/arquivo/malformado',
  /* As duas confirmações das inscrições (change estado-das-inscricoes, D7). */
  '/painel/processo-seletivo/inscricoes/publicar',
  '/painel/processo-seletivo/inscricoes/publicar.rsc',
  '/painel/processo-seletivo/inscricoes/%70ublicar',
  '/painel/processo-seletivo/inscricoes/tirar-do-ar',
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

/**
 * O que o painel tem abaixo de `/noticias`, que no site é a página pública (change painel-de-noticias,
 * D6). Não entram nos curtos: com a R2 desligada, o interruptor os reescreve junto com ela.
 */
export const ABAIXO_DE_NOTICIAS = [
  '/noticias/nova',
  `/noticias/${ID_INVENTADO}`,
  /* A confirmação de cada passo (change publicar-noticias, D3). */
  `/noticias/${ID_INVENTADO}/publicar`,
  `/noticias/${ID_INVENTADO}/tirar-do-ar`,
  `/noticias/${ID_INVENTADO}/arquivar`,
]

/** O que o painel tem abaixo de `/eventos`, que no site também é uma página pública (change painel-de-eventos, D2). */
export const ABAIXO_DE_EVENTOS = [
  '/eventos/novo',
  `/eventos/${ID_INVENTADO}`,
  /* A confirmação de cada passo (change publicar-eventos, D4). */
  `/eventos/${ID_INVENTADO}/publicar`,
  `/eventos/${ID_INVENTADO}/tirar-do-ar`,
  `/eventos/${ID_INVENTADO}/arquivar`,
]

/**
 * O que o painel tem abaixo de `/processo-seletivo`, que no site é a página pública (change edital-como-arquivo, D5 e D8): as
 * três confirmações, a porta do download da diretoria e as duas confirmações das inscrições (change estado-das-inscricoes, D7).
 */
export const PORTA_DO_PAINEL_DO_EDITAL = `/processo-seletivo/arquivo/${ID_INVENTADO}`
export const ABAIXO_DO_PROCESSO_SELETIVO = [
  '/processo-seletivo/publicar',
  '/processo-seletivo/tirar-do-ar',
  '/processo-seletivo/descartar',
  PORTA_DO_PAINEL_DO_EDITAL,
  '/processo-seletivo/inscricoes/publicar',
  '/processo-seletivo/inscricoes/tirar-do-ar',
]
/** A porta do download de quem visita: só existe no endereço do site, e só com o painel no ar. */
export const PORTA_PUBLICA_DO_EDITAL = `/processo-seletivo/edital/${ID_INVENTADO}`

/** O que se pede dos dois lados, em dois grupos, para nenhum caso de teste ficar comprido demais. */
export const DO_PAINEL_POR_GRUPO = {
  'a entrada e as notícias': [...COM_O_PREFIXO, ...ENDERECOS_CURTOS, ...ABAIXO_DE_NOTICIAS],
  'os eventos e o edital': [
    ...EVENTOS_COM_O_PREFIXO,
    ...ABAIXO_DE_EVENTOS,
    ...EDITAL_COM_O_PREFIXO,
    ...ABAIXO_DO_PROCESSO_SELETIVO,
  ],
}
/** Tudo o que se pede dos dois lados: nenhum responde no endereço do site. */
export const ENDERECOS_DO_PAINEL = Object.values(DO_PAINEL_POR_GRUPO).flat()

/**
 * A marca que o interruptor põe no pedido, por dentro (change enderecos-do-painel, D1). Escrita aqui, e
 * não importada, como o nome do painel. De fora ela só fecha, e não sai em resposta nenhuma.
 */
export const MARCA_DO_PAINEL = 'x-pedido-do-painel'

/**
 * O que é só do site: no endereço do painel, com ele no ar, nada disto responde. As da R2 também estão
 * aqui, ligadas ou não. `/noticias`, `/eventos` e `/processo-seletivo` são as exceções: existem nos dois lados, e a tabela do
 * lado do painel, em tests/painel/dois-enderecos.painel.ts, as troca.
 */
export const ENDERECOS_SO_DO_SITE = [
  ...TODAS_AS_PAGINAS.map(({ endereco }) => endereco).filter((endereco) => endereco !== '/'),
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
  /* Antes do identificador: a porta do edital com outro identificador é a mesma porta. */
  ['edital', 'editax'],
  ['inel', 'inex'],
  ['ntrar', 'ntrax'],
  ['-senha', '-senhx'],
  ['nova', 'novx'],
  ['novo', 'noxo'],
  ['3b4a5f60', '3b4a5f6x'],
  ['publicar', 'publicax'],
  ['tirar-do-ar', 'tirar-do-ax'],
  ['descartar', 'descartax'],
] as const
/** Fora de `/painel`, o que termina como imagem escapa do interruptor: o par perde também o ponto. */
const PARES_DE_IMAGEM = [
  ['x.png', 'x-png'],
  ['x.woff2', 'x-woff2'],
] as const
const TODOS_OS_PARES = [...PARES, ...PARES_DE_IMAGEM]
const QUE_NAO_EXISTEM = new RegExp(TODOS_OS_PARES.map(([, par]) => par).join('|'), 'g')

/** O mesmo endereço com um nome que não existe, do mesmo tamanho. */
export function gemeo(endereco: string): string {
  const par = PARES.find(([nome]) => endereco.includes(nome))
  if (!par) throw new Error(`${endereco} não tem um par que não existe`)
  return PARES_DE_IMAGEM.reduce(
    (trocado, [nome, outro]) => trocado.replace(nome, outro),
    endereco.replace(par[0], par[1])
  )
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
    .replace(
      QUE_NAO_EXISTEM,
      (trocado) => TODOS_OS_PARES.find(([, par]) => par === trocado)?.[0] ?? ''
    )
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

/** O endereço que a pessoa pediu, repetido nos dados da página. É o único lugar onde ele pode estar. */
const O_PEDIDO_REPETIDO = /\\?"c\\?":\[[^\]]*\]/g

/**
 * O cenário "Um endereço do painel terminado como imagem", da spec publicacao-do-site: a mesma resposta do
 * endereço sem a extensão, e nada que cite o painel. Vale com ele desligado e no endereço do site.
 */
export async function conferirComoImagem(
  pedinte: Pick<Pedinte, 'get'>,
  origem: string,
  jeito: Record<string, string> = {}
) {
  const falhas: string[] = []
  let comparadas = 0
  for (const endereco of DO_PAINEL_COMO_IMAGEM)
    for (const forma of FORMAS_DE_ABRIR) {
      const [, extensao = ''] = /(\.\w+)$/.exec(endereco) ?? []
      const headers = { ...forma.headers, ...jeito }
      const [comEla, semEla] = await Promise.all([
        lerResposta(pedinte, origem + endereco, headers),
        lerResposta(pedinte, origem + endereco.replace(extensao, ''), headers),
      ])
      comparadas += 1
      const onde = `${origem}${endereco} · ${forma.nome}`
      const igualada = { ...comEla, texto: comEla.texto.replaceAll(`x${extensao}`, 'x') }
      if (JSON.stringify(igualada) !== JSON.stringify(semEla))
        falhas.push(`${onde}: ${comEla.status}, e sem a extensão, ${semEla.status}, ou outro texto`)
      const tudo = `${comEla.destino} ${comEla.daReescrita} ${comEla.texto.replace(O_PEDIDO_REPETIDO, '')}`
      const achado = /.{0,50}(painel|Editar Not|Editar Eve|Enviar um edital).{0,50}/i.exec(tudo)
      if (achado) falhas.push(`${onde}: cita o painel, em ${achado[0]}`)
    }
  return { falhas, comparadas }
}

/** O que só a moldura do site tem: o rodapé, o menu e os links dele. */
export const DA_MOLDURA = ['<footer', '<nav', 'href="/sobre"', 'href="/contato"'] as const
/** As mesmas partes como o Next as escreve nos dados da página, onde não há HTML. */
const NOS_DADOS: Record<(typeof DA_MOLDURA)[number], string> = {
  '<footer': '["$","footer"',
  '<nav': '["$","nav"',
  'href="/sobre"': '"endereco":"/sobre"',
  'href="/contato"': '"endereco":"/contato"',
}
/** As partes da moldura do site que estão num corpo, em HTML ou nos dados da página. */
export const partesDaMoldura = (corpo: string) => {
  const semBarras = corpo.replaceAll('\\"', '"')
  return DA_MOLDURA.filter((p) => semBarras.includes(p) || semBarras.includes(NOS_DADOS[p]))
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
