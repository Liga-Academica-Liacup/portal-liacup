import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { ORIGEM_NAO_PUBLICADO, ORIGEM_PUBLICADO } from '../../playwright.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { TAGS_DO_AXE, esperarAnimacoes, primeiraLinha } from './apoio'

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
