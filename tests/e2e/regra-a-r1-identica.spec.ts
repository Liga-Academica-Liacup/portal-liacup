import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import type { APIRequestContext, Page } from '@playwright/test'
import {
  ORIGEM_NAO_PUBLICADO,
  ORIGEM_NAO_PUBLICADO_R2_LIGADA,
  ORIGEM_PUBLICADO,
} from '../../playwright.config'
import { comOAnoDoRodape } from './ano-do-rodape'

/*
 * REGRA A: COM A R2 DESLIGADA, A R1 FICA IDÊNTICA (change pagina-noticias,
 * design.md D2 e D11; spec publicacao-do-site, cenário "A R1 fica idêntica, nos
 * dois modos"; tarefa 3.3).
 *
 * O RETRATO
 *   Os arquivos em tests/e2e/retrato-da-r1/ foram gravados da `main` 18fd344,
 *   com o src/ sem nenhuma mudança, ANTES da primeira linha de código da
 *   pagina-noticias. Um arquivo por modo do SITE_PUBLICADO e por largura,
 *   porque o que o leitor de tela recebe muda com a largura (o menu do celular
 *   é um botão; o do computador, uma lista).
 *
 *   Eles SÓ SE REGRAVAM numa change que mude a R1 de propósito, e com o motivo
 *   escrito: a gravação exige a variável REGRAVAR_RETRATO_R1 com o motivo, que
 *   vai para dentro do arquivo, e recusa gravar com o src/ diferente do HEAD.
 *   Rodada de gravação nunca sai verde: ela grava e falha, e o verde só vem da
 *   rodada seguinte, sem a variável, comparando com o que ficou gravado.
 *
 *     REGRAVAR_RETRATO_R1="<change>: <motivo>" npx playwright test regra-a-r1-identica
 *
 * O QUE SE COMPARA, em cada modo, com o retrato:
 *   1. o status e o destino da primeira resposta (sem seguir redirecionamento)
 *      das seis rotas da R1, de /noticias, /noticias/x, /noticias.rsc e de um
 *      endereço inexistente; e, ao vivo, /noticias e as duas variantes
 *      respondendo igual ao inexistente;
 *      desde a pagina-eventos (D8), também /eventos, /eventos/x e /eventos.rsc, só ao vivo
 *      contra o inexistente: o retrato é anterior a eles e não se regrava, porque a R1 não
 *      muda. Os que respondem página trazem o mesmo título e o mesmo título de nível 1;
 *   2. os links de cada página (texto e destino), por região: cabeçalho (menu
 *      e botão de destaque), menu lateral, conteúdo (onde mora o hero) e
 *      rodapé; e nenhum deles leva a /noticias nem a /eventos;
 *   3. o /sitemap.xml e o /robots.txt (status, destino e, quando 200, o corpo);
 *   4. a árvore de acessibilidade de cada página, em texto (ariaSnapshot do
 *      Playwright), e não em pixels, para não variar entre máquina e CI.
 *      O ANO DO RODAPÉ é o único trecho que não vem do retrato (change estado-das-inscricoes,
 *      Q7 (a)): ele guardou "© 2026", e o site escreve o ano corrente. A comparação põe ali o
 *      ano do relógio, e a página precisa trazer exatamente esse (ano-do-rodape.ts). Com o site
 *      não publicado não há rodapé com "©", e a árvore se compara como foi gravada.
 *
 * As seis rotas estão escritas aqui, e não lidas da lista única: o teste
 * confere a lista, e não pode partir dela. Depois da 3.2 a lista ganha a
 * entrada da R2, e a função das páginas no ar precisa continuar devolvendo
 * exatamente estas seis com a R2 desligada.
 *
 * Os servidores da R2 desligada (3000 e 3001) sobem com R2_PUBLICADA='false' explícito no
 * playwright.config.ts, e o `.env` de quem roda não a troca. O da 3004 sobe com o site não
 * publicado e a R2 LIGADA: o SITE_PUBLICADO vence, e ele se compara com o MESMO retrato do
 * não publicado. Este teste não lê nem exige as variáveis.
 *
 * Contadores (RP-12): só conta o que foi comparado ATÉ O FIM e bateu. A falha
 * nomeia a rota, o item e a primeira linha diferente.
 */

