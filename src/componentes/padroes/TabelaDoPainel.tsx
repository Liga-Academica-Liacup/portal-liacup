/*
 * O QUE É
 * A tabela das listas do painel (changes painel-de-noticias, D7, e painel-de-eventos, D2): uma tabela a partir da
 * largura em que ela cabe e, no celular, um cartão por item, como no protótipo. O HTML é um só, e quem muda a
 * forma é o CSS.
 *
 * QUANDO USAR
 * Pela ListaComBusca, que cuida dos outros estados da lista. Quem usa diz as colunas e as ações de cada linha.
 *
 * OS PAPÉIS ESTÃO ESCRITOS (`role`) porque, com o `display` de um cartão, o Safari deixa de tratar a tabela
 * como tabela, e o leitor de tela perderia o nome de cada coluna.
 *
 * No cartão, o nome da coluna vem antes de cada valor, pelo `data-rotulo`, e o valor vazio some. A última
 * coluna, a das ações, não tem título, porque o nome está em cada ícone.
 */
/* eslint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role --
   os papéis repetidos são de propósito: ver "OS PAPÉIS ESTÃO ESCRITOS", acima. */
import type { ReactNode } from 'react'
import estilos from './TabelaDoPainel.module.css'

/**
 * `numa-linha`: texto curto, que não quebra. `destaque`: a cor de quem pede atenção. `palavra-comprida`: o texto que tem
 * uma palavra maior que a coluna, como um endereço colado: ela quebra dentro da coluna, em vez de alargar a página.
 */
export type AparenciaDaCelula = 'comum' | 'numa-linha' | 'destaque' | 'palavra-comprida'

export type ColunaDoPainel<Item> = {
  /** O título da coluna, que não se repete. */
  readonly nome: string
  /** O que vai na célula. Com `null`, ela some do cartão. */
  readonly valor: (item: Item) => ReactNode
  /** Padrão: `comum`. Não vale para a primeira coluna. */
  readonly aparencia?: (item: Item) => AparenciaDaCelula
}

/** A primeira é o título do item, que no celular é o do cartão. */
export type ColunasDoPainel<Item> = readonly [ColunaDoPainel<Item>, ...ColunaDoPainel<Item>[]]

const CLASSE_DA_APARENCIA: Readonly<Record<AparenciaDaCelula, string | undefined>> = {
  comum: undefined,
  'numa-linha': estilos.numaLinha,
  destaque: estilos.destaque,
  'palavra-comprida': estilos.palavraComprida,
}

type PropsDaTabela<Item> = {
  itens: readonly Item[]
  colunas: ColunasDoPainel<Item>
  /** As ações da linha: um AcoesDaLinha. */
  acoes: (item: Item) => ReactNode
}

export function TabelaDoPainel<Item extends { readonly id: string }>(props: PropsDaTabela<Item>) {
  const { itens, colunas, acoes } = props
  const [titulo, ...outras] = colunas
  return (
    <table role="table" className={estilos.tabela}>
      <thead role="rowgroup" className={estilos.cabeca}>
        <tr role="row">
          {colunas.map(({ nome }) => (
            <th key={nome} role="columnheader" scope="col">
              {nome}
            </th>
          ))}
          <td role="cell" />
        </tr>
      </thead>
      <tbody role="rowgroup">
        {itens.map((item) => (
          <tr key={item.id} role="row" className={estilos.linha}>
            <td role="cell" className={estilos.titulo}>
              {titulo.valor(item)}
            </td>
            {outras.map(({ nome, valor, aparencia }) => (
              <td
                key={nome}
                role="cell"
                data-rotulo={nome}
                className={CLASSE_DA_APARENCIA[aparencia?.(item) ?? 'comum']}
              >
                {valor(item)}
              </td>
            ))}
            <td role="cell" className={estilos.acao}>
              {acoes(item)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
