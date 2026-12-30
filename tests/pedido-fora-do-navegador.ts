/*
 * O PEDIDO FORA DO NAVEGADOR, COM O `Host` ESCOLHIDO (change painel-em-subdominio, D9). Não é teste.
 *
 * Para quem não programa: o site e o painel são o mesmo programa, e é o cabeçalho `Host` que diz por
 * qual endereço se chegou. O navegador acha `painel.localhost` sozinho; o Node do Windows, não, e o do
 * CI, nem sempre. Por isso todo pedido daqui vai a 127.0.0.1, na porta do endereço pedido, com o
 * `Host` dele. Assim se pede também em nome de painel.liacup.com.br, SEM SAIR DA MÁQUINA.
 *
 * É o `node:http` porque o `fetch` não deixa escolher o `Host`. NUNCA SEGUE REDIRECIONAMENTO: quem quer
 * o destino o pede.
 *
 * As respostas têm a forma das do Playwright, e o pedido dele também serve onde se pede um `Pedinte`.
 */
import { Agent, createServer, request as pedirPorHttp } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { BrowserContext, Page } from '@playwright/test'

export type Resposta = {
  status: () => number
  headers: () => Record<string, string>
  headersArray: () => { name: string; value: string }[]
  text: () => Promise<string>
  body: () => Promise<Buffer>
}
type Opcoes = {
  headers?: Record<string, string>
  multipart?: FormData
  data?: Buffer
  /** O caminho cru, no lugar do que está no endereço: `new URL` desfaria `/%2e%2e/sobre`. */
  caminho?: string
  /** Só existe para o mesmo texto servir ao pedido do Playwright: aqui nunca se segue nenhum. */
  maxRedirects?: 0
}
export type OpcoesDoEnvio = Opcoes
export type Pedinte = {
  fetch: (url: string, opcoes?: Opcoes & { method?: string }) => Promise<Resposta>
  get: (url: string, opcoes?: Opcoes) => Promise<Resposta>
  post: (url: string, opcoes?: Opcoes) => Promise<Resposta>
}

const emMinusculas = (cabecalhos: Record<string, string>) =>
  Object.fromEntries(Object.entries(cabecalhos).map(([nome, valor]) => [nome.toLowerCase(), valor]))

/*
 * SÃO MILHARES DE PEDIDOS, e uma conexão para cada um esgotaria as portas do Windows. Abrir uma página
 * reaproveita a conexão, e tenta de novo se o servidor a fechou nesse meio tempo. Um envio, nunca:
 * repetido, ele aconteceria duas vezes.
 */
const reaproveitada = new Agent({ keepAlive: true })
const podeRepetir = (method: string) => method === 'GET' || method === 'HEAD'

async function pedir(
  url: URL,
  { method = 'GET', headers = {}, multipart, data, caminho }: Opcoes & { method?: string }
): Promise<Resposta> {
  if (url.protocol !== 'http:' || !url.port)
    throw new Error('o pedido fora do navegador só vai a um servidor de teste, com a porta dele')
  const formulario = multipart && new Response(multipart)
  const corpo = formulario ? Buffer.from(await formulario.arrayBuffer()) : data
  const cabecalhos = {
    host: url.host,
    accept: '*/*',
    ...(formulario && { 'content-type': formulario.headers.get('content-type') ?? '' }),
    ...emMinusculas(headers),
    ...(corpo && { 'content-length': String(corpo.length) }),
  }
  return new Promise((pronto, falhou) => {
    const pedido = pedirPorHttp(
      {
        host: '127.0.0.1',
        port: url.port,
        /* O caminho como foi escrito: `//painel` e `/p%61inel` chegam assim. */
        path: caminho ?? url.pathname + url.search,
        method,
        headers: cabecalhos,
        agent: podeRepetir(method) && reaproveitada,
      },
      (recebida) => {
        const partes: Buffer[] = []
        recebida.on('data', (parte: Buffer) => partes.push(parte))
        recebida.once('error', falhou)
        recebida.once('end', () =>
          pronto(montarResposta(recebida.statusCode ?? 0, recebida.rawHeaders, partes))
        )
      }
    )
    pedido.once('error', (erro: NodeJS.ErrnoException) => {
      if (pedido.reusedSocket && erro.code === 'ECONNRESET')
        pedir(url, { method, headers, caminho }).then(pronto, falhou)
      else falhou(erro)
    })
    pedido.end(corpo)
  })
}

