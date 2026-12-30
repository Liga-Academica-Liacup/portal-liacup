import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { ORIGEM_NAO_PUBLICADO, ORIGEM_PUBLICADO, ORIGEM_R2_LIGADA } from '../../playwright.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { medirAnelDoLink } from './anel-de-foco'
import { TAGS_DO_AXE, esperarAnimacoes, primeiraLinha } from './apoio'
import { LINK_DA_INSCRICAO } from './eventos-de-exemplo'
import { conferirAFaixa } from './faixa-sem-foto'
import { NORMAL, abrirInicial, medirAcessibilidade, problemasDaInicial } from './inicial-da-r2'
import {
  LINK_PARA_A_INICIAL,
  medirEmendaDaNaoEncontrada,
  medirNaoEncontrada,
} from './nao-encontrada'
import { instalarDetector, medirImagens } from './politica'
import {
  ENDERECO_FORA_DO_INTERRUPTOR,
  LINHAS_PLANTADAS,
  medirLinhasPlantadas,
  medirNaoPublicada,
  medirRecusas,
  prepararDetector,
} from './fora-do-interruptor'
import { faltasDoSalto, medirOSalto, type DestinoDaFoto } from './salto-da-foto'

/*
 * O MOTOR DO IPHONE (homologacao-r1, design.md D4; spec fundacao-e-ci, "O motor
 * do iPhone" e "Um defeito só no motor do iPhone").
 *
 * Todo navegador do iPhone usa o WebKit. Este spec roda só nos projetos
 * webkit-390 (o iPhone 14 do Playwright, com toque) e webkit-1280 (Safari de
 * computador); os projetos do Chromium o ignoram (playwright.config.ts).
 *
 * Percorre a lista única com o site publicado e a raiz com o site não
 * publicado, que é o que a produção mostra hoje: status 200, axe com as
 * TAGS_DO_AXE e rolagem horizontal. Onde o botão do menu existe (390 px), abre
 * o menu lateral e passa o axe dentro dele, porque o <dialog> é onde o Safari
 * mais difere. Junta os defeitos de todas as páginas e só então falha,
 * nomeando a página, a largura e o motor. Sem contador, "nada falhou" e "nada
 * foi medido" dariam a mesma saída verde (RP-12).
 */

const BOTAO_DE_MENU = 'Abrir menu de navegação'
const BOTAO_DE_FECHAR = 'Fechar menu'
const RAIZ_NAO_PUBLICADA = 'raiz não publicada'

/*
 * EXCEÇÃO NOMINAL (D4, Q3 (a) com a exceção do Gabriel, 10/12/2026).
 *
 * Só entra aqui defeito que NÃO impede ler nem usar a página. Defeito que
 * impede (conteúdo que não se alcança pelo teclado ou pelo leitor de tela, por
 * exemplo), ou na dúvida, para a tarefa e vai ao Gabriel como Qn: não se
 * registra aqui. Cada item vale para um elemento só, numa página, numa largura
 * e num motor; nunca para a página inteira nem para o motor inteiro. Qualquer
 * outro defeito, inclusive na mesma página, reprova.
 */
type ExcecaoDoWebkit = {
  /* O endereço da lista, ou RAIZ_NAO_PUBLICADA. */
  pagina: string
  largura: 390 | 1280
  motor: 'webkit'
  medida: 'axe' | 'rolagem'
  /* No axe, o id da regra. */
  regra?: string
  /* No axe, o alvo do nó como o axe o imprime; na rolagem, o elemento que passa da janela. */
  seletor: string
  destino: 'lancamento-r1'
  /* Por que não impede ler nem usar a página. */
  motivo: string
}

const EXCECOES: readonly ExcecaoDoWebkit[] = []

type PaginaMedida = { nome: string; url: string; enderecoEsperado: string | null }

