/*
 * O desenho da borboleta da liga, como no protótipo aprovado
 * (<symbol id="borboleta">), num lugar só: o componente BorboletaDaLiga o
 * desenha nas páginas, e a imagem de compartilhamento
 * (src/app/imagem-de-compartilhamento/) o desenha na imagem. Assim as duas
 * nunca se separam.
 *
 * Os números são o desenho, no sistema de coordenadas do viewBox, e não
 * medidas de tela. As cores não moram aqui: cada um que desenha as tira dos
 * tokens.
 */
export const DESENHO_DA_BORBOLETA = {
  /** A caixa do desenho: largura 100 por altura 84. */
  viewBox: '0 0 100 84',
  largura: 100,
  altura: 84,
  asaDeTras: 'M50 42C50 42 36 6 20 8 4 10 2 30 12 38c-8 4-10 22 2 30 14 9 36-26 36-26z',
  asaDaFrente: 'M50 42s14-36 30-34c16 2 18 22 8 30 8 4 10 22-2 30-14 9-36-26-36-26z',
  asaClara: 'M50 42s-9-18-20-18-13 12-8 16c-5 4-4 14 5 16 11 2 23-14 23-14z',
  asaMaisClara: 'M50 42s9-18 20-18 13 12 8 16c5 4 4 14-5 16-11 2-23-14-23-14z',
  corpo: { x: 47.5, y: 20, largura: 5, altura: 46, raio: 2.5 },
  antenas: 'M50 22c-3-6-9-9-13-8M50 22c3-6 9-9 13-8',
} as const
