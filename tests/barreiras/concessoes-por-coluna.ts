/*
 * O QUE CADA PAPEL FICA PODENDO, COLUNA A COLUNA, depois de todas as migrações, na ordem delas (change
 * imagem-das-noticias, D10). Não é teste: usam-no o do contrato de escrita, em src/lib/supabase/, e o
 * das migrações de acesso, aqui ao lado.
 *
 * SOMA O `grant` E DESCONTA O `revoke`, como o Postgres: retirar da tabela tira também das colunas, e
 * retirar da coluna não muda nada para quem tem a tabela inteira. Só lê o SQL escrito: o `grant`
 * montado dentro de um `do` não aparece. O da 0012, o único, a 0016 apaga com tudo o mais.
 *
 * A COLUNA QUE SAI LEVA AS CONCESSÕES DELA (change publicar-eventos, D6), como no Postgres: criada de novo
 * com o mesmo nome, nasce sem nenhuma. Quem tem a tabela inteira continua a alcançar a coluna nova.
 */
export const OPERACOES = ['select', 'insert', 'update'] as const
type Operacao = (typeof OPERACOES)[number]

/** `inteira`: a concessão é da tabela, e vale para toda coluna, também para as que vierem. */
type Concessao = { inteira: boolean; colunas: string[] }
export type ConcessoesDaTabela = Record<Operacao, Concessao>

const nenhuma = (): ConcessoesDaTabela => ({
  select: { inteira: false, colunas: [] },
  insert: { inteira: false, colunas: [] },
  update: { inteira: false, colunas: [] },
})

const COMANDO =
  /^(grant|revoke)\s+([^;]+?)\s+on\s+([^;]+?)\s+(?:to|from)\s+([^;]+);|^\s*alter table public\.(\w+)([^;]*);/gm

/** As colunas que um `alter table` apaga, também de dentro de um `do`, como o da 0025. */
export const colunasQueSaem = (alteracao: string): string[] =>
  [...alteracao.matchAll(/\bdrop column (?:if exists )?(\w+)/g)].map(([, coluna = '']) => coluna)

/** As operações do comando, com as colunas de cada uma, ou `null` quando é a tabela inteira. */
function operacoesDe(texto: string): [Operacao, string[] | null][] {
  if (/^all\b/.test(texto)) return OPERACOES.map((operacao) => [operacao, null])
  return [...texto.matchAll(/\b(select|insert|update)\b\s*(?:\(([^)]+)\))?/g)].map(
    ([, operacao, colunas]) => [
      operacao as Operacao,
      colunas === undefined ? null : colunas.split(',').map((coluna) => coluna.trim()),
    ]
  )
}

/** `sql`: as migrações juntas, na ordem do nome, com quebra em LF e sem os comentários de linha. */
export function concessoesPorColuna(
  sql: string,
  papel: 'anon' | 'authenticated'
): Record<string, ConcessoesDaTabela> {
  const tabelas: Record<string, ConcessoesDaTabela> = {}
  for (const achado of sql.matchAll(COMANDO)) {
    const [, comando, oQue = '', alvo = '', papeis = '', alterada = '', alteracao = ''] = achado
    if (comando === undefined) {
      const saem = colunasQueSaem(alteracao)
      for (const concessao of Object.values(tabelas[alterada] ?? {}))
        concessao.colunas = concessao.colunas.filter((coluna) => !saem.includes(coluna))
      continue
    }
    if (/^(?:function|schema)\b/.test(alvo)) continue
    if (!papeis.split(',').some((um) => um.trim() === papel)) continue
    const alvos = /^all tables\b/.test(alvo)
      ? Object.keys(tabelas)
      : [...alvo.matchAll(/public\.(\w+)/g)].map(([, tabela = '']) => tabela)

    for (const tabela of alvos) {
      /* Retirar de quem nunca teve não cria concessão nenhuma. */
      if (comando === 'revoke' && !Object.hasOwn(tabelas, tabela)) continue
      const daTabela = (tabelas[tabela] ??= nenhuma())
      for (const [operacao, colunas] of operacoesDe(oQue)) {
        const atual = daTabela[operacao]
        if (comando === 'grant') {
          if (colunas === null) atual.inteira = true
          else atual.colunas = [...new Set([...atual.colunas, ...colunas])]
        } else if (colunas === null) daTabela[operacao] = nenhuma()[operacao]
        else atual.colunas = atual.colunas.filter((coluna) => !colunas.includes(coluna))
      }
    }
  }
  return tabelas
}