const PAGINAS: readonly PaginaMedida[] = [
  ...PAGINAS_PUBLICAS.map(({ endereco }) => ({
    nome: endereco,
    url: `${ORIGEM_PUBLICADO}${endereco}`,
    enderecoEsperado: endereco,
  })),
  { nome: RAIZ_NAO_PUBLICADA, url: `${ORIGEM_NAO_PUBLICADO}/`, enderecoEsperado: null },
]

type Contexto = { pagina: string; largura: number; motor: string }

function excecaoDe(
  contexto: Contexto,
  medida: ExcecaoDoWebkit['medida'],
  seletor: string,
  regra?: string
): ExcecaoDoWebkit | undefined {
  return EXCECOES.find(
    (excecao) =>
      excecao.pagina === contexto.pagina &&
      excecao.largura === contexto.largura &&
      excecao.motor === contexto.motor &&
      excecao.medida === medida &&
      excecao.seletor === seletor &&
      (medida !== 'axe' || excecao.regra === regra)
  )
}

type Resultado = { defeitos: string[]; excecoes: string[]; regrasVioladas: number }

/* O axe na página inteira ou só dentro de `incluir`; cada nó é conferido contra a exceção. */
async function passarAxe(
  page: Page,
  contexto: Contexto,
  estado: string,
  incluir?: string
): Promise<Resultado> {
  const construtor = new AxeBuilder({ page }).withTags(TAGS_DO_AXE)
  const { violations } = await (incluir ? construtor.include(incluir) : construtor).analyze()
  const resultado: Resultado = { defeitos: [], excecoes: [], regrasVioladas: 0 }
  for (const violacao of violations) {
    let naoExcetuados = 0
    for (const no of violacao.nodes) {
      const seletor = no.target.map(String).join(' ')
      const excecao = excecaoDe(contexto, 'axe', seletor, violacao.id)
      if (excecao) {
        resultado.excecoes.push(
          `axe, ${estado}: ${violacao.id} em ${seletor} · destino ${excecao.destino}`
        )
        continue
      }
      naoExcetuados += 1
      resultado.defeitos.push(`axe, ${estado}: ${violacao.id} em ${seletor}: ${violacao.help}`)
    }
    if (naoExcetuados > 0) resultado.regrasVioladas += 1
  }
  return resultado
}

/*
 * Rolagem horizontal do documento. Se houver, nomeia os elementos mais
 * internos que passam da janela, para que a exceção valha por elemento.
 */
async function medirRolagem(
  page: Page,
  contexto: Contexto
): Promise<Resultado & { rolagem: string }> {
  const medida = await page.evaluate(() => {
    const raiz = document.documentElement
    const largura = raiz.clientWidth
    function seletor(elemento: Element): string {
      const partes: string[] = []
      let atual: Element | null = elemento
      while (atual && atual !== document.body && partes.length < 4) {
        let parte = atual.tagName.toLowerCase()
        if (atual.id) {
          partes.unshift(`${parte}#${atual.id}`)
          break
        }
        if (atual.classList[0]) parte += `.${atual.classList[0]}`
        const pai: Element | null = atual.parentElement
        if (pai) {
          const iguais = Array.from(pai.children).filter(
            (filho) => filho.tagName === atual!.tagName
          )
          if (iguais.length > 1) parte += `:nth-of-type(${iguais.indexOf(atual) + 1})`
        }
        partes.unshift(parte)
        atual = pai
      }
      return partes.join(' > ')
    }
    const passam = Array.from(document.body.querySelectorAll('*')).filter((elemento) => {
      const caixa = elemento.getBoundingClientRect()
      return caixa.width > 0 && (caixa.right > largura + 1 || caixa.left < -1)
    })
    const maisInternos = passam.filter(
      (elemento) => !passam.some((outro) => outro !== elemento && elemento.contains(outro))
    )
    return {
      scrollWidth: raiz.scrollWidth,
      clientWidth: largura,
      elementos: maisInternos.map(seletor),
    }
  })
  const rolagem = `scrollWidth ${medida.scrollWidth} / clientWidth ${medida.clientWidth}`
  const resultado: Resultado & { rolagem: string } = {
    defeitos: [],
    excecoes: [],
    regrasVioladas: 0,
    rolagem,
  }
  if (medida.scrollWidth <= medida.clientWidth) return resultado
  const naoExcetuados = medida.elementos.filter(
    (elemento) => !excecaoDe(contexto, 'rolagem', elemento)
  )
  if (medida.elementos.length > 0 && naoExcetuados.length === 0) {
    resultado.excecoes.push(
      ...medida.elementos.map((elemento) => `rolagem: ${elemento} · destino lancamento-r1`)
    )
    return resultado
  }
  resultado.defeitos.push(
    `rolagem horizontal: ${rolagem}; passam da janela: ${naoExcetuados.join(' | ') || 'nenhum elemento achado'}`
  )
  return resultado
}

