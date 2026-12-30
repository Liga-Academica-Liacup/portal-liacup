/*
 * @vitest-environment node
 *
 * AS PORTAS DO BANCO DE TESTE (change painel-de-noticias, D1; spec fundacao-e-ci).
 *
 * Para quem não programa: porta é o número por onde um programa atende dentro da máquina, e cada
 * porta só serve a um programa por vez. De 32768 para cima, o próprio sistema da máquina do CI pega
 * portas emprestadas para as conexões que saem dela. Uma porta do banco nessa faixa pode já estar
 * ocupada quando ele sobe, e a verificação fica vermelha sem defeito nenhum no código. Foi o que
 * aconteceu com as portas antigas. Este teste lê toda porta escrita no supabase/config.toml, reprova
 * a que estiver nessa faixa, dizendo qual é, e diz quantas leu.
 *
 * LIMITE: só vê a porta escrita. Serviço ligado sem a porta no arquivo usa o padrão da ferramenta,
 * que este teste não conhece: ao ligar um, escreva a porta dele.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CONFIG = readFileSync(new URL('../../supabase/config.toml', import.meta.url), 'utf8')
/* A primeira porta que o Linux usa para as conexões de saída. */
const COMECO_DA_FAIXA = 32768

/**
 * Toda chave terminada em `port`, com a seção na frente (`db.shadow_port`), também quando ela vem
 * dentro de chaves, na mesma linha. O que está depois de um `#` é comentário, e não conta.
 */
function portasDoToml(texto) {
  const portas = []
  let secao = ''
  for (const linha of texto.split(/\r\n?|\n/)) {
    const [semComentario] = linha.match(/^(?:"[^"]*"|'[^']*'|[^"'#])*/)
    const cabecalho = semComentario.match(/^\s*\[+([^\]=]+)\]+\s*$/)
    if (cabecalho) secao = cabecalho[1].trim()
    else
      for (const [, nome, valor] of semComentario.matchAll(
        /([\w."'-]*port["']?)\s*=\s*([^\s,}]*)/gi
      ))
        portas.push({
          chave: [secao, nome.replace(/["']/g, '')].filter(Boolean).join('.'),
          valor,
        })
  }
  return portas
}

/** Quantas portas leu e os problemas, em frases. Não ler nenhuma também é problema. */
function conferir(texto) {
  const portas = portasDoToml(texto)
  const problemas = portas.length === 0 ? ['nenhuma porta lida no config.toml'] : []
  for (const { chave, valor } of portas) {
    if (!/^\d+$/.test(valor)) problemas.push(`${chave} = ${valor} não é um número simples`)
    else if (Number(valor) >= COMECO_DA_FAIXA)
      problemas.push(
        `${chave} = ${valor} está na faixa do sistema, de ${COMECO_DA_FAIXA} para cima`
      )
  }
  return { lidas: portas.length, problemas }
}

describe('as portas do banco de teste', () => {
  it('no supabase/config.toml, todas ficam abaixo da faixa do sistema', () => {
    const { lidas, problemas } = conferir(CONFIG)
    process.stdout.write(
      `config.toml: portas lidas: ${lidas} · na faixa do sistema ou ilegíveis: ${problemas.length}\n`
    )
    expect(problemas).toEqual([])
    expect(lidas).toBeGreaterThan(0)
  })

  it.each([
    ['api.port', '24321', '54321'],
    ['db.port', '24322', '54322'],
    ['db.shadow_port', '24320', '54320'],
    ['local_smtp.port', '24324', '54324'],
  ])('RP-12, vermelho: %s de volta na porta antiga', (chave, nova, antiga) => {
    const plantado = CONFIG.replace(`port = ${nova}`, `port = ${antiga}`)
    expect(plantado).not.toBe(CONFIG)
    expect(conferir(plantado)).toEqual({
      lidas: conferir(CONFIG).lidas,
      problemas: [`${chave} = ${antiga} está na faixa do sistema, de 32768 para cima`],
    })
  })

  it.each([
    ['a primeira da faixa', '[db]\nport = 32768', ['db.port = 32768 está na faixa do sistema']],
    ['a última antes dela', '[db]\nport = 32767', []],
    [
      'outra chave terminada em port',
      '[edge_runtime]\ninspector_port = 54329 # comentário',
      ['edge_runtime.inspector_port = 54329 está na faixa do sistema'],
    ],
    [
      'uma porta dentro de chaves',
      'local_smtp = { enabled = true, port = 54324 }',
      ['port = 54324 está na faixa do sistema'],
    ],
    [
      'uma porta que não se lê',
      '[db]\nport = "env(PORTA)"',
      ['db.port = "env(PORTA)" não é um número simples'],
    ],
    ['nenhuma porta', '[db]\nmajor_version = 17', ['nenhuma porta lida']],
    ['a porta só em comentário', '[db]\n# port = 24322', ['nenhuma porta lida']],
  ])('RP-12: com %s, diz o que achou', (_caso, texto, esperados) => {
    const { problemas } = conferir(texto)
    expect(problemas).toHaveLength(esperados.length)
    esperados.forEach((frase, i) => expect(problemas[i]).toContain(frase))
  })
})
