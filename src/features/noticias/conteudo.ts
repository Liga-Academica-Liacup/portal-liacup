/*
 * Os textos da página de Notícias.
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
  filtro: {
    /* Nome da navegação do filtro para o leitor de tela, que não aparece na tela. Rótulo de
       interface, provisório como os outros. */
    rotulo: 'Filtrar notícias por categoria',
    todas: 'Todas',
  },
  estados: {
    carregando: 'Carregando as notícias.',
    vazio: 'Nenhuma notícia publicada ainda.',
    categoriaVazia: 'Nenhuma notícia nesta categoria ainda.',
    indisponivel: 'Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.',
  },
  /* O fim do nome acessível do título com link, como nos links do rodapé. */
  abreEmNovaAba: '(abre em nova aba)',
} as const
