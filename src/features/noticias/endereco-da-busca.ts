/*
 * O endereço da lista do painel com a busca e o filtro (change publicar-noticias, D7), para "Tentar de
 * novo" voltar ao mesmo lugar. O filtro já passou por `filtroDaLista`, e o texto entra codificado.
 */
import type { FiltroDaLista } from './tipos'

/** `lista` é o endereço dela, sem busca. Sem filtro nenhum, é ele que volta. */
export function enderecoDaBusca(lista: string, { busca, situacao }: FiltroDaLista): string {
  const campos = new URLSearchParams()
  if (busca !== '') campos.set('busca', busca)
  if (situacao) campos.set('situacao', situacao)
  return campos.size > 0 ? `${lista}?${campos}` : lista
}