test('cada página da lista e a raiz não publicada, no motor do iPhone: 200, axe com o menu fechado e aberto, e rolagem', async ({
  page,
  browser,
  browserName,
}, informacoes) => {
  test.setTimeout(60_000)
  const projeto = informacoes.project.name
  const janela = page.viewportSize()
  const largura = janela?.width ?? 0
  const motor = browserName
  const comToque = informacoes.project.use.hasTouch === true

  const falhas: string[] = []
  const excecoesAplicadas: string[] = []
  const rolagens: string[] = []
  let medidas = 0
  let comDefeito = 0
  let violacoes = 0
  let menusMedidos = 0
  let violacoesNoMenu = 0

  for (const pagina of PAGINAS) {
    const contexto: Contexto = { pagina: pagina.nome, largura, motor }
    const onde = `[${projeto}] ${motor} ${largura} px, ${pagina.nome}`
    const defeitos: string[] = []
    try {
      const resposta = await page.goto(pagina.url, { waitUntil: 'networkidle' })
      const status = resposta?.status() ?? 0
      if (status !== 200) defeitos.push(`respondeu ${status}, e não 200`)
      if (pagina.enderecoEsperado !== null) {
        const caminho = new URL(page.url()).pathname
        if (caminho !== pagina.enderecoEsperado)
          defeitos.push(`terminou em ${caminho}, e não em ${pagina.enderecoEsperado}`)
      } else {
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portal em construção')
      }

      const axe = await passarAxe(page, contexto, 'menu fechado')
      violacoes += axe.regrasVioladas
      defeitos.push(...axe.defeitos)
      excecoesAplicadas.push(...axe.excecoes.map((linha) => `${onde}: ${linha}`))

      const rolagem = await medirRolagem(page, contexto)
      rolagens.push(`${pagina.nome} ${rolagem.rolagem}`)
      defeitos.push(...rolagem.defeitos)
      excecoesAplicadas.push(...rolagem.excecoes.map((linha) => `${onde}: ${linha}`))

      const botao = page.getByRole('button', { name: BOTAO_DE_MENU })
      if (await botao.isVisible()) {
        if (comToque) await botao.tap()
        else await botao.click()
        await expect(page.locator('dialog[open]')).toBeVisible()
        await esperarAnimacoes(page, 'dialog[open]')
        const axeDoMenu = await passarAxe(page, contexto, 'menu aberto', 'dialog[open]')
        violacoes += axeDoMenu.regrasVioladas
        violacoesNoMenu += axeDoMenu.regrasVioladas
        defeitos.push(...axeDoMenu.defeitos)
        excecoesAplicadas.push(...axeDoMenu.excecoes.map((linha) => `${onde}: ${linha}`))
        const fechar = page.getByRole('button', { name: BOTAO_DE_FECHAR })
        if (comToque) await fechar.tap()
        else await fechar.click()
        await expect(page.locator('dialog[open]')).toHaveCount(0)
        menusMedidos += 1
      }
      medidas += 1
    } catch (erro) {
      defeitos.push(primeiraLinha(erro))
    }
    if (defeitos.length > 0) {
      comDefeito += 1
      falhas.push(...defeitos.map((defeito) => `${onde}: ${defeito}`))
    }
  }

  const listaDeExcecoes =
    EXCECOES.length === 0
      ? 'nenhuma'
      : EXCECOES.map(
          (e) =>
            `${e.pagina} · ${e.largura} px · ${e.motor} · ${e.medida}${e.regra ? ` ${e.regra}` : ''}` +
            ` · ${e.seletor} · destino ${e.destino}`
        ).join(' | ')
  console.log(
    `[${projeto}] motor ${motor} ${browser.version()} · janela ${largura}x${janela?.height ?? 0}` +
      ` · toque: ${comToque ? 'sim' : 'não'}\n` +
      `[${projeto}] páginas medidas: ${medidas} de ${PAGINAS.length}` +
      ` (${PAGINAS_PUBLICAS.length} da lista, publicadas, e a raiz não publicada) · com defeito: ${comDefeito}\n` +
      `[${projeto}] Violacoes de acessibilidade: ${violacoes}\n` +
      `[${projeto}] menu lateral aberto e passado no axe em ${menusMedidos} páginas` +
      ` · violações dentro dele: ${violacoesNoMenu}\n` +
      `[${projeto}] rolagem horizontal medida em ${rolagens.length} páginas: ${rolagens.join(' · ')}\n` +
      `[${projeto}] exceções registradas: ${listaDeExcecoes}\n` +
      `[${projeto}] exceções aplicadas nesta execução: ${excecoesAplicadas.length}` +
      (excecoesAplicadas.length > 0 ? `\n  ${excecoesAplicadas.join('\n  ')}` : '')
  )
  expect(falhas, `defeitos no motor do iPhone:\n${falhas.join('\n')}`).toEqual([])
  expect(medidas).toBe(PAGINAS.length)
  if (largura <= 1024) {
    expect(menusMedidos, 'até 1024 px o menu lateral existe em cada página da lista').toBe(
      PAGINAS_PUBLICAS.length
    )
  }
})

