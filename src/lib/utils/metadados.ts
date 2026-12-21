/*
 * Os metadados de cada página pública: título, descrição, endereço canônico e
 * os dados de compartilhamento (Open Graph). Uma função só, para nenhuma página
 * escrevê-los à mão (docs/PADROES-DE-CODIGO.md, seção 11).
 *
 * Cada página da lista declara:
 *
 *   export const metadata = montarMetadados('/processo-seletivo')
 *
 * e a função lê o título e a descrição da entrada dela na lista única
 * (paginas-publicas.json). Página nova na lista ganha os metadados sem ninguém
 * escrevê-los.
 *
 * O que a função NÃO repete, porque outro lugar já dá: o idioma e as fontes
 * (src/app/layout.tsx) e os ícones da aba (ICONES_DA_ABA, mais abaixo neste
 * arquivo, que o layout de (publicas) e a 404 usam). O layout
 * raiz não muda: a página em construção da produção continua com o título e a
 * descrição de hoje (decisão do Gabriel, Q5 (a) da pagina-processo-seletivo).
 */
import type { Metadata } from 'next'
import { FIM_DO_TITULO, TODAS_AS_PAGINAS } from './paginas-publicas'

/** O endereço oficial do site. O canônico de toda página parte dele. */
export const ENDERECO_DO_SITE = 'https://liacup.com.br'

/** O endereço absoluto de um caminho do site. Ex.: "/sobre" vira "https://liacup.com.br/sobre". */
export function enderecoAbsoluto(caminho: string): string {
  return new URL(caminho, ENDERECO_DO_SITE).href
}

/*
 * A imagem de compartilhamento: a que aparece quando alguém manda o link de uma
 * página da lista numa rede social ou num aplicativo de mensagem. É gerada na
 * compilação por src/app/imagem-de-compartilhamento/route.tsx, com a logo e as
 * borboletas (Q4 (a) do gestor, preparar-lancamento; design.md, D7). Vai só
 * para as páginas da lista, por esta função, e não para a página em construção.
 */
export const IMAGEM_DE_COMPARTILHAMENTO = {
  endereco: '/imagem-de-compartilhamento',
  largura: 1200,
  altura: 630,
  textoAlternativo: 'Logo da LIACUP',
} as const

/*
 * O ícone da aba das páginas públicas: a logo da liga (REFERENCIA-VISUAL.md,
 * seção 7). Usado pelo layout de (publicas) e pela página de não encontrada
 * publicada, e por nenhum arquivo de convenção do Next (favicon.ico, icon.png),
 * porque esses valeriam para toda rota, e a página em construção da produção
 * não muda até o lançamento.
 *
 * Os quatro arquivos de public/ são cópias exatas, sem redimensionar, das
 * variantes de assets/: icone-da-aba-32, -48 e -96 vêm de logo-liacup-32, -48 e
 * -96, e icone-da-tela-de-inicio-180 vem de logo-liacup-180 (o ícone que o
 * iPhone usa ao pôr o site na tela de início). Os tamanhos 192 e 512 do Android
 * ficam para o manifesto web, que é da lancamento-r1.
 */
export const ICONES_DA_ABA: NonNullable<Metadata['icons']> = {
  icon: [
    { url: '/icone-da-aba-32.png', sizes: '32x32', type: 'image/png' },
    { url: '/icone-da-aba-48.png', sizes: '48x48', type: 'image/png' },
    { url: '/icone-da-aba-96.png', sizes: '96x96', type: 'image/png' },
  ],
  apple: [{ url: '/icone-da-tela-de-inicio-180.png', sizes: '180x180', type: 'image/png' }],
}

/** O título da aba da página de não encontrada (REFERENCIA-VISUAL.md, seção 7; Q2 (a)). */
export const TITULO_DA_PAGINA_NAO_ENCONTRADA = 'Página não encontrada'

/**
 * Monta os metadados da página do endereço dado. Endereço fora da lista lança
 * erro, e o erro aparece na compilação (`npm run build`), antes de ir ao ar.
 */
export function montarMetadados(endereco: string): Metadata {
  /* Todas as páginas, no ar ou não: o metadado é da página. Quem a tira do ar é o
     interruptor (src/proxy.ts), e a página fora do ar nem roda (pagina-noticias, D1). */
  const pagina = TODAS_AS_PAGINAS.find((entrada) => entrada.endereco === endereco)
  if (!pagina) {
    throw new Error(
      `O endereço "${endereco}" não está na lista de páginas públicas ` +
        '(src/lib/utils/paginas-publicas.json). Acrescente a página à lista, com título e ' +
        'descrição, na mesma change que a cria.'
    )
  }

  return {
    metadataBase: new URL(ENDERECO_DO_SITE),
    // absolute: o título vai como está, sem modelo de título de nenhum layout.
    title: { absolute: pagina.titulo },
    description: pagina.descricao,
    alternates: { canonical: pagina.endereco },
    openGraph: {
      title: pagina.titulo,
      description: pagina.descricao,
      url: pagina.endereco,
      locale: 'pt_BR',
      type: 'website',
      images: [
        {
          url: IMAGEM_DE_COMPARTILHAMENTO.endereco,
          width: IMAGEM_DE_COMPARTILHAMENTO.largura,
          height: IMAGEM_DE_COMPARTILHAMENTO.altura,
          alt: IMAGEM_DE_COMPARTILHAMENTO.textoAlternativo,
        },
      ],
    },
  }
}

/**
 * Os metadados da página de não encontrada com o site publicado, que não está
 * na lista: o título da aba, no formato das páginas do site, e o mesmo ícone
 * da aba das páginas públicas, sem canônico nem dados de compartilhamento
 * (design.md da preparar-lancamento, D4). A descrição vai nula de propósito:
 * sem isso, a página herdaria a do layout raiz, que fala do portal, e não
 * dela. O aviso de não indexar o próprio Next põe em toda resposta 404.
 */
export function montarMetadadosDaPaginaNaoEncontrada(): Metadata {
  return {
    title: { absolute: TITULO_DA_PAGINA_NAO_ENCONTRADA + FIM_DO_TITULO },
    description: null,
    icons: ICONES_DA_ABA,
  }
}
