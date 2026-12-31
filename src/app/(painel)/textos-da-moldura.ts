/*
 * OS TEXTOS DA MOLDURA DO PAINEL, que aparecem em toda tela com sessão, de qualquer seção (changes
 * painel-de-noticias, D8, e painel-de-eventos, D2). PROVISÓRIOS, à espera do aval do Gabriel.
 *
 * Ficam aqui, junto de quem os usa, a TelaDoPainel, e não dentro de uma feature: o textos-do-painel.test.ts
 * confere que nenhuma os escreve de volta.
 */
export const TEXTOS_DA_MOLDURA = {
  /* Protótipo: o alto do menu. */
  marca: 'LIACUP',
  lugar: 'Painel',
  inicio: 'Início',
  noticias: 'Notícias',
  eventos: 'Eventos',
  'processo-seletivo': 'Processo seletivo',
  abrirMenu: 'Abrir menu',
  fecharMenu: 'Fechar menu',
} as const