/*
 * A POLÍTICA DE CONTEÚDO NO MOTOR DO IPHONE (preparar-lancamento, Q8 (a) do
 * gestor, 16/12/2026; design.md D3).
 *
 * Condição da Q8 (a): o WebKit aceita o 'unsafe-hashes' com o hash do
 * style="color:transparent" do next/image. Aqui se mede: nenhuma violação da
 * política (evento securitypolicyviolation e console) nas páginas da lista,
 * na 404 e na raiz não publicada; toda imagem visível chega; e a cor
 * transparente do estilo está aplicada (se o WebKit barrasse o estilo, a cor
 * calculada não seria transparente). Proibida a opção do contexto que desliga a política.
 */
const PAGINAS_DA_POLITICA: readonly { nome: string; url: string; status: number }[] = [
  ...PAGINAS_PUBLICAS.map(({ endereco }) => ({
    nome: endereco,
    url: `${ORIGEM_PUBLICADO}${endereco}`,
    status: 200,
  })),
  { nome: '404', url: `${ORIGEM_PUBLICADO}/endereco-que-nao-existe`, status: 404 },
  { nome: RAIZ_NAO_PUBLICADA, url: `${ORIGEM_NAO_PUBLICADO}/`, status: 200 },
]

test('no motor do iPhone, nenhuma violação da política, as imagens chegam e o estilo da imagem vale', async ({
  page,
  browserName,
}, informacoes) => {
  const projeto = informacoes.project.name
  const largura = page.viewportSize()?.width ?? 0
  const detector = await instalarDetector(page)
  const falhas: string[] = []
  const linhas: string[] = []
  let medidas = 0
  let violacoes = 0
  let visiveis = 0
  let carregadas = 0
  let estilos = 0
  let aplicados = 0

  for (const pagina of PAGINAS_DA_POLITICA) {
    const onde = `${browserName} ${largura} px, ${pagina.nome}`
    try {
      const resposta = await page.goto(pagina.url, { waitUntil: 'networkidle' })
      if (resposta?.status() !== pagina.status)
        falhas.push(`${onde}: respondeu ${resposta?.status()}, e não ${pagina.status}`)
      const imagens = await medirImagens(page)
      visiveis += imagens.visiveis
      carregadas += imagens.carregadas
      estilos += imagens.comEstiloDaImagem
      aplicados += imagens.estiloAplicado
      falhas.push(...imagens.problemas.map((problema) => `${onde}: ${problema}`))
      const { eventos, console: doConsole } = await detector.ler()
      violacoes += eventos.length + doConsole.length
      falhas.push(...[...eventos, ...doConsole].map((linha) => `${onde}: ${linha}`))
      linhas.push(
        `${pagina.nome}: violações ${eventos.length + doConsole.length}` +
          ` · imagens ${imagens.carregadas}/${imagens.visiveis}` +
          ` · color:transparent aplicado ${imagens.estiloAplicado}/${imagens.comEstiloDaImagem}`
      )
      medidas += 1
    } catch (erro) {
      falhas.push(`${onde}: ${primeiraLinha(erro)}`)
    }
  }

  console.log(
    `[${projeto}] motor ${browserName} · páginas medidas pelo detector: ${medidas} de ${PAGINAS_DA_POLITICA.length}` +
      ` · violações da política: ${violacoes} · imagens carregadas: ${carregadas} de ${visiveis}` +
      ` · color:transparent aplicado: ${aplicados} de ${estilos}\n  ${linhas.join('\n  ')}`
  )
  expect(falhas, `defeitos sob a política no motor do iPhone:\n${falhas.join('\n')}`).toEqual([])
  expect(medidas).toBe(PAGINAS_DA_POLITICA.length)
  expect(visiveis, 'o detector precisa ter visto alguma imagem').toBeGreaterThan(0)
  expect(estilos, 'alguma imagem precisa trazer o style do next/image').toBeGreaterThan(0)
})