const ROTAS_DA_R1 = ['/', '/sobre', '/processo-seletivo', '/projetos', '/equipe', '/contato']
const INEXISTENTE = '/endereco-que-nao-existe'
const ROTAS_DA_R2 = ['/noticias', '/noticias/x', '/noticias.rsc']
/* Posteriores ao retrato: comparadas só ao vivo, com o inexistente. */
const ROTAS_SEM_RETRATO = ['/eventos', '/eventos/x', '/eventos.rsc']
const TODAS_AS_DA_R2 = [...ROTAS_DA_R2, ...ROTAS_SEM_RETRATO]
const ROTAS_DE_RESPOSTA = [...ROTAS_DA_R1, ...ROTAS_DA_R2, INEXISTENTE]
const ARQUIVOS = ['/sitemap.xml', '/robots.txt']
const COMMIT_DO_RETRATO = '18fd344'

const PASTA_DO_RETRATO = join(process.cwd(), 'tests', 'e2e', 'retrato-da-r1')

type Resposta = { status: number; destino: string | null }
type Link = { regiao: string; texto: string; href: string }
type Arquivo = Resposta & { corpo: string | null }
type RetratoDaPagina = { caminhoFinal: string; links: Link[]; arvore: string }

type Retrato = {
  _leia: string
  commit: string
  motivo: string
  modo: string
  largura: string
  respostas: Record<string, Resposta>
  arquivos: Record<string, Arquivo>
  paginas: Record<string, RetratoDaPagina>
}

const MODOS = [
  { nome: 'publicado', r2: 'desligada', origem: ORIGEM_PUBLICADO },
  { nome: 'nao-publicado', r2: 'desligada', origem: ORIGEM_NAO_PUBLICADO },
  { nome: 'nao-publicado', r2: 'ligada', origem: ORIGEM_NAO_PUBLICADO_R2_LIGADA },
] as const

const normalizar = (texto: string) => texto.replace(/\s+/g, ' ').trim()

async function primeiraResposta(
  request: APIRequestContext,
  origem: string,
  rota: string
): Promise<Resposta> {
  const resposta = await request.get(`${origem}${rota}`, { maxRedirects: 0 })
  const location = resposta.headers()['location']
  const destino = location === undefined ? null : new URL(location, origem).pathname
  return { status: resposta.status(), destino }
}

/* O título da aba e o de nível 1 da página que a resposta traz, ou o tipo, se não é página. */
async function paginaQueResponde(
  request: APIRequestContext,
  origem: string,
  rota: string
): Promise<string> {
  const resposta = await request.get(`${origem}${rota}`, { maxRedirects: 0 })
  const tipo = resposta.headers()['content-type'] ?? `sem página, ${resposta.status()}`
  if (!tipo.startsWith('text/html')) return tipo
  const html = await resposta.text()
  const titulo = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? 'sem título'
  const nivelUm = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? 'sem h1'
  return `${titulo} | ${normalizar(nivelUm.replace(/<[^>]*>/g, ' '))}`
}

async function lerArquivo(
  request: APIRequestContext,
  origem: string,
  rota: string
): Promise<Arquivo> {
  const resposta = await request.get(`${origem}${rota}`, { maxRedirects: 0 })
  const location = resposta.headers()['location']
  const destino = location === undefined ? null : new URL(location, origem).pathname
  /* Corpo só quando 200: a página de erro traz o identificador da compilação. */
  const corpo = resposta.status() === 200 ? (await resposta.text()).trim() : null
  return { status: resposta.status(), destino, corpo }
}

/* Todos os links da página, visíveis ou não (menu lateral fechado incluído), por região. */
async function lerLinks(page: Page): Promise<Link[]> {
  const brutos = await page.locator('a[href]').evaluateAll((elementos) =>
    elementos.map((elemento) => {
      const regiao = elemento.closest('dialog')
        ? 'menu lateral'
        : elemento.closest('header')
          ? 'cabeçalho'
          : elemento.closest('footer')
            ? 'rodapé'
            : elemento.closest('main')
              ? 'conteúdo'
              : 'fora das regiões'
      const nome = elemento.getAttribute('aria-label') ?? elemento.textContent ?? ''
      return { regiao, texto: nome, href: elemento.getAttribute('href') ?? '' }
    })
  )
  return brutos.map((link) => ({ ...link, texto: normalizar(link.texto) }))
}

