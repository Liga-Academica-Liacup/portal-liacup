/*
 * @vitest-environment node
 *
 * As migrações de acesso batem com as tabelas e com a lista nominal do verificador (change
 * papeis-da-diretoria-no-banco-2, D1, D5 e D6).
 *
 * Só lê arquivos: o que o banco de fato recusa é provado por tests/politicas/.
 */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  COLECOES,
  COLUNAS_DO_PUBLICO,
  LISTA_NOMINAL,
} from '../../scripts/verificar-rls/lista-nominal.mjs'

const PASTA = new URL('../../supabase/migrations/', import.meta.url)
const ler = (nome) =>
  readFileSync(new URL(nome, PASTA), 'utf8').replace(/\r/g, '').replace(/--.*$/gm, '')
const TODAS = readdirSync(PASTA)
  .filter((nome) => nome.endsWith('.sql'))
  .sort()
  .map(ler)
  .join('\n')

// As colunas de cada tabela, pelo `create table` e pelo `alter table … add column`.
function colunasDasTabelas(sql) {
  const tabelas = {}
  for (const [, tabela, corpo] of sql.matchAll(/create table public\.(\w+) \(\n([\s\S]*?)\n\);/g)) {
    tabelas[tabela] = [...corpo.matchAll(/^ {2}([a-z_]+)\s/gm)].map(([, coluna]) => coluna)
  }
  for (const [, tabela, resto] of sql.matchAll(/alter table public\.(\w+)([^;]*);/g)) {
    for (const [, coluna] of resto.matchAll(/add column (?:if not exists )?(\w+)/g)) {
      tabelas[tabela].push(coluna)
    }
  }
  return tabelas
}
const TABELAS = colunasDasTabelas(TODAS)

describe('as concessões por coluna, da 0016 em diante', () => {
  // A 0016 tira tudo (`revoke all`) e concede coluna a coluna; as seguintes acrescentam
  // (0017: noticias.categoria e noticias.fonte). Nenhuma migração antes da 0016 concede
  // por coluna.
  const concedidas = {}
  for (const [, colunas, tabela] of TODAS.matchAll(
    /grant select\s*\(([^)]+)\)\s*on public\.(\w+) to anon;/g
  )) {
    concedidas[tabela] = [
      ...(concedidas[tabela] ?? []),
      ...colunas.split(',').map((coluna) => coluna.trim()),
    ]
  }

  it('são 13 tabelas, e as 11 coleções são as que têm autor_id', () => {
    expect(Object.keys(TABELAS)).toHaveLength(13)
    const comAutor = Object.keys(TABELAS).filter((t) => TABELAS[t].includes('autor_id'))
    expect(comAutor).toHaveLength(11)
    expect(comAutor.sort()).toEqual([...COLECOES].sort())
  })
  for (const tabela of COLECOES) {
    it(`${tabela}: o público lê todas as colunas menos autor_id, na migração e na lista`, () => {
      const esperadas = TABELAS[tabela].filter((coluna) => coluna !== 'autor_id').sort()
      expect([...concedidas[tabela]].sort()).toEqual(esperadas)
      expect([...COLUNAS_DO_PUBLICO[tabela]].sort()).toEqual(esperadas)
    })
  }
})

describe('a 0015, os endereços', () => {
  it('toda coluna de endereço das coleções só aceita https, e são 10', () => {
    const deEndereco = COLECOES.flatMap((tabela) =>
      TABELAS[tabela]
        .filter((coluna) => /(^|_)(url|link)(_|$)/.test(coluna))
        .map((coluna) => `${tabela}.${coluna}`)
    )
    const restritas = [
      ...TODAS.matchAll(/alter table public\.(\w+)\s+(add constraint [^;]*);/g),
    ].flatMap(([, tabela, regras]) =>
      [...regras.matchAll(/check \((\w+) ~ '\^https:\/\/'\)/g)].map(
        ([, coluna]) => `${tabela}.${coluna}`
      )
    )
    expect(restritas).toHaveLength(10)
    expect(restritas.sort()).toEqual(deEndereco.sort())
  })
})

describe('a 0014, o papel', () => {
  const papel = ler('0014_papel_da_diretoria.sql')

  it('a função roda com o poder do dono, com search_path fixo, e lê só app_metadata', () => {
    expect(papel).toMatch(/security definer\s+set search_path = ''/)
    expect(papel).toContain('raw_app_meta_data')
    expect(papel).not.toContain('raw_user_meta_data')
    expect(papel).toContain("in ('administrador', 'editor')")
  })
  it('só authenticated a executa', () => {
    expect(papel).toContain('revoke all on function privado.abre_o_banco() from public, anon;')
    const concessoes = [...papel.matchAll(/^grant .* to (\w+);$/gm)].map(([, quem]) => quem)
    expect(concessoes).toEqual(['authenticated', 'authenticated'])
  })
})

describe('o corpo das funções', () => {
  // Sem tirar os comentários: os de dentro do corpo também vão para o banco.
  const inteiras = readdirSync(PASTA)
    .filter((nome) => nome.endsWith('.sql'))
    .sort()
    .map((nome) => readFileSync(new URL(nome, PASTA), 'utf8').replaceAll('\r\n', '\n'))
    .join('\n')
  // A última definição vale: é ela que fica no banco.
  const corpos = Object.fromEntries(
    [
      ...inteiras.matchAll(
        /^create (?:or replace )?function ([\w.]+\([^)]*\))\n[\s\S]*?^as \$\$([\s\S]*?)\$\$;/gm
      ),
    ].map(([, nome, corpo]) => [nome, createHash('md5').update(corpo).digest('hex')])
  )
  // A do graphql_public é da plataforma e não vem de migração: o corpo dela foi medido no
  // banco local e no projeto de teste (M2 da papeis-da-diretoria-no-banco-3), e é conferido
  // em verificar-rls-esquemas.test.mjs.
  const daLista = Object.fromEntries(
    LISTA_NOMINAL.filter(
      ({ tipo, objeto }) => tipo === 'funcao' && !objeto.startsWith('graphql_public.')
    ).map(({ objeto, detalhe }) => [objeto, /, corpo md5 ([0-9a-f]{32})$/.exec(detalhe)?.[1]])
  )

  it('são 3 funções, e o resumo de cada uma na lista é o da migração', () => {
    expect(Object.keys(corpos)).toHaveLength(3)
    expect(daLista).toEqual(corpos)
  })
})
