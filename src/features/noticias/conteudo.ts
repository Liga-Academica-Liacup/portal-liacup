import { CONTATO_DA_LIGA } from '@/componentes/padroes/contato-da-liga'

/*
 * Os textos da página de Notícias e do bloco das notícias na inicial.
 *
 * PROVISÓRIOS, À ESPERA DA LIGA (Q4 (a) do Portão 1 da change pagina-noticias, aprovada
 * pelo gestor em 21/12/2026). O `docs/conteudo-institucional.md` ainda não tem a seção de
 * Notícias (§8: "Pendente"). O sobretítulo, o título e a abertura vêm do protótipo; os
 * textos dos estados foram propostos na Q4. O gestor leva todos à liga, junto com os
 * rótulos das categorias (regras.ts, Q3 (b)). Quando a liga responder, o texto aprovado
 * entra no conteudo-institucional.md e troca o daqui, sem reescrita.
 *
 * A abertura é também a descrição da página para o buscador, na lista única
 * (src/lib/utils/paginas-publicas.json): o conteudo.test.ts confere que as duas são iguais.
 */
export const CONTEUDO_DAS_NOTICIAS = {
  sobretitulo: 'Notícias',
  titulo: 'O que a Liga tem feito',
  abertura:
    'Notícias da liga e do campo dos cuidados paliativos no geral. Os cards com o ícone de link abrem a publicação original em uma nova aba.',
  /* O bloco das notícias da inicial (change inicio-com-agenda-e-noticias, D4). Rótulos do
     protótipo, PROVISÓRIOS, à espera da liga. */
  blocoDaInicial: {
    sobretitulo: 'Notícias',
    titulo: 'O que anda acontecendo',
    todas: 'Todas as notícias',
  },
  filtro: {
    /* Nome da navegação do filtro para o leitor de tela, que não aparece na tela. Rótulo de
       interface, provisório como os outros. */
    rotulo: 'Filtrar notícias por categoria',
    todas: 'Todas',
  },
  /*
   * Os estados da lista desenhados na rodada 5 (nota de design D3 a D5, no relatorio.md da
   * change). Os títulos são as frases da Q4, sem mudança; a do indisponível
   * ("Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.") se
   * divide no ponto, em título e apoio, as duas literais. Um lugar só para cada frase
   * (rodada 6): o conteudo.test.ts confere as da Q4 contra o texto escrito no teste.
   *
   * PROVISÓRIOS, À ESPERA DA LIGA, como os de cima: as frases de apoio do vazio e do sem
   * resultado são novas, propostas na rodada 5 no tom da frase da agenda
   * (conteudo-institucional.md, §2.0, que não muda), e não são texto da liga. Os três
   * rótulos das ações foram aprovados pelo Gabriel em 21/12/2026 (ponte das 16:15). O @ do
   * Instagram vem de contato-da-liga.ts.
   */
  estadosDaLista: {
    vazio: {
      titulo: 'Nenhuma notícia publicada ainda.',
      texto: `As notícias da Liga vão aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram ${CONTATO_DA_LIGA.instagram.valor}.`,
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
  },
  /* O fim do nome acessível do título com link, como nos links do rodapé. */
  abreEmNovaAba: '(abre em nova aba)',
} as const
