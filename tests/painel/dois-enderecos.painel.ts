import { NAO_PUBLICADO, NO_AR, PREVIA, R2_LIGADA } from '../../playwright.painel.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import {
  ABAIXO_DE_EVENTOS,
  ABAIXO_DE_NOTICIAS,
  ABAIXO_DO_PROCESSO_SELETIVO,
  CABECALHOS_DO_PAINEL,
  CODIGO_INVENTADO,
  conferirComoImagem,
  DA_MOLDURA,
  DO_PAINEL_COMO_IMAGEM,
  ENDERECOS_CURTOS,
  DO_PAINEL_POR_GRUPO,
  ENDERECOS_SO_DO_SITE,
  FORMAS_DE_ABRIR,
  gemeo,
  lerResposta,
  MARCA_DO_PAINEL,
  NOMES,
  PORTA_DO_PAINEL_DO_EDITAL,
  PORTA_PUBLICA_DO_EDITAL,
  problemasDosCabecalhos,
  tudoDe,
} from '../dois-enderecos'
import {
  acoesDoBuild,
  camposDaAcao,
  chamarAcao,
  FORMAS_DE_CHAMAR,
  ID_INVENTADO,
} from '../acoes-do-painel'
import { LINK_PARA_A_INICIAL, TITULO_DA_404 } from '../e2e/nao-encontrada'
import { esperarAssentar, medir } from '../e2e/refluxo'
import type { Resposta } from '../pedido-fora-do-navegador'
import {
  abrirEntrada,
  cookiesDaSessao,
  digitar,
  campoDaSenha,
  campoDoEmail,
  botaoDeEntrar,
  EDITAL,
  ENTRADA,
  entrar,
  esperarAVez,
  EVENTO_NOVO,
  EVENTOS,
  expect,
  NA_PREVIA,
  NOME_DO_COOKIE,
  NOTICIA_NOVA,
  NOTICIAS,
  PASTA_DO_SITE,
  PUBLICAR_AS_INSCRICOES,
  PUBLICAR_O_EDITAL,
  test,
} from './apoio'
import { PEDIDO, TROCA } from './apoio-da-recuperacao'
import { JANELAS, Medicao } from './medir-tela'

/*
 * OS DOIS LADOS DO MESMO SERVIDOR, COM O PAINEL NO AR (change painel-em-subdominio, D1, D2, D4 e D6;
 * spec publicacao-do-site). Desligado, eles estão em tests/e2e/painel-desligado-dois-enderecos.spec.ts,
 * com a mesma lista de endereços.
 */

const semFalhas = (falhas: string[]) => expect(falhas, falhas.join('\n')).toEqual([])
/** O caminho reservado é o que o Next conta de um endereço fora do ar, como em /noticias desligada. */
const DA_REESCRITA = [
  'nenhum',
  'x-middleware-rewrite: /_sem-pagina',
  'x-middleware-rewrite: /_sem-pagina · x-nextjs-rewritten-path: /_sem-pagina',
]

