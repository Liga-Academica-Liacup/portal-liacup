import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { TAGS_DO_AXE } from './apoio'
import {
  DOC,
  PROTOTIPO_DE_EXEMPLO,
  ROTULOS,
  compararTrechos,
  iniciaisPelaRegraDoD6,
  lerPagina,
  medirContrasteDeTextos,
  medirIniciais,
  sobraDoTexto,
  textoVisivelDaPagina,
} from './sobre-e-equipe'
import type { Trecho } from './sobre-e-equipe'

/*
 * A PÁGINA SOBRE PUBLICADA (pagina-sobre-e-equipe, design.md D4, D6 e D9,
 * item 1; spec pagina-sobre). Roda com o site publicado (a 3000, `baseURL`),
 * em cada uma das sete larguras.
 *
 * O texto NÃO está escrito aqui: vem do docs/conteudo-institucional.md (§2.1
 * a §2.7 e §4.1) e os rótulos da REFERENCIA-VISUAL.md §7, lidos pelo
 * sobre-e-equipe.ts. Desde a respostas-da-liga (Q5 (a), 07/12/2026), a faixa
 * do topo tem o sobretítulo da §7, o título e a frase do §2.7, e a
 * apresentação do §2.1 é o primeiro parágrafo de "Como a Liga começou". A nota de fonte do fim do §2.4, "(Estatuto, Art. 2º)",
 * fica fora da página e da comparação (Q10 (a)). Se uma palavra da página
 * diferir do documento, o spec fica vermelho com o trecho, o esperado e o
 * recebido.
 *
 * Cada medida diz quanto mediu (RP-12).
 */

const ENDERECO = '/sobre'

/*
 * O que a spec pagina-sobre manda não aparecer ("Nada pendente nem de
 * demonstração"). São marcas do protótipo, e não texto da liga. Os cinco
 * objetivos de exemplo são lidos do protótipo. O título e a frase da faixa do
 * protótipo saíram desta lista em 07/12/2026: são texto do §2.7.
 */
const PROIBIDOS_DA_SPEC = [
  'Pendente',
  '(pendente)',
  'Foto',
  'Foto de uma atividade da Liga',
  'Texto da história da Liga a ser escrito pela diretoria',
  'painel administrativo',
]

async function abrirPagina(page: Page) {
  await page.goto(ENDERECO)
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  await page.mouse.move(0, 0)
}

const numeroDoItem = (indice: number) => String(indice + 1).padStart(2, '0')

/* ------------------------------------------------------------------------ */
/* 1. O texto                                                                */
/* ------------------------------------------------------------------------ */