/*
 * A página de não encontrada no motor do iPhone (tarefa 3.3: WebKit em 390 e
 * 1280 px), com o que a Emenda 1 acrescentou (o "404", o parágrafo literal, a
 * arte fora do leitor de tela) e com a Emenda 2 (em 390 a arte oculta, sem
 * ocupar espaço; em 1280 visível, lado a lado), medido na mesma página,
 * depois do menu fechado.
 */
test('no motor do iPhone, a página de não encontrada: 404, moldura, link para a inicial, axe, rolagem, alvos e as Emendas 1 e 2', async ({
  page,
  browserName,
}, informacoes) => {
  const largura = page.viewportSize()?.width ?? 0
  const comToque = informacoes.project.use.hasTouch === true
  const medida = await medirNaoEncontrada(
    page,
    `${ORIGEM_PUBLICADO}/endereco-que-nao-existe`,
    comToque
  )
  const emenda = await medirEmendaDaNaoEncontrada(page, largura)
  console.log(
    `[${informacoes.project.name}] motor ${browserName} · 404 em ${largura} px: status ${medida.status}` +
      ` · Violacoes de acessibilidade: ${medida.axe} (regras aplicadas ${medida.regrasDoAxe})` +
      ` · rolagem ${medida.rolagem} · alvos medidos: ${medida.alvos} · abaixo de 44 px: ${medida.alvosPequenos}` +
      ` · link "${LINK_PARA_A_INICIAL}": ${medida.link} · externos ${medida.externos} · menu: ${medida.menu}\n` +
      `[${informacoes.project.name}] Emendas 1 e 2 em ${largura} px · anunciados no conteúdo principal: ${emenda.anunciados}` +
      ` · arte: ${emenda.arte} · arte ${emenda.arteVisivel === true ? 'visível' : emenda.arteVisivel === false ? 'oculta' : 'não achada'} · ${emenda.composicao}`
  )
  expect(
    [...medida.problemas, ...emenda.problemas],
    [...medida.problemas, ...emenda.problemas]
      .map((linha) => `${browserName} ${largura} px: ${linha}`)
      .join('\n')
  ).toEqual([])
  expect(emenda.composicao, 'a composição precisa ter sido medida').not.toBe('não medida')
  expect(medida.alvos).toBeGreaterThan(0)
  expect(medida.regrasDoAxe).toBeGreaterThan(0)
})

