import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { TAGS_DO_AXE } from './apoio'
import {
  CONTAGEM_DA_EQUIPE,
  DOC,
  PROTOTIPO_DE_EXEMPLO,
  ROTULOS,
  compararTrechos,
  iniciaisPelaRegraDoD6,
  lerCargosDoCartao,
  lerLinhasDoCartao,
  lerPagina,
  medirContrasteDeTextos,
  medirIniciais,
  sobraDoTexto,
  textoVisivelDaPagina,
} from './sobre-e-equipe'
import type { Trecho } from './sobre-e-equipe'

/*
 * A PÁGINA EQUIPE PUBLICADA (pagina-sobre-e-equipe, design.md D5, D6 e D9,
 * item 1; respostas-da-liga, design.md D3 e D8, item 1; spec pagina-equipe).
 * Roda com o site publicado (a 3000, `baseURL`), em cada uma das sete
 * larguras.
 *
 * O texto NÃO está escrito aqui: os seis cargos e as linhas vêm do
 * docs/conteudo-institucional.md §4.3 (colunas "Cargo" e "Em uma linha"), quem
 * ocupa cada cargo da lista "Quem ocupa cada cargo" do mesmo §4.3, os docentes
 * do §4.1, e os rótulos da REFERENCIA-VISUAL.md §7, lidos pelo
 * sobre-e-equipe.ts. O que o protótipo tinha de exemplo (os oito diretores
 * inventados) é lido do protótipo.
 *
 * Um cartão por pessoa (preparar-lancamento-2, D3): o nome no <h3>, um <p> com
 * o cargo e um <p> com a descrição. Quem ocupa dois cargos tem os dois na mesma
 * linha e as duas linhas do §4.3 na mesma descrição. Quantas pessoas são vem do §4.3, e
 * não deste arquivo. O §4.2 (fundadores) não vai à tela desde 07/12/2026: o
 * título dele precisa faltar, e cada um dos nomes aparece uma vez só, no
 * cartão da pessoa.
 *
 * Cada medida diz quanto mediu (RP-12).
 */

const ENDERECO = '/equipe'

/*
 * O que a spec pagina-equipe manda não aparecer no texto visível ("O que o
 * protótipo tinha e a página não tem" e "Nada pendente nem de demonstração").
 * Os oito nomes, os oito cursos e a frase "Gestão 2026: …" são lidos do
 * protótipo e da REFERENCIA-VISUAL.md §7, e somam-se a estes.
 */
const PROIBIDOS_NO_TEXTO = [
  'Ligantes',
  'Foto do ligante',
  'Foto',
  '(nome pendente)',
  'Nomes e fotos entram pelo painel',
  'Pendente',
  '(pendente)',
  'Gestão 2026',
  'semestre',
]

/*
 * Q11 (a), decidida pelo Gabriel em 22/11/2026: a spec pagina-equipe, corrigida
 * pelo especificador, proíbe "Tesouraria" só como título de cargo. A linha do
 * §4.3 do Diretor(a) financeiro(a), "Tesouraria, balanços semestrais e
 * captação de recursos", vai ao ar e pode ter a palavra.
 *
 * O que este spec confere:
 *
 *   - nenhum TÍTULO da página, de qualquer nível, é um dos oito cargos de
 *     exemplo do protótipo, lidos dele;
 *   - cada cargo de exemplo também fica ausente do TEXTO VISÍVEL inteiro, menos
 *     o que aparece dentro de uma linha do §4.3 (cargo ou "Em uma linha"),
 *     calculado aqui com a mesma busca, que diferencia maiúscula. Hoje só
 *     "Tesouraria" colide, e ela fica conferida só nos títulos. A saída
 *     imprime quem colide e em que linha (revisor, achado 1).
 *
 * Os nomes de exemplo, "Ligantes", "Foto", "(nome pendente)" e "Gestão 2026"
 * ficam ausentes do TEXTO VISÍVEL, e não do HTML cru: o JSON da lista no
 * <script> tem "semestre" (a descrição do Processo seletivo), e isso não é
 * texto da página.
 */
