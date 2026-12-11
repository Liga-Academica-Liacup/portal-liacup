import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { TAGS_DO_AXE } from './apoio'
import {
  CONTAGEM_DA_EQUIPE,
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
 * A PÁGINA EQUIPE PUBLICADA (pagina-sobre-e-equipe, design.md D5, D6 e D9,
 * item 1; respostas-da-liga, design.md D3 e D8, item 1; spec pagina-equipe).
 * Roda com o site publicado (a 3000, `baseURL`), em cada uma das sete
 * larguras.
 *
 * O texto NÃO está escrito aqui: os seis cargos e as linhas vêm do
 * docs/conteudo-institucional.md §4.3 (colunas "Cargo" e "Em uma linha"), quem
 * ocupa cada cargo da lista "Quem ocupa cada cargo" do mesmo §4.3, os docentes
 * do §4.1, e os rótulos da REFERENCIA-VISUAL.md §7, lidos pelo
 * sobre-e-equipe.ts. O §4.2 (fundadores) não vai à tela desde 07/12/2026: o
 * título dele precisa faltar, e os cinco nomes só aparecem nos cartões, tantas
 * vezes quantos cartões a pessoa tem, na página inteira. O que o protótipo tinha de exemplo (os oito diretores inventados) é
 * lido do protótipo.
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

  /*
   * Cada cartão: o cargo no <h3>, logo abaixo (o elemento seguinte ao <h3>) o
   * nome de quem o ocupa, e depois a linha (Q6 (a) da respostas-da-liga).
   */
  const trechos: Trecho[] = [
    ...DOC.cargos.flatMap((cargo, indice) => [
      {
        nome: `§4.3, cargo ${indice + 1}`,
        esperado: cargo.cargo,
        recebido: diretoria?.itens[indice]?.titulo ?? '(ausente)',
      },
      {
        nome: `§4.3, quem ocupa "${cargo.cargo}", logo abaixo do título do cargo`,
        esperado: cargo.ocupante,
        recebido: diretoria?.itens[indice]?.depoisDoTitulo ?? '(ausente)',
      },
      {
        nome: `§4.3, nome e linha de "${cargo.cargo}", nessa ordem`,
        esperado: `${cargo.ocupante} | ${cargo.linha}`,
        recebido: diretoria?.itens[indice]?.paragrafos.join(' | ') ?? '(ausente)',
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
  const contagem = {
    cargos: diretoria?.itens.length ?? 0,
    ocupantes: (diretoria?.itens ?? []).filter((item) => (item.depoisDoTitulo ?? '') !== '').length,
    pessoas: new Set((diretoria?.itens ?? []).map((item) => item.depoisDoTitulo ?? '')).size,
    docentes: docentes?.itens.length ?? 0,
  }
  if (contagem.cargos !== DOC.cargos.length)
    falhas.push(`a página tem ${contagem.cargos} cargos, e o §4.3 ${DOC.cargos.length}`)
  if (contagem.ocupantes !== DOC.cargos.length)
    falhas.push(
      `a página tem ${contagem.ocupantes} cartões com o nome logo abaixo do cargo, e não ${DOC.cargos.length}`
    )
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
    ...trechos.flatMap((trecho) => trecho.esperado.split(' | ')),
    ...rotulos.map((rotulo) => rotulo.esperado),
    ...iniciais,
  ])
  if (sobra !== '')
    falhas.push(
      `texto no conteúdo que não está no documento nem nos rótulos: "${sobra.slice(0, 200)}"`
    )

  console.log(
    `[${informacoes.project.name}] trechos do conteudo-institucional.md conferidos: ${trechos.length}` +
      ` (§4.3 ${DOC.cargos.length * 3} · §4.1 ${DOC.docentes.length * 2})` +
      ` · rótulos de interface conferidos: ${rotulos.length}` +
      ` · com divergência: ${falhas.filter((falha) => falha.startsWith('trecho')).length}\n` +
      `[${informacoes.project.name}] lidos do documento: ${CONTAGEM_DA_EQUIPE}` +
      ` · na página: cargos: ${contagem.cargos} · ocupantes logo abaixo do cargo: ${contagem.ocupantes} (${contagem.pessoas} pessoas)` +
      ` · docentes: ${contagem.docentes} · texto fora do documento: ${sobra.length} caracteres`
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
   * E os cinco nomes do §4.2 só aparecem nos cartões da diretoria (cenário "Os
   * fundadores discentes" da spec pagina-equipe; Q11 (a), 10/12/2026): no
   * texto visível da página INTEIRA, <main> e fora dele, cabeçalho e rodapé
   * incluídos, cada nome aparece exatamente tantas vezes quanto o número de
   * cartões da pessoa, contado da lista "Quem ocupa cada cargo" do §4.3; e
   * todas essas vezes estão dentro dos cartões (os <li> da lista do primeiro
   * bloco com <h2> do <main>). Conta o texto, em qualquer elemento, e não só
   * <li> de texto igual. Cada ocorrência diz onde está.
   */
  const tituloQueSaiu = DOC.tituloDosFundadores
  const esperadoPorNome = DOC.fundadores.map((nome) => ({
    nome,
    cartoes: DOC.cargos.filter((cargo) => cargo.ocupante === nome).length,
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
    if (!medido || medido.naPagina !== cartoes || medido.nosCartoes !== cartoes)
      nomesForaDaConta.push(
        `"${nome}": ${medido?.naPagina ?? 0} vez(es) no texto da página inteira, ${medido?.nosCartoes ?? 0} nos cartões,` +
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
            `${item.nome.split(' ')[0]} ${item.naPagina} na página / ${item.nosCartoes} nos cartões / ` +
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
    'os cinco nomes do §4.2 somam os seis cartões do §4.3'
  ).toBe(DOC.cargos.length)
  expect(
    nomesForaDaConta,
    `nomes do §4.2 fora dos cartões ou em número diferente do de cartões:\n${nomesForaDaConta.join('\n')}`
  ).toEqual([])
  expect(
    titulosDeExemplo,
    `títulos que são cargos de exemplo do protótipo: ${titulosDeExemplo.join(' | ')}`
  ).toEqual([])
})

/* ------------------------------------------------------------------------ */
/* 2. Os cartões de cargo, as iniciais e a grade                             */
/* ------------------------------------------------------------------------ */

test('os seis cartões de cargo não têm círculo, borboleta nem imagem, e a grade tem 2 colunas no celular e 4 no desktop', async ({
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
        cargo: (cartao.querySelector('h3')?.textContent ?? '').trim(),
        achados,
        esquerda: Math.round(cartao.getBoundingClientRect().left),
        topo: Math.round(cartao.getBoundingClientRect().top),
      }
    })
    const primeiraLinha = porCartao.filter((medido) => medido.topo === porCartao[0]?.topo)
    return { cartoes: porCartao.length, porCartao, colunas: primeiraLinha.length }
  })

  const falhas = medida.porCartao.flatMap((medido) =>
    medido.achados.map((achado) => `cartão "${medido.cargo}": ${achado}`)
  )
  const acusados = falhas.length
  const circulos = medida.porCartao.filter((medido) => medido.achados.length > 0).length
  if (medida.cartoes !== DOC.cargos.length)
    falhas.push(`${medida.cartoes} cartões de cargo, e não ${DOC.cargos.length}`)
  /* O corte do protótipo: 4 colunas acima de 1024 px, 2 até 1024 px (design.md, D5). */
  const colunasEsperadas = largura > 1024 ? 4 : 2
  if (medida.colunas !== colunasEsperadas)
    falhas.push(`a grade tem ${medida.colunas} colunas em ${largura} px, e não ${colunasEsperadas}`)

  console.log(
    `[${informacoes.project.name}] cartões de cargo medidos: ${medida.cartoes}` +
      ` · círculos nos cargos: ${circulos} (cartões com círculo, desenho ou imagem; elementos acusados: ${acusados})` +
      ` · colunas da grade: ${medida.colunas} (esperadas ${colunasEsperadas} em ${largura} px)`
  )
  expect(medida.cartoes, 'o teste precisa ter medido os cartões').toBeGreaterThan(0)
  expect(falhas, falhas.join('\n')).toEqual([])
})

/*
 * O nome de quem ocupa cada cargo, contra o fundo do cartão (respostas-da-liga,
 * D3 e D8, item 1; RP-09): uma medida por cartão, com as duas cores nomeadas.
 * O bloco dos fundadores, que tinha a grade de 5 colunas, saiu da página em
 * 07/12/2026; a ausência dele é conferida no teste do que a página não traz.
 */
test('o nome de quem ocupa cada cargo é legível: contraste medido contra o fundo do cartão, com as cores nomeadas', async ({
  page,
}, informacoes) => {
  await abrirPagina(page)
  const cartoes = page
    .getByRole('main')
    .getByRole('heading', { level: 2, name: ROTULOS.equipe.blocos[0]?.titulo ?? '' })
    .locator('xpath=ancestor::section[1]')
    .getByRole('listitem')
  const quantos = await cartoes.count()
  const alvos = await Promise.all(
    Array.from({ length: quantos }, async (_, indice) => {
      const cartao = cartoes.nth(indice)
      const cargo = ((await cartao.getByRole('heading', { level: 3 }).textContent()) ?? '').trim()
      return {
        nome: `nome no cartão "${cargo}"`,
        alvo: cartao.getByRole('heading', { level: 3 }).locator('xpath=following-sibling::*[1]'),
      }
    })
  )
  const { medidas, falhas } = await medirContrasteDeTextos(alvos)
  if (quantos !== DOC.cargos.length)
    falhas.push(`${quantos} cartões de cargo medidos, e não ${DOC.cargos.length}`)
  const projeto = informacoes.project.name
  console.log(
    `[${projeto}] nomes medidos nos cartões: ${medidas.length} · abaixo do mínimo: ${falhas.length}\n` +
      medidas.map((medida) => `[${projeto}] contraste do ${medida.linha}`).join('\n')
  )
  expect(falhas, `nome na Equipe:\n${falhas.join('\n')}`).toEqual([])
  expect(medidas).toHaveLength(DOC.cargos.length)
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
