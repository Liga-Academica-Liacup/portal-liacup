import { expect, test } from '@playwright/test'
import { LARGURAS, ORIGEM_NAO_PUBLICADO, ORIGEM_PUBLICADO } from '../../playwright.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { esperarAnimacoes, primeiraLinha } from './apoio'
import { esperarAssentar, FOLGA, medir, type Medida } from './refluxo'

/*
 * 320 PX E ZOOM DE 200% (homologacao-r1, design.md D5; spec fundacao-e-ci,
 * "Toda página se reorganiza em 320 px e com o zoom de 200%").
 *
 * Duas janelas, fixadas em cada teste: 320 × 900 (WCAG 1.4.10, reflow) e
 * 640 × 450, que é 1280 × 900 com o zoom do navegador em 200% (WCAG 1.4.4).
 * Nenhuma largura entra no playwright.config.ts, e o RP-05 não muda. Roda num
 * só projeto do Chromium, o da primeira largura, e é pulado nos outros com o
 * motivo, para não medir sete vezes a mesma coisa.
 *
 * Páginas: as da lista única, com o site publicado, e a raiz com o site não
 * publicado. Estados: menu fechado nas 7 páginas e menu aberto nas 6 da lista
 * (a raiz não publicada não tem botão); se faltar o botão numa das 6, o teste
 * reprova. Com o menu aberto, mede-se só dentro dele, que cobre a página por
 * desenho.
 *
 * Três medidas, cada uma com contador:
 * - rolagem horizontal: scrollWidth do documento maior que clientWidth;
 * - texto cortado: texto folha visível com um ancestral (ou ele mesmo) que
 *   esconde o excesso (overflow hidden ou clip, reticências, limite de linhas)
 *   e transborda no eixo que esconde, com o texto passando da caixa desse
 *   ancestral; e texto cuja caixa sai da janela, à esquerda ou à direita;
 * - sobreposição: pares de textos folha visíveis, um sem conter o outro, cujas
 *   caixas de linha (as do texto, e não as do elemento) se cruzam mais de 1 px
 *   nos dois eixos.
 * O que fica de fora, contado e impresso: texto só para leitor de tela (caixa
 * de até 1 × 1 px ou recortada), texto dentro de aria-hidden, e elemento que
 * não é exibido (display none, visibility hidden, ou dentro de um <details>
 * fechado ou do menu fechado).
 */

const PROJETO_DO_REFLOW = `largura-${LARGURAS[0]}`
const BOTAO_DE_MENU = 'Abrir menu de navegação'
const RAIZ_NAO_PUBLICADA = 'raiz não publicada'
const DESTINO = 'lancamento-r1'

const JANELAS = [
  { nome: '320 × 900', width: 320, height: 900, criterio: 'WCAG 1.4.10, reflow' },
  {
    nome: '640 × 450',
    width: 640,
    height: 450,
    criterio: '1280 × 900 com o zoom em 200%, WCAG 1.4.4',
  },
] as const

type Janela = (typeof JANELAS)[number]
type EstadoDoMenu = 'menu fechado' | 'menu aberto'

/*
 * EXCEÇÃO NOMINAL (D5, Q3 (a) com a exceção do Gabriel, 10/12/2026).
 *
 * Só rolagem horizontal ou sobreposição que NÃO impeça ler nem usar a página.
 * Texto cortado nunca entra: ele reprova sempre, e para a tarefa como defeito
 * que impede ler (o tipo não aceita a medida, e o teste confere de novo). Na
 * dúvida se um defeito impede ler ou usar, ele vai ao Gabriel como Qn e não
 * entra aqui. Cada item vale para um elemento só, numa página, numa janela e
 * num estado do menu; qualquer outro defeito, inclusive na mesma página,
 * reprova.
 */
type ExcecaoDoReflow = {
  /* O endereço da lista, ou RAIZ_NAO_PUBLICADA. */
  pagina: string
  janela: Janela['nome']
  estado: EstadoDoMenu
  medida: 'rolagem' | 'sobreposição'
  /* Na rolagem, o elemento que passa da janela; na sobreposição, o par "a + b". */
  seletor: string
  destino: typeof DESTINO
  /* Por que não impede ler nem usar a página. */
  motivo: string
}

const EXCECOES: readonly ExcecaoDoReflow[] = []

type PaginaMedida = { nome: string; url: string }

const PAGINAS: readonly PaginaMedida[] = [
  ...PAGINAS_PUBLICAS.map(({ endereco }) => ({
    nome: endereco,
    url: `${ORIGEM_PUBLICADO}${endereco}`,
  })),
  { nome: RAIZ_NAO_PUBLICADA, url: `${ORIGEM_NAO_PUBLICADO}/` },
]

