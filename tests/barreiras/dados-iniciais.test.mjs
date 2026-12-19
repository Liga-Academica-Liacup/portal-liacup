/*
 * @vitest-environment node
 *
 * Os dados iniciais do banco não trazem nome de pessoa (change
 * papeis-da-diretoria-no-banco, D5, tarefa 2.4).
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
  it('continua limpando as 11 tabelas de conteúdo', () => {
    const limpas = [...SEED.matchAll(/^delete from public\.([a-z_]+);$/gm)].map(([, nome]) => nome)
    expect(limpas).toHaveLength(11)
    expect(limpas).toEqual(expect.arrayContaining(['ligantes', 'docentes']))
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
