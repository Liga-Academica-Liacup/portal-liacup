import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import type { APIRequestContext, APIResponse } from '@playwright/test'
import {
  ORIGEM_NAO_PUBLICADO,
  ORIGEM_NAO_PUBLICADO_R2_LIGADA,
  ORIGEM_PUBLICADO,
  ORIGEM_R2_LIGADA,
} from '../../playwright.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { lerValorDeProva } from '../valor-de-prova.mjs'

/*
 * A CHAVE DE SERVIÇO E A LEITURA POR OUTRO SITE, NAS RESPOSTAS (change seguranca-do-painel, D7;
 * specs fundacao-e-ci e cabecalhos-de-seguranca; AS-01, LB-34).
 *
 * Em cada um dos quatro servidores do site, que sobem com o valor de prova no lugar da chave de
 * serviço, pede cada endereço de quatro formas e lê o corpo e os cabeçalhos:
 *   1. nenhuma resposta traz o valor de prova. É o que alcança a página feita a cada pedido, que
 *      a barreira 3, do pacote compilado, não vê;
 *   2. nenhuma traz o Access-Control-Allow-Origin, que deixaria outro site ler a resposta. O
 *      pedido vai com `Origin` de outro site, porque há servidor que só responde o cabeçalho a ele.
 * Os arquivos estáticos ficam fora da regra 2: são medidos e registrados.
 *
 * OS ENDEREÇOS não estão escritos aqui: são os da lista única e os de todo page.* e route.* de
 * src/app. Página ou rota nova entra sozinha. O que não é page nem route está em A_MAIS.
 *
 * A falha nomeia o servidor, o endereço, a forma e o lugar, e nunca mostra o valor.
 *
 * LIMITE: o cabeçalho posto pela Vercel não aparece aqui; quem o vê é a conferência da prévia.
 */

const SERVIDORES = [
  { nome: '3000 publicado', origem: ORIGEM_PUBLICADO, publicado: true },
  { nome: '3001 não publicado', origem: ORIGEM_NAO_PUBLICADO, publicado: false },
  { nome: '3003 publicado, R2 ligada', origem: ORIGEM_R2_LIGADA, publicado: true },
  {
    nome: '3004 não publicado, R2 ligada',
    origem: ORIGEM_NAO_PUBLICADO_R2_LIGADA,
    publicado: false,
  },
]

const OUTRO_SITE = 'https://outro-site.invalid'
const A_MAIS = ['/robots.txt', '/sitemap.xml', '/endereco-que-nao-existe']

/* `RSC: 1` é como o navegador pede uma página ao trocar de página; a antecipada, antes do toque. */
const FORMAS = [
  { nome: 'HTML', metodo: 'GET', cabecalhos: {}, rsc: false },
  { nome: 'RSC', metodo: 'GET', cabecalhos: { RSC: '1' }, rsc: true },
  {
    nome: 'RSC antecipada',
    metodo: 'GET',
    cabecalhos: { RSC: '1', 'Next-Router-Prefetch': '1' },
    rsc: true,
  },
  {
    nome: 'consulta prévia',
    metodo: 'OPTIONS',
    cabecalhos: { 'Access-Control-Request-Method': 'GET' },
    rsc: false,
  },
]

/** Os endereços de page.* e route.* em src/app: sem os grupos `(x)`, e `[x]` vira `x`. */
function enderecosDoDisco(nome: 'page' | 'route', pasta = join('src', 'app'), url = ''): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((entrada) => {
    if (!entrada.isDirectory())
      return new RegExp(`^${nome}\\.[jt]sx?$`).test(entrada.name) ? [url === '' ? '/' : url] : []
    if (entrada.name.startsWith('_')) return []
    const parte = entrada.name.startsWith('(') ? '' : `/${entrada.name.replace(/[[\].]/g, '')}`
    return enderecosDoDisco(nome, join(pasta, entrada.name), url + parte)
  })
}

const DA_LISTA = PAGINAS_PUBLICAS.map(({ endereco }) => endereco)
const PAGINAS = [...new Set([...DA_LISTA, ...enderecosDoDisco('page')])]
const ROTAS = [...new Set(enderecosDoDisco('route'))]
const ENDERECOS = [...PAGINAS, ...ROTAS, ...A_MAIS]

const pedir = (
  request: APIRequestContext,
  url: string,
  metodo: string,
  headers: Record<string, string>
) =>
  request.fetch(url, {
    method: metodo,
    headers: { Origin: OUTRO_SITE, ...headers },
    maxRedirects: 0,
  })

