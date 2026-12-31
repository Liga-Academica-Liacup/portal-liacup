import { describe, expect, it } from 'vitest'
import { montarMetadados } from '@/lib/utils/metadados'
import { CONTEUDO_DAS_NOTICIAS, ERROS_DA_FOTO, TEXTOS_DA_FOTO } from './conteudo'

/* Os textos provisórios da página (Q4 (a) do Portão 1 da pagina-noticias, 21/12/2026). */
describe('os textos da página de Notícias', () => {
  it('são os aprovados na Q4 (a)', () => {
    expect(CONTEUDO_DAS_NOTICIAS).toMatchObject({
      sobretitulo: 'Notícias',
      titulo: 'O que a Liga tem feito',
      abertura:
        'Notícias da liga e do campo dos cuidados paliativos no geral. Os cards com o ícone de link abrem a publicação original em uma nova aba.',
      blocoDaInicial: {
        sobretitulo: 'Notícias',
        titulo: 'O que anda acontecendo',
        todas: 'Todas as notícias',
      },
      mostrarMais: { rotulo: 'Mostrar mais', aviso: 'Mostrando {quantas} notícias.' },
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

  it('as frases da Q4 (a) estão sem mudança: a do indisponível, dividida no ponto, é a original', () => {
    const { vazio, semResultado, indisponivel } = CONTEUDO_DAS_NOTICIAS.estadosDaLista
    expect(vazio.titulo).toBe('Nenhuma notícia publicada ainda.')
    expect(semResultado.titulo).toBe('Nenhuma notícia nesta categoria ainda.')
    expect(`${indisponivel.titulo} ${indisponivel.texto}`).toBe(
      'Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.'
    )
  })

  it('a descrição para o buscador é a abertura, e o título da aba é "Notícias · LIACUP"', () => {
    const metadados = montarMetadados('/noticias')
    expect(metadados.description).toBe(CONTEUDO_DAS_NOTICIAS.abertura)
    expect(metadados.title).toEqual({ absolute: 'Notícias · LIACUP' })
    expect(metadados.alternates?.canonical).toBe('/noticias')
  })
})

/* A tabela do D9 da change imagem-das-noticias, linha por linha, copiada à mão. PROVISÓRIOS. */
it('os textos da foto são os do D9, sem nenhum a mais nem a menos', () => {
  const D9 = [
    ...['Imagem', 'Descrição da imagem', 'Escolher foto', 'Trocar a foto'],
    'JPG, PNG ou WebP. Se houver foto, a descrição é obrigatória.',
    'A foto pode ter até 3,5 MB. Com um arquivo maior que isso, a página pode perder o que você escreveu.',
    'Conte o que se vê, para quem não vê a foto: as pessoas, o lugar e o que acontece. Não escreva nomes. Exemplo: Estudantes conversam em roda numa sala de aula.',
    ...['Tirar a foto', 'Ao salvar, ela é apagada e não dá para recuperar.'],
    'Prévia da foto escolhida',
    /* Do D9 da painel-de-eventos. */
    'Não usar esta foto',
    'Este arquivo não é uma foto JPG, PNG ou WebP.',
    'Não conseguimos abrir esta foto. Escolha outra.',
    'Esta foto é grande demais. Escolha uma menor.',
    'Esta imagem tem movimento. Escolha uma foto parada.',
    ...['Descreva a foto.', 'Escolha a foto ou apague a descrição.'],
    'Escolha a foto de novo: o navegador não a guardou.',
    'Não foi possível guardar a foto agora, e nada foi salvo. Tente de novo em alguns minutos.',
  ]
  const daqui = [...Object.values(TEXTOS_DA_FOTO), ...Object.values(ERROS_DA_FOTO)]
  expect(daqui.sort()).toEqual(D9.sort())
})