/*
 * O controle do detector no motor do iPhone: "0 violações" só vale se o mesmo
 * detector, no mesmo motor, acusa uma violação de verdade. O teste põe no
 * documento um script sem nonce e um style que não é o do hash liberado: os
 * dois têm de ser barrados e registrados.
 */
test('no motor do iPhone, o detector acusa o script sem nonce e o estilo fora do hash', async ({
  page,
  browserName,
}, informacoes) => {
  const detector = await instalarDetector(page)
  const alvo = `${ORIGEM_PUBLICADO}/sobre`
  await page.route(alvo, async (rota) => {
    const resposta = await rota.fetch()
    const corpo = (await resposta.text()).replace(
      '</body>',
      '<p id="qa-estilo" style="color:red">x</p><script>window.__scriptInjetado = true</script></body>'
    )
    await rota.fulfill({ response: resposta, body: corpo })
  })
  await page.goto(alvo, { waitUntil: 'networkidle' })
  const rodou = await page.evaluate(
    () => (window as unknown as { __scriptInjetado?: boolean }).__scriptInjetado === true
  )
  const cor = await page.locator('#qa-estilo').evaluate((p) => window.getComputedStyle(p).color)
  const { eventos, console: doConsole } = await detector.ler()
  const deScript = eventos.filter((linha) => linha.startsWith('script-src'))
  const deEstilo = eventos.filter((linha) => linha.startsWith('style-src'))
  console.log(
    `[${informacoes.project.name}] motor ${browserName} · controle: script rodou ${rodou ? 'sim' : 'não'}` +
      ` · cor do style injetado ${cor} · violações registradas: ${eventos.length}` +
      ` (script ${deScript.length}, estilo ${deEstilo.length}) · no console: ${doConsole.length}\n  ${eventos.join('\n  ')}`
  )
  expect(rodou, 'o script sem nonce rodou').toBe(false)
  expect(cor, 'o style="color:red" injetado foi aplicado').not.toBe('rgb(255, 0, 0)')
  expect(deScript.length, 'o detector não registrou o script').toBeGreaterThanOrEqual(1)
  expect(deEstilo.length, 'o detector não registrou o estilo').toBeGreaterThanOrEqual(1)
})

/*
 * /qualquer.png no motor do iPhone (terceira rodada; Q10 (b) e Q12 (a) do
 * gestor, 16/12/2026): as mesmas medições do fora-do-interruptor.spec.ts.
 * Nos dois modos, nenhuma recusa de estilo e, de script, só a do framework
 * embutido; não publicado, a 404 do Next centralizada pelos cinco hashes e
 * com o corpo atual (h1, h2, sem moldura, primeiro <title>).
 */