test('o texto da página é o do conteudo-institucional.md, sem a nota de fonte do §2.4, e nada a mais', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const lido = await lerPagina(page)
  const [historia, objetivos, docentes] = lido.blocos

  /* A história: os parágrafos do §2.1 e, depois, os do §2.2 (Q5 (a)). */
  const paragrafosDaHistoria = [...DOC.apresentacao.paragrafos, ...DOC.historia.paragrafos]
  const recebidosDaHistoria = historia?.paragrafos ?? []
  const trechos: Trecho[] = [
    {
      nome: '§2.7, título principal (h1)',
      esperado: DOC.faixaDoSobre.titulo,
      recebido: lido.titulosPrincipais.join(' | '),
    },
    {
      nome: '§2.7, frase logo abaixo do título',
      esperado: DOC.faixaDoSobre.frase,
      recebido: lido.paragrafosDaFaixa.join(' | '),
    },
    ...paragrafosDaHistoria.map((paragrafo, indice) => ({
      nome:
        indice < DOC.apresentacao.paragrafos.length
          ? `§2.1, apresentação, parágrafo ${indice + 1} de "Como a Liga começou"`
          : `§2.2, história, parágrafo ${indice + 1} de "Como a Liga começou"`,
      esperado: paragrafo,
      recebido: recebidosDaHistoria[indice] ?? '(ausente)',
    })),
    ...DOC.itens.flatMap((item, indice) => [
      {
        nome: `§${item.numero}, nome do item ${numeroDoItem(indice)}`,
        esperado: item.nome,
        recebido: objetivos?.itens[indice]?.titulo ?? '(ausente)',
      },
      ...item.paragrafos.map((paragrafo, indiceDoParagrafo) => ({
        nome: `§${item.numero}, parágrafo ${indiceDoParagrafo + 1}`,
        esperado: paragrafo,
        recebido: objetivos?.itens[indice]?.paragrafos[indiceDoParagrafo] ?? '(ausente)',
      })),
    ]),
    ...DOC.docentes.flatMap((docente, indice) => [
      {
        nome: `§4.1, docente ${indice + 1}, nome`,
        esperado: docente.nome,
        recebido: docentes?.itens[indice]?.titulo ?? '(ausente)',
      },
      {
        nome: `§4.1, docente ${indice + 1}, cargo e formação`,
        esperado: `${docente.cargo} | ${docente.formacao}`,
        recebido: docentes?.itens[indice]?.paragrafos.join(' | ') ?? '(ausente)',
      },
    ]),
  ]
  /* Rótulos de interface: REFERENCIA-VISUAL.md §7 (Q4 (a) e Q5 (a)). */
  const rotulos: Trecho[] = [
    {
      nome: 'sobretítulo da faixa',
      esperado: ROTULOS.sobre.sobretitulo,
      recebido: lido.sobretituloDaFaixa,
    },
    ...ROTULOS.sobre.blocos.flatMap((bloco, indice) => [
      {
        nome: `bloco ${indice + 1}, título`,
        esperado: bloco.titulo,
        recebido: lido.blocos[indice]?.titulo ?? '(ausente)',
      },
      {
        nome: `bloco ${indice + 1}, sobretítulo`,
        esperado: bloco.sobretitulo,
        recebido: lido.blocos[indice]?.sobretitulo ?? '(ausente)',
      },
    ]),
  ]
  /* O número de cada item é decorativo, e o par de iniciais sai do nome pela regra do D6. */
  const numeros = DOC.itens.map((_, indice) => numeroDoItem(indice))
  const iniciais = DOC.docentes.map((docente) => iniciaisPelaRegraDoD6(docente.nome))
  const decorativos: Trecho[] = [
    ...numeros.map((numero, indice) => ({
      nome: `número do item ${numero}, fora do leitor de tela`,
      esperado: numero,
      recebido: objetivos?.itens[indice]?.decorativos.join(' | ') ?? '(ausente)',
    })),
    ...iniciais.map((par, indice) => ({
      nome: `iniciais do docente ${indice + 1}, fora do leitor de tela`,
      esperado: par,
      recebido: docentes?.itens[indice]?.decorativos.join(' | ') ?? '(ausente)',
    })),
  ]

  const falhas = compararTrechos([...trechos, ...rotulos, ...decorativos])
  /* O lugar da apresentação, dito com essas palavras (design.md da respostas-da-liga, D8, item 2). */
  const apresentacao = DOC.apresentacao.paragrafos[0] ?? ''
  if (recebidosDaHistoria[0] !== apresentacao)
    falhas.push(
      `a apresentação do §2.1 não é o primeiro parágrafo da história ("${historia?.titulo ?? '(ausente)'}"):` +
        ` o primeiro é "${(recebidosDaHistoria[0] ?? '(nenhum)').slice(0, 80)}"`
    )
  if (lido.paragrafosDaFaixa.includes(apresentacao))
    falhas.push('a apresentação do §2.1 está na faixa do topo, e não na história')
  if (recebidosDaHistoria.length !== paragrafosDaHistoria.length)
    falhas.push(
      `a história tem ${recebidosDaHistoria.length} parágrafos, e o §2.1 e o §2.2 somam ${paragrafosDaHistoria.length}`
    )
  if (lido.titulosPrincipais.length !== 1)
    falhas.push(
      `a página tem ${lido.titulosPrincipais.length} títulos de nível 1: ${lido.titulosPrincipais.join(' | ')}`
    )
  if (lido.blocos.length !== ROTULOS.sobre.blocos.length)
    falhas.push(
      `a página tem ${lido.blocos.length} blocos com h2, e não ${ROTULOS.sobre.blocos.length}`
    )
  if (objetivos?.tipoDaLista !== 'ol')
    falhas.push(
      `os itens do que a Liga se propõe a fazer estão em <${objetivos?.tipoDaLista}>, e não numa lista ordenada <ol>`
    )
  if ((objetivos?.itens.length ?? 0) !== DOC.itens.length)
    falhas.push(
      `a página tem ${objetivos?.itens.length ?? 0} itens, e o documento ${DOC.itens.length}`
    )
  if ((docentes?.itens.length ?? 0) !== DOC.docentes.length)
    falhas.push(
      `a página tem ${docentes?.itens.length ?? 0} docentes, e o documento ${DOC.docentes.length}`
    )
  if ((historia?.itens.length ?? 0) !== 0)
    falhas.push(`o bloco da história tem ${historia?.itens.length} itens de lista, e não 0`)

  /* Nada a mais: sem os trechos, os rótulos, os números e as iniciais, não sobra texto no <main>. */
  const sobra = sobraDoTexto(lido.textoDoConteudo, [
    ...trechos.flatMap((trecho) => trecho.esperado.split(' | ')),
    ...rotulos.map((trecho) => trecho.esperado),
    ...numeros,
    ...iniciais,
  ])
  if (sobra !== '')
    falhas.push(
      `texto no conteúdo que não está no documento nem nos rótulos: "${sobra.slice(0, 200)}"`
    )

  const projeto = informacoes.project.name
  const paragrafosPorSecao = [DOC.apresentacao, DOC.historia, ...DOC.itens]
    .map((secao) => `§${secao.numero} ${secao.paragrafos.length}`)
    .join(' · ')
  const notas = [DOC.apresentacao, DOC.historia, ...DOC.itens].flatMap((secao) =>
    secao.notas.map((nota) => `${nota} do §${secao.numero}`)
  )
  const divergentes = (prefixo: string) =>
    trechos.filter(
      (trecho) => trecho.nome.startsWith(prefixo) && trecho.recebido !== trecho.esperado
    ).length
  console.log(
    `[${projeto}] trechos do Sobre conferidos com a §2.7: título principal "${DOC.faixaDoSobre.titulo}"` +
      ` (h1 na página: ${lido.titulosPrincipais.length}) · frase de ${DOC.faixaDoSobre.frase.split(' ').length} palavras` +
      ` · sobretítulo da §7 "${ROTULOS.sobre.sobretitulo}" · com divergência: ${divergentes('§2.7')}` +
      ` · apresentação do §2.1 como 1º parágrafo da história: ${recebidosDaHistoria[0] === apresentacao ? 'sim' : 'não'}\n` +
      `[${projeto}] trechos do conteudo-institucional.md conferidos: ${trechos.length}` +
      ` (§2.7 2 · §2.1 1 · §2.2 1 · §2.3 a §2.6 ${DOC.itens.reduce((soma, item) => soma + 1 + item.paragrafos.length, 0)} · §4.1 ${DOC.docentes.length * 2})` +
      ` · rótulos de interface conferidos: ${rotulos.length} · decorativos conferidos: ${decorativos.length}` +
      ` · com divergência: ${falhas.filter((falha) => falha.startsWith('trecho')).length}\n` +
      `[${projeto}] parágrafos lidos por seção: ${paragrafosPorSecao} · §2.7 itens ${DOC.faixaDoSobre.itens}` +
      ` · itens: ${DOC.itens.length} · parágrafos dos itens: ${DOC.itens.reduce((soma, item) => soma + item.paragrafos.length, 0)}\n` +
      `[${projeto}] notas de fonte tiradas da comparação: ${notas.length} (${notas.join(', ') || 'nenhuma'})` +
      ` · texto fora do documento: ${sobra.length} caracteres\n` +
      DOC.docentes
        .map(
          (docente, indice) =>
            `[${projeto}] docente ${indice + 1} do §4.1: nome "${docente.nome}" · cargo "${docente.cargo}" · formação "${docente.formacao}"`
        )
        .join('\n')
  )
  expect(falhas, `a página diverge do documento:\n${falhas.join('\n')}`).toEqual([])
})