/*
 * O ano que o site escreve: ele monta a página a cada visita, com o relógio e o fuso do processo dele,
 * que o Playwright sobe nesta máquina com o ambiente deste teste. Por isso a conta é a mesma, no fuso
 * do processo, e não em Brasília: no CI os dois estão em UTC.
 */
const anoDoServidor = () => new Date().getFullYear()

/* Se o ano vira durante a visita, não se sabe de que lado ela caiu: visita de novo, já no ano novo. */
async function retratarComOAno(page: Page, origem: string, rota: string) {
  const ano = anoDoServidor()
  const pagina = await retratarPagina(page, origem, rota)
  if (anoDoServidor() === ano) return { pagina, ano }
  return { pagina: await retratarPagina(page, origem, rota), ano: anoDoServidor() }
}

async function retratarPagina(page: Page, origem: string, rota: string): Promise<RetratoDaPagina> {
  await page.goto(`${origem}${rota}`, { waitUntil: 'networkidle' })
  const caminhoFinal = new URL(page.url()).pathname
  const links = await lerLinks(page)
  const arvore = await page.locator('body').ariaSnapshot()
  return { caminhoFinal, links, arvore }
}

/* A primeira linha diferente entre dois textos de várias linhas. */
function primeiraDiferenca(esperado: string, obtido: string): string {
  const a = esperado.split('\n')
  const b = obtido.split('\n')
  const total = Math.max(a.length, b.length)
  let diferentes = 0
  let primeira = -1
  for (let i = 0; i < total; i += 1) {
    if (a[i] !== b[i]) {
      diferentes += 1
      if (primeira === -1) primeira = i
    }
  }
  if (primeira === -1) return 'textos iguais'
  return (
    `${diferentes} linha(s) diferente(s); a primeira, linha ${primeira + 1}: ` +
    `gravado ${JSON.stringify(a[primeira] ?? '(fim)')} · agora ${JSON.stringify(b[primeira] ?? '(fim)')}`
  )
}

function descreverLinks(links: Link[]): string[] {
  return links.map((link) => `${link.regiao} · "${link.texto}" → ${link.href}`)
}

function compararLinks(rota: string, gravados: Link[], agora: Link[]): string[] {
  const a = descreverLinks(gravados)
  const b = descreverLinks(agora)
  const sumiram = a.filter((linha) => !b.includes(linha))
  const apareceram = b.filter((linha) => !a.includes(linha))
  const problemas = [
    ...sumiram.map((linha) => `${rota}: link sumiu: ${linha}`),
    ...apareceram.map((linha) => `${rota}: link novo: ${linha}`),
  ]
  if (problemas.length === 0 && a.join('\n') !== b.join('\n'))
    problemas.push(
      `${rota}: os links mudaram de ordem: ${primeiraDiferenca(a.join('\n'), b.join('\n'))}`
    )
  return problemas
}

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

function srcIgualAoHead(): { commit: string; limpo: boolean } {
  const commit = execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], {
    encoding: 'utf8',
  }).trim()
  let limpo = true
  try {
    execFileSync('git', ['diff', '--quiet', 'HEAD', '--', 'src'])
  } catch {
    limpo = false
  }
  return { commit, limpo }
}