test('no motor do iPhone, /qualquer.png: recusas só do script embutido, e a 404 não publicada centralizada com o corpo atual', async ({
  page,
  browserName,
}, informacoes) => {
  const largura = page.viewportSize()?.width ?? 0
  const detector = await prepararDetector(page)
  const falhas: string[] = []
  const linhas: string[] = []
  for (const [modo, origem] of [
    ['publicado', ORIGEM_PUBLICADO],
    ['não publicado', ORIGEM_NAO_PUBLICADO],
  ] as const) {
    const onde = `${browserName} ${largura} px, ${modo} ${ENDERECO_FORA_DO_INTERRUPTOR}`
    const r = await medirRecusas(page, detector, `${origem}${ENDERECO_FORA_DO_INTERRUPTOR}`, onde)
    falhas.push(...r.problemas)
    linhas.push(
      `${modo}: recusas de script ${r.script} (scripts embutidos ${r.scriptsEmbutidos})` +
        ` · de estilo ${r.estilo} · de outra diretiva ${r.outras} · eventos ${r.eventos}, console ${r.console}`
    )
  }
  const url = `${ORIGEM_NAO_PUBLICADO}${ENDERECO_FORA_DO_INTERRUPTOR}`
  await page.goto(url, { waitUntil: 'networkidle' })
  const m = await medirNaoPublicada(page, url, `${browserName} ${largura} px, não publicado`)
  falhas.push(...m.problemas)
  console.log(
    `[${informacoes.project.name}] motor ${browserName}\n  ${linhas.join('\n  ')}` +
      `\n  não publicado: estilos da 404 do Next aplicados ${m.estilos} de 5 · ${m.centro} · <title>: ${m.titulos}`
  )
  expect(falhas, `/qualquer.png no motor do iPhone:\n${falhas.join('\n')}`).toEqual([])
  expect(m.estilos).toBe(5)
})

test('o detector acusa a linha de console sobre script que não é a recusa do embutido (P-rev5)', async ({
  page,
  browserName,
}, informacoes) => {
  const onde = `${browserName} ${page.viewportSize()?.width ?? 0} px, linha plantada`
  const url = `${ORIGEM_PUBLICADO}${ENDERECO_FORA_DO_INTERRUPTOR}`
  const medidas = await medirLinhasPlantadas(page, url, onde)
  for (const { nome, acusa, problemas } of medidas) {
    expect(problemas, `${nome}: esperado um problema só`).toHaveLength(1)
    expect(problemas[0], nome).toContain(acusa)
  }
  console.log(
    `[${informacoes.project.name}] linhas plantadas acusadas: ${medidas.length} de ${LINHAS_PLANTADAS.length}`
  )
  expect(medidas).toHaveLength(LINHAS_PLANTADAS.length)
})

/*
 * O anel de foco do link do aviso no motor do iPhone (preparar-lancamento-2, D1
 * e D2): a mesma medida do Chromium, nas duas faixas que têm o link. O foco vem
 * do focus(), porque aqui o Tab não para em link (ver ModoDoFoco).
 */
for (const endereco of ['/', '/processo-seletivo']) {
  test(`no motor do iPhone, o anel de foco do link do aviso de ${endereco} não cruza letra, com contraste e alvo de 44 px`, async ({
    page,
    browserName,
  }, informacoes) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`${ORIGEM_PUBLICADO}${endereco}`, { waitUntil: 'networkidle' })
    const link = page.getByRole('main').locator('section p > a[target="_blank"]')
    const secao = link.locator('xpath=ancestor::section[1]')
    const { registro, falhas } = await medirAnelDoLink(page, secao, link, 'focus()')
    console.log(
      `[${informacoes.project.name}] motor ${browserName} · anel do link em ${endereco}: ${registro}`
    )
    expect(falhas, `anel do link em ${endereco}, ${browserName}:\n${falhas.join('\n')}`).toEqual([])
  })
}

/*
 * A inicial com a R2 ligada no motor do iPhone (change inicio-com-agenda-e-noticias, tarefa
 * 3.2): os dois blocos com o conteúdo e as colunas da largura, as listas anunciadas como
 * lista (o WebKit tira o papel da lista sem marcador), axe, rolagem, alvos, e a linha do
 * evento aberta pelo toque no iPhone e pelo clique no Safari de computador.
 */