for (const { nome, origem, publicado } of SERVIDORES) {
  test(`${nome}: o valor de prova está no processo e em nenhuma resposta, e nenhuma libera outro site`, async ({
    request,
  }, informacoes) => {
    test.setTimeout(120_000)
    const prova = lerValorDeProva()

    /* Sem isto, a busca abaixo passaria sem ter o que achar. */
    const pergunta = await request.get(`${origem}/__valor-de-prova`, { maxRedirects: 0 })
    const noServidor = pergunta.status() === 200 ? await pergunta.text() : 'sem resposta'
    expect(noServidor, `${nome}: o processo do site não tem o valor de prova`).toBe(
      '{"igual":true}'
    )

    const falhas: string[] = []
    const porForma: Record<string, number> = {}
    const porStatus: Record<string, number> = {}
    let respostas = 0
    let paginasEmHtml = 0
    let paginasEmRsc = 0
    let cabecalhosLidos = 0
    let bytes = 0

    const conferir = async (resposta: APIResponse, onde: string, forma: string) => {
      const cabecalhos = resposta.headersArray()
      const corpo = await resposta.body()
      respostas += 1
      porForma[forma] = (porForma[forma] ?? 0) + 1
      porStatus[resposta.status()] = (porStatus[resposta.status()] ?? 0) + 1
      cabecalhosLidos += cabecalhos.length
      bytes += corpo.length
      if (corpo.includes(prova)) falhas.push(`${onde}: o corpo traz o valor de prova`)
      for (const { name, value } of cabecalhos) {
        if (`${name}: ${value}`.includes(prova))
          falhas.push(`${onde}: o cabeçalho ${name} traz o valor de prova`)
        if (name.toLowerCase() === 'access-control-allow-origin')
          falhas.push(`${onde}: traz o Access-Control-Allow-Origin`)
      }
    }

    for (const endereco of ENDERECOS) {
      let ehPagina = false
      for (const forma of FORMAS) {
        const onde = `${nome} · ${endereco} · ${forma.nome}`
        const pedido = `${origem}${endereco}`
        let resposta = await pedir(request, pedido, forma.metodo, forma.cabecalhos)
        await conferir(resposta, onde, forma.nome)
        if (forma.nome === 'HTML')
          ehPagina = PAGINAS.includes(endereco) && resposta.status() === 200
        if (!forma.rsc) continue

        /* O Next responde ao pedido RSC sem o `_rsc` com um 307 para o mesmo endereço com ele. O
           navegador já pede com ele; aqui, se segue esse 307, senão o corpo RSC nunca seria lido. */
        const destino = new URL(resposta.headers()['location'] ?? pedido, pedido)
        if (destino.searchParams.has('_rsc') && destino.pathname === endereco) {
          resposta = await pedir(request, destino.href, forma.metodo, forma.cabecalhos)
          await conferir(resposta, `${onde} com _rsc`, forma.nome)
        }
        if (!ehPagina) continue
        const tipo = resposta.headers()['content-type'] ?? ''
        if (resposta.status() === 200 && tipo.startsWith('text/x-component')) paginasEmRsc += 1
        else falhas.push(`${onde}: a página não respondeu em RSC, e a forma não foi conferida`)
      }
      if (ehPagina) paginasEmHtml += 1
    }

    const contar = (contagem: Record<string, number>) =>
      Object.entries(contagem)
        .map(([chave, quantas]) => `${chave} ${quantas}`)
        .join(', ')
    console.log(
      `[${informacoes.project.name}] ${nome}: valor de prova no processo: sim · ` +
        `endereços ${ENDERECOS.length} (páginas ${PAGINAS.length}, rotas ${ROTAS.length}, outros ${A_MAIS.length}) · ` +
        `respostas ${respostas} (${contar(porForma)}) · ` +
        `páginas no ar ${paginasEmHtml}, lidas em RSC ${paginasEmRsc} vezes · status: ${contar(porStatus)} · ` +
        `cabeçalhos lidos ${cabecalhosLidos} · bytes ${bytes} · falhas ${falhas.length}`
    )
    expect(falhas, `respostas com defeito:\n${falhas.join('\n')}`).toEqual([])
    expect(ROTAS.length, 'nenhuma rota achada em src/app').toBeGreaterThan(0)
    /* Não publicado, só a raiz e a página em construção respondem. */
    expect(paginasEmHtml, 'páginas no ar').toBeGreaterThanOrEqual(publicado ? 6 : 2)
    expect(paginasEmRsc, 'páginas lidas nas duas formas RSC').toBe(paginasEmHtml * 2)
  })
}

test('arquivos estáticos: o Access-Control-Allow-Origin só se mede e se registra', async ({
  request,
}, informacoes) => {
  const linhas: string[] = []
  for (const { nome, origem } of SERVIDORES) {
    const html = await (await request.get(`${origem}/`)).text()
    const compilados = ['js', 'css', 'woff2'].flatMap((tipo) => {
      const achado = new RegExp(`/_next/static/[^"'\\\\ ]+\\.${tipo}`).exec(html)
      return achado ? [achado[0]] : []
    })
    const imagem = '/_next/image?url=%2Flogo-liacup-256.png&w=256&q=75'
    for (const endereco of [...compilados, '/logo-liacup-256.png', imagem]) {
      const resposta = await pedir(request, `${origem}${endereco}`, 'GET', {})
      const valor = resposta.headers()['access-control-allow-origin'] ?? 'ausente'
      linhas.push(`${nome} · ${endereco} ${resposta.status()} · ${valor}`)
    }
  }
  console.log(
    `[${informacoes.project.name}] arquivos estáticos medidos: ${linhas.length}\n  ${linhas.join('\n  ')}`
  )
  expect(linhas.length).toBeGreaterThanOrEqual(SERVIDORES.length * 3)
})
