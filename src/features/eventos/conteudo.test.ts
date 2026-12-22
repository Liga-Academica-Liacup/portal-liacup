import { describe, expect, it } from 'vitest'
import { montarMetadados } from '@/lib/utils/metadados'
import { CONTEUDO_DOS_EVENTOS } from './conteudo'

/* Os textos provisórios da página (Q3 (a) e Q5 (a) do Portão 1 da pagina-eventos). */
describe('os textos da página de Eventos', () => {
  it('são os aprovados no Portão 1, literais', () => {
    expect(CONTEUDO_DOS_EVENTOS).toEqual({
      sobretitulo: 'Eventos',
      titulo: 'Agenda da Liga',
      abas: {
        rotulo: 'Escolher entre próximos e anteriores',
        proximos: 'Próximos',
        anteriores: 'Anteriores',
      },
      inscricao: 'Inscrição prévia',
      abreEmNovaAba: '(abre em nova aba)',
      estadosDaLista: {
        semProximos: {
          titulo: 'Nosso próximo encontro está sendo preparado.',
          texto: 'Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.',
        },
        semAnteriores: {
          titulo: 'Nenhum evento anterior por aqui ainda.',
          texto: 'Os encontros da Liga que já aconteceram vão aparecer aqui.',
        },
        indisponivel: {
          titulo: 'Não conseguimos carregar os eventos agora.',
          texto: 'Tente de novo em alguns minutos.',
        },
        acoes: {
          instagram: 'Acompanhar no Instagram',
          verProximos: 'Ver os próximos eventos',
          tentarDeNovo: 'Tentar de novo',
        },
      },
    })
  })

  it('o que a página entrega ao buscador', () => {
    const metadados = montarMetadados('/eventos')
    expect(metadados.title).toEqual({ absolute: 'Eventos · LIACUP' })
    expect(metadados.description).toBe(
      'Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de artigos.'
    )
    expect(metadados.alternates?.canonical).toBe('/eventos')
  })
})