test('no endereço do site, com o painel ligado, o terminado como imagem responde como os outros, e nada o cita', async ({
  pedinte,
}) => {
  const falhas: string[] = []
  let comparadas = 0
  /* Com o site publicado e não publicado. */
  for (const { origemDoSite } of [NO_AR, NAO_PUBLICADO]) {
    const conferido = await conferirComoImagem(pedinte, origemDoSite)
    falhas.push(...conferido.falhas)
    comparadas += conferido.comparadas
  }
  console.log(
    `painel ligado, no endereço do site, terminado como imagem: respostas comparadas ${comparadas} · ` +
      `falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(comparadas).toBe(2 * DO_PAINEL_COMO_IMAGEM.length * FORMAS_DE_ABRIR.length)
})

/** O que cada endereço do painel responde a quem não tem sessão, no endereço dele. */
const NO_PAINEL: [endereco: string, resposta: string][] = [
  ['/', '307 /entrar'],
  ['/entrar', '200'],
  ['/entrar?x=1', '200'],
  ['/recuperar-senha', '200'],
  ['/nova-senha', '200'],
  [`/nova-senha?codigo=${CODIGO_INVENTADO}`, '200'],
  ['/robots.txt', '200'],
  ['/nao-existe', '404'],
  ['/entrar/abaixo', '404'],
  /* As telas das notícias (painel-de-noticias, D6). Sem sessão, a resposta é a mesma para a edição de
     uma que não existe e para o endereço malformado: nada diz se a notícia existe. */
  [NOTICIAS, '307 /entrar'],
  [`${NOTICIAS}?categoria=liga`, '307 /entrar'],
  ...ABAIXO_DE_NOTICIAS.map((endereco): [string, string] => [endereco, '307 /entrar']),
  ['/noticias/malformado', '307 /entrar'],
  /* A confirmação do que não existe responde como a do que existe. Um passo desconhecido não é tela
     nenhuma, e restaurar não pede confirmação (publicar-noticias, D3). */
  ['/noticias/malformado/publicar', '307 /entrar'],
  [`${NOTICIAS}/${ID_INVENTADO}/apagar`, '404'],
  [`${NOTICIAS}/${ID_INVENTADO}/restaurar`, '404'],
  [`${NOTICIAS}/${ID_INVENTADO}/publicar/abaixo`, '404'],
  ['/noticias/nova/abaixo', '404'],
  /* As telas dos eventos (painel-de-eventos, D2, e publicar-eventos, D4), que respondem do mesmo jeito. */
  [EVENTOS, '307 /entrar'],
  [`${EVENTOS}?aba=anteriores`, '307 /entrar'],
  ...ABAIXO_DE_EVENTOS.map((endereco): [string, string] => [endereco, '307 /entrar']),
  ['/eventos/malformado', '307 /entrar'],
  /* As três confirmações sem conta levam à entrada (Q4 e Q7): com um código, em ABAIXO_DE_EVENTOS; malformado, aqui. */
  ...['publicar', 'tirar-do-ar', 'arquivar'].map((passo): [string, string] => [
    `/eventos/malformado/${passo}`,
    '307 /entrar',
  ]),
  [`${EVENTOS}/${ID_INVENTADO}/apagar`, '404'],
  [`${EVENTOS}/${ID_INVENTADO}/restaurar`, '404'],
  [`${EVENTOS}/${ID_INVENTADO}/publicar/abaixo`, '404'],
  ['/eventos/novo/abaixo', '404'],
  /* O edital (edital-como-arquivo, D5 e D8): a tela, as três confirmações e a porta do download da diretoria. A porta pública
     é só do endereço do site. */
  [EDITAL, '307 /entrar'],
  [`${EDITAL}?aviso=publicado`, '307 /entrar'],
  ...ABAIXO_DO_PROCESSO_SELETIVO.map((endereco): [string, string] => [endereco, '307 /entrar']),
  [`${EDITAL}/arquivo/malformado`, '307 /entrar'],
  [PORTA_PUBLICA_DO_EDITAL, '404'],
  [`${EDITAL}/apagar`, '404'],
  [`${EDITAL}/publicar/abaixo`, '404'],
  [`${PORTA_DO_PAINEL_DO_EDITAL}/abaixo`, '404'],
  /* O Next só acha a página pelo nome escrito por extenso. */
  ['/%65ntrar', '404'],
  /* Com o prefixo, não existem (enderecos-do-painel, D2). */
  ['/painel', '404'],
  ['/painel/entrar', '404'],
  ['/painel/recuperar-senha', '404'],
  ['/painel/nova-senha', '404'],
  [`/painel/nova-senha?codigo=${CODIGO_INVENTADO}`, '404'],
  ['/painel.rsc', '404'],
  ['/p%61inel', '404'],
  ['/p%61inel/entrar', '404'],
  ['/painel/nao-existe', '404'],
  ['/painel/entrar/abaixo', '404'],
  ['/painel/noticias', '404'],
  ['/painel/noticias/nova', '404'],
  ['/painel/eventos', '404'],
  ['/painel/eventos/novo', '404'],
  [`/painel/eventos/${ID_INVENTADO}`, '404'],
  ['/painel/processo-seletivo', '404'],
  ['/painel/processo-seletivo/publicar', '404'],
  ['/painel/processo-seletivo/inscricoes/publicar', '404'],
  ['/painel/processo-seletivo/inscricoes/tirar-do-ar', '404'],
  [`/painel${PORTA_DO_PAINEL_DO_EDITAL}`, '404'],
  ...DO_PAINEL_COMO_IMAGEM.map((endereco): [string, string] => [endereco, '404']),
  /* `/noticias`, `/eventos` e `/processo-seletivo` estão nos dois lados, e a resposta daqui é a de cima. */
  ...ENDERECOS_SO_DO_SITE.filter((endereco) => ![NOTICIAS, EVENTOS, EDITAL].includes(endereco)).map(
    (endereco): [string, string] => [endereco, '404']
  ),
]
const dizer = (resposta: Resposta) => {
  const destino = resposta.headers()['location']
  if (!destino) return String(resposta.status())
  const { pathname } = new URL(destino, NO_AR.origem)
  return `${resposta.status()} ${pathname}`
}

test.describe(() => {
  test.describe.configure({ mode: 'default' })

  /*
   * Um caso por forma de abrir, e outro para as páginas do site (change imagem-das-noticias, Q17 (b)): juntos, ficavam
   * perto do limite de tempo. Os quatro casos grandes vão um depois do outro, e não ao mesmo tempo: todos pedem ao
   * mesmo servidor, e cada um esperaria pelos outros. Os endereços dos eventos são outro caso, para estes dois não
   * crescerem (change painel-de-eventos, 4.1).
   */
  const porGrupo = Object.entries(DO_PAINEL_POR_GRUPO).flatMap(([grupo, enderecos]) =>
    FORMAS_DE_ABRIR.map((forma) => ({ grupo, enderecos, forma }))
  )
  for (const { grupo, enderecos, forma } of porGrupo)
    test(`no endereço do site, com o painel no ar, ele responde como o que não existe, ${forma.nome}, ${grupo}`, async ({
      pedinte,
    }) => {
      const falhas: string[] = []
      let comparadas = 0
      const { origemDoSite, porta } = NO_AR
      const jeitos: Record<string, string>[] = NOMES.site(String(porta)).map((host) => ({ host }))
      jeitos.push({ 'x-forwarded-host': 'painel.liacup.com.br' })
      const comparar = async (jeito: Record<string, string>, endereco: string) => {
        const headers = { ...forma.headers, ...jeito }
        const [doPainel, doGemeo] = await Promise.all([
          lerResposta(pedinte, origemDoSite + endereco, headers),
          lerResposta(pedinte, origemDoSite + gemeo(endereco), headers),
        ])
        comparadas += 1
        const onde = `${Object.values(jeito)[0]}${endereco} · ${forma.nome}`
        if (doPainel.status !== doGemeo.status || ![404, 308].includes(doPainel.status))
          falhas.push(`${onde}: ${doPainel.status}, e o que não existe, ${doGemeo.status}`)
        else if (doPainel.texto !== doGemeo.texto) falhas.push(`${onde}: a resposta é outra`)
        if (!DA_REESCRITA.includes(doPainel.daReescrita))
          falhas.push(`${onde}: ${doPainel.daReescrita}`)
        /* O curto não tem regra nenhuma no site: nem esse cabeçalho o distingue. */
        if (ENDERECOS_CURTOS.includes(endereco) && doPainel.daReescrita !== 'nenhum')
          falhas.push(`${onde}: ${doPainel.daReescrita}, num endereço curto`)
      }
      for (const endereco of enderecos)
        await Promise.all(jeitos.map((jeito) => comparar(jeito, endereco)))
      console.log(
        `painel no ar, lado site: servidores 1 · nomes ${jeitos.length} · endereços ` +
          `${enderecos.length} (${grupo}) · forma ${forma.nome} · respostas comparadas ${comparadas} · falhas ${falhas.length}`
      )
      semFalhas(falhas)
      expect(comparadas).toBe(9 * enderecos.length)
    })

  /* Com as páginas da R2 desligadas e ligadas: `/noticias` do site só existe no segundo. Um caso por servidor (Q17 (b)). */
  for (const [r2, { origem, porta }] of [
    ['com a R2 desligada', NO_AR],
    ['com a R2 ligada', R2_LIGADA],
  ] as const)
    test(`no endereço do painel, ${r2}, só ele responde, com cada cabeçalho uma vez só no 200, no 404 e no desvio`, async ({
      pedinte,
    }) => {
      const falhas: string[] = []
      const porStatus: Record<string, number> = {}
      let respostas = 0
      const pedirTudo = async (host: string) => {
        for (const [endereco, esperado] of NO_PAINEL)
          for (const method of ['GET', 'HEAD']) {
            const onde = `${method} ${host}${endereco}`
            const resposta = await pedinte.fetch(origem + endereco, { method, headers: { host } })
            respostas += 1
            porStatus[resposta.status()] = (porStatus[resposta.status()] ?? 0) + 1
            if (dizer(resposta) !== esperado)
              falhas.push(`${onde}: ${dizer(resposta)}, e não ${esperado}`)
            for (const problema of problemasDosCabecalhos(resposta))
              falhas.push(`${onde}: ${problema}`)
            if (method === 'HEAD') continue
            const corpo = await resposta.text()
            for (const parte of DA_MOLDURA)
              if (corpo.includes(parte)) falhas.push(`${onde}: traz ${parte}, do site`)
            if (
              endereco === '/robots.txt' &&
              (/sitemap/i.test(corpo) || !corpo.includes('Allow: /'))
            )
              falhas.push(`${onde}: ${JSON.stringify(corpo)}`)
            const temPagina = resposta.headers()['content-type']?.startsWith('text/html')
            if (esperado !== '404' || !temPagina) continue
            if (!corpo.includes(TITULO_DA_404))
              falhas.push(`${onde}: não é a página não encontrada`)
            if (corpo.includes('<header')) falhas.push(`${onde}: tem o cabeçalho do site`)
            const links = [...corpo.matchAll(/<a\b[^>]*href="([^"]*)"/g)].map(([, href]) => href)
            if (links.join() !== '/') falhas.push(`${onde}: links ${links.join(' ')}`)
          }
      }
      await Promise.all(NOMES.painel(String(porta)).map(pedirTudo))
      console.log(
        `painel no ar, lado painel: ${r2} · nomes 3 · endereços ${NO_PAINEL.length} · respostas ` +
          `${respostas} · status ${JSON.stringify(porStatus)} · cabeçalhos em cada uma ` +
          `${CABECALHOS_DO_PAINEL.length} · falhas ${falhas.length}`
      )
      semFalhas(falhas)
      expect(respostas).toBe(3 * NO_PAINEL.length * 2)
      expect(Object.keys(porStatus)).toEqual(['200', '307', '404'])
    })
})

test('no endereço do site, com o painel no ar, nenhuma página o cita', async ({ pedinte }) => {
  const falhas: string[] = []
  const { origemDoSite } = NO_AR
  let paginas = 0
  for (const endereco of [
    ...PAGINAS_PUBLICAS.map((pagina) => pagina.endereco),
    '/robots.txt',
    '/sitemap.xml',
    '/endereco-que-nao-existe',
  ]) {
    const { texto } = await lerResposta(pedinte, origemDoSite + endereco, {})
    paginas += 1
    const achado = /.{0,60}painel.{0,60}/i.exec(texto)
    if (achado) falhas.push(`${endereco} cita o painel, em ${achado[0]}`)
    if (/^(cross-origin-opener-policy:|referrer-policy: same-origin)/m.test(texto))
      falhas.push(`${endereco} tem cabeçalho do painel`)
  }
  console.log(`painel no ar: páginas do site lidas ${paginas} · falhas ${falhas.length}`)
  semFalhas(falhas)
  expect(paginas).toBe(PAGINAS_PUBLICAS.length + 3)
})

/** Os caminhos vão crus: `new URL` desfaria a volta de pasta antes de o servidor a ver. */
const QUE_TENTAM_SAIR = [
  '//outro.site',
  '//outro.site/entrar',
  '/\\\\outro.site',
  '/%2F%2Foutro.site',
  '/../sobre',
  '/%2e%2e/sobre',
  '/%2E%2E/%2E%2E/sobre',
  '/..%2Fsobre',
  '/entrar/../../sobre',
  '/entrar/%2e%2e/%2e%2e/sobre',
  '//sobre',
  '/./sobre',
]

test('no endereço do painel, o prefixo responde como o que não existe, e nenhum caminho sai dele', async ({
  pedinte,
}) => {
  const falhas: string[] = []
  let comparadas = 0
  const comPrefixo = NO_PAINEL.map(([endereco]) => endereco).filter((e) =>
    /^\/p(a|%61)inel/.test(e)
  )
  for (const endereco of comPrefixo)
    for (const forma of FORMAS_DE_ABRIR) {
      const [lida, oGemeo] = await Promise.all([
        lerResposta(pedinte, NO_AR.origem + endereco, forma.headers),
        lerResposta(pedinte, NO_AR.origem + gemeo(endereco), forma.headers),
      ])
      comparadas += 1
      const onde = `${endereco} · ${forma.nome}`
      if (lida.status !== 404 || oGemeo.status !== 404)
        falhas.push(`${onde}: ${lida.status}, e o que não existe, ${oGemeo.status}`)
      else if (lida.texto !== oGemeo.texto) falhas.push(`${onde}: a resposta é outra`)
    }

  const lidos: string[] = []
  for (const caminho of QUE_TENTAM_SAIR) {
    let resposta = await pedinte.get(NO_AR.origem, { caminho })
    let seguidos = 0
    for (; resposta.headers()['location'] && seguidos < 3; seguidos += 1) {
      const destino = new URL(resposta.headers()['location'] ?? '', NO_AR.origem)
      if (destino.host !== new URL(NO_AR.origem).host) {
        falhas.push(`${caminho}: desvia para ${destino.host}`)
        break
      }
      resposta = await pedinte.get(NO_AR.origem, { caminho: destino.pathname + destino.search })
    }
    lidos.push(`${caminho} ${resposta.status()}`)
    if (![400, 404].includes(resposta.status())) falhas.push(`${caminho}: ${resposta.status()}`)
    const corpo = await resposta.text()
    for (const parte of DA_MOLDURA)
      if (corpo.includes(parte)) falhas.push(`${caminho}: traz ${parte}, do site`)
  }
  console.log(
    `no endereço do painel: com o prefixo ${comPrefixo.length} · formas ${FORMAS_DE_ABRIR.length} · ` +
      `comparadas ${comparadas} · que tentam sair ${QUE_TENTAM_SAIR.length} (${lidos.join(' · ')}) · ` +
      `falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(comPrefixo.length).toBeGreaterThanOrEqual(9)
})

/*
 * A MARCA DO PEDIDO INTERNO, MANDADA DE FORA, COM O PAINEL NO AR (change enderecos-do-painel, D1; Portão
 * 1). No site, 404 sem corpo, também para as ações; no painel e na prévia, tudo igual ao pedido sem ela.
 * Em nenhum dos três lados ela sai numa resposta. Com o painel desligado, está no e2e.
 */
test('a marca do painel, mandada de fora: 404 sem corpo no site, nada se abre, e ela não sai em resposta', async ({
  page,
  pedinte,
  cenario,
}) => {
  /* São mais de mil respostas: com a máquina cheia, passam de metade do prazo comum. */
  test.slow()
  const falhas: string[] = []
  const contagem = { comEla: 0, semEla: 0, acoes: 0, comBarra: 0 }
  const enderecos = ['/', '/sobre', '/robots.txt', '/endereco-que-nao-existe']
  enderecos.push(ENTRADA, PEDIDO, TROCA, NOTICIAS, NOTICIA_NOVA, EVENTOS, EVENTO_NOVO)
  /* Sem a tela do edital: no site, ela é a página pública, que muda de tamanho quando outro teste publica um. */
  enderecos.push(PUBLICAR_O_EDITAL, PUBLICAR_AS_INSCRICOES, PORTA_DO_PAINEL_DO_EDITAL)
  enderecos.push(...Object.values(NA_PREVIA))
  const lados = [
    { lado: 'site', origem: NO_AR.origemDoSite, hosts: NOMES.site(String(NO_AR.porta)) },
    { lado: 'painel', origem: NO_AR.origem, hosts: NOMES.painel(String(NO_AR.porta)) },
    { lado: 'prévia', origem: PREVIA.origem, hosts: [`previa.localhost:${PREVIA.porta}`] },
  ]
  /** Olha a resposta inteira, e devolve o que se compara. */
  const ler = async (onde: string, resposta: Resposta) => {
    if ((await tudoDe(resposta)).toLowerCase().includes(MARCA_DO_PAINEL))
      falhas.push(`${onde}: a marca saiu na resposta`)
    if ('set-cookie' in resposta.headers()) falhas.push(`${onde}: gravou cookie`)
    return `${dizer(resposta)}, ${(await resposta.body()).length} bytes`
  }
  const pedirTudo = async ({ lado, origem }: (typeof lados)[number], host: string) => {
    for (const endereco of enderecos)
      for (const forma of FORMAS_DE_ABRIR) {
        const onde = `${lado} · ${host}${endereco} · ${forma.nome}`
        const pedir = (marca: Record<string, string>) =>
          pedinte.get(origem + endereco, { headers: { ...forma.headers, ...marca, host } })
        const semEla = await ler(onde, await pedir({}))
        contagem.semEla += 1
        for (const valor of ['1', 'qualquer', '']) {
          const resposta = await pedir({ [MARCA_DO_PAINEL]: valor })
          const lido = await ler(`${onde}, marca "${valor}"`, resposta)
          contagem.comEla += 1
          const esperado = lado === 'site' ? '404, 0 bytes' : semEla
          if (lido !== esperado)
            falhas.push(`${onde}, marca "${valor}": ${lido}, e não ${esperado}`)
          if (lado === 'site' && resposta.headers()['cache-control'] !== 'no-store')
            falhas.push(`${onde}, marca "${valor}": pode ser guardada`)
        }
        if ((await ler(onde, await pedir({}))) !== semEla) falhas.push(`${onde}: mudou depois dela`)
      }
  }
  await Promise.all(lados.flatMap((l) => l.hosts.map((host) => pedirTudo(l, host))))

  /* Com a barra no fim, quem responde primeiro é o Next, com ou sem a marca. */
  for (const { lado, origem, hosts } of lados) {
    const resposta = await pedinte.get(`${origem}/entrar/`, {
      headers: { host: hosts[0] ?? '', [MARCA_DO_PAINEL]: '1' },
    })
    const lido = await ler(`${lado} · /entrar/`, resposta)
    contagem.comBarra += 1
    if (!lido.startsWith('308 /entrar,')) falhas.push(`${lado} · /entrar/: ${lido}`)
  }

  /* As ações, no endereço do site: com campos certos, se uma começasse, contaria a tentativa. */
  const conta = await cenario.novaConta('editor')
  const codigo = await cenario.novoCodigo(conta)
  const daEntrada = { email: conta.email, senha: conta.senha, codigo }
  for (const acao of acoesDoBuild(PASTA_DO_SITE))
    for (const endereco of [
      '/',
      ENTRADA,
      NA_PREVIA.entrada,
      NOTICIA_NOVA,
      EVENTO_NOVO,
      PUBLICAR_O_EDITAL,
      PUBLICAR_AS_INSCRICOES,
    ])
      for (const forma of FORMAS_DE_CHAMAR) {
        const onde = `${acao.nome} em ${endereco}, ${forma}, com a marca`
        const url = NO_AR.origemDoSite + endereco
        const campos = camposDaAcao(acao.nome, daEntrada)
        const resposta = await chamarAcao(pedinte, url, acao, forma, campos, {
          [MARCA_DO_PAINEL]: '1',
        })
        const lido = await ler(onde, resposta)
        contagem.acoes += 1
        if (lido !== '404, 0 bytes') falhas.push(`${onde}: ${lido}`)
      }
  expect(await cenario.tentativas(cenario.resumos(conta.email).doEmail), 'tentativas').toBe(0)
  expect(await cenario.ultimaEntrada(conta), 'a conta entrou').toBeNull()

  /* Já aqui, para dizer o endereço: sem a trava, a entrada de baixo pararia antes do fim. */
  semFalhas(falhas)

  /* Com sessão, e nos desvios das ações: é onde o site a usa por dentro. */
  let doNavegador = 0
  const olhando: Promise<void>[] = []
  page.on('response', (resposta) => {
    olhando.push(
      resposta.allHeaders().then((cabecalhos) => {
        doNavegador += 1
        if (JSON.stringify(cabecalhos).toLowerCase().includes(MARCA_DO_PAINEL))
          falhas.push(`${new URL(resposta.url()).pathname}, no navegador: a marca saiu na resposta`)
      })
    )
  })
  await entrar(page, conta)
  expect((await page.content()).toLowerCase().includes(MARCA_DO_PAINEL), 'na página').toBe(false)
  await page.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
  await expect(page).toHaveURL(ENTRADA)
  await Promise.all(olhando)

  console.log(
    `a marca de fora, painel no ar: lados ${lados.length} · nomes 12 · endereços ${enderecos.length} · ` +
      `respostas com ela ${contagem.comEla} · sem ela ${contagem.semEla} · com barra no fim ` +
      `${contagem.comBarra} · ações no site ${contagem.acoes} · respostas do navegador ${doNavegador} · ` +
      `falhas ${falhas.length}`
  )
  semFalhas(falhas)
  expect(contagem.comEla).toBe(12 * enderecos.length * 2 * 3)
  expect(doNavegador).toBeGreaterThan(3)
})

test('na prévia, o site e o painel respondem no mesmo endereço, e só o painel tem os cabeçalhos dele', async ({
  pedinte,
}) => {
  const falhas: string[] = []
  let respostas = 0
  const esperados: [string, string][] = [
    ['/', '200'],
    ['/sobre', '200'],
    ['/noticias', '404'],
    ['/endereco-que-nao-existe', '404'],
    ['/painel', '307 /painel/entrar'],
    ['/painel/entrar', '200'],
    ['/painel/recuperar-senha', '200'],
    ['/painel/nova-senha', '200'],
    ['/painel/nao-existe', '404'],
    ['/painel/noticias', '307 /painel/entrar'],
    /* Terminados como imagem: o primeiro não existe, e os outros são a edição, com a guarda (Q12). */
    ['/painel/x.png', '404'],
    ['/painel/noticias/x.png', '307 /painel/entrar'],
    ['/painel/noticias/x.woff2', '307 /painel/entrar'],
    ...ABAIXO_DE_NOTICIAS.flatMap((endereco): [string, string][] => [
      [`/painel${endereco}`, '307 /painel/entrar'],
      [endereco, '404'],
    ]),
    /* Os eventos (painel-de-eventos, D2): os da prévia são do painel, e `/eventos` é a página do site. */
    ['/eventos', '404'],
    ['/painel/eventos', '307 /painel/entrar'],
    ['/painel/eventos/x.png', '307 /painel/entrar'],
    ...ABAIXO_DE_EVENTOS.flatMap((endereco): [string, string][] => [
      [`/painel${endereco}`, '307 /painel/entrar'],
      [endereco, '404'],
    ]),
    /* O edital (edital-como-arquivo, D5 e D8): a página do site está no ar, e a porta pública leva quem pede um arquivo que
       não é o do site à página. */
    [EDITAL, '200'],
    [PORTA_PUBLICA_DO_EDITAL, `307 ${EDITAL}`],
    [`/painel${EDITAL}`, '307 /painel/entrar'],
    [`/painel${PORTA_PUBLICA_DO_EDITAL}`, '404'],
    [`/painel${EDITAL}/arquivo/x.png`, '307 /painel/entrar'],
    ...ABAIXO_DO_PROCESSO_SELETIVO.flatMap((endereco): [string, string][] => [
      [`/painel${endereco}`, '307 /painel/entrar'],
      [endereco, '404'],
    ]),
    /* Os curtos são só do endereço do painel: aqui, não existem. */
    ['/entrar', '404'],
    ['/recuperar-senha', '404'],
    ['/nova-senha', '404'],
  ]
  const nomes = [
    `previa.localhost:${PREVIA.porta}`,
    'portal-liacup-git-uma-branch.vercel.app',
    'painel.liacup.com.br',
    'liacup.com.br',
  ]
  for (const host of nomes)
    for (const [endereco, esperado] of esperados) {
      const onde = `${host}${endereco}`
      const resposta = await pedinte.get(PREVIA.origem + endereco, { headers: { host } })
      const corpo = await resposta.text()
      respostas += 1
      if (dizer(resposta) !== esperado)
        falhas.push(`${onde}: ${dizer(resposta)}, e não ${esperado}`)
      const problemas = problemasDosCabecalhos(resposta)
      if (endereco.startsWith(NA_PREVIA.inicio))
        falhas.push(...problemas.map((p) => `${onde}: ${p}`))
      else if ('cross-origin-opener-policy' in resposta.headers())
        falhas.push(`${onde}: tem cabeçalho do painel`)
      if (endereco === NA_PREVIA.entrada && !/<a\b[^>]*href="\/"/.test(corpo))
        falhas.push(`${onde}: "Voltar ao site" não leva à raiz dali`)
      /* Ali a página não encontrada é a do site, com a moldura. */
      if (esperado === '404' && !corpo.includes('<header')) falhas.push(`${onde}: sem a moldura`)
    }
  console.log(
    `prévia, os dois lados juntos: servidores 1 · nomes ${nomes.length} · endereços ` +
      `${esperados.length} · respostas ${respostas} · falhas ${falhas.length}`
  )
  semFalhas(falhas)
})

test('na prévia, o cookie só vai àquele endereço, e acompanha também as páginas do site dali', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await abrirEntrada(page, PREVIA.origem)
  await digitar(campoDoEmail(page), conta.email)
  await digitar(campoDaSenha(page), conta.senha)
  await esperarAVez()
  await botaoDeEntrar(page).click()
  await expect(page).toHaveURL(PREVIA.origem + NA_PREVIA.inicio)
  await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()

  expect((await cookiesDaSessao(page, PREVIA.origem)).length, 'na prévia').toBeGreaterThan(0)
  const levou: Record<string, boolean> = {}
  for (const url of [
    `${PREVIA.origem}/sobre`,
    `${NO_AR.origem}${PEDIDO}`,
    `${PREVIA.origemDoSite}/sobre`,
    `http://www.localhost:${PREVIA.porta}/sobre`,
  ]) {
    const [pedido] = await Promise.all([
      page.waitForRequest((p) => p.url() === url),
      page.goto(url),
    ])
    levou[url] = ((await pedido.allHeaders())['cookie'] ?? '').includes(NOME_DO_COOKIE)
  }
  expect(Object.values(levou), 'quem recebeu o cookie').toEqual([true, false, false, false])
  await page.goto(PREVIA.origem + NA_PREVIA.inicio)
  await expect(page.getByRole('main').getByText(conta.email), 'a sessão da prévia').toBeVisible()
})