function montarResposta(status: number, crus: string[], partes: Buffer[]): Resposta {
  const lista = Array.from({ length: crus.length / 2 }, (_, i) => ({
    name: crus[2 * i] ?? '',
    value: crus[2 * i + 1] ?? '',
  }))
  const juntos: Record<string, string> = {}
  for (const { name, value } of lista) {
    const nome = name.toLowerCase()
    const separador = nome === 'set-cookie' ? '\n' : ', '
    juntos[nome] = nome in juntos ? `${juntos[nome]}${separador}${value}` : value
  }
  const corpo = Buffer.concat(partes)
  return {
    status: () => status,
    headers: () => juntos,
    headersArray: () => lista,
    text: async () => corpo.toString('utf8'),
    body: async () => corpo,
  }
}

const comOsTresJeitos = (mandar: Pedinte['fetch']): Pedinte => ({
  fetch: mandar,
  get: (url, opcoes) => mandar(url, { ...opcoes, method: 'GET' }),
  post: (url, opcoes) => mandar(url, { ...opcoes, method: 'POST' }),
})

/** Quem pede sem navegador. `sempre` vai em todo pedido; `origem` completa o endereço sem ela. */
export function abrirPedinte({
  origem,
  sempre = {},
}: { origem?: string; sempre?: Record<string, string> } = {}): Pedinte {
  return comOsTresJeitos((url, { headers = {}, ...opcoes } = {}) =>
    pedir(new URL(url, origem), { ...opcoes, headers: { ...sempre, ...headers } })
  )
}

/** Guarda no navegador os cookies que uma resposta mandou gravar, e apaga os que ela mandou apagar. */
async function guardarCookies(contexto: BrowserContext, { hostname }: URL, resposta: Resposta) {
  for (const { name: cabecalho, value: linha } of resposta.headersArray()) {
    if (cabecalho.toLowerCase() !== 'set-cookie') continue
    const [par = '', ...atributos] = linha.split(';').map((parte) => parte.trim())
    const corte = par.indexOf('=')
    const name = par.slice(0, corte)
    const lidos = new Map(
      atributos.map((atributo) => {
        const [nome = '', valor = ''] = atributo.split('=')
        return [nome.toLowerCase(), valor]
      })
    )
    /* Nenhum cookie do painel tem `Domain`: se um dia tiver, isto não pode esconder. */
    if (lidos.has('domain')) throw new Error(`o cookie ${name} veio com Domain`)
    const duracao = Number(lidos.get('max-age') ?? NaN)
    await contexto.clearCookies({ name, domain: hostname })
    if (duracao <= 0) continue
    const mesmoSite = lidos.get('samesite')?.toLowerCase()
    await contexto.addCookies([
      {
        name,
        value: par.slice(corte + 1),
        domain: hostname,
        path: lidos.get('path') ?? '/',
        httpOnly: lidos.has('httponly'),
        secure: lidos.has('secure'),
        sameSite: mesmoSite === 'strict' ? 'Strict' : mesmoSite === 'none' ? 'None' : 'Lax',
        ...(Number.isNaN(duracao) ? {} : { expires: Date.now() / 1000 + duracao }),
      },
    ])
  }
}

/** Quem pede com os cookies de um navegador: leva os que valem no endereço, e guarda os novos. */
export function comOsCookiesDe(contexto: BrowserContext, pedinte: Pedinte): Pedinte {
  return comOsTresJeitos(async (url, { headers = {}, ...opcoes } = {}) => {
    const cookie = (await contexto.cookies(url)).map((c) => `${c.name}=${c.value}`).join('; ')
    const resposta = await pedinte.fetch(url, {
      ...opcoes,
      headers: { ...headers, ...(cookie && { cookie }) },
    })
    await guardarCookies(contexto, new URL(url), resposta)
    return resposta
  })
}

/** A conexão era a daqui, e não a do navegador. */
const DA_CONEXAO = ['connection', 'transfer-encoding']

