/*
 * @vitest-environment node
 *
 * Os dados iniciais do banco não trazem nome de pessoa (change
 * papeis-da-diretoria-no-banco, D5, tarefa 2.4), e só mexem nas próprias linhas (change
 * papeis-da-diretoria-no-banco-2, D2, LB-03).
 *
 * Só lê arquivos: nenhum caso fala com o banco. Os nomes proibidos são lidos das seções
 * 4.1 e 4.2 de docs/conteudo-institucional.md, para não serem escritos de novo aqui.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const ler = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8')
const SEED = ler('supabase/dados-de-exemplo.sql')

/*
 * As tabelas que o texto enche, por `insert`, `copy` ou `merge`, com ou sem `public.` e
 * aspas. Lê também os comentários: um comando comentado é um que alguém pode descomentar.
 */
const tabelasEnchidas = (sql) =>
  [
    ...sql.matchAll(
      /\b(?:insert\s+into|copy|merge\s+into)\s+(?:"?public"?\s*\.\s*)?"?([a-z_]+)"?/gi
    ),
  ].map(([, tabela]) => tabela.toLowerCase())

const semComentarios = (sql) => sql.replace(/^\s*--.*$/gm, '')
const comandos = (sql) =>
  semComentarios(sql)
    .split(/;[ \t]*$/m)
    .map((comando) => comando.replace(/^\s*do \$seed\$\s+begin\b/i, '').trim())

/*
 * O que o arquivo cria e o que ele apaga, por tabela, e os `delete` fora da única forma
 * aceita: `delete from public.<tabela> where id in (<identificadores>)`.
 */