test('"Voltar ao site" leva à raiz do endereço oficial do site, e a página não encontrada, ao começo do painel', async ({
  page,
}) => {
  /* O site de verdade não é pedido: quem responde é o teste. */
  await page.route('https://liacup.com.br/**', (rota) =>
    rota.fulfill({ contentType: 'text/html', body: '<p>o site</p>' })
  )
  await abrirEntrada(page)
  await page.getByRole('link', { name: TEXTOS_DA_ENTRADA.voltar }).click()
  await expect(page.getByText('o site')).toBeVisible()
  expect(page.url()).toBe('https://liacup.com.br/')

  await page.goto('/sobre')
  await page.getByRole('link', { name: LINK_PARA_A_INICIAL }).click()
  await expect(page).toHaveURL(NO_AR.origem + ENTRADA)
  await expect(botaoDeEntrar(page)).toBeVisible()
})

test('nas nove janelas: a página não encontrada do painel, só com o link para o começo dele', async ({
  page,
}) => {
  const medicao = new Medicao(page, `404 do painel, ${JANELAS.length} janelas`)
  /* A composição é a da 404 do site, com o que nela já se cruza: aqui não pode haver nada a mais. */
  await page.goto(`${NO_AR.origemDoSite}/endereco-que-nao-existe`)
  const noSite = new Map<string, string[]>()
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await esperarAssentar(page)
    const { sobreposicoes } = await medir(page, 'main')
    noSite.set(
      JSON.stringify(janela),
      sobreposicoes.map(({ par }) => par)
    )
    for (const { descricao } of sobreposicoes)
      console.log(`404 DO SITE em ${janela.width}, de antes: ${descricao}`)
  }

  const resposta = await page.goto('/endereco-que-nao-existe')
  expect(resposta?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1, name: TITULO_DA_404 })).toBeVisible()
  await expect(page.getByRole('main')).toHaveCount(1)
  for (const papel of ['banner', 'contentinfo', 'navigation'] as const)
    await expect(page.getByRole(papel), papel).toHaveCount(0)
  await expect(page.getByRole('link')).toHaveCount(1)
  for (const janela of JANELAS) {
    await page.setViewportSize(janela)
    await medicao.tela(`404 em ${janela.width}`, noSite.get(JSON.stringify(janela)))
    await medicao.foco(`404 em ${janela.width}`)
  }
  console.log(medicao.registro())
  expect(medicao.falhas, medicao.falhas.join('\n')).toEqual([])
  expect(medicao.estados).toHaveLength(JANELAS.length)
})