test('a página não traz nota de fonte, marcador de pendente nem o que o protótipo tinha de exemplo', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const texto = await textoVisivelDaPagina(page)
  const notas = [DOC.apresentacao, DOC.historia, ...DOC.itens].flatMap((secao) => secao.notas)
  const procurados = [
    ...PROIBIDOS_DA_SPEC,
    ...PROTOTIPO_DE_EXEMPLO.objetivos,
    ...notas,
    /* Q10 (a): nenhuma nota de fonte, nem outra que não a do §2.4. */
    'Estatuto',
  ]
  const achados = procurados.filter((termo) => texto.includes(termo))
  /* "Kerolyn Ramos" só pode aparecer seguido de "Garcia" (spec pagina-sobre). */
  const kerolynSemGarcia = (texto.match(/Kerolyn Ramos(?! Garcia)/g) ?? []).length
  console.log(
    `[${informacoes.project.name}] termos proibidos procurados: ${procurados.length}` +
      ` (${PROIBIDOS_DA_SPEC.length} da spec` +
      ` · ${PROTOTIPO_DE_EXEMPLO.objetivos.length} objetivos de exemplo do protótipo` +
      ` · ${notas.length + 1} de nota de fonte) · achados: ${achados.length}` +
      ` · "Kerolyn Ramos" sem "Garcia": ${kerolynSemGarcia} · caracteres lidos: ${texto.length}`
  )
  expect(texto.length, 'o teste precisa ter lido texto').toBeGreaterThan(0)
  expect(achados, `a página mostra: ${achados.join(' | ')}`).toEqual([])
  expect(kerolynSemGarcia, 'o nome da docente aparece como "Kerolyn Ramos" sozinho').toBe(0)
})

