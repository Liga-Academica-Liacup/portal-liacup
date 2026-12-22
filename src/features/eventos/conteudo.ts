import { CONTATO_DA_LIGA } from '@/componentes/padroes/contato-da-liga'

/*
 * Os textos da página de Eventos e do bloco da agenda na inicial.
 *
 * PROVISÓRIOS, À ESPERA DA LIGA (Q3 (a) e Q5 (a) do Portão 1 da change pagina-eventos,
 * aprovadas pelo gestor em 21/12/2026). "Eventos", "Agenda da Liga", os nomes das abas e
 * "Inscrição prévia" vêm do protótipo; o resto foi proposto na Q3. O gestor leva todos à
 * liga, com os das notícias. Quando ela responder, o texto aprovado entra no
 * docs/conteudo-institucional.md e troca o daqui, sem reescrita.
 *
 * As exceções são texto do conteudo-institucional.md (§2.0), sem mudar palavra, e o
 * conteudo.test.ts confere contra o documento: o apoio do bloco da inicial, e o estado sem
 * próximos, que é a frase da agenda dividida no ponto em título e apoio. O @ do Instagram vem de
 * contato-da-liga.ts.
 *
 * A descrição para o buscador não mora aqui: é a frase do §2.0, na lista única
 * (src/lib/utils/paginas-publicas.json), Q2 (a).
 */
export const CONTEUDO_DOS_EVENTOS = {
  sobretitulo: 'Eventos',
  titulo: 'Agenda da Liga',
  abas: {
    /* Nome da navegação para o leitor de tela, que não aparece na tela. */
    rotulo: 'Escolher entre próximos e anteriores',
    proximos: 'Próximos',
    anteriores: 'Anteriores',
  },
  /* O bloco "Próximos eventos" da inicial (change inicio-com-agenda-e-noticias, D3). Os três
     rótulos são do protótipo, PROVISÓRIOS, à espera da liga; o apoio é o do §2.0.
     "Últimos eventos", sem evento futuro, também é PROVISÓRIO (D3b; gestor, 22/12/2026). */
  blocoDaInicial: {
    sobretitulo: 'Agenda',
    titulo: 'Próximos eventos',
    tituloSemProximos: 'Últimos eventos',
    apoio:
      'Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de artigos.',
    verAgenda: 'Ver agenda completa',
    /* O nome acessível do @ na frase sem eventos, como na faixa do processo seletivo. */
    nomeDoLinkDoInstagram: `Instagram da LIACUP, ${CONTATO_DA_LIGA.instagram.valor} (abre em nova aba)`,
  },
  /* A linha do cartão com link de inscrição, no lugar da observação do protótipo. */
  inscricao: 'Inscrição prévia',
  /* O fim do nome acessível do título com link. */
  abreEmNovaAba: '(abre em nova aba)',
  estadosDaLista: {
    semProximos: {
      titulo: 'Nosso próximo encontro está sendo preparado.',
      texto: `Enquanto isso, acompanhe a Liga no Instagram ${CONTATO_DA_LIGA.instagram.valor}.`,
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
} as const
