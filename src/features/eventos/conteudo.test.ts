import { readFileSync } from 'node:fs'
import { join } from 'node:path'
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
      blocoDaInicial: {
        sobretitulo: 'Agenda',
        titulo: 'Próximos eventos',
        tituloSemProximos: 'Últimos eventos',
        apoio:
          'Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de artigos.',
        verAgenda: 'Ver agenda completa',
        nomeDoLinkDoInstagram: 'Instagram da LIACUP, @liacup.unb (abre em nova aba)',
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

  /* Lê o documento da liga: palavra trocada aqui ou lá deixa o teste vermelho. */
  it('o apoio e a frase sem eventos são os do conteudo-institucional.md §2.0, letra por letra', () => {
    const documento = readFileSync(
      join(process.cwd(), 'docs/conteudo-institucional.md'),
      'utf8'
    ).normalize('NFC')
    const secao = documento.split(/^### /m).find((parte) => parte.startsWith('2.0 '))
    const agenda = secao?.split('**Agenda, bloco "Próximos eventos"')[1] ?? ''
    const apoio = /^- Texto de apoio, da revisão da liga: "([^"]+)"/m.exec(agenda)?.[1]
    const semEventos = /^> (.+?)\r?$/m.exec(agenda)?.[1]
    expect(CONTEUDO_DOS_EVENTOS.blocoDaInicial.apoio).toBe(apoio)
    const { titulo, texto } = CONTEUDO_DOS_EVENTOS.estadosDaLista.semProximos
    expect(`${titulo} ${texto}`).toBe(semEventos)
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