for (const janela of JANELAS) {
  test(`em ${janela.nome} (${janela.criterio}): nenhuma rolagem horizontal, nenhum texto cortado e nenhuma sobreposição, com o menu fechado e aberto`, async ({
    page,
  }, informacoes) => {
    const projeto = informacoes.project.name
    const motivoDoPulo = `as duas janelas do reflow são medidas no projeto ${PROJETO_DO_REFLOW}`
    if (projeto !== PROJETO_DO_REFLOW)
      console.log(`[${projeto}] reflow em ${janela.nome}: pulado, porque ${motivoDoPulo}`)
    test.skip(projeto !== PROJETO_DO_REFLOW, motivoDoPulo)

    /* A regra que o tipo já garante, conferida de novo: texto cortado nunca é exceção. */
    const excecoesDeCorte = EXCECOES.filter((e) => (e.medida as string) === 'texto cortado')
    expect(excecoesDeCorte, 'texto cortado nunca entra na lista de exceção').toEqual([])

    await page.setViewportSize({ width: janela.width, height: janela.height })
    const rotulo = `[${projeto}] ${janela.nome}`

    const falhas: string[] = []
    const excecoesAplicadas: string[] = []
    const rolagens: string[] = []
    const estados: string[] = []
    const escondemSemCortar: string[] = []
    /* As páginas em que o menu aberto foi medido: sem isso, um rótulo trocado some com as medidas em silêncio. */
    const comMenuAberto: string[] = []
    let paginasMedidas = 0
    let estadosMedidos = 0
    let textos = 0
    let pares = 0
    const deFora = { soParaLeitorDeTela: 0, ariaHidden: 0, naoExibido: 0 }
    const defeitos = { rolagem: 0, corte: 0, sobreposicao: 0 }

    function registrar(pagina: string, estado: EstadoDoMenu, medida: Medida): void {
      const onde = `${rotulo}, ${pagina}, ${estado}`
      const excecao = (tipo: ExcecaoDoReflow['medida'], seletor: string) =>
        EXCECOES.find(
          (e) =>
            e.pagina === pagina &&
            e.janela === janela.nome &&
            e.estado === estado &&
            e.medida === tipo &&
            e.seletor === seletor
        )
      estadosMedidos += 1
      textos += medida.textos
      pares += medida.pares
      deFora.soParaLeitorDeTela += medida.deFora.soParaLeitorDeTela
      deFora.ariaHidden += medida.deFora.ariaHidden
      deFora.naoExibido += medida.deFora.naoExibido
      const doEscopo = medida.rolagemDoEscopo
      rolagens.push(
        `${pagina} (${estado}) ${medida.scrollWidth}/${medida.clientWidth}` +
          (doEscopo ? `, no menu ${doEscopo.scrollWidth}/${doEscopo.clientWidth}` : '')
      )
      if (doEscopo && doEscopo.scrollWidth > doEscopo.clientWidth + FOLGA) {
        if (excecao('rolagem', doEscopo.seletor)) {
          excecoesAplicadas.push(
            `${onde}: rolagem dentro de ${doEscopo.seletor} · destino ${DESTINO}`
          )
        } else {
          defeitos.rolagem += 1
          falhas.push(
            `${onde}: rolagem horizontal dentro de ${doEscopo.seletor}, scrollWidth` +
              ` ${doEscopo.scrollWidth} maior que clientWidth ${doEscopo.clientWidth}`
          )
        }
      }
      escondemSemCortar.push(...medida.escondemSemCortar.map((s) => `${pagina} (${estado}) ${s}`))

      if (medida.scrollWidth > medida.clientWidth) {
        const naoExcetuados = medida.passamDaJanela.filter((s) => !excecao('rolagem', s))
        if (medida.passamDaJanela.length > 0 && naoExcetuados.length === 0) {
          excecoesAplicadas.push(
            ...medida.passamDaJanela.map((s) => `${onde}: rolagem por ${s} · destino ${DESTINO}`)
          )
        } else {
          defeitos.rolagem += 1
          falhas.push(
            `${onde}: rolagem horizontal, scrollWidth ${medida.scrollWidth} maior que clientWidth` +
              ` ${medida.clientWidth}; passam da janela: ${naoExcetuados.join(' | ') || 'nenhum elemento achado'}`
          )
        }
      }
      for (const corte of medida.cortes) {
        defeitos.corte += 1
        falhas.push(`${onde}: texto cortado: ${corte}`)
      }
      for (const { par, descricao } of medida.sobreposicoes) {
        if (excecao('sobreposição', par)) {
          excecoesAplicadas.push(`${onde}: sobreposição ${descricao} · destino ${DESTINO}`)
          continue
        }
        defeitos.sobreposicao += 1
        falhas.push(`${onde}: sobreposição: ${descricao}`)
      }
    }

    for (const pagina of PAGINAS) {
      try {
        const resposta = await page.goto(pagina.url, { waitUntil: 'networkidle' })
        if (resposta?.status() !== 200) {
          falhas.push(`${rotulo}, ${pagina.nome}: respondeu ${resposta?.status()}, e não 200`)
          continue
        }
        await esperarAssentar(page)
        registrar(pagina.nome, 'menu fechado', await medir(page, 'body'))
        const comMenu: string[] = ['fechado']

        const botao = page.getByRole('button', { name: BOTAO_DE_MENU })
        if (await botao.isVisible()) {
          await botao.click()
          await expect(page.locator('dialog[open]')).toBeVisible()
          await esperarAnimacoes(page, 'dialog[open]')
          registrar(pagina.nome, 'menu aberto', await medir(page, 'dialog[open]'))
          comMenu.push('aberto')
          comMenuAberto.push(pagina.nome)
          await page.keyboard.press('Escape')
          await expect(page.locator('dialog[open]')).toHaveCount(0)
        } else {
          comMenu.push('aberto: sem botão de menu')
        }
        estados.push(`${pagina.nome} (${comMenu.join(', ')})`)
        paginasMedidas += 1
      } catch (erro) {
        falhas.push(`${rotulo}, ${pagina.nome}: ${primeiraLinha(erro)}`)
      }
    }

    const listaDeExcecoes =
      EXCECOES.length === 0
        ? 'nenhuma'
        : EXCECOES.map(
            (e) =>
              `${e.pagina} · ${e.janela} · ${e.estado} · ${e.medida} · ${e.seletor} · destino ${e.destino}`
          ).join(' | ')
    const faltouMenuAberto = PAGINAS_PUBLICAS.map(({ endereco }) => endereco).filter(
      (endereco) => !comMenuAberto.includes(endereco)
    )
    console.log(
      `${rotulo} páginas medidas: ${paginasMedidas} de ${PAGINAS.length}` +
        ` (${PAGINAS_PUBLICAS.length} da lista, publicadas, e a raiz não publicada)\n` +
        `${rotulo} estados do menu medidos: ${estadosMedidos} · ${estados.join(' · ')}\n` +
        `${rotulo} menu aberto medido em ${comMenuAberto.length} de ${PAGINAS_PUBLICAS.length} páginas da lista` +
        ` (a raiz não publicada não tem botão) · faltaram: ${faltouMenuAberto.join(', ') || 'nenhuma'}\n` +
        `${rotulo} textos medidos: ${textos} · pares de textos comparados: ${pares}\n` +
        `${rotulo} deixados de fora: só para leitor de tela ${deFora.soParaLeitorDeTela}` +
        ` · dentro de aria-hidden ${deFora.ariaHidden}` +
        ` · não exibidos (display none, visibility hidden, <details> ou menu fechado) ${deFora.naoExibido}\n` +
        `${rotulo} rolagem horizontal (scrollWidth/clientWidth): ${rolagens.join(' · ')}\n` +
        `${rotulo} ancestrais que escondem o excesso e transbordam sem o texto passar da caixa` +
        ` (não é corte): ${escondemSemCortar.length}` +
        (escondemSemCortar.length > 0 ? ` · ${escondemSemCortar.join(' · ')}` : '') +
        '\n' +
        `${rotulo} defeitos: ${defeitos.rolagem + defeitos.corte + defeitos.sobreposicao}` +
        ` (rolagem ${defeitos.rolagem} · texto cortado ${defeitos.corte} · sobreposição ${defeitos.sobreposicao})\n` +
        `${rotulo} exceções registradas: ${listaDeExcecoes} · aplicadas nesta execução: ${excecoesAplicadas.length}` +
        (excecoesAplicadas.length > 0 ? `\n  ${excecoesAplicadas.join('\n  ')}` : '')
    )
    expect(falhas, `defeitos de reflow em ${janela.nome}:\n${falhas.join('\n')}`).toEqual([])
    expect(paginasMedidas).toBe(PAGINAS.length)
    expect(
      comMenuAberto.length,
      `em ${janela.nome}, o menu aberto precisa ter sido medido nas ${PAGINAS_PUBLICAS.length}` +
        ` páginas da lista (a raiz não publicada não tem botão); medido em: ` +
        `${comMenuAberto.join(', ') || 'nenhuma'}; faltaram: ${faltouMenuAberto.join(', ') || 'nenhuma'}`
    ).toBe(PAGINAS_PUBLICAS.length)
    expect(textos, 'o teste precisa ter medido algum texto').toBeGreaterThan(0)
    expect(pares, 'o teste precisa ter comparado algum par').toBeGreaterThan(0)
  })
}
