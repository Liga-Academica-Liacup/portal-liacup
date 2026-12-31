// @vitest-environment node
/*
 * O contrato da escrita diz o mesmo que o banco (change seguranca-do-painel, D5). Só lê as
 * migrações: quem mudar um limite, uma coluna ou uma concessão num dos dois lados fica vermelho
 * aqui. O que o contrato recusa está em `ciclo-de-vida.test.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { concessoesPorColuna } from '../../../tests/barreiras/concessoes-por-coluna'
import {
  COLECOES_DE_CONTEUDO,
  conferirAlteracao,
  conferirCriacao,
  CONTRATOS,
  tamanhoMaximo,
} from './contrato-de-escrita'

const PASTA = join(process.cwd(), 'supabase', 'migrations')
const SQL = readdirSync(PASTA)
  .filter((nome) => nome.endsWith('.sql'))
  .sort()
  .map((nome) => readFileSync(join(PASTA, nome), 'utf8').replace(/\r/g, '').replace(/--.*$/gm, ''))
  .join('\n')

const CRIADAS = new Map(
  [...SQL.matchAll(/create table public\.(\w+) \(\n([\s\S]*?)\n\);/g)].map(([, tabela, corpo]) => [
    tabela,
    corpo ?? '',
  ])
)
const TABELAS = Object.keys(CONTRATOS)
/* Soma todas as migrações e desconta o que uma delas retirou (change imagem-das-noticias, D10). */
const CONCEDIDAS = concessoesPorColuna(SQL, 'authenticated')
/** Quantos campos de texto com tamanho cada coleção tem no banco. */
const LIMITES: Record<string, number> = { noticias: 4, eventos: 5 }
/** Tudo o que as migrações dizem de uma tabela: o `create table` e cada `alter table`. */
const ditoDe = (tabela: string) =>
  [
    CRIADAS.get(tabela),
    ...[...SQL.matchAll(new RegExp(`alter table public\\.${tabela}\\b([^;]*);`, 'g'))].map(
      ([, resto]) => resto
    ),
  ].join('\n')

const aceita = (tabela: string, campo: string, valor: unknown) =>
  conferirAlteracao(tabela, { [campo]: valor }).aceito
const conferidos = { limites: 0, campos: 0 }

afterAll(() => {
  process.stdout.write(
    `Contrato contra as migrações: ${conferidos.campos} campos e ${conferidos.limites} limites\n`
  )
})

it('as onze coleções são as tabelas com autoria', () => {
  const comAutoria = [...CRIADAS].filter(([, corpo]) => corpo.includes('autor_id'))
  expect(comAutoria.map(([tabela]) => tabela).sort()).toEqual([...COLECOES_DE_CONTEUDO].sort())
})

describe.each(TABELAS)('%s', (tabela) => {
  const dito = ditoDe(tabela)
  const contrato = CONTRATOS[tabela] ?? {}

  it('os campos são os que a diretoria pode gravar, menos os que esperam o painel', () => {
    const concedidas = CONCEDIDAS[tabela]?.update.colunas ?? []
    /* A situação nunca muda por aqui (imagem-das-noticias, D10; nos eventos, painel-de-eventos, D3). */
    const situacao = ['arquivado', 'publicado']
    const fora = tabela === 'noticias' ? [...situacao, 'corpo'].sort() : situacao
    expect(concedidas.filter((nome) => !Object.hasOwn(contrato, nome)).sort()).toEqual(fora)
    expect(Object.keys(contrato).filter((nome) => !concedidas.includes(nome))).toEqual([])
  })

  it('os limites de tamanho são os do banco', () => {
    const limites = [...dito.matchAll(/length\((\w+)\) (?:between (\d+) and|<=) (\d+)/g)].map(
      ([, campo = '', minimo = '0', maximo]) => [campo, Number(minimo), Number(maximo)] as const
    )
    expect(limites.length).toBe(LIMITES[tabela])
    for (const [campo, minimo, maximo] of limites) {
      const tamanhos = [minimo - 1, minimo, maximo, maximo + 1].filter((tamanho) => tamanho >= 0)
      expect(
        tamanhos.filter((tamanho) => aceita(tabela, campo, 'x'.repeat(tamanho))),
        `${tabela}.${campo}`
      ).toEqual([minimo, maximo])
      conferidos.limites += 1
    }
  })

  it('o tamanho que a tela diz é o do banco', () => {
    const limites = [...dito.matchAll(/length\((\w+)\) (?:between \d+ and|<=) (\d+)/g)]
    expect(limites).toHaveLength(LIMITES[tabela] ?? 0)
    for (const [, campo = '', maximo] of limites)
      expect(tamanhoMaximo(tabela, campo), campo).toBe(Number(maximo))
  })

  it('nulo, e obrigatório ao criar, como na tabela', () => {
    for (const [campo, regra] of Object.entries(contrato)) {
      const linha = new RegExp(
        `^\\s*(?:add column )?${campo}\\s+(?:text|date|timestamptz|integer|boolean|uuid).*$`,
        'm'
      )
      const coluna = linha.exec(dito)?.[0] ?? ''
      expect(coluna, `${tabela}.${campo} não foi achado nas migrações`).not.toBe('')
      const semPadrao = !coluna.includes('default') || dito.includes(`${campo} drop default`)
      expect(regra.opcional, `${campo}: nulo`).toBe(!coluna.includes('not null'))
      expect(regra.obrigatorioAoCriar, `${campo}: ao criar`).toBe(!regra.opcional && semPadrao)
      expect(aceita(tabela, campo, null), `${campo} = null`).toBe(regra.opcional)
      conferidos.campos += 1
    }
  })

  /* Mais estreita que a do banco, que aceita `https://a` e `https://` (change publicar-noticias, D10). */
  it('todo endereço com a regra de https do banco pede, aqui, também um domínio', () => {
    const enderecos = [...dito.matchAll(/check \((\w+) ~ '\^https:\/\/'\)/g)]
      .map(([, campo = '']) => campo)
      .filter((campo) => Object.hasOwn(contrato, campo))
    expect(enderecos).toHaveLength(1)
    for (const campo of enderecos) {
      const valores = [
        'https://a.org',
        'https://a',
        'https://',
        'HTTPS://a.org',
        ' https://a.org',
        'http://a.org',
        '',
      ]
      expect(valores.filter((valor) => aceita(tabela, campo, valor))).toEqual(['https://a.org'])
    }
  })
})

