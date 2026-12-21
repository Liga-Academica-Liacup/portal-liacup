import { describe, expect, it } from 'vitest'
import { montarMetadados } from '@/lib/utils/metadados'
import { CONTEUDO_DAS_NOTICIAS } from './conteudo'

/* Os textos provisórios da página (Q4 (a) do Portão 1 da pagina-noticias, 21/12/2026). */
describe('os textos da página de Notícias', () => {
  it('são os aprovados na Q4 (a)', () => {
    expect(CONTEUDO_DAS_NOTICIAS).toMatchObject({
      sobretitulo: 'Notícias',
      titulo: 'O que a Liga tem feito',
      abertura:
        'Notícias da liga e do campo dos cuidados paliativos no geral. Os cards com o ícone de link abrem a publicação original em uma nova aba.',
      estados: {
        carregando: 'Carregando as notícias.',
        vazio: 'Nenhuma notícia publicada ainda.',
        categoriaVazia: 'Nenhuma notícia nesta categoria ainda.',
        indisponivel:
          'Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.',
      },
    })
  })

  it('rodada 5: os textos dos estados, as frases de apoio PROVISÓRIAS e os rótulos das ações', () => {
    expect(CONTEUDO_DAS_NOTICIAS.estadosDaLista).toEqual({
      vazio: {
        titulo: 'Nenhuma notícia publicada ainda.',
        texto:
          'As notícias da Liga vão aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.',
      },
      semResultado: {
        titulo: 'Nenhuma notícia nesta categoria ainda.',
        texto: 'Escolha outra categoria acima ou veja todas as notícias de uma vez.',
      },
      indisponivel: {
        titulo: 'Não conseguimos carregar as notícias agora.',
        texto: 'Tente de novo em alguns minutos.',
      },
      acoes: {
        instagram: 'Acompanhar no Instagram',
        verTodas: 'Ver todas as notícias',
        tentarDeNovo: 'Tentar de novo',
      },
    })
  })

  it('a frase do indisponível, dividida no ponto, é a da Q4 sem mudança', () => {
    const { titulo, texto } = CONTEUDO_DAS_NOTICIAS.estadosDaLista.indisponivel
    expect(`${titulo} ${texto}`).toBe(CONTEUDO_DAS_NOTICIAS.estados.indisponivel)
    expect(CONTEUDO_DAS_NOTICIAS.estadosDaLista.vazio.titulo).toBe(
      CONTEUDO_DAS_NOTICIAS.estados.vazio
    )
    expect(CONTEUDO_DAS_NOTICIAS.estadosDaLista.semResultado.titulo).toBe(
      CONTEUDO_DAS_NOTICIAS.estados.categoriaVazia
    )
  })

  it('a descrição para o buscador é a abertura, e o título da aba é "Notícias · LIACUP"', () => {
    const metadados = montarMetadados('/noticias')
    expect(metadados.description).toBe(CONTEUDO_DAS_NOTICIAS.abertura)
    expect(metadados.title).toEqual({ absolute: 'Notícias · LIACUP' })
    expect(metadados.alternates?.canonical).toBe('/noticias')
  })
})