function limpezaDoSeed(sql) {
  const criados = {}
  const apagados = {}
  const semFiltro = []
  const identificadores = (texto) => [...texto.matchAll(/'([^']*)'/g)].map(([, id]) => id)
  for (const comando of comandos(sql)) {
    const cria = /^insert into public\.([a-z_]+)/i.exec(comando)
    if (cria) {
      criados[cria[1]] = [...comando.matchAll(/^\('([0-9a-f-]{36})'/gm)].map(([, id]) => id)
    }
    if (!/\bdelete\b/i.test(comando) || cria) continue
    const apaga = /^delete from public\.([a-z_]+) where id in \(([\s',0-9a-f-]+)\)$/.exec(comando)
    if (apaga) apagados[apaga[1]] = identificadores(apaga[2])
    else semFiltro.push(comando)
  }
  return { criados, apagados, semFiltro }
}

/*
 * A data de cada evento de exemplo (change leitura-de-noticias-e-eventos, D7, Q3 (a)):
 * relativa ao dia da carga, no fuso de Brasília, para o evento "futuro" não envelhecer.
 * A única forma aceita é a meia-noite de hoje em Brasília, mais ou menos N dias, mais H
 * horas, lida de volta no mesmo fuso. Data escrita por extenso, ou sem o fuso, não passa.
 */
const DATA_RELATIVA =
  /\(date_trunc\('day', now\(\) at time zone 'America\/Sao_Paulo'\) ([+-]) interval '(\d+) days' \+ interval '(\d+) hours'\) at time zone 'America\/Sao_Paulo'/

function datasDosEventos(sql) {
  const comando = comandos(sql).find((c) => /^insert into public\.eventos\b/i.test(c)) ?? ''
  const datas = {}
  for (const linha of comando.split(/^(?=\(')/m).slice(1)) {
    const id = /^\('([0-9a-f-]{36})'/.exec(linha)?.[1]
    const relativa = DATA_RELATIVA.exec(linha)
    datas[id] = {
      dataFixa: /'\d{4}-\d{2}-\d{2}/.test(linha),
      sinal: relativa?.[1],
      dias: Number(relativa?.[2]),
      horas: Number(relativa?.[3]),
    }
  }
  return datas
}

function nomesDoDocumento() {
  const documento = ler('docs/conteudo-institucional.md')
  const secao = (numero, seguinte) =>
    documento.split(`### ${numero} `)[1].split(`### ${seguinte} `)[0]
  const orientadoras = [...secao('4.1', '4.2').matchAll(/^- \*\*Profa\. Dra\. (.+?)\*\*/gm)].map(
    ([, nome]) => nome
  )
  const fundadores = secao('4.2', '4.3')
    .split('\n')
    .find((linha) => linha.includes(' · '))
    .split(' · ')
    .map((nome) => nome.trim())
  return [...orientadoras, ...fundadores]
}

describe('o supabase/dados-de-exemplo.sql', () => {
  it('não enche ligantes nem docentes, e enche só as 9 tabelas sem pessoa', () => {
    expect(tabelasEnchidas(SEED)).toEqual([
      'projetos',
      'faq',
      'noticias',
      'eventos',
      'materiais',
      'conteudos_educativos',
      'leituras',
      'galeria_albuns',
      'galeria_fotos',
    ])
  })
  it('não traz nenhum dos sete nomes do documento de conteúdo', () => {
    const nomes = nomesDoDocumento()
    expect(nomes).toHaveLength(7)
    for (const nome of nomes) {
      expect(nome.split(' ').length).toBeGreaterThan(2)
      const [primeiro, segundo] = nome.split(' ')
      expect(SEED.includes(`${primeiro} ${segundo}`)).toBe(false)
    }
  })
  it('toda limpeza filtra, e só pelos identificadores que o próprio arquivo cria', () => {
    const { criados, apagados, semFiltro } = limpezaDoSeed(SEED)
    expect(semFiltro).toEqual([])
    // Nenhum `delete` escapou da leitura, nem na mesma linha de outro comando.
    expect(semComentarios(SEED).match(/\bdelete\b/gi)).toHaveLength(9)
    expect(Object.keys(apagados)).toHaveLength(9)
    expect(apagados).toEqual(criados)
    const todos = Object.values(criados).flat()
    expect(todos).toHaveLength(27)
    expect(new Set(todos).size).toBe(27)
  })
  it('toda linha criada tem identificador fixo', () => {
    for (const comando of comandos(SEED).filter((c) => /^insert/i.test(c))) {
      const linhas = comando.split('\n').filter((linha) => linha.startsWith('('))
      expect(comando).toMatch(/^insert into public\.[a-z_]+ \(id, /)
      expect(linhas.length).toBeGreaterThan(0)
      for (const linha of linhas) expect(linha).toMatch(/^\('00000000-0000-4000-8000-\d{12}', /)
    }
  })
  it('apaga a foto antes do álbum, e tudo num comando só, que é uma transação', () => {
    expect(Object.keys(limpezaDoSeed(SEED).apagados).slice(0, 2)).toEqual([
      'galeria_fotos',
      'galeria_albuns',
    ])
    const semComentario = semComentarios(SEED).trim()
    expect(semComentario).toMatch(/^do \$seed\$\s+begin\b[\s\S]*\bend\s+\$seed\$;$/)
    expect(semComentario.split('$seed$')).toHaveLength(3)
    expect(semComentario).not.toMatch(/\b(?:commit|truncate|update)\b/i)
  })
  it('a leitura pega a limpeza sem filtro, por outro filtro ou por identificador alheio', () => {
    const filtro = (sql) => limpezaDoSeed(sql).semFiltro
    expect(filtro('delete from public.faq;')).toHaveLength(1)
    expect(filtro('DELETE FROM faq;')).toHaveLength(1)
    expect(filtro('delete from public.faq where publicado;')).toHaveLength(1)
    expect(filtro("delete from public.faq where id in ('a') or true;")).toHaveLength(1)
    expect(limpezaDoSeed("delete from public.faq where id in ('a');").apagados).toEqual({
      faq: ['a'],
    })
  })
  it('o evento futuro cai depois do dia da carga, e o passado antes, no fuso de Brasília', () => {
    const datas = datasDosEventos(SEED)
    expect(Object.keys(datas)).toHaveLength(2)
    const futuro = datas['00000000-0000-4000-8000-000000000401']
    const passado = datas['00000000-0000-4000-8000-000000000402']
    for (const evento of [futuro, passado]) {
      expect(evento.dataFixa, 'data escrita por extenso envelhece').toBe(false)
      // Pelo menos um dia inteiro de distância, e a hora dentro do mesmo dia.
      expect(evento.dias).toBeGreaterThanOrEqual(1)
      expect(evento.horas).toBeGreaterThanOrEqual(0)
      expect(evento.horas).toBeLessThan(24)
    }
    expect([futuro.sinal, passado.sinal]).toEqual(['+', '-'])
  })
  it('a leitura das datas pega a data fixa e a data sem o fuso', () => {
    const ID = '00000000-0000-4000-8000-000000000401'
    const evento = (data) =>
      datasDosEventos(`insert into public.eventos (id, data_evento) values\n('${ID}', ${data});`)[
        ID
      ]
    expect(evento("'2027-03-20'")).toMatchObject({ dataFixa: true, sinal: undefined })
    expect(evento("now() + interval '30 days'").sinal).toBeUndefined()
    expect(
      evento(
        "(date_trunc('day', now()) + interval '30 days' + interval '19 hours') at time zone 'UTC'"
      ).sinal
    ).toBeUndefined()
    expect(
      evento(
        "(date_trunc('day', now() at time zone 'America/Sao_Paulo') + interval '30 days' + interval '19 hours') at time zone 'America/Sao_Paulo'"
      )
    ).toMatchObject({ dataFixa: false, sinal: '+', dias: 30, horas: 19 })
  })
  it('a leitura acha o comando em qualquer grafia', () => {
    const grafias = [
      'insert into public.ligantes (nome)',
      'INSERT INTO ligantes',
      'insert\n  into "public"."ligantes"',
      '-- insert into public.ligantes',
      'copy public.ligantes from stdin',
    ]
    for (const grafia of grafias) expect(tabelasEnchidas(grafia)).toEqual(['ligantes'])
  })
})
