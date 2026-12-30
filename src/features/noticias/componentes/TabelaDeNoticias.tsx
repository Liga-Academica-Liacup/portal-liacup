/*
 * A lista do painel (change painel-de-noticias, D7): uma tabela a partir da largura em que ela cabe e, no
 * celular, um cartão por notícia, como no protótipo. O HTML é um só, e quem muda a forma é o CSS.
 *
 * OS PAPÉIS ESTÃO ESCRITOS (`role`) porque, com o `display` de um cartão, o Safari deixa de tratar a tabela
 * como tabela, e o leitor de tela perderia o nome de cada coluna.
 *
 * No cartão, o nome da coluna vem antes de cada valor, pelo `data-rotulo`. A situação é sempre escrita: a
 * cor da etiqueta só ajuda. A última coluna, a das ações, não tem título, porque o nome está em cada ícone.
 */
/* eslint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role --
   os papéis repetidos são de propósito: ver "OS PAPÉIS ESTÃO ESCRITOS", acima. */
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { TEXTOS_DA_LISTA } from '../conteudo'
import { ROTULO_DA_CATEGORIA } from '../regras'
import type { NoticiaDaLista } from '../tipos'
import { AcoesDaNoticia } from './AcoesDaNoticia'
import { EtiquetaDaSituacao } from './EtiquetaDaSituacao'
import estilos from './TabelaDeNoticias.module.css'

const { colunas } = TEXTOS_DA_LISTA

type PropsDaTabela = {
  itens: readonly NoticiaDaLista[]
  lado: Lado
}

export function TabelaDeNoticias({ itens, lado }: PropsDaTabela) {
  return (
    <table role="table" className={estilos.tabela}>
      <thead role="rowgroup" className={estilos.cabeca}>
        <tr role="row">
          {Object.entries(colunas).map(([coluna, nome]) => (
            <th key={coluna} role="columnheader" scope="col">
              {nome}
            </th>
          ))}
          <td role="cell" />
        </tr>
      </thead>
      <tbody role="rowgroup">
        {itens.map((noticia) => (
          <tr key={noticia.id} role="row" className={estilos.linha}>
            <td role="cell" className={estilos.titulo}>
              {noticia.titulo}
            </td>
            <td role="cell" data-rotulo={colunas.categoria}>
              {noticia.categoria ? ROTULO_DA_CATEGORIA[noticia.categoria] : null}
            </td>
            <td role="cell" data-rotulo={colunas.fonte}>
              {noticia.fonte}
            </td>
            <td
              role="cell"
              data-rotulo={colunas.link}
              className={noticia.temLink ? estilos.comLink : estilos.semLink}
            >
              {noticia.temLink ? TEXTOS_DA_LISTA.comLink : TEXTOS_DA_LISTA.semLink}
            </td>
            <td role="cell" data-rotulo={colunas.situacao} className={estilos.situacao}>
              <EtiquetaDaSituacao situacao={noticia.situacao} />
            </td>
            <td role="cell" className={estilos.acao}>
              <AcoesDaNoticia noticia={noticia} lado={lado} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
