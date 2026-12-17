import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'
import { ORIGEM_NAO_PUBLICADO, ORIGEM_PUBLICADO } from '../../playwright.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { primeiraLinha, esperarAnimacoes } from './apoio'
import { diretiva, instalarDetector, medirImagens, nonceDaPolitica } from './politica'

/*
 * OS CABEÇALHOS DE SEGURANÇA E A POLÍTICA DE CONTEÚDO (preparar-lancamento,
 * design.md D1 a D3; spec cabecalhos-de-seguranca).
 *
 * 1. Os cinco cabeçalhos, lidos pelo cliente de pedido do Playwright, sem
 *    navegador e sem seguir redirecionamento, em cada página da lista única
 *    (página que entra na lista passa a ser lida sem ninguém editar este
 *    arquivo) e nas respostas que não são página da lista: a 404, a 307 de
 *    /sobre, a raiz não publicada, /robots.txt, /sitemap.xml e a imagem de
 *    compartilhamento, nos dois modos. A falha nomeia o cabeçalho e a rota.
 * 2. O nonce muda a cada resposta, e é o mesmo que os scripts da página levam.
 * 3. Um script embutido a mais, sem o nonce, posto no documento pelo teste:
 *    não roda, e o detector registra a violação. É também a prova, a cada
 *    execução, de que o detector enxerga violação.
 * 4. O detector nas páginas da lista, na 404 (pelo endereço inexistente e por
 *    /em-construcao) e na raiz não publicada, em cada largura: zero violação,
 *    as imagens chegam e o menu lateral abre e fecha.
 *
 * Proibida a opção do contexto que desliga a política (D3). O axe dos outros specs roda sob a política.
 */

const MAX_AGE_MINIMO = 31_536_000

type Rota = { modo: 'publicado' | 'não publicado'; origem: string; rota: string; status: number }

const ROTAS: readonly Rota[] = [
  ...PAGINAS_PUBLICAS.map(({ endereco }) => ({
    modo: 'publicado' as const,
    origem: ORIGEM_PUBLICADO,
    rota: endereco,
    status: 200,
  })),
  { modo: 'publicado', origem: ORIGEM_PUBLICADO, rota: '/endereco-que-nao-existe', status: 404 },
  { modo: 'publicado', origem: ORIGEM_PUBLICADO, rota: '/em-construcao', status: 404 },
  { modo: 'publicado', origem: ORIGEM_PUBLICADO, rota: '/robots.txt', status: 200 },
  { modo: 'publicado', origem: ORIGEM_PUBLICADO, rota: '/sitemap.xml', status: 200 },
  { modo: 'publicado', origem: ORIGEM_PUBLICADO, rota: '/imagem-de-compartilhamento', status: 200 },
  { modo: 'não publicado', origem: ORIGEM_NAO_PUBLICADO, rota: '/', status: 200 },
  { modo: 'não publicado', origem: ORIGEM_NAO_PUBLICADO, rota: '/sobre', status: 307 },
  {
    modo: 'não publicado',
    origem: ORIGEM_NAO_PUBLICADO,
    rota: '/endereco-que-nao-existe',
    status: 307,
  },
  { modo: 'não publicado', origem: ORIGEM_NAO_PUBLICADO, rota: '/robots.txt', status: 200 },
  { modo: 'não publicado', origem: ORIGEM_NAO_PUBLICADO, rota: '/sitemap.xml', status: 404 },
]