/* ------------------------------------------------------------------------ */
/* 2. As iniciais e o que é decorativo                                       */
/* ------------------------------------------------------------------------ */

test('as iniciais dos docentes aparecem, ficam fora da árvore de acessibilidade e têm contraste medido; nenhuma imagem de pessoa', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const esperadas = DOC.docentes.map((docente) => iniciaisPelaRegraDoD6(docente.nome))
  const medida = await medirIniciais(page, esperadas)
  const { imagens } = await lerPagina(page)
  const projeto = informacoes.project.name
  console.log(
    `[${projeto}] iniciais: ${medida.foraDaArvoreNoDom.join(', ')} (fora da árvore de acessibilidade)` +
      ` · calculadas pela regra do D6 a partir de ${DOC.docentes.length} nomes do §4.1: ${esperadas.join(', ')}` +
      ` · visíveis: ${medida.visiveis.join(', ') || 'nenhuma'}` +
      ` · na árvore de acessibilidade: ${medida.naArvore.length}` +
      ` · imagens no conteúdo: ${imagens}\n` +
      medida.contrastes.map((linha) => `[${projeto}] contraste das iniciais ${linha}`).join('\n')
  )
  expect(
    medida.falhas,
    `iniciais com defeito em ${ENDERECO}:\n${medida.falhas.join('\n')}`
  ).toEqual([])
  expect(medida.contrastes).toHaveLength(esperadas.length)
  expect(imagens, 'imagem no conteúdo, e a liga não mandou foto').toBe(0)
})

