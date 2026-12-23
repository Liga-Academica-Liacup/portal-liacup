/*
 * @vitest-environment node
 *
 * A AGENDA DA VERCEL (change banco-sempre-acordado, D6; spec camada-de-dados). O `vercel.json`
 * faz a hospedagem abrir três páginas públicas uma vez por dia cada, em horas diferentes, e não
 * traz mais nada: nem rota, nem cabeçalho, nem redirecionamento.
 *
 * Quem confere é `problemasDaAgenda`, que recebe o texto do arquivo. As provas com a agenda
 * errada passam o texto direto, sem um `vercel.json` provisório na raiz. Sem banco e sem rede.
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const PAGINAS = JSON.parse(
  readFileSync(join(RAIZ, 'src/lib/utils/paginas-publicas.json'), 'utf8')
).map(({ endereco }) => endereco)

/* As três da spec, escritas aqui: a lista única diz só que elas existem. */
const DA_AGENDA = ['/', '/noticias', '/eventos']

/* Minuto e hora fixos, todo dia: qualquer `*`, lista, faixa ou passo ali é mais de uma visita. */
const UMA_VEZ_POR_DIA = /^([0-5]?\d) ([01]?\d|2[0-3]) \* \* \*$/

/** O texto do `vercel.json` da pasta, ou nulo sem o arquivo. */
function lerAgenda(pasta) {
  try {
    return readFileSync(join(pasta, 'vercel.json'), 'utf8')
  } catch (erro) {
    if (erro.code === 'ENOENT') return null
    throw erro
  }
}

const chavesAMais = (objeto, certas) => Object.keys(objeto).filter((nome) => !certas.includes(nome))

/** O que está errado na agenda, uma frase por problema, e quantos endereços estão certos. */
function problemasDaAgenda(texto) {
  if (texto === null) return { problemas: ['não há vercel.json na raiz'], certos: 0 }
  const arquivo = JSON.parse(texto)
  const problemas = chavesAMais(arquivo, ['crons']).map((nome) => `o arquivo traz "${nome}"`)
  const visitas = Array.isArray(arquivo.crons) ? arquivo.crons : []
  const enderecos = visitas.map(({ path }) => path)
  const horas = new Map()
  let certos = 0
  for (const visita of visitas) {
    const { path, schedule } = visita
    const antes = problemas.length
    for (const nome of chavesAMais(visita, ['path', 'schedule']))
      problemas.push(`"${path}" traz "${nome}"`)
    if (!PAGINAS.includes(path)) problemas.push(`"${path}" não está na lista única de páginas`)
    else if (!DA_AGENDA.includes(path)) problemas.push(`"${path}" não é uma das três da agenda`)
    if (enderecos.indexOf(path) !== enderecos.lastIndexOf(path))
      problemas.push(`"${path}" aparece mais de uma vez`)
    const hora = UMA_VEZ_POR_DIA.exec(schedule)?.[2]
    if (hora === undefined) problemas.push(`"${path}" não é uma vez por dia: "${schedule}"`)
    else if (horas.has(Number(hora)))
      problemas.push(`"${path}" na mesma hora de "${horas.get(Number(hora))}"`)
    else horas.set(Number(hora), path)
    if (problemas.length === antes) certos += 1
  }
  for (const falta of DA_AGENDA.filter((endereco) => !enderecos.includes(endereco)))
    problemas.push(`falta "${falta}"`)
  return { problemas, certos }
}

const agenda = (visitas, resto = {}) =>
  JSON.stringify({ crons: visitas.map(([path, schedule]) => ({ path, schedule })), ...resto })
const INICIAL = ['/', '0 11 * * *']
const NOTICIAS = ['/noticias', '0 17 * * *']
const EVENTOS = ['/eventos', '0 23 * * *']

describe('a agenda da Vercel', () => {
  it('abre a inicial, Notícias e Eventos uma vez por dia cada, e o arquivo não traz mais nada', () => {
    const { problemas, certos } = problemasDaAgenda(lerAgenda(RAIZ))
    console.log(`endereços da agenda: ${certos} de ${DA_AGENDA.length}`)
    expect(problemas).toEqual([])
    expect(certos).toBe(DA_AGENDA.length)
  })

  it('sem o arquivo, acusa a falta dele', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'agenda-da-vercel-'))
    try {
      expect(problemasDaAgenda(lerAgenda(pasta)).problemas).toEqual(['não há vercel.json na raiz'])
    } finally {
      rmSync(pasta, { recursive: true, force: true })
    }
  })

  it.each([
    ['a agenda certa', agenda([INICIAL, NOTICIAS, EVENTOS]), []],
    [
      'um endereço fora da lista',
      agenda([INICIAL, NOTICIAS, ['/evento', '0 23 * * *']]),
      ['"/evento" não está na lista única de páginas', 'falta "/eventos"'],
    ],
    [
      'uma rota que não é página',
      agenda([INICIAL, NOTICIAS, EVENTOS, ['/api/acordar', '0 5 * * *']]),
      ['"/api/acordar" não está na lista única de páginas'],
    ],
    [
      'uma página pública a mais',
      agenda([INICIAL, NOTICIAS, EVENTOS, ['/sobre', '0 5 * * *']]),
      ['"/sobre" não é uma das três da agenda'],
    ],
    [
      'duas visitas por dia numa linha só',
      agenda([INICIAL, NOTICIAS, ['/eventos', '0 5,23 * * *']]),
      ['"/eventos" não é uma vez por dia: "0 5,23 * * *"'],
    ],
    [
      'uma visita por hora',
      agenda([['/', '0 * * * *'], NOTICIAS, EVENTOS]),
      ['"/" não é uma vez por dia: "0 * * * *"'],
    ],
    [
      'uma visita por semana',
      agenda([['/', '0 11 * * 1'], NOTICIAS, EVENTOS]),
      ['"/" não é uma vez por dia: "0 11 * * 1"'],
    ],
    [
      'o mesmo endereço em duas linhas',
      agenda([INICIAL, NOTICIAS, EVENTOS, ['/eventos', '0 5 * * *']]),
      ['"/eventos" aparece mais de uma vez', '"/eventos" aparece mais de uma vez'],
    ],
    [
      'duas páginas na mesma hora',
      agenda([INICIAL, ['/noticias', '30 11 * * *'], EVENTOS]),
      ['"/noticias" na mesma hora de "/"'],
    ],
    ['uma página a menos', agenda([INICIAL, NOTICIAS]), ['falta "/eventos"']],
    [
      'outra configuração no arquivo',
      agenda([INICIAL, NOTICIAS, EVENTOS], { headers: [] }),
      ['o arquivo traz "headers"'],
    ],
  ])('com %s, diz o que achou e nomeia o endereço', (_nome, texto, esperados) => {
    expect(problemasDaAgenda(texto).problemas).toEqual(esperados)
  })
})