/* Cada cabeçalho com a regra dele. Devolve o problema, ou null. */
const CABECALHOS: readonly { nome: string; conferir: (valor: string) => string | null }[] = [
  {
    nome: 'Content-Security-Policy',
    conferir(valor) {
      const problemas: string[] = []
      const script = diretiva(valor, 'script-src')
      if (!script) problemas.push('sem script-src')
      else {
        if (script.includes(`'unsafe-inline'`)) problemas.push(`script-src com 'unsafe-inline'`)
        if (script.includes(`'unsafe-eval'`)) problemas.push(`script-src com 'unsafe-eval'`)
        if (nonceDaPolitica(valor) === null) problemas.push('script-src sem nonce')
      }
      /* Q9 (a): fora do desenvolvimento, 'unsafe-inline' em lugar nenhum. */
      if (valor.includes(`'unsafe-inline'`)) problemas.push(`'unsafe-inline' na política`)
      const esperadas: [string, string][] = [
        ['frame-ancestors', `'none'`],
        ['object-src', `'none'`],
        ['base-uri', `'self'`],
      ]
      for (const [nome, esperado] of esperadas) {
        const valores = diretiva(valor, nome)
        if (valores?.join(' ') !== esperado)
          problemas.push(`${nome} "${valores?.join(' ') ?? 'ausente'}", e não ${esperado}`)
      }
      return problemas.length === 0 ? null : problemas.join('; ')
    },
  },
  {
    nome: 'Strict-Transport-Security',
    conferir(valor) {
      const idade = Number(/max-age=(\d+)/i.exec(valor)?.[1] ?? NaN)
      return idade >= MAX_AGE_MINIMO ? null : `"${valor}", max-age abaixo de ${MAX_AGE_MINIMO}`
    },
  },
  {
    nome: 'X-Content-Type-Options',
    conferir: (valor) => (valor.trim() === 'nosniff' ? null : `"${valor}", e não nosniff`),
  },
  {
    nome: 'Referrer-Policy',
    conferir: (valor) =>
      valor.trim() === 'strict-origin-when-cross-origin'
        ? null
        : `"${valor}", e não strict-origin-when-cross-origin`,
  },
  {
    nome: 'Permissions-Policy',
    conferir(valor) {
      const faltam = ['camera=()', 'microphone=()', 'geolocation=()'].filter(
        (negado) => !valor.replace(/\s+/g, '').split(',').includes(negado)
      )
      return faltam.length === 0 ? null : `"${valor}", sem ${faltam.join(', ')}`
    },
  },
]

async function pedir(request: APIRequestContext, origem: string, rota: string) {
  return request.get(`${origem}${rota}`, { maxRedirects: 0 })
}

test('cada rota, nos dois modos, traz os cinco cabeçalhos de segurança', async ({
  request,
}, informacoes) => {
  const falhas: string[] = []
  const conferidas: string[] = []
  let cabecalhosConferidos = 0

  for (const { modo, origem, rota, status } of ROTAS) {
    const resposta = await pedir(request, origem, rota)
    const onde = `${modo} ${rota}`
    const antes = falhas.length
    if (resposta.status() !== status) {
      falhas.push(`${onde}: respondeu ${resposta.status()}, e não ${status}`)
    }
    if (status === 307) {
      const destino = resposta.headers()['location']
      const caminho = destino === undefined ? null : new URL(destino, origem).pathname
      if (caminho !== '/') falhas.push(`${onde}: Location ${destino ?? 'ausente'}, e não /`)
    }
    const cabecalhos = resposta.headers()
    for (const { nome, conferir } of CABECALHOS) {
      const valor = cabecalhos[nome.toLowerCase()]
      const problema = valor === undefined ? 'ausente' : conferir(valor)
      if (problema) falhas.push(`${onde}: ${nome} ${problema}`)
      else cabecalhosConferidos += 1
    }
    if (falhas.length === antes) conferidas.push(`${onde} ${resposta.status()}`)
  }

  console.log(
    `[${informacoes.project.name}] rotas conferidas: ${conferidas.length} de ${ROTAS.length}` +
      ` · cabeçalhos conferidos: ${cabecalhosConferidos} de ${ROTAS.length * CABECALHOS.length}` +
      ` (${CABECALHOS.map((c) => c.nome).join(', ')})\n  ${conferidas.join('\n  ')}`
  )
  expect(falhas, `cabeçalhos de segurança com defeito:\n${falhas.join('\n')}`).toEqual([])
  expect(conferidas).toHaveLength(ROTAS.length)
})

