/*
 * OS NÚMEROS DA LIGA
 *
 * Para quem não programa: os quatro números que aparecem na página inicial,
 * logo abaixo do hero, moram aqui, e só aqui. Para trocar um número, troque o
 * valor abaixo. Nenhum componente precisa mudar.
 *
 * Revisar estes números faz parte da passagem de gestão
 * (docs/conteudo-institucional.md, seção 9). Na R3, o painel assume este lugar.
 *
 * De onde vem cada parte (design.md da change respostas-da-liga, "Fontes do
 * texto que vai ao ar"):
 *   - "4", "100%", "4" e "2026": docs/conteudo-institucional.md, seção 9, de
 *     07/12/2026, na ordem da frase "Os indicadores aprovados (...)". Um valor
 *     pode ser número ou porcentagem, com o sinal;
 *   - os rótulos: os do protótipo exportado em 07/12/2026, rótulos de
 *     interface (REFERENCIA-VISUAL.md, seção 7, linha "Inicial, números";
 *     Gabriel, 07/12/2026, respostas-da-liga).
 *
 * Quem confere este arquivo é o `conteudo.test.ts`: quantidade diferente de
 * quatro, número vazio ou rótulo vazio deixam `npm test` vermelho, nomeando o
 * item. Se o texto bate com o documento, quem confere é o teste de ponta a
 * ponta, que lê o documento.
 */
import type { NumerosDaLiga } from './tipos'

export const NUMEROS_DA_LIGA: NumerosDaLiga = [
  { valor: '4', rotulo: 'frentes de trabalho' },
  { valor: '100%', rotulo: 'eventos gratuitos' },
  { valor: '4', rotulo: 'ações realizadas' },
  { valor: '2026', rotulo: 'ano de fundação' },
]