const CARGOS_DE_EXEMPLO = PROTOTIPO_DE_EXEMPLO.diretoria.map((diretor) => diretor.cargo)
const COLISOES_COM_O_DOCUMENTO = CARGOS_DE_EXEMPLO.flatMap((exemplo) => {
  const linha = DOC.cargos.find(
    (doDocumento) => doDocumento.cargo.includes(exemplo) || doDocumento.linha.includes(exemplo)
  )
  return linha ? [{ exemplo, motivo: `está na linha do §4.3 de "${linha.cargo}"` }] : []
})
const CARGOS_PROIBIDOS_NO_TEXTO = CARGOS_DE_EXEMPLO.filter(
  (exemplo) => !COLISOES_COM_O_DOCUMENTO.some((colisao) => colisao.exemplo === exemplo)
)

async function abrirPagina(page: Page) {
  await page.goto(ENDERECO)
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  await page.mouse.move(0, 0)
}

/* ------------------------------------------------------------------------ */
/* 1. O texto                                                                */
/* ------------------------------------------------------------------------ */

test('o texto da página é o do conteudo-institucional.md, cargo por cargo, e nada a mais', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const lido = await lerPagina(page)
  const [diretoria, docentes] = lido.blocos

  const cartoes = diretoria?.itens ?? []
  /*
   * O cartão inteiro é comparado exato, e cada peça do §4.3 é também procurada
   * sozinha: os cartões onde o cargo aparece, todos, com a linha que está na
   * mesma posição da descrição. Num cartão a mais ou no de outra pessoa, o
   * recebido diz em quais.
   */
  const pecas = cartoes.map((cartao) => ({
    titulo: cartao.titulo ?? '(sem h3)',
    cargos: lerCargosDoCartao(cartao.paragrafos[0] ?? ''),
    linhas: lerLinhasDoCartao(cartao.paragrafos[1] ?? ''),
  }))
  const ondeEstaOCargo = (cargo: string) =>
    pecas
      .flatMap(({ titulo, cargos, linhas }) =>
        cargos.achadas.flatMap((achado, posicao) =>
          achado === cargo
            ? [`${titulo} | ${cargo} | ${linhas.achadas[posicao] ?? '(sem linha)'}`]
            : []
        )
      )
      .join(' + ') || '(nenhum cartão)'
  const ondeEstaALinha = (linha: string) =>
    pecas
      .flatMap(({ titulo, linhas }) =>
        linhas.achadas.filter((achada) => achada === linha).map(() => titulo)
      )
      .join(' + ') || '(nenhum cartão)'

  const trechos: Trecho[] = [
    ...DOC.pessoas.flatMap((pessoa, indice) => [
      {
        nome: `§4.3, pessoa ${indice + 1}, nome no título do cartão`,
        esperado: pessoa.nome,
        recebido: cartoes[indice]?.titulo ?? '(ausente)',
      },
      {
        nome: `§4.3, cargo de "${pessoa.nome}", logo abaixo do nome`,
        esperado: pessoa.cargo,
        recebido: cartoes[indice]?.depoisDoTitulo ?? '(ausente)',
      },
      {
        nome: `§4.3, um cargo e uma descrição no cartão de "${pessoa.nome}", nessa ordem, e nada a mais`,
        esperado: `${pessoa.cargo} | ${pessoa.descricao}`,
        recebido: cartoes[indice]?.paragrafos.join(' | ') ?? '(ausente)',
      },
    ]),
    ...DOC.cargos.flatMap((item) => [
      {
        nome: `§4.3, cargo "${item.cargo}" no cartão de quem o ocupa, com a linha dele, e só nele`,
        esperado: `${item.ocupante} | ${item.cargo} | ${item.linha}`,
        recebido: ondeEstaOCargo(item.cargo),
      },
      {
        nome: `§4.3, linha de "${item.cargo}" no cartão de quem o ocupa, e só nele`,
        esperado: item.ocupante,
        recebido: ondeEstaALinha(item.linha),
      },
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
  /* Rótulos de interface: REFERENCIA-VISUAL.md §7 (Q2 (b) e Q4 (a)). */
  const rotulos: Trecho[] = [
    {
      nome: 'sobretítulo da faixa',
      esperado: ROTULOS.equipe.sobretitulo,
      recebido: lido.sobretituloDaFaixa,
    },
    {
      nome: 'título principal',
      esperado: ROTULOS.equipe.tituloPrincipal,
      recebido: lido.titulosPrincipais.join(' | '),
    },
    {
      nome: 'frase da faixa (nenhuma)',
      esperado: '',
      recebido: lido.paragrafosDaFaixa.join(' | '),
    },
    ...ROTULOS.equipe.blocos.flatMap((bloco, indice) => [
      {
        nome: `bloco ${indice + 1}, título`,
        esperado: bloco.titulo,
        recebido: lido.blocos[indice]?.titulo ?? '(ausente)',
      },
      {
        nome: `bloco ${indice + 1}, sobretítulo (nenhum)`,
        esperado: '',
        recebido: lido.blocos[indice]?.sobretitulo ?? '(ausente)',
      },
    ]),
  ]
  const iniciais = DOC.docentes.map((docente) => iniciaisPelaRegraDoD6(docente.nome))
  const decorativos: Trecho[] = iniciais.map((par, indice) => ({
    nome: `iniciais do docente ${indice + 1}, fora do leitor de tela`,
    esperado: par,
    recebido: docentes?.itens[indice]?.decorativos.join(' | ') ?? '(ausente)',
  }))

  const falhas = compararTrechos([...trechos, ...rotulos, ...decorativos])
  const titulosDosCartoes = cartoes.map((cartao) => cartao.titulo ?? '(sem h3)')
  const titulosRepetidos = titulosDosCartoes.filter(
    (titulo, indice) => titulosDosCartoes.indexOf(titulo) !== indice
  )
  const titulosQueSaoCargo = titulosDosCartoes.filter((titulo) =>
    DOC.cargos.some((item) => item.cargo === titulo)
  )
  const contagem = {
    cartoes: cartoes.length,
    cargos: pecas.reduce((soma, peca) => soma + peca.cargos.achadas.length, 0),
    pessoas: new Set(
      titulosDosCartoes.filter((titulo) => DOC.pessoas.some((pessoa) => pessoa.nome === titulo))
    ).size,
    docentes: docentes?.itens.length ?? 0,
  }
  for (const { titulo, cargos, linhas } of pecas)
    for (const [onde, sobra] of [
      ['cargo', cargos.sobra],
      ['descrição', linhas.sobra],
    ] as const)
      if (sobra !== '')
        falhas.push(`cartão "${titulo}", ${onde}: trecho que não é peça do §4.3: "${sobra}"`)
  if (contagem.cartoes !== DOC.pessoas.length)
    falhas.push(
      `a diretoria tem ${contagem.cartoes} cartões, e o §4.3 ${DOC.pessoas.length} pessoas`
    )
  if (contagem.cargos !== DOC.cargos.length)
    falhas.push(
      `os cartões mostram ${contagem.cargos} cargos abaixo do nome, e o §4.3 tem ${DOC.cargos.length}`
    )
  if (contagem.pessoas !== DOC.pessoas.length)
    falhas.push(
      `${contagem.pessoas} pessoas do §4.3 no título de um cartão, e não ${DOC.pessoas.length}`
    )
  if (titulosRepetidos.length > 0)
    falhas.push(`título de cartão repetido: ${titulosRepetidos.join(' | ')}`)
  if (titulosQueSaoCargo.length > 0)
    falhas.push(`título de cartão que é um cargo: ${titulosQueSaoCargo.join(' | ')}`)
  if (contagem.docentes !== DOC.docentes.length)
    falhas.push(`a página tem ${contagem.docentes} docentes, e o §4.1 ${DOC.docentes.length}`)
  if (lido.titulosPrincipais.length !== 1)
    falhas.push(
      `a página tem ${lido.titulosPrincipais.length} títulos de nível 1: ${lido.titulosPrincipais.join(' | ')}`
    )
  if (lido.blocos.length !== ROTULOS.equipe.blocos.length)
    falhas.push(
      `a página tem ${lido.blocos.length} blocos com h2, e não ${ROTULOS.equipe.blocos.length}`
    )
  const sobra = sobraDoTexto(lido.textoDoConteudo, [
    ...DOC.pessoas.map((pessoa) => pessoa.nome),
    ...DOC.pessoas.flatMap((pessoa) => [pessoa.cargo, pessoa.descricao]),
    ...DOC.docentes.flatMap((docente) => [docente.nome, docente.cargo, docente.formacao]),
    ...rotulos.map((rotulo) => rotulo.esperado),
    ...iniciais,
  ])
  if (sobra !== '')
    falhas.push(
      `texto no conteúdo que não está no documento nem nos rótulos: "${sobra.slice(0, 200)}"`
    )

  console.log(
    `[${informacoes.project.name}] trechos do conteudo-institucional.md conferidos: ${trechos.length}` +
      ` (§4.3 ${DOC.pessoas.length * 3 + DOC.cargos.length * 2} · §4.1 ${DOC.docentes.length * 2})` +
      ` · rótulos de interface conferidos: ${rotulos.length}` +
      ` · com divergência: ${falhas.filter((falha) => falha.startsWith('trecho')).length}\n` +
      `[${informacoes.project.name}] lidos do documento: ${CONTAGEM_DA_EQUIPE}` +
      ` · na página: cargos: ${contagem.cargos} · pessoas: ${contagem.pessoas} · docentes: ${contagem.docentes}` +
      ` · cartões da diretoria: ${contagem.cartoes} · títulos repetidos: ${titulosRepetidos.length}` +
      ` · títulos que são cargo: ${titulosQueSaoCargo.length} · texto fora do documento: ${sobra.length} caracteres`
  )
  expect(falhas, `a página diverge do documento:\n${falhas.join('\n')}`).toEqual([])
})

test('a página não traz o que o protótipo tinha de exemplo nem marcador de pendente, e nenhum título é cargo de exemplo', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const texto = await textoVisivelDaPagina(page)
  const exemplos = PROTOTIPO_DE_EXEMPLO.diretoria
  const procurados = [
    ...PROIBIDOS_NO_TEXTO,
    ROTULOS.equipe.fraseDoPrototipo,
    ...exemplos.map((diretor) => diretor.nome),
    ...exemplos.map((diretor) => diretor.curso),
    ...CARGOS_PROIBIDOS_NO_TEXTO,
  ]
  const achados = procurados.filter((termo) => texto.includes(termo))

  /*
   * O bloco dos fundadores saiu (respostas-da-liga, D3): o título do §4.2, que
   * é também o bloco que a §7 diz que saiu, não aparece em lugar nenhum do
   * texto visível.
   *
   * E cada um dos nomes do §4.2 aparece uma vez só, como título do cartão da
   * pessoa (cenário "Os fundadores discentes" da spec pagina-equipe): no texto
   * visível da página INTEIRA, <main> e fora dele, cabeçalho e rodapé
   * incluídos, e essa vez dentro dos cartões (os <li> da lista do primeiro
   * bloco com <h2> do <main>), no <h3>. Conta o texto, em qualquer elemento, e não só
   * <li> de texto igual. Cada ocorrência diz onde está.
   */
  const tituloQueSaiu = DOC.tituloDosFundadores
  const esperadoPorNome = DOC.fundadores.map((nome) => ({
    nome,
    cartoes: DOC.pessoas.filter((pessoa) => pessoa.nome === nome).length,
  }))
  const doBlocoQueSaiu = await page.evaluate(
    ({ titulo, nomes }) => {
      const limpar = (valor: string | null | undefined) => (valor ?? '').replace(/\s+/g, ' ').trim()
      const onde = (elemento: Element) => {
        const secao = elemento.closest('section')
        const tituloDaSecao = limpar(secao?.querySelector('h1, h2')?.textContent)
        const regiao = elemento.closest('main')
          ? ''
          : elemento.closest('footer')
            ? ', no <footer>, fora do <main>'
            : elemento.closest('header')
              ? ', no <header>, fora do <main>'
              : ', fora do <main>'
        return `<${elemento.tagName.toLowerCase()}>${secao ? ` na <section> "${tituloDaSecao}"` : ' fora de <section>'}${regiao}`
      }
      /* Os elementos mais internos cujo texto tem o termo: um por lugar onde ele aparece. */
      const ondeAparece = (termo: string) =>
        Array.from(document.body.querySelectorAll('*')).filter(
          (elemento) =>
            !elemento.closest('script, style, noscript, template') &&
            limpar(elemento.textContent).includes(termo) &&
            !Array.from(elemento.children).some((filho) =>
              limpar(filho.textContent).includes(termo)
            )
        )
      const comOTitulo = ondeAparece(titulo).map((elemento) => `"${titulo}" em ${onde(elemento)}`)

      /* O texto de um nó, como o textoVisivelDaPagina: nós de texto, fora de script e afins. */
      const textoDe = (raiz: Node | null | undefined) => {
        if (!raiz) return ''
        const partes: string[] = []
        const caminho = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT)
        for (let noDeTexto = caminho.nextNode(); noDeTexto; noDeTexto = caminho.nextNode()) {
          if (noDeTexto.parentElement?.closest('script, style, noscript, template')) continue
          partes.push(noDeTexto.textContent ?? '')
        }
        return partes.join(' ').replace(/\s+/g, ' ')
      }
      const contar = (texto: string, termo: string) => texto.split(termo).length - 1
      const lista = document
        .querySelector('main')
        ?.querySelectorAll('h2')[0]
        ?.closest('section')
        ?.querySelector('ul, ol')
      const cartoes = Array.from(lista?.children ?? []).filter((filho) => filho.tagName === 'LI')
      const textoDaPagina = textoDe(document.body)
      const textoDosCartoes = cartoes.map((cartao) => textoDe(cartao)).join(' | ')
      const porNome = nomes.map((nome) => ({
        nome,
        naPagina: contar(textoDaPagina, nome),
        nosCartoes: contar(textoDosCartoes, nome),
        nosTitulos: cartoes.filter(
          (cartao) => limpar(cartao.querySelector('h3')?.textContent) === nome
        ).length,
        lugares: ondeAparece(nome).map(
          (elemento) =>
            `${onde(elemento)}${cartoes.some((cartao) => cartao.contains(elemento)) ? ' (cartão)' : ' (FORA DOS CARTÕES)'}`
        ),
      }))
      return {
        comOTitulo,
        porNome,
        cartoesLidos: cartoes.length,
        caracteresDaPagina: textoDaPagina.length,
        noRodape: document.querySelectorAll('footer').length,
      }
    },
    { titulo: tituloQueSaiu, nomes: DOC.fundadores }
  )
  achados.push(...doBlocoQueSaiu.comOTitulo)
  const nomesForaDaConta: string[] = []
  for (const { nome, cartoes } of esperadoPorNome) {
    const medido = doBlocoQueSaiu.porNome.find((item) => item.nome === nome)
    if (
      !medido ||
      medido.naPagina !== cartoes ||
      medido.nosCartoes !== cartoes ||
      medido.nosTitulos !== cartoes
    )
      nomesForaDaConta.push(
        `"${nome}": ${medido?.naPagina ?? 0} vez(es) no texto da página inteira, ${medido?.nosCartoes ?? 0} nos cartões, ${medido?.nosTitulos ?? 0} no título de um cartão,` +
          ` e a pessoa tem ${cartoes} cartão(ões) no §4.3 · onde: ${medido?.lugares.join(' · ') || 'em lugar nenhum'}`
      )
  }

  /* Q11: a intenção do cenário, nos títulos. Todo título da página, de qualquer nível. */
  const titulos = await page.evaluate(() =>
    Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')).map(
      (titulo) => (titulo.textContent ?? '').replace(/\s+/g, ' ').trim()
    )
  )
  const titulosDeExemplo = titulos.filter((titulo) => CARGOS_DE_EXEMPLO.includes(titulo))

  console.log(
    `[${informacoes.project.name}] termos proibidos procurados no texto visível: ${procurados.length}` +
      ` (${PROIBIDOS_NO_TEXTO.length} da spec · 1 frase da faixa do protótipo` +
      ` · ${exemplos.length} nomes, ${exemplos.length} cursos e ${CARGOS_PROIBIDOS_NO_TEXTO.length} cargos de exemplo do protótipo) · achados: ${achados.length}` +
      ` · caracteres lidos: ${texto.length}\n` +
      `[${informacoes.project.name}] bloco que saiu: "${tituloQueSaiu}" (título do §4.2 e da §7) procurado no texto visível` +
      ` · achados: ${doBlocoQueSaiu.comOTitulo.length}\n` +
      `[${informacoes.project.name}] ${DOC.fundadores.length} nomes do §4.2 contados no texto da página inteira` +
      ` (${doBlocoQueSaiu.caracteresDaPagina} caracteres, <main> e fora dele, ${doBlocoQueSaiu.noRodape} <footer>)` +
      ` e nos ${doBlocoQueSaiu.cartoesLidos} cartões: ` +
      doBlocoQueSaiu.porNome
        .map(
          (item) =>
            `${item.nome.split(' ')[0]} ${item.naPagina} na página / ${item.nosCartoes} nos cartões / ${item.nosTitulos} no título / ` +
            `${esperadoPorNome.find((esperado) => esperado.nome === item.nome)?.cartoes ?? 0} esperado(s)`
        )
        .join(' · ') +
      ` · fora da conta: ${nomesForaDaConta.length}\n` +
      `[${informacoes.project.name}] títulos da página conferidos contra os ${CARGOS_DE_EXEMPLO.length} cargos de exemplo do protótipo (Q11): ${titulos.length}` +
      ` · iguais a um cargo de exemplo: ${titulosDeExemplo.length}\n` +
      `[${informacoes.project.name}] cargos de exemplo procurados no texto visível: ${CARGOS_PROIBIDOS_NO_TEXTO.join(', ')}` +
      ` · só nos títulos, por colidir com o §4.3: ${COLISOES_COM_O_DOCUMENTO.map((colisao) => `"${colisao.exemplo}" (${colisao.motivo})`).join(', ') || 'nenhum'}`
  )
  expect(texto.length, 'o teste precisa ter lido texto').toBeGreaterThan(0)
  expect(titulos.length, 'o teste precisa ter lido títulos').toBeGreaterThan(0)
  expect(achados, `a página mostra:\n${achados.join('\n')}`).toEqual([])
  expect(
    esperadoPorNome.reduce((soma, item) => soma + item.cartoes, 0),
    'os nomes do §4.2 são as pessoas do §4.3, um cartão cada'
  ).toBe(DOC.pessoas.length)
  expect(
    nomesForaDaConta,
    `nomes do §4.2 que não aparecem uma vez só, no título do cartão da pessoa:\n${nomesForaDaConta.join('\n')}`
  ).toEqual([])
  expect(
    titulosDeExemplo,
    `títulos que são cargos de exemplo do protótipo: ${titulosDeExemplo.join(' | ')}`
  ).toEqual([])
})