test('o nonce muda a cada resposta e é o mesmo que os scripts da página levam', async ({
  request,
}, informacoes) => {
  const falhas: string[] = []
  const vistos: string[] = []
  let scriptsComNonce = 0

  for (const { endereco } of PAGINAS_PUBLICAS) {
    const nonces: string[] = []
    for (let vez = 0; vez < 2; vez += 1) {
      const resposta = await pedir(request, ORIGEM_PUBLICADO, endereco)
      const nonce = nonceDaPolitica(resposta.headers()['content-security-policy'] ?? '')
      if (nonce === null) {
        falhas.push(`${endereco}, pedido ${vez + 1}: sem nonce na política`)
        continue
      }
      nonces.push(nonce)
      const html = await resposta.text()
      const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map((achado) => achado[0])
      const executaveis = scripts.filter((tag) => !/type="application\/ld\+json"/.test(tag))
      const comEsteNonce = executaveis.filter((tag) => tag.includes(`nonce="${nonce}"`))
      if (executaveis.length === 0 || comEsteNonce.length !== executaveis.length) {
        falhas.push(
          `${endereco}: ${comEsteNonce.length} de ${executaveis.length} scripts com o nonce da resposta`
        )
      }
      scriptsComNonce += comEsteNonce.length
    }
    if (nonces.length === 2) {
      if (nonces[0] === nonces[1]) falhas.push(`${endereco}: o mesmo nonce nas duas respostas`)
      else vistos.push(endereco)
    }
  }

  console.log(
    `[${informacoes.project.name}] páginas com nonce diferente nas duas respostas: ${vistos.length} de ${PAGINAS_PUBLICAS.length}` +
      ` · scripts com o nonce da própria resposta: ${scriptsComNonce}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(vistos).toHaveLength(PAGINAS_PUBLICAS.length)
})

test('um script embutido sem o nonce, posto no documento, não roda e o detector o registra', async ({
  page,
}, informacoes) => {
  const detector = await instalarDetector(page)
  const alvo = `${ORIGEM_PUBLICADO}/sobre`
  await page.route(alvo, async (rota) => {
    const resposta = await rota.fetch()
    const corpo = (await resposta.text()).replace(
      '</head>',
      '<script>window.__scriptInjetado = true</script></head>'
    )
    await rota.fulfill({ response: resposta, body: corpo })
  })

  const resposta = await page.goto(alvo, { waitUntil: 'networkidle' })
  const politica = (await resposta?.allHeaders())?.['content-security-policy'] ?? ''
  const rodou = await page.evaluate(
    () => (window as unknown as { __scriptInjetado?: boolean }).__scriptInjetado === true
  )
  const { eventos, console: doConsole } = await detector.ler()
  const deScript = eventos.filter((linha) => linha.startsWith('script-src'))

  console.log(
    `[${informacoes.project.name}] script injetado em /sobre: rodou ${rodou ? 'sim' : 'não'}` +
      ` · política na resposta: ${politica === '' ? 'ausente' : 'presente'}` +
      ` · violações registradas: ${eventos.length} (de script ${deScript.length}) · no console: ${doConsole.length}` +
      (eventos.length > 0 ? `\n  ${eventos.join('\n  ')}` : '')
  )
  expect(politica, 'a resposta interceptada perdeu a política').not.toBe('')
  expect(rodou, 'o script injetado sem nonce rodou').toBe(false)
  expect(deScript.length, 'o detector não registrou a violação do script injetado').toBe(1)
})

type PaginaDoDetector = {
  nome: string
  url: string
  status: number
  menu: boolean
}

const PAGINAS_DO_DETECTOR: readonly PaginaDoDetector[] = [
  ...PAGINAS_PUBLICAS.map(({ endereco }) => ({
    nome: endereco,
    url: `${ORIGEM_PUBLICADO}${endereco}`,
    status: 200,
    menu: true,
  })),
  {
    nome: '404 /endereco-que-nao-existe',
    url: `${ORIGEM_PUBLICADO}/endereco-que-nao-existe`,
    status: 404,
    menu: true,
  },
  {
    nome: '404 /em-construcao publicado',
    url: `${ORIGEM_PUBLICADO}/em-construcao`,
    status: 404,
    menu: true,
  },
  { nome: 'raiz não publicada', url: `${ORIGEM_NAO_PUBLICADO}/`, status: 200, menu: false },
]

test('nenhuma violação da política nas páginas da lista, na 404 e na raiz não publicada; as imagens chegam e o menu abre', async ({
  page,
}, informacoes) => {
  /* 9 páginas por largura, com o menu: o tempo padrão de 30 s não basta quando algo quebra. */
  test.setTimeout(120_000)
  const detector = await instalarDetector(page)
  const largura = page.viewportSize()?.width ?? 0
  const falhas: string[] = []
  const linhas: string[] = []
  let medidas = 0
  let violacoes = 0
  let menus = 0
  let imagensVisiveis = 0
  let imagensCarregadas = 0
  let estilos = 0
  let estilosAplicados = 0

  for (const pagina of PAGINAS_DO_DETECTOR) {
    const onde = `${largura} px, ${pagina.nome}`
    try {
      const resposta = await page.goto(pagina.url, { waitUntil: 'networkidle' })
      if (resposta?.status() !== pagina.status)
        falhas.push(`${onde}: respondeu ${resposta?.status()}, e não ${pagina.status}`)

      const imagens = await medirImagens(page)
      imagensVisiveis += imagens.visiveis
      imagensCarregadas += imagens.carregadas
      estilos += imagens.comEstiloDaImagem
      estilosAplicados += imagens.estiloAplicado
      falhas.push(...imagens.problemas.map((problema) => `${onde}: ${problema}`))

      let abriuMenu = 'sem botão'
      const botao = page.getByRole('button', { name: 'Abrir menu de navegação' })
      if (pagina.menu && (await botao.isVisible())) {
        await botao.click()
        await expect(page.locator('dialog[open]'), 'o menu lateral não abriu').toBeVisible()
        await esperarAnimacoes(page, 'dialog[open]')
        await page.keyboard.press('Escape')
        await expect(page.locator('dialog[open]')).toHaveCount(0)
        abriuMenu = 'abriu e fechou'
        menus += 1
      }

      linhas.push(
        `${pagina.nome}: imagens ${imagens.carregadas}/${imagens.visiveis}` +
          ` · color:transparent aplicado ${imagens.estiloAplicado}/${imagens.comEstiloDaImagem}` +
          ` · menu ${abriuMenu}`
      )
      medidas += 1
    } catch (erro) {
      falhas.push(`${onde}: ${primeiraLinha(erro)}`)
    } finally {
      /* Lido sempre, mesmo quando a página quebrou: a violação é o que explica a quebra. */
      const { eventos, console: doConsole } = await detector.ler()
      violacoes += eventos.length + doConsole.length
      falhas.push(...[...eventos, ...doConsole].map((linha) => `${onde}: ${linha}`))
      linhas.push(`${pagina.nome}: violações ${eventos.length + doConsole.length}`)
    }
  }

  console.log(
    `[${informacoes.project.name}] páginas medidas pelo detector: ${medidas} de ${PAGINAS_DO_DETECTOR.length}` +
      ` · violações da política: ${violacoes}` +
      ` · imagens carregadas: ${imagensCarregadas} de ${imagensVisiveis}` +
      ` · color:transparent aplicado: ${estilosAplicados} de ${estilos}` +
      ` · menus abertos e fechados: ${menus}\n  ${linhas.join('\n  ')}`
  )
  expect(falhas, `defeitos sob a política de conteúdo:\n${falhas.join('\n')}`).toEqual([])
  expect(medidas).toBe(PAGINAS_DO_DETECTOR.length)
  expect(imagensVisiveis, 'o detector precisa ter visto alguma imagem').toBeGreaterThan(0)
  if (largura <= 1024) {
    expect(menus, 'até 1024 px o menu lateral existe nas páginas com a moldura').toBe(
      PAGINAS_DO_DETECTOR.filter((pagina) => pagina.menu).length
    )
  }
})

/*
 * Os endereços que escapam do interruptor (src/proxy.ts, config.matcher): um
 * arquivo de imagem ou de fonte que não existe responde a 404 em HTML, e ela
 * também precisa da política, com frame-ancestors 'none', para ninguém embutir
 * a página da liga num iframe (guardião, A3; a política sem nonce vem do
 * next.config.ts). Nos dois modos, com UMA política só: duas valeriam juntas e
 * esconderiam qual decide. Uma imagem de verdade continua chegando.
 */
const FORA_DO_INTERRUPTOR: readonly Rota[] = [
  ...(['publicado', 'não publicado'] as const).flatMap((modo) => {
    const origem = modo === 'publicado' ? ORIGEM_PUBLICADO : ORIGEM_NAO_PUBLICADO
    return [
      { modo, origem, rota: '/arquivo-que-nao-existe.png', status: 404 },
      { modo, origem, rota: '/fonte-que-nao-existe.woff2', status: 404 },
      { modo, origem, rota: '/logo-liacup-256.png', status: 200 },
    ]
  }),
]

test('arquivos de imagem e de fonte que escapam do interruptor: 404 com uma política e frame-ancestors none; a logo 200', async ({
  request,
}, informacoes) => {
  const falhas: string[] = []
  const conferidas: string[] = []

  for (const { modo, origem, rota, status } of FORA_DO_INTERRUPTOR) {
    const resposta = await pedir(request, origem, rota)
    const onde = `${modo} ${rota}`
    const antes = falhas.length
    const tipo = resposta.headers()['content-type'] ?? 'ausente'
    if (resposta.status() !== status)
      falhas.push(`${onde}: respondeu ${resposta.status()}, e não ${status}`)
    if (status === 200 && tipo !== 'image/png') falhas.push(`${onde}: Content-Type ${tipo}`)

    const politicas = (await resposta.headersArray())
      .filter(({ name }) => name.toLowerCase() === 'content-security-policy')
      .map(({ value }) => value)
    const juntas = politicas.join(', ')
    const quantas = (juntas.match(/default-src/g) ?? []).length
    if (politicas.length !== 1 || quantas !== 1) {
      falhas.push(
        `${onde}: ${politicas.length} cabeçalho(s) Content-Security-Policy com ${quantas} política(s), e não 1`
      )
    } else {
      for (const [nome, esperado] of [
        ['frame-ancestors', `'none'`],
        ['object-src', `'none'`],
        ['base-uri', `'self'`],
      ] as const) {
        const valores = diretiva(juntas, nome)
        if (valores?.join(' ') !== esperado)
          falhas.push(`${onde}: ${nome} "${valores?.join(' ') ?? 'ausente'}", e não ${esperado}`)
      }
      if (juntas.includes(`'unsafe-eval'`)) falhas.push(`${onde}: 'unsafe-eval' na política`)
    }
    if (falhas.length === antes)
      conferidas.push(
        `${onde} ${resposta.status()} ${tipo.split(';')[0]} · políticas ${politicas.length}`
      )
  }

  console.log(
    `[${informacoes.project.name}] respostas fora do interruptor conferidas: ${conferidas.length} de ${FORA_DO_INTERRUPTOR.length}\n  ${conferidas.join('\n  ')}`
  )
  expect(falhas, `respostas fora do interruptor com defeito:\n${falhas.join('\n')}`).toEqual([])
  expect(conferidas).toHaveLength(FORA_DO_INTERRUPTOR.length)
})
