/*
 * @vitest-environment node
 *
 * O cadastro público e o login anônimo ficam desligados (AS-12; change seguranca-do-painel, D7).
 *
 * Conta da diretoria nasce só pela administração. O teste lê o supabase/config.toml e exige as
 * duas chaves de `[auth]` escritas e com `false`: ausente não serve, porque aí quem decide é o
 * padrão da ferramenta, e o do cadastro é ligado. O `enable_signup` de `[auth.email]` é outra
 * coisa (entrar com e-mail e senha) e fica ligado.
 *
 * LIMITE: o config.toml descreve o banco local. O cadastro dos projetos da hospedagem se confere
 * no painel do Supabase, na change aceite-da-r3.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const CONFIG = fileURLToPath(new URL('../../supabase/config.toml', import.meta.url))
const CHAVES = {
  enable_signup: 'o cadastro público',
  enable_anonymous_sign_ins: 'o login anônimo',
}

/** As linhas `chave = valor` do TOML, com a chave por inteiro: `auth.email.enable_signup`. */
function chavesDoToml(texto) {
  const lista = []
  let secao = ''
  const limpar = (nome) => nome.replace(/["'\s]/g, '')
  for (const linha of texto.replace(/\r\n?/g, '\n').split('\n')) {
    const cabecalho = linha.match(/^\s*\[+([^\]]+)\]+/)
    const par = linha.match(/^\s*([\w."'\s-]+?)\s*=\s*([^#]*)/)
    if (cabecalho) secao = limpar(cabecalho[1])
    else if (par)
      lista.push({ chave: [secao, limpar(par[1])].filter(Boolean).join('.'), valor: par[2].trim() })
  }
  return lista
}

/** Os problemas, em frases. Vale também para um `[remotes.<nome>.auth]`, que troca o `[auth]`. */
function conferir(texto) {
  const lista = chavesDoToml(texto)
  const problemas = []
  for (const [nome, oQue] of Object.entries(CHAVES)) {
    if (!lista.some(({ chave }) => chave === `auth.${nome}`))
      problemas.push(`${oQue} não está escrito: falta ${nome} em [auth]`)
    for (const { chave, valor } of lista)
      if ((chave === `auth.${nome}` || chave.endsWith(`.auth.${nome}`)) && valor !== 'false')
        problemas.push(`${oQue} está ligado: ${chave} = ${valor}`)
  }
  return { lidas: lista.length, problemas }
}

const FECHADO =
  '[auth]\nenable_signup = false\nenable_anonymous_sign_ins = false\n' +
  '[auth.email]\nenable_signup = true # entrar com e-mail e senha\n'

describe('o cadastro público fica fechado', () => {
  it('o supabase/config.toml do repositório', () => {
    const r = conferir(readFileSync(CONFIG, 'utf8'))
    process.stdout.write(
      `config.toml: chaves lidas: ${r.lidas} · conferidas: ${Object.keys(CHAVES).length} · ` +
        `problemas: ${r.problemas.length}\n`
    )
    expect(r.problemas).toEqual([])
    expect(r.lidas).toBeGreaterThan(10)
  })

  it('RP-12: cada um ligado fica vermelho e é nomeado', () => {
    expect(conferir(FECHADO).problemas).toEqual([])
    expect(conferir(FECHADO.replace('enable_signup = false', 'enable_signup = true'))).toEqual({
      lidas: 3,
      problemas: ['o cadastro público está ligado: auth.enable_signup = true'],
    })
    expect(conferir(FECHADO.replace('sign_ins = false', 'sign_ins = true')).problemas).toEqual([
      'o login anônimo está ligado: auth.enable_anonymous_sign_ins = true',
    ])
  })

  it('RP-12: chave ausente, comentada ou ligada para um projeto só, vermelho', () => {
    expect(conferir(FECHADO.replace('enable_signup = false', '# enable_signup = false'))).toEqual({
      lidas: 2,
      problemas: ['o cadastro público não está escrito: falta enable_signup em [auth]'],
    })
    expect(conferir('').problemas).toHaveLength(2)
    expect(conferir(`${FECHADO}[remotes.producao.auth]\nenable_signup = true\n`).problemas).toEqual(
      ['o cadastro público está ligado: remotes.producao.auth.enable_signup = true']
    )
  })
})
