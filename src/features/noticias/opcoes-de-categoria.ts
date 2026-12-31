/*
 * As opções do campo "Categoria" do formulário do painel, na ordem do filtro do site. Quem as lê é a
 * página, no servidor, que as entrega prontas ao formulário: o componente do navegador não importa o
 * regras.ts, que traz junto o contrato de escrita.
 */
import type { OpcaoDaSelecao } from '@/componentes/ui/Selecao'
import { ROTULO_DA_CATEGORIA } from './regras'
import { CATEGORIAS_DA_NOTICIA } from './tipos'

export const OPCOES_DE_CATEGORIA: readonly OpcaoDaSelecao[] = CATEGORIAS_DA_NOTICIA.map(
  (categoria) => ({ valor: categoria, rotulo: ROTULO_DA_CATEGORIA[categoria] })
)
