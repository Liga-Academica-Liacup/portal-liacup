import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'
import { ORIGEM_NAO_PUBLICADO, ORIGEM_PUBLICADO } from '../../playwright.config'
import { COLUNAS_DO_RODAPE, PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { TITULO_DA_404 } from './nao-encontrada'

/*
 * O SITE NÃO PUBLICADO NÃO LEVA A MOLDURA EM CORPO NENHUM (preparar-lancamento,
 * achado A2 do guardiao-appsec; princípio 8).
 *
 * O Next manda a 404 raiz junto de toda rota, nos dados da página (RSC). Com a
 * moldura sempre, a raiz não publicada levaria no corpo o menu e o rodapé das
 * páginas não lançadas, e /qualquer.png (que escapa do interruptor) os
 * mostraria. O teste lê o corpo como TEXTO, sem navegador: o que importa é o
 * que sai pela rede, e não o que aparece na tela.
 *
 * Três corpos, com o site não publicado:
 *   - a raiz /, em HTML (que traz os dados do RSC embutidos nos scripts);
 *   - a raiz /, pedida como RSC (cabeçalho `RSC: 1`), o formato que o
 *     navegador pede ao trocar de página (hoje 307 sem corpo; ver o teste);
 *   - /qualquer.png, a 404 de um endereço que escapa do interruptor.
 *
 * Os marcadores vêm da lista única, e não de uma cópia aqui: página que entra na
 * lista passa a ser procurada sem ninguém editar este arquivo.
 *   - cada endereço da lista, menos "/" (está em todo corpo), entre aspas:
 *     `href="/sobre"` no HTML e `"href":"/sobre"` no RSC (ou `\"/sobre\"`, o RSC
 *     embutido no HTML, numa string);
 *   - cada rótulo e cada título de coluna do rodapé, delimitado como texto de
 *     elemento: `>Sobre<` no HTML e `"Sobre"` no RSC. Delimitado porque
 *     "Portal" está dentro de "Portal em construção", que é da página certa.
 *   - o id das colunas do rodapé, `rodape-coluna-`.
 *
 * Com o site publicado, /qualquer.png continua 404 com a moldura: o mesmo
 * marcador, contado lá, tem de aparecer. É também a prova, a cada execução, de
 * que os marcadores enxergam a moldura quando ela está no corpo.
 */

type Marcador = { nome: string; padrao: RegExp }

const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

/* Aspa com ou sem a barra: dentro do HTML, os dados do RSC vêm numa string, com \" no lugar de ". */
const ASPA = '\\\\?"'

/* Texto de elemento: entre > e < no HTML, entre aspas no RSC. */
const comoTexto = (texto: string) =>
  new RegExp(`(?:>${escapar(texto)}<|${ASPA}${escapar(texto)}${ASPA})`, 'g')

const MARCADORES: readonly Marcador[] = [
  ...PAGINAS_PUBLICAS.filter(({ endereco }) => endereco !== '/').map(({ endereco }) => ({
    nome: `endereço "${endereco}"`,
    padrao: new RegExp(`${ASPA}${escapar(endereco)}${ASPA}`, 'g'),
  })),
  ...PAGINAS_PUBLICAS.map(({ rotulo }) => ({
    nome: `rótulo "${rotulo}"`,
    padrao: comoTexto(rotulo),
  })),
  ...COLUNAS_DO_RODAPE.map((coluna) => ({
    nome: `coluna do rodapé "${coluna}"`,
    padrao: comoTexto(coluna),
  })),
  { nome: 'id "rodape-coluna-"', padrao: /rodape-coluna-/g },
]

/* Quantas vezes cada marcador aparece no corpo; só os que aparecem. */
function contar(corpo: string): { total: number; achados: string[] } {
  const achados: string[] = []
  let total = 0
  for (const { nome, padrao } of MARCADORES) {
    const vezes = (corpo.match(padrao) ?? []).length
    total += vezes
    if (vezes > 0) achados.push(`${nome} ${vezes}`)
  }
  return { total, achados }
}

type Corpo = { nome: string; status: number; tipo: string; bytes: number; texto: string }

async function lerCorpo(
  request: APIRequestContext,
  nome: string,
  url: string,
  cabecalhos: Record<string, string> = {}
): Promise<Corpo> {
  const resposta = await request.get(url, { maxRedirects: 0, headers: cabecalhos })
  const texto = await resposta.text()
  return {
    nome,
    status: resposta.status(),
    tipo: resposta.headers()['content-type'] ?? 'ausente',
    bytes: Buffer.byteLength(texto),
    texto,
  }
}

test('site não publicado: nem a raiz (HTML com os dados do RSC) nem /qualquer.png levam o menu ou as colunas do rodapé', async ({
  request,
}, informacoes) => {
  const corpos = [
    { ...(await lerCorpo(request, 'raiz / (HTML)', `${ORIGEM_NAO_PUBLICADO}/`)), esperado: 200 },
    {
      ...(await lerCorpo(request, '/qualquer.png', `${ORIGEM_NAO_PUBLICADO}/qualquer.png`)),
      esperado: 404,
    },
  ]
  /*
   * A mesma raiz pedida como RSC (cabeçalho `RSC: 1`), como o navegador pede ao
   * trocar de página. Medido: responde 307 sem corpo, porque o interruptor não a
   * vê como "/". Sem corpo não há o que vazar; fica registrado, e se um dia ela
   * passar a trazer corpo, os marcadores são procurados nele também.
   */
  const rsc = await lerCorpo(request, 'raiz / (RSC: 1)', `${ORIGEM_NAO_PUBLICADO}/`, { RSC: '1' })

  const falhas: string[] = []
  const linhas: string[] = []
  for (const corpo of [...corpos, { ...rsc, esperado: rsc.status }]) {
    const { total, achados } = contar(corpo.texto)
    linhas.push(
      `${corpo.nome}: ${corpo.status} ${corpo.tipo.split(';')[0]} · ${corpo.bytes} bytes lidos · ` +
        `marcadores da moldura: ${total}${achados.length > 0 ? ` (${achados.join(', ')})` : ''}`
    )
    if (corpo.status !== corpo.esperado)
      falhas.push(`${corpo.nome}: respondeu ${corpo.status}, e não ${corpo.esperado}`)
    if (total > 0) falhas.push(`${corpo.nome}: a moldura vazou no corpo: ${achados.join(', ')}`)
  }
  for (const corpo of corpos)
    if (corpo.bytes === 0) falhas.push(`${corpo.nome}: corpo vazio, nada foi lido`)

  /* Os dados do RSC vêm embutidos no HTML, em self.__next_f.push(...): têm de ter sido lidos. */
  const raiz = corpos[0]?.texto ?? ''
  const blocosDoRsc = (raiz.match(/self\.__next_f\.push\(/g) ?? []).length
  if (blocosDoRsc === 0) falhas.push('raiz / (HTML): sem os dados do RSC (self.__next_f.push)')

  console.log(
    `[${informacoes.project.name}] marcadores procurados: ${MARCADORES.length} · corpos lidos: ${corpos.length + 1}` +
      ` · blocos de dados do RSC na raiz: ${blocosDoRsc}\n  ` +
      linhas.join('\n  ')
  )
  expect(falhas, `moldura no corpo com o site não publicado:\n${falhas.join('\n')}`).toEqual([])
})

test('site publicado: /qualquer.png continua 404 com a moldura (e os marcadores a enxergam)', async ({
  request,
}, informacoes) => {
  const corpo = await lerCorpo(request, '/qualquer.png', `${ORIGEM_PUBLICADO}/qualquer.png`)
  const { total, achados } = contar(corpo.texto)
  const ausentes = MARCADORES.filter(({ padrao }) => (corpo.texto.match(padrao) ?? []).length === 0)
  const comTitulo = corpo.texto.includes(TITULO_DA_404)
  const comCabecalho = /<header\b/.test(corpo.texto)
  const comRodape = /<footer\b/.test(corpo.texto)

  console.log(
    `[${informacoes.project.name}] publicado /qualquer.png: ${corpo.status} ${corpo.tipo} · ${corpo.bytes} bytes` +
      ` · marcadores presentes: ${MARCADORES.length - ausentes.length} de ${MARCADORES.length} (${total} ocorrências)` +
      ` · <header> ${comCabecalho ? 'sim' : 'não'} · <footer> ${comRodape ? 'sim' : 'não'}` +
      ` · título "${TITULO_DA_404}" ${comTitulo ? 'sim' : 'não'}\n  ${achados.join(', ')}`
  )
  expect(corpo.status).toBe(404)
  expect(
    ausentes.map(({ nome }) => nome),
    'marcadores da moldura ausentes na 404 publicada'
  ).toEqual([])
  expect(
    comCabecalho && comRodape && comTitulo,
    'a 404 publicada sem cabeçalho, rodapé ou título'
  ).toBe(true)
})
