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
const SEED = ler('supabase/seed.sql')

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

describe('o supabase/seed.sql', () => {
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