for (const modo of MODOS) {
  test(`regra A, R2 ${modo.r2}, site ${modo.nome}: a R1 é idêntica ao retrato de ${COMMIT_DO_RETRATO}`, async ({
    page,
    request,
  }, informacoes) => {
    test.setTimeout(120_000)
    const largura = informacoes.project.name
    const arquivoDoRetrato = join(PASTA_DO_RETRATO, `${modo.nome}-${largura}.json`)
    const motivoDaRegravacao = process.env.REGRAVAR_RETRATO_R1

    /* --- leitura de agora --- */
    const respostas: Record<string, Resposta> = {}
    for (const rota of ROTAS_DE_RESPOSTA)
      respostas[rota] = await primeiraResposta(request, modo.origem, rota)
    const respostasAoVivo: Record<string, Resposta> = { ...respostas }
    for (const rota of ROTAS_SEM_RETRATO)
      respostasAoVivo[rota] = await primeiraResposta(request, modo.origem, rota)
    const arquivos: Record<string, Arquivo> = {}
    for (const rota of ARQUIVOS) arquivos[rota] = await lerArquivo(request, modo.origem, rota)
    const paginas: Record<string, RetratoDaPagina> = {}
    const anos: Record<string, number> = {}
    for (const rota of ROTAS_DA_R1) {
      const { pagina, ano } = await retratarComOAno(page, modo.origem, rota)
      paginas[rota] = pagina
      anos[rota] = ano
    }

    /* --- gravação: só com motivo, só com o src/ igual ao HEAD, e nunca verde --- */
    if (motivoDaRegravacao !== undefined) {
      expect(modo.r2, 'o retrato só se grava com a R2 desligada').toBe('desligada')
      const { commit, limpo } = srcIgualAoHead()
      expect(
        limpo,
        'REGRAVAR_RETRATO_R1 recusado: o src/ tem mudança fora do HEAD; o retrato se grava de código commitado'
      ).toBe(true)
      expect(
        normalizar(motivoDaRegravacao).length,
        'REGRAVAR_RETRATO_R1 sem motivo'
      ).toBeGreaterThan(10)
      const retrato: Retrato = {
        _leia:
          'Retrato da R1 para a regra A (pagina-noticias, design.md D2). Gerado pelo ' +
          'tests/e2e/regra-a-r1-identica.spec.ts. Não editar à mão. Só se regrava numa change ' +
          'que mude a R1, com o motivo em REGRAVAR_RETRATO_R1.',
        commit,
        motivo: normalizar(motivoDaRegravacao),
        modo: modo.nome,
        largura,
        respostas,
        arquivos,
        paginas,
      }
      mkdirSync(PASTA_DO_RETRATO, { recursive: true })
      writeFileSync(arquivoDoRetrato, `${JSON.stringify(retrato, null, 2)}\n`, 'utf8')
      console.log(`[${largura}] retrato regravado: ${arquivoDoRetrato} · commit ${commit}`)
      throw new Error(
        'Rodada de gravação: o retrato foi regravado e esta rodada não conta. Rode de novo sem REGRAVAR_RETRATO_R1.'
      )
    }

    /* --- comparação com o retrato --- */
    expect(existsSync(arquivoDoRetrato), `retrato ausente: ${arquivoDoRetrato}`).toBe(true)
    const gravado = JSON.parse(readFileSync(arquivoDoRetrato, 'utf8')) as Retrato
    expect(gravado.commit, 'o retrato não vem do commit esperado').toBe(COMMIT_DO_RETRATO)

    const falhas: string[] = []

    /* 1. Primeiras respostas. */
    let rotasVerificadas = 0
    let respostasDaR2 = 0
    for (const rota of ROTAS_DE_RESPOSTA) {
      const antes = gravado.respostas[rota]
      const agora = respostas[rota] as Resposta
      if (!antes) {
        falhas.push(`${rota}: sem resposta no retrato`)
        continue
      }
      if (!igual(antes, agora)) {
        falhas.push(
          `${rota}: primeira resposta ${agora.status} → ${agora.destino ?? 'sem Location'}` +
            ` (gravado ${antes.status} → ${antes.destino ?? 'sem Location'})`
        )
        continue
      }
      if (ROTAS_DA_R1.includes(rota)) rotasVerificadas += 1
      if (ROTAS_DA_R2.includes(rota)) respostasDaR2 += 1
    }
    let iguaisAoInexistente = 0
    for (const rota of TODAS_AS_DA_R2) {
      if (igual(respostasAoVivo[rota], respostas[INEXISTENTE])) iguaisAoInexistente += 1
      else
        falhas.push(
          `${rota} responde ${JSON.stringify(respostasAoVivo[rota])}, diferente de ${INEXISTENTE} ${JSON.stringify(respostas[INEXISTENTE])}`
        )
    }
    /* O .rsc fica fora: a resposta dele não é uma página. */
    const paginaInexistente = await paginaQueResponde(request, modo.origem, INEXISTENTE)
    let mesmaPagina = 0
    const comPagina = TODAS_AS_DA_R2.filter((rota) => !rota.endsWith('.rsc'))
    for (const rota of comPagina) {
      const pagina = await paginaQueResponde(request, modo.origem, rota)
      if (pagina === paginaInexistente) mesmaPagina += 1
      else falhas.push(`${rota} traz "${pagina}", e ${INEXISTENTE} traz "${paginaInexistente}"`)
    }

    /* 3. Mapa do site e robôs. */
    let arquivosIguais = 0
    for (const rota of ARQUIVOS) {
      const antes = gravado.arquivos[rota]
      const agora = arquivos[rota] as Arquivo
      for (const daR2 of ['/noticias', '/eventos'])
        if (agora.corpo?.includes(daR2)) falhas.push(`${rota} cita ${daR2}`)
      if (!antes) falhas.push(`${rota}: sem registro no retrato`)
      else if (!igual(antes, agora))
        falhas.push(
          `${rota}: ${agora.status} → ${agora.destino ?? 'sem Location'}, ` +
            primeiraDiferenca(
              antes.corpo ?? `(sem corpo, ${antes.status})`,
              agora.corpo ?? `(sem corpo, ${agora.status})`
            )
        )
      else arquivosIguais += 1
    }

    /* 2 e 4. Links e árvore de acessibilidade de cada página. */
    let paginasVerificadas = 0
    let linksComparados = 0
    let linhasDaArvore = 0
    let anosDoRodape = 0
    for (const rota of ROTAS_DA_R1) {
      const antes = gravado.paginas[rota]
      const agora = paginas[rota] as RetratoDaPagina
      if (!antes) {
        falhas.push(`${rota}: página sem retrato`)
        continue
      }
      const problemas: string[] = []
      if (agora.caminhoFinal !== antes.caminhoFinal)
        problemas.push(`${rota}: terminou em ${agora.caminhoFinal} (gravado ${antes.caminhoFinal})`)
      for (const link of agora.links)
        if (/^\/(noticias|eventos)(\/|\.|\?|#|$)/.test(link.href))
          problemas.push(`${rota}: link para página da R2: ${descreverLinks([link])[0]}`)
      problemas.push(...compararLinks(rota, antes.links, agora.links))
      const esperada =
        modo.nome === 'publicado'
          ? comOAnoDoRodape(antes.arvore, anos[rota] as number)
          : { arvore: antes.arvore }
      if ('problema' in esperada) problemas.push(`${rota}: ${esperada.problema}`)
      else if (agora.arvore !== esperada.arvore)
        problemas.push(
          `${rota}: árvore de acessibilidade diferente: ${primeiraDiferenca(esperada.arvore, agora.arvore)}`
        )
      if (problemas.length > 0) {
        falhas.push(...problemas)
        continue
      }
      paginasVerificadas += 1
      if (agora.arvore.includes(`© ${anos[rota]} `)) anosDoRodape += 1
      linksComparados += agora.links.length
      linhasDaArvore += agora.arvore.split('\n').length
    }

    console.log(
      `[${largura}] regra A · site ${modo.nome}, R2 ${modo.r2} · retrato ${gravado.commit}\n` +
        `  rotas verificadas: ${rotasVerificadas} (primeira resposta igual ao retrato)\n` +
        `  ${ROTAS_DA_R2.join(', ')}: ${respostasDaR2} iguais ao retrato\n` +
        `  com ${ROTAS_SEM_RETRATO.join(', ')}: ${iguaisAoInexistente} de ${TODAS_AS_DA_R2.length} iguais a ${INEXISTENTE} (${respostas[INEXISTENTE]?.status} → ${respostas[INEXISTENTE]?.destino ?? 'sem Location'}) · ` +
        `mesma página em ${mesmaPagina} de ${comPagina.length}: "${paginaInexistente}"\n` +
        `  sitemap.xml e robots.txt: ${arquivosIguais} de ${ARQUIVOS.length} iguais\n` +
        `  páginas verificadas: ${paginasVerificadas} de ${ROTAS_DA_R1.length} · ` +
        `${linksComparados} links comparados · ${linhasDaArvore} linhas de árvore comparadas · ` +
        `ano do rodapé certo em ${anosDoRodape}`
    )
    expect(
      falhas,
      `regra A, site ${modo.nome}, ${largura}: diferenças do retrato:\n${falhas.join('\n')}`
    ).toEqual([])
    expect(rotasVerificadas).toBe(ROTAS_DA_R1.length)
    expect(respostasDaR2).toBe(ROTAS_DA_R2.length)
    expect(iguaisAoInexistente).toBe(TODAS_AS_DA_R2.length)
    expect(mesmaPagina).toBe(comPagina.length)
    expect(arquivosIguais).toBe(ARQUIVOS.length)
    expect(paginasVerificadas).toBe(ROTAS_DA_R1.length)
    expect(linksComparados).toBeGreaterThan(0)
    expect(anosDoRodape).toBe(modo.nome === 'publicado' ? ROTAS_DA_R1.length : 0)
  })
}