/** Faz os pedidos da página a uma origem saírem por aqui, para um servidor desta máquina. */
async function desviar(
  page: Page,
  origem: string,
  servidor: string,
  pedinte: Pedinte,
  jaFeitos: string[],
  { semRedirecionar = false } = {}
) {
  const { host } = new URL(origem)
  /** Pede ao servidor e devolve o que o navegador recebe no lugar da resposta dele. */
  const levar = async (
    { pathname, search }: URL,
    method: string,
    headers: Record<string, string>,
    data: Buffer | null
  ) => {
    const resposta = await pedinte.fetch(servidor + pathname + search, {
      method,
      headers: { ...headers, host },
      ...(data && { data }),
    })
    const destino = resposta.headers()['location']
    if (resposta.status() >= 300 && destino && semRedirecionar) {
      /* O endereço vai no texto de uma página que só leva a ele, sem script. */
      const para = new URL(destino, origem + pathname).href.replaceAll('&', '&amp;')
      const body = `<meta http-equiv="refresh" content="0;url=${para.replaceAll('"', '%22')}">`
      return { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' }, body }
    }
    const doSite = Object.entries(resposta.headers()).filter(([nome]) => !jaFeitos.includes(nome))
    return {
      status: resposta.status(),
      headers: Object.fromEntries(doSite),
      body: await resposta.body(),
    }
  }

  let passagem: Promise<string> | undefined
  await page.route(
    (url) => url.origin === origem,
    async (rota) => {
      const pedido = rota.request()
      const url = new URL(pedido.url())
      const data = pedido.postDataBuffer()
      if (semRedirecionar && pedido.isNavigationRequest() && data?.includes('filename="')) {
        passagem ??= abrirPassagem(page, (caminho, method, headers, corpo) =>
          levar(new URL(caminho, origem), method, headers, corpo)
        )
        return rota.continue({ url: (await passagem) + url.pathname + url.search })
      }
      await rota.fulfill(await levar(url, pedido.method(), await pedido.allHeaders(), data))
    }
  )
}

type Levar = (
  caminho: string,
  method: string,
  headers: Record<string, string>,
  corpo: Buffer
) => Promise<{ status: number; headers: Record<string, string>; body: string | Buffer }>

/*
 * UM ENVIO COM ARQUIVO, NO WEBKIT (change imagem-das-noticias, 4.1). Ali, o desvio do Playwright diz que o arquivo
 * foi enviado, e não entrega os bytes dele: o servidor receberia uma foto vazia. São duas saídas.
 *
 *   sem JavaScript   o próprio navegador envia o pedido, inteiro, a uma porta daqui, que o leva adiante com os
 *                    cookies. Para a página, o endereço continua o do painel. A porta fecha com ela.
 *   com JavaScript   a política de conteúdo recusa outra porta, e ela não se desliga. Então o navegador monta o
 *                    mesmo pedido antes do envio, e o desvio recebe os bytes prontos.
 */
function montarAntesDeEnviar() {
  const enviar = window.fetch
  window.fetch = async (alvo, opcoes) => {
    const formulario = opcoes?.body
    if (!(formulario instanceof FormData)) return enviar(alvo, opcoes)
    const montado = new Response(formulario)
    const headers = new Headers(opcoes?.headers)
    headers.set('content-type', montado.headers.get('content-type') ?? '')
    return enviar(alvo, { ...opcoes, headers, body: await montado.arrayBuffer() })
  }
}

async function abrirPassagem(page: Page, levar: Levar): Promise<string> {
  const porta = createServer(async (pedido, resposta) => {
    try {
      const partes: Buffer[] = []
      for await (const parte of pedido) partes.push(parte as Buffer)
      const headers = Object.fromEntries(
        Object.entries(pedido.headers).map(([nome, valor]) => [nome, String(valor)])
      )
      const caminho = pedido.url ?? '/'
      const {
        status,
        headers: daResposta,
        body,
      } = await levar(caminho, pedido.method ?? 'POST', headers, Buffer.concat(partes))
      resposta.writeHead(status, daResposta).end(body)
    } catch {
      resposta.destroy()
    }
  })
  await new Promise<void>((pronta) => porta.listen(0, '127.0.0.1', pronta))
  porta.unref()
  page.once('close', () => {
    porta.closeAllConnections()
    porta.close()
  })
  return `http://127.0.0.1:${(porta.address() as AddressInfo).port}`
}

/**
 * Para o WebKit, que não manda por http o cookie `Secure`, e que no CI pode não achar
 * `painel.localhost`: quem guarda e leva os cookies é este arquivo. Ele não aceita daqui uma resposta que
 * redireciona: no lugar dela vai uma página que só leva ao destino, e o navegador o pede.
 */
export async function levarPorFora(page: Page, origem: string) {
  await page.addInitScript(montarAntesDeEnviar)
  await desviar(
    page,
    origem,
    origem,
    comOsCookiesDe(page.context(), abrirPedinte()),
    [...DA_CONEXAO, 'set-cookie'],
    { semRedirecionar: true }
  )
}

/**
 * Para o Chromium abrir um endereço oficial, em https, SEM SAIR DA MÁQUINA: quem responde é o servidor
 * de teste. Quem guarda e leva os cookies é o navegador, com as regras dele. Só o primeiro pedido de um
 * redirecionamento passa por aqui: abra o destino direto.
 */
export const abrirComoOficial = (page: Page, origem: string, servidor: string) =>
  desviar(page, origem, servidor, abrirPedinte(), DA_CONEXAO)
