import { afterAll, describe, expect, it } from 'vitest'
import {
  ENDERECO_DO_SITE,
  IMAGEM_DE_COMPARTILHAMENTO,
  enderecoAbsoluto,
  montarMetadados,
  ICONES_DA_ABA,
  montarMetadadosDaPaginaNaoEncontrada,
} from './metadados'
import { TODAS_AS_PAGINAS } from './paginas-publicas'

/*
 * Confere o montarMetadados (design.md da pagina-processo-seletivo, D10): cada
 * página da lista ganha título, descrição, canônico absoluto e Open Graph a
 * partir da entrada dela, e nada que outro layout já dá.
 *
 * Percorre a lista de verdade, no ar ou não (a /noticias da R2 também), então
 * página nova entra na conta sozinha. O
 * número de páginas conferidas sai impresso no fim (RP-12).
 */
let paginasConferidas = 0

describe('montarMetadados', () => {
  it.each(TODAS_AS_PAGINAS.map((pagina) => [pagina.endereco, pagina] as const))(
    'monta os metadados de %s a partir da entrada da lista',
    (endereco, pagina) => {
      const metadados = montarMetadados(endereco)
      expect(metadados.title).toEqual({ absolute: pagina.titulo })
      expect(metadados.description).toBe(pagina.descricao)
      expect(String(metadados.metadataBase)).toBe(`${ENDERECO_DO_SITE}/`)
      expect(metadados.alternates?.canonical).toBe(endereco)
      // O canônico absoluto é o endereço do site seguido do da página.
      const canonico = new URL(
        String(metadados.alternates?.canonical),
        String(metadados.metadataBase)
      )
      expect(canonico.href).toBe(`${ENDERECO_DO_SITE}${endereco}`)
      expect(metadados.openGraph).toEqual({
        title: pagina.titulo,
        description: pagina.descricao,
        url: endereco,
        locale: 'pt_BR',
        type: 'website',
        // A imagem de compartilhamento (preparar-lancamento, D7): 1200 por 630, com texto alternativo.
        images: [
          { url: '/imagem-de-compartilhamento', width: 1200, height: 630, alt: 'Logo da LIACUP' },
        ],
      })
      paginasConferidas += 1
    }
  )

  it('não repete o que a raiz e o layout das páginas públicas já dão', () => {
    const metadados = montarMetadados('/')
    expect(metadados.icons).toBeUndefined()
    expect(Object.keys(metadados).sort()).toEqual(
      ['alternates', 'description', 'metadataBase', 'openGraph', 'title'].sort()
    )
  })

  it('lança erro para endereço fora da lista, nomeando o endereço', () => {
    expect(() => montarMetadados('/endereco-que-nao-existe')).toThrow(
      '"/endereco-que-nao-existe" não está na lista'
    )
    expect(() => montarMetadados('/processo')).toThrow('"/processo" não está na lista')
  })

  it('a página de não encontrada tem o título no formato do site, o ícone das públicas e nenhuma descrição', () => {
    expect(montarMetadadosDaPaginaNaoEncontrada()).toEqual({
      title: { absolute: 'Página não encontrada · LIACUP' },
      description: null,
      icons: ICONES_DA_ABA,
    })
  })

  it('o endereço absoluto é o do site seguido do caminho, como o canônico', () => {
    expect(enderecoAbsoluto('/')).toBe(`${ENDERECO_DO_SITE}/`)
    expect(enderecoAbsoluto('/sobre')).toBe(`${ENDERECO_DO_SITE}/sobre`)
    expect(enderecoAbsoluto(IMAGEM_DE_COMPARTILHAMENTO.endereco)).toBe(
      `${ENDERECO_DO_SITE}/imagem-de-compartilhamento`
    )
  })

  afterAll(() => {
    process.stdout.write(
      `Páginas com metadados conferidos: ${paginasConferidas} de ${TODAS_AS_PAGINAS.length}\n`
    )
  })
})