/* ------------------------------------------------------------------------ */
/* 2. Os cartões da diretoria, a grade e as iniciais                         */
/* ------------------------------------------------------------------------ */

test('os cartões da diretoria não têm círculo, borboleta nem imagem, e a grade tem 2 colunas no celular e 4 no desktop, na ordem do documento e alinhada pelo topo', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const largura = page.viewportSize()?.width ?? 0
  const medida = await page.getByRole('main').evaluate((main) => {
    const lista = main.querySelectorAll('h2')[0]?.closest('section')?.querySelector('ul, ol')
    const cartoes = Array.from(lista?.children ?? []).filter((filho) => filho.tagName === 'LI')
    const porCartao = cartoes.map((cartao) => {
      const elementos = [cartao, ...Array.from(cartao.querySelectorAll('*'))]
      const achados: string[] = []
      for (const elemento of elementos) {
        const nome = `<${elemento.tagName.toLowerCase()}>`
        if (
          elemento !== cartao &&
          elemento.matches('img, svg, picture, video, canvas, [role="img"]')
        )
          achados.push(`${nome} imagem ou desenho`)
        if (elemento !== cartao && elemento.getAttribute('aria-hidden') === 'true')
          achados.push(`${nome} decorativo`)
        const estilo = getComputedStyle(elemento)
        if (estilo.backgroundImage !== 'none') achados.push(`${nome} com imagem de fundo`)
        const caixa = elemento.getBoundingClientRect()
        const raio = parseFloat(estilo.borderTopLeftRadius)
        if (
          elemento !== cartao &&
          caixa.width > 0 &&
          Math.abs(caixa.width - caixa.height) < 1 &&
          raio >= caixa.width / 2 - 0.5
        )
          achados.push(`${nome} redondo ${Math.round(caixa.width)} px`)
        for (const pseudo of ['::before', '::after']) {
          const estiloDoPseudo = getComputedStyle(elemento, pseudo)
          if (estiloDoPseudo.content !== 'none' && estiloDoPseudo.content !== 'normal')
            achados.push(`${nome}${pseudo} com conteúdo ${estiloDoPseudo.content}`)
        }
      }
      return {
        titulo: (cartao.querySelector('h3')?.textContent ?? '').trim(),
        achados,
        topoDoTitulo: Math.round(cartao.querySelector('h3')?.getBoundingClientRect().top ?? -1),
        esquerda: Math.round(cartao.getBoundingClientRect().left),
        topo: Math.round(cartao.getBoundingClientRect().top),
      }
    })
    const primeiraLinha = porCartao.filter((medido) => medido.topo === porCartao[0]?.topo)
    return { cartoes: porCartao.length, porCartao, colunas: primeiraLinha.length }
  })

  const falhas = medida.porCartao.flatMap((medido) =>
    medido.achados.map((achado) => `cartão "${medido.titulo}": ${achado}`)
  )
  const acusados = falhas.length
  const circulos = medida.porCartao.filter((medido) => medido.achados.length > 0).length
  if (medida.cartoes !== DOC.pessoas.length)
    falhas.push(`${medida.cartoes} cartões, e não ${DOC.pessoas.length}, um por pessoa do §4.3`)
  /* O corte do protótipo: 4 colunas acima de 1024 px, 2 até 1024 px (design.md, D5). */
  const colunasEsperadas = largura > 1024 ? 4 : 2
  if (medida.colunas !== colunasEsperadas)
    falhas.push(`a grade tem ${medida.colunas} colunas em ${largura} px, e não ${colunasEsperadas}`)
  /*
   * A posição de cada cartão: o de número i na linha i / colunas, abaixo da
   * linha anterior, e na coluna i % colunas; o nome na altura do nome do
   * primeiro da linha. Em 1280 px, o quinto cai na segunda linha, na primeira
   * coluna.
   */
  const posicoes = medida.porCartao.map((medido, indice) => {
    const linha = Math.floor(indice / colunasEsperadas)
    const coluna = indice % colunasEsperadas
    const primeiroDaLinha = medida.porCartao[linha * colunasEsperadas]
    const abaixoDaAnterior =
      linha === 0 || medido.topo > (medida.porCartao[(linha - 1) * colunasEsperadas]?.topo ?? 0)
    const noLugar = abaixoDaAnterior && medido.esquerda === medida.porCartao[coluna]?.esquerda
    const alinhado =
      medido.topo === primeiroDaLinha?.topo && medido.topoDoTitulo === primeiroDaLinha.topoDoTitulo
    if (!noLugar)
      falhas.push(`cartão "${medido.titulo}" fora da linha ${linha + 1}, coluna ${coluna + 1}`)
    if (!alinhado)
      falhas.push(`cartão "${medido.titulo}" não está alinhado pelo topo com a linha ${linha + 1}`)
    return `${medido.titulo.split(' ')[0]} L${linha + 1}C${coluna + 1}`
  })
  const ordem = medida.porCartao.map((medido) => medido.titulo).join(' | ')
  const ordemEsperada = DOC.pessoas.map((pessoa) => pessoa.nome).join(' | ')
  if (ordem !== ordemEsperada)
    falhas.push(`ordem dos cartões:\n    esperado: ${ordemEsperada}\n    recebido: ${ordem}`)

  console.log(
    `[${informacoes.project.name}] cartões da diretoria medidos: ${medida.cartoes}` +
      ` · posições: ${posicoes.join(', ')}` +
      ` · círculos nos cartões: ${circulos} (cartões com círculo, desenho ou imagem; elementos acusados: ${acusados})` +
      ` · colunas da grade: ${medida.colunas} (esperadas ${colunasEsperadas} em ${largura} px)`
  )
  expect(medida.cartoes, 'o teste precisa ter medido os cartões').toBeGreaterThan(0)
  expect(falhas, falhas.join('\n')).toEqual([])
})

