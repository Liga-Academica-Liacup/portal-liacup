/*
 * Regra pura das notícias, sem banco e sem React (Seção 4 dos padrões).
 *
 * Os rótulos das categorias são PROVISÓRIOS (Q3 (b) do Portão 1 da change pagina-noticias,
 * 21/12/2026): vêm do protótipo e esperam a aprovação da liga, que o gestor leva pelo
 * documento de solicitação de insumos. Trocar um rótulo é trocar uma linha aqui; o banco
 * guarda só o código.
 */
import { CATEGORIAS_DA_NOTICIA, type CategoriaDaNoticia } from './tipos'

/** O rótulo de cada categoria, na etiqueta do cartão e no filtro. Provisórios (Q3 (b)). */
export const ROTULO_DA_CATEGORIA: Readonly<Record<CategoriaDaNoticia, string>> = {
  liga: 'Notícias da liga',
  paliativos: 'Paliativos no geral',
}

/** Diz se o valor é um dos dois códigos de categoria. Comparação exata. */
export function ehCategoriaDaNoticia(valor: unknown): valor is CategoriaDaNoticia {
  return (CATEGORIAS_DA_NOTICIA as readonly unknown[]).includes(valor)
}

/**
 * A categoria pedida no endereço (`?categoria=liga`). Valor desconhecido, repetido ou
 * ausente é "Todas", sem erro (design.md, D5): devolve `undefined`.
 */
export function categoriaDaBusca(
  valor: string | readonly string[] | undefined
): CategoriaDaNoticia | undefined {
  return typeof valor === 'string' && ehCategoriaDaNoticia(valor) ? valor : undefined
}

const ENDERECO_DA_PAGINA = '/noticias'

/**
 * O endereço de uma opção do filtro: `/noticias` para "Todas", e
 * `/noticias?categoria=<código>` para uma categoria (design.md, D5). O "Tentar de novo" do
 * estado indisponível leva ao mesmo endereço em que a pessoa está (rodada 5, D5).
 */
export function enderecoDaCategoria(categoria: CategoriaDaNoticia | undefined): string {
  return categoria ? `${ENDERECO_DA_PAGINA}?categoria=${categoria}` : ENDERECO_DA_PAGINA
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/**
 * A data do cartão no formato do protótipo: "2026-08-10" vira "10 ago 2026".
 *
 * A data é de calendário, sem hora: lida pelo texto, e nunca por `new Date`, que a leria
 * como meia-noite em UTC e, em Brasília, mostraria o dia anterior (design.md, D6). Texto
 * fora do formato volta como veio, para a notícia não sumir por causa da data.
 */
export function formatarDataDaNoticia(data: string): string {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data)
  if (!partes) return data
  const [, ano, mes, dia] = partes
  const nomeDoMes = MESES[Number(mes) - 1]
  if (nomeDoMes === undefined) return data
  return `${dia} ${nomeDoMes} ${ano}`
}

/** A linha de baixo do cartão: "10 ago 2026 · <fonte>", ou só a data (Q5 (b)). */
export function linhaDaDataEFonte(data: string, fonte: string | null): string {
  const dataFormatada = formatarDataDaNoticia(data)
  return fonte ? `${dataFormatada} · ${fonte}` : dataFormatada
}