/* Change imagem-das-noticias, D1. O que o banco recusa está em tests/politicas/foto-das-noticias.test.ts. */
describe('a foto de uma notícia', () => {
  const NOME = '3f2b8c1e-5d6a-4b7c-8d9e-0f1a2b3c4d5e'

  it('o nome do arquivo é um identificador inteiro, em minúsculas, e mais nada', () => {
    const valores = [
      NOME,
      NOME.toUpperCase(),
      `${NOME}.webp`,
      `${NOME}\n`,
      `../${NOME}`,
      `{${NOME}}`,
      NOME.replaceAll('-', ''),
      'https://exemplo.org/a.webp',
      '',
      1,
    ]
    expect(valores.filter((valor) => aceita('noticias', 'foto_arquivo', valor))).toEqual([NOME])
  })
  it('a descrição não pode ser só de espaços', () => {
    const valores = ['Uma roda de conversa', ' ', '\t\n', '\u00a0', '']
    expect(valores.filter((valor) => aceita('noticias', 'foto_descricao', valor))).toEqual([
      'Uma roda de conversa',
    ])
  })
  it('nos eventos, não existe', () => {
    expect(aceita('eventos', 'foto_arquivo', NOME)).toBe(false)
    expect(aceita('eventos', 'foto_descricao', 'Uma roda')).toBe(false)
  })
})

/* Change painel-de-eventos, D1 e D3: como no banco, só espaços não é um valor. */
it.each(['tipo', 'observacao'])('eventos.%s não pode ser só de espaços', (campo) => {
  const valores = ['Roda de conversa', ' a ', ' ', '\t\n', '\u00a0', '']
  expect(valores.filter((valor) => aceita('eventos', campo, valor))).toEqual([
    'Roda de conversa',
    ' a ',
  ])
})

/* Change painel-de-noticias, D3: a pessoa corrige tudo de uma vez, e não um campo a cada envio. */
describe('todos os campos recusados de uma vez', () => {
  const ERRADOS = { titulo: '', resumo: 'certo', categoria: 'outra', autor_id: 'x', fonte: '' }
  const RECUSADOS = ['titulo', 'categoria', 'autor_id', 'fonte']

  it('na alteração e na criação', () => {
    expect(conferirAlteracao('noticias', ERRADOS)).toEqual({ aceito: false, recusados: RECUSADOS })
    expect(conferirCriacao('noticias', ERRADOS)).toEqual({ aceito: false, recusados: RECUSADOS })
  })

  it('na criação, também os obrigatórios que faltam; na alteração, não', () => {
    expect(conferirCriacao('noticias', { fonte: '' })).toEqual({
      aceito: false,
      recusados: ['fonte', 'titulo', 'categoria'],
    })
    expect(conferirCriacao('noticias', {})).toEqual({
      aceito: false,
      recusados: ['titulo', 'categoria'],
    })
    expect(conferirCriacao('eventos', { titulo: 'T' })).toEqual({
      aceito: false,
      recusados: ['data_evento'],
    })
    expect(conferirAlteracao('noticias', { resumo: 'R' }).aceito).toBe(true)
  })

  it('coleção sem contrato: recusada, sem campo a dizer', () => {
    for (const colecao of ['projetos', 'mensagens', 'constructor'])
      expect(conferirCriacao(colecao, { titulo: 'T' })).toEqual({ aceito: false, recusados: [] })
  })
})