test('o quadro da história e as borboletas são decorativos e não ficam por cima de texto; o quadro fica ao lado no desktop e abaixo no celular', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const largura = page.viewportSize()?.width ?? 0
  const medida = await page.getByRole('main').evaluate((main) => {
    const desenhos = Array.from(main.querySelectorAll('svg'))
    const visiveis = desenhos.filter((desenho) =>
      desenho.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
    )
    const historia = main.querySelectorAll('h2')[0]?.closest('section')
    const quadro = Array.from(
      historia?.querySelectorAll<HTMLElement>('[aria-hidden="true"]') ?? []
    ).find((elemento) => elemento.tagName === 'DIV')
    /*
     * Todos os parágrafos da história (o §2.1 e o §2.2), e não só o primeiro:
     * o cenário diz "ao lado dos dois parágrafos, no desktop, e abaixo deles,
     * no celular". A caixa que junta os dois pega o quadro entre eles.
     */
    const paragrafosDaHistoria = Array.from(historia?.querySelectorAll('h2 ~ p') ?? [])
    const caixasDosParagrafos = paragrafosDaHistoria.map((paragrafo) =>
      paragrafo.getBoundingClientRect()
    )
    const linhas: { texto: string; caixa: DOMRect }[] = []
    const percurso = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
    for (let noDeTexto = percurso.nextNode(); noDeTexto; noDeTexto = percurso.nextNode()) {
      const conteudo = noDeTexto.textContent?.trim() ?? ''
      if (!conteudo || !noDeTexto.parentElement?.checkVisibility()) continue
      if (noDeTexto.parentElement.closest('[aria-hidden="true"]')) continue
      const faixa = document.createRange()
      faixa.selectNodeContents(noDeTexto)
      for (const caixa of Array.from(faixa.getClientRects())) {
        if (caixa.width > 0 && caixa.height > 0)
          linhas.push({ texto: conteudo.slice(0, 30), caixa })
      }
    }
    const sobreposicoes: string[] = []
    let comparacoes = 0
    const caixas = [
      ...visiveis.map((desenho) => ({
        nome: `borboleta ${String(desenho.getAttribute('class'))}`,
        caixa: desenho.getBoundingClientRect(),
      })),
      ...(quadro ? [{ nome: 'quadro da história', caixa: quadro.getBoundingClientRect() }] : []),
    ]
    for (const { nome, caixa } of caixas) {
      for (const linha of linhas) {
        comparacoes += 1
        const sobreposicaoNaLargura =
          Math.min(caixa.right, linha.caixa.right) - Math.max(caixa.left, linha.caixa.left)
        const sobreposicaoNaAltura =
          Math.min(caixa.bottom, linha.caixa.bottom) - Math.max(caixa.top, linha.caixa.top)
        if (sobreposicaoNaLargura > 0.5 && sobreposicaoNaAltura > 0.5)
          sobreposicoes.push(`${nome} sobre "${linha.texto}"`)
      }
    }
    const caixaDoQuadro = quadro?.getBoundingClientRect()
    const caixaDoTexto =
      caixasDosParagrafos.length > 0
        ? {
            left: Math.min(...caixasDosParagrafos.map((caixa) => caixa.left)),
            right: Math.max(...caixasDosParagrafos.map((caixa) => caixa.right)),
            top: Math.min(...caixasDosParagrafos.map((caixa) => caixa.top)),
            bottom: Math.max(...caixasDosParagrafos.map((caixa) => caixa.bottom)),
          }
        : undefined
    return {
      paragrafosMedidos: paragrafosDaHistoria.length,
      desenhos: desenhos.length,
      foraDoLeitor: desenhos.filter((desenho) => desenho.closest('[aria-hidden="true"]')).length,
      quadro: quadro
        ? {
            texto: (quadro.textContent ?? '').trim(),
            borboletas: quadro.querySelectorAll('svg').length,
            focaveis: quadro.querySelectorAll('a[href], button, [tabindex]').length,
          }
        : null,
      posicao:
        caixaDoQuadro && caixaDoTexto
          ? {
              aoLado:
                caixaDoQuadro.left >= caixaDoTexto.right - 1 &&
                caixaDoQuadro.top < caixaDoTexto.bottom,
              abaixo: caixaDoQuadro.top >= caixaDoTexto.bottom - 1,
              texto: `${paragrafosDaHistoria.length} parágrafos x ${Math.round(caixaDoTexto.left)}-${Math.round(caixaDoTexto.right)} y ${Math.round(caixaDoTexto.top)}-${Math.round(caixaDoTexto.bottom)}`,
              quadro: `quadro x ${Math.round(caixaDoQuadro.left)}-${Math.round(caixaDoQuadro.right)} y ${Math.round(caixaDoQuadro.top)}-${Math.round(caixaDoQuadro.bottom)}`,
            }
          : null,
      linhas: linhas.length,
      caixas: caixas.length,
      comparacoes,
      sobreposicoes,
    }
  })

  const falhas: string[] = [...medida.sobreposicoes]
  if (medida.desenhos === 0) falhas.push('nenhuma borboleta na página')
  if (medida.foraDoLeitor !== medida.desenhos)
    falhas.push(`${medida.desenhos - medida.foraDoLeitor} desenhos anunciados ao leitor de tela`)
  if (!medida.quadro) falhas.push('o quadro da foto da história não foi encontrado')
  else {
    if (medida.quadro.texto !== '') falhas.push(`texto no quadro: "${medida.quadro.texto}"`)
    if (medida.quadro.borboletas === 0) falhas.push('o quadro está sem a borboleta da liga')
    if (medida.quadro.focaveis > 0) falhas.push('controle focável dentro do quadro decorativo')
  }
  const paragrafosEsperados = DOC.apresentacao.paragrafos.length + DOC.historia.paragrafos.length
  if (medida.paragrafosMedidos !== paragrafosEsperados)
    falhas.push(
      `a posição do quadro mediu ${medida.paragrafosMedidos} parágrafos da história, e o §2.1 e o §2.2 têm ${paragrafosEsperados}`
    )
  /*
   * No gabarito: lado a lado em 1280 e empilhado em 390 (design.md, D4).
   * "Abaixo" é abaixo do último parágrafo, e "ao lado" é à direita de todos.
   */
  if (largura === 1280 && !medida.posicao?.aoLado)
    falhas.push(
      `em 1280 px o quadro não está ao lado do texto: ${medida.posicao?.texto} · ${medida.posicao?.quadro}`
    )
  if (largura === 390 && !medida.posicao?.abaixo)
    falhas.push(
      `em 390 px o quadro não está abaixo do texto: ${medida.posicao?.texto} · ${medida.posicao?.quadro}`
    )

  console.log(
    `[${informacoes.project.name}] desenhos: ${medida.desenhos} · fora do leitor de tela: ${medida.foraDoLeitor}` +
      ` · quadro: ${medida.quadro ? `${medida.quadro.borboletas} borboleta(s), ${medida.quadro.texto.length} caracteres de texto` : 'ausente'}` +
      ` · posição: ${medida.posicao ? (medida.posicao.aoLado ? 'ao lado' : medida.posicao.abaixo ? 'abaixo' : 'outra') : 'não medida'}` +
      ` · parágrafos da história medidos: ${medida.paragrafosMedidos} de ${paragrafosEsperados}` +
      ` (${medida.posicao?.texto} · ${medida.posicao?.quadro})` +
      `\n[${informacoes.project.name}] caixas decorativas: ${medida.caixas} · linhas de texto: ${medida.linhas}` +
      ` · comparações: ${medida.comparacoes} · por cima de texto: ${medida.sobreposicoes.length}`
  )
  expect(medida.linhas).toBeGreaterThan(0)
  expect(falhas, falhas.join('\n')).toEqual([])
})