test('no motor do iPhone, a inicial com a R2 ligada: blocos, listas, axe, rolagem, alvos e a inscrição pelo toque', async ({
  page,
  context,
  browserName,
}, informacoes) => {
  const comToque = informacoes.project.use.hasTouch === true
  await context.route('https://exemplo.invalid/**', (rota) =>
    rota.fulfill({ contentType: 'text/html', body: '<title>inscrição</title>' })
  )
  const aberta = await abrirInicial(page, ORIGEM_R2_LIGADA)
  const medida = await medirAcessibilidade(page)
  const falhas = [
    ...aberta.problemas,
    ...(await problemasDaInicial(page, NORMAL, aberta.hoje)),
    ...medida.problemas,
  ]
  const itens = await page.locator('main section:has(article)').getByRole('listitem').count()
  if (itens !== 5) falhas.push(`${itens} itens de lista anunciados, e não 5`)

  const linha = page
    .locator('main article')
    .filter({ has: page.locator('h3 a') })
    .first()
  await linha.scrollIntoViewIfNeeded()
  const caixa = await linha.boundingBox()
  const ponto = [(caixa?.x ?? 0) + 14, (caixa?.y ?? 0) + (caixa?.height ?? 0) - 14] as const
  const nova = page.waitForEvent('popup', { timeout: 10_000 }).catch(() => null)
  if (comToque) await page.touchscreen.tap(...ponto)
  else await page.mouse.click(...ponto)
  const destino = (await nova)?.url() ?? 'nenhuma aba'
  if (destino !== LINK_DA_INSCRICAO) falhas.push(`o canto da linha abriu ${destino}`)
  console.log(
    `[${informacoes.project.name}] motor ${browserName} · inicial com a R2 ligada: itens anunciados ${itens} · ` +
      `violações do axe: ${medida.violacoes} · alvos medidos: ${medida.alvos} · ` +
      `${comToque ? 'toque' : 'clique'} no canto da linha: ${destino}`
  )
  expect(falhas, `inicial com a R2 ligada, ${browserName}:\n${falhas.join('\n')}`).toEqual([])
})

/*
 * O salto da foto no motor do iPhone (change imagem-das-noticias, 4.2). O WebKit não conta o próprio salto: aqui
 * vale só o lugar de cada elemento, antes e depois.
 */
test('no motor do iPhone, a foto da notícia chega ou falha, e nada muda de lugar', async ({
  browser,
  browserName,
}, informacoes) => {
  /* Cada visita num navegador novo: na segunda, o WebKit usaria a cópia da foto, sem a pedir. */
  const visitar = async (endereco: string, destino: DestinoDaFoto, opcoes = {}) => {
    const contexto = await browser.newContext()
    try {
      return await medirOSalto(await contexto.newPage(), endereco, destino, opcoes)
    } finally {
      await contexto.close()
    }
  }
  const faltas: string[] = []
  let caixas = 0
  for (const caminho of ['/noticias', '/'])
    for (const destino of ['chega', 'falha'] as const) {
      const salto = await visitar(ORIGEM_R2_LIGADA + caminho, destino)
      faltas.push(...faltasDoSalto(`${caminho}, a foto ${destino}`, salto))
      caixas += salto.caixas
    }
  const semReserva = await visitar(`${ORIGEM_R2_LIGADA}/noticias`, 'chega', { semReserva: true })
  console.log(
    `[${informacoes.project.name}] motor ${browserName} · salto da foto: visitas 4 · elementos comparados ${caixas} · ` +
      `mudaram ${faltas.length} · sem o lugar guardado, mudaram ${semReserva.mudaram.length} de ${semReserva.caixas}`
  )
  expect(faltas.join('\n')).toBe('')
  expect(semReserva.mudaram.length, 'a régua não vê o salto').toBeGreaterThan(0)
})

test('no motor do iPhone, a notícia sem foto: uma faixa lisa ao lado da foto, sem vão antes da data, e nenhuma em coluna única', ({
  page,
}) => conferirAFaixa(page, ORIGEM_R2_LIGADA))