/*
 * O nome, o cargo e a descrição contra o fundo do cartão (cenário "O nome
 * no cartão do cargo é legível"; RP-09; Q5 (a) da preparar-lancamento-2): uma
 * medida por texto, com as duas cores nomeadas, e a cor de cada um a decidida.
 * O cargo fica na fonte do texto, e a descrição em outra cor, para os dois não
 * se confundirem. Todo cartão tem um de cada, inclusive o de quem ocupa dois
 * cargos.
 */
const TOKENS_DO_CARTAO = {
  nome: '--color-accent-800',
  cargo: '--color-accent-700',
  descrição: '--color-neutral-700',
}

test('o nome, o cargo e a descrição de cada cartão são legíveis: contraste medido contra o fundo do cartão, com as cores nomeadas', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const cartoes = page
    .getByRole('main')
    .getByRole('heading', { level: 2, name: ROTULOS.equipe.blocos[0]?.titulo ?? '' })
    .locator('xpath=ancestor::section[1]')
    .getByRole('listitem')
  const alvos: { papel: keyof typeof TOKENS_DO_CARTAO; nome: string; alvo: Locator }[] = []
  for (const cartao of await cartoes.all()) {
    const titulo = cartao.getByRole('heading', { level: 3 })
    const dono = ((await titulo.textContent()) ?? '').trim()
    alvos.push({ papel: 'nome', nome: `nome no cartão "${dono}"`, alvo: titulo })
    for (const [indice, paragrafo] of (await cartao.locator('p').all()).entries()) {
      const papel = indice % 2 === 0 ? 'cargo' : 'descrição'
      alvos.push({ papel, nome: `${papel} no cartão "${dono}"`, alvo: paragrafo })
    }
  }
  /* 4,5:1 para todo texto do cartão, qualquer que seja o tamanho. */
  const { medidas, falhas } = await medirContrasteDeTextos(alvos, 4.5)
  for (const [indice, medida] of medidas.entries()) {
    const token = TOKENS_DO_CARTAO[alvos[indice]?.papel ?? 'nome']
    if (!medida.corDoTexto.split(' ').includes(token))
      falhas.push(`${medida.nome}: cor ${medida.corDoTexto}, e não ${token}`)
  }

  const fontes = await Promise.all(
    alvos.map(async ({ papel, nome, alvo }) => ({
      papel,
      nome,
      ...(await alvo.evaluate((elemento) => ({
        familia: getComputedStyle(elemento).fontFamily,
        doTexto: getComputedStyle(document.body).fontFamily,
      }))),
    }))
  )
  for (const { papel, nome, familia, doTexto } of fontes)
    if ((papel === 'nome') === (familia === doTexto))
      falhas.push(
        `${nome}: fonte ${familia}, ${papel === 'nome' ? 'a do texto, e não a de título' : 'e não a do texto'}`
      )

  const quantos = (papel: string) => alvos.filter((alvo) => alvo.papel === papel).length
  for (const papel of Object.keys(TOKENS_DO_CARTAO))
    if (quantos(papel) !== DOC.pessoas.length)
      falhas.push(`${papel}: ${quantos(papel)} textos, e não ${DOC.pessoas.length}, um por cartão`)
  const projeto = informacoes.project.name
  console.log(
    `[${projeto}] textos medidos nos cartões: ${medidas.length}` +
      ` (nomes ${quantos('nome')}, cargos ${quantos('cargo')}, descrições ${quantos('descrição')})` +
      ` · defeitos: ${falhas.length}\n` +
      medidas.map((medida) => `[${projeto}] contraste do ${medida.linha}`).join('\n')
  )
  expect(medidas, 'cada texto achado precisa ter sido medido').toHaveLength(alvos.length)
  expect(medidas.length, 'o teste precisa ter medido').toBeGreaterThan(0)
  expect(falhas, `textos dos cartões da Equipe:\n${falhas.join('\n')}`).toEqual([])
})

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