/*
 * A faixa do topo sobre o roxo (respostas-da-liga, D4 e D8, item 2): o
 * sobretítulo, o título e a frase, cada um com as duas cores nomeadas. O
 * cenário "A faixa é legível" da spec pagina-sobre exige pelo menos 4,5:1 em
 * cada um dos três, o título incluído, sem a folga de 3:1 do texto grande
 * (Q11 (a), 10/12/2026).
 */
const MINIMO_DA_FAIXA = 4.5

test('a faixa do topo é legível: sobretítulo, título e frase medidos sobre o fundo da faixa, com as cores nomeadas', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const titulo = page.getByRole('main').getByRole('heading', { level: 1 })
  const faixa = page
    .getByRole('main')
    .locator('section')
    .filter({ has: page.getByRole('heading', { level: 1 }) })
  const { medidas, falhas } = await medirContrasteDeTextos(
    [
      { nome: 'sobretítulo', alvo: titulo.locator('xpath=preceding-sibling::p[1]') },
      { nome: 'título', alvo: titulo },
      { nome: 'frase', alvo: titulo.locator('xpath=following-sibling::p[1]') },
    ],
    MINIMO_DA_FAIXA
  )
  const projeto = informacoes.project.name
  console.log(
    `[${projeto}] faixa do Sobre, pares medidos: ${medidas.length} · mínimo exigido: 4,5:1 nos três · abaixo do mínimo: ${falhas.length}\n` +
      medidas
        .map((medida) => `[${projeto}] contraste na faixa do Sobre: ${medida.linha}`)
        .join('\n')
  )
  expect(await faixa.count(), 'a faixa do topo, a <section> com o h1').toBe(1)
  expect(falhas, `faixa do Sobre:\n${falhas.join('\n')}`).toEqual([])
  expect(medidas).toHaveLength(3)
  expect(
    medidas.map((medida) => medida.minimo),
    'o mínimo aplicado a cada um dos três textos'
  ).toEqual([MINIMO_DA_FAIXA, MINIMO_DA_FAIXA, MINIMO_DA_FAIXA])
})

/* ------------------------------------------------------------------------ */
/* 3. axe e rolagem                                                          */
/* ------------------------------------------------------------------------ */

test('o axe não acusa violação e não há rolagem horizontal', async ({ page }, informacoes) => {
  await abrirPagina(page)
  const resultado = await new AxeBuilder({ page }).withTags(TAGS_DO_AXE).analyze()
  const violacoes = resultado.violations.map(
    (violacao) => `${violacao.id} (${violacao.nodes.length} elementos): ${violacao.help}`
  )
  const rolagem = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  const projeto = informacoes.project.name
  console.log(
    `[${projeto}] ${ENDERECO} Violacoes de acessibilidade: ${violacoes.length}` +
      ` · regras aplicadas: ${resultado.passes.length + resultado.violations.length}\n` +
      `[${projeto}] ${ENDERECO} rolagem horizontal: scrollWidth ${rolagem.scrollWidth} / clientWidth ${rolagem.clientWidth}`
  )
  expect(violacoes, `axe em ${ENDERECO}:\n${violacoes.join('\n')}`).toEqual([])
  expect(rolagem.scrollWidth).toBeLessThanOrEqual(rolagem.clientWidth)
})
