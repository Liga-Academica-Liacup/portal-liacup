import { afterAll, describe, expect, it } from 'vitest'
import { MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO } from './conteudo'
import {
  codigoTemForma,
  conferirCampos,
  conferirEmail,
  conferirSenhaNova,
  temAvisoDosOutrosAparelhos,
} from './regras'

/* A forma dos campos da entrada (change entrar-no-painel, D4) e da recuperação (recuperar-a-senha). */
const { emailInvalido, semSenha, recusada } = MENSAGENS_DA_ENTRADA
let recusas = 0

describe('conferirCampos', () => {
  it('o e-mail sai aparado e em minúsculas, e a senha como foi digitada', () => {
    expect(conferirCampos('  Ana@Example.com ', ' com espaço ')).toEqual({
      valido: true,
      email: 'ana@example.com',
      digitado: 'Ana@Example.com',
      senha: ' com espaço ',
    })
  })

  it('aceita até o tamanho máximo dos dois, contado em bytes na senha', () => {
    const email = `${'a'.repeat(242)}@example.com`
    expect(email).toHaveLength(254)
    expect(conferirCampos(email, 'x'.repeat(72)).valido).toBe(true)
    expect(conferirCampos(email, 'ã'.repeat(36)).valido).toBe(true)
  })

  it.each([
    ['vazio', '', 'x', emailInvalido, null],
    ['sem arroba', 'ana.example.com', 'x', emailInvalido, null],
    ['sem ponto no domínio', 'ana@example', 'x', emailInvalido, null],
    ['com duas arrobas', 'ana@b@example.com', 'x', emailInvalido, null],
    ['com espaço no meio', 'a na@example.com', 'x', emailInvalido, null],
    ['com 255 caracteres', `${'a'.repeat(243)}@example.com`, 'x', emailInvalido, null],
    ['com letra que o serviço troca por outra', 'adm\u0130n@example.com', 'x', emailInvalido, null],
    ['com a letra K do kelvin', '\u212Aa@example.com', 'x', emailInvalido, null],
    ['ausente', null, 'x', emailInvalido, null],
    ['que é um arquivo', new File([], 'a'), 'x', emailInvalido, null],
    ['certo, senha vazia', 'ana@example.com', '', null, semSenha],
    ['certo, senha ausente', 'ana@example.com', null, null, semSenha],
    ['certo, senha de 73 bytes', 'ana@example.com', 'x'.repeat(73), null, recusada],
    ['certo, senha de 74 bytes em 37 letras', 'ana@example.com', 'ã'.repeat(37), null, recusada],
    ['e senha vazios', '', '', emailInvalido, semSenha],
  ])('RP-12, e-mail %s: recusa no campo certo', (_caso, email, senha, erroDoEmail, erroDaSenha) => {
    const r = conferirCampos(email, senha)
    expect(r).toMatchObject({
      valido: false,
      estado: { erros: { email: erroDoEmail, senha: erroDaSenha }, aviso: null },
    })
    if (senha) expect(JSON.stringify(r)).not.toContain(`"${senha}"`)
    recusas += 1
  })

  it('devolve o que foi digitado, cortado no tamanho máximo', () => {
    const r = conferirCampos('b'.repeat(5000), 'x')
    expect(r.valido === false && r.estado.email).toHaveLength(254)
  })

  afterAll(() => {
    process.stdout.write(`Campos da entrada: ${recusas} recusas conferidas\n`)
  })
})

describe('os campos da recuperação da senha', () => {
  const { senhaCurta, senhaLonga } = MENSAGENS_DA_RECUPERACAO

  it('o e-mail tem a mesma regra da entrada', () => {
    expect(conferirEmail(' Ana@Example.com ')).toEqual({ digitado: 'Ana@Example.com', erro: null })
    for (const valor of ['', 'ana', null, new File([], 'a'), `${'a'.repeat(243)}@example.com`])
      expect(conferirEmail(valor).erro).toBe(emailInvalido)
    expect(conferirEmail('b'.repeat(5000)).digitado).toHaveLength(254)
  })

  it.each([
    ['vazia', '', senhaCurta],
    ['ausente', null, senhaCurta],
    ['de 11 letras', 'x'.repeat(11), senhaCurta],
    ['de 11 letras em 22 bytes', 'ã'.repeat(11), senhaCurta],
    ['de 6 figuras, que ocupam 12 posições', '\u{1F33F}'.repeat(6), senhaCurta],
    ['de 73 bytes', 'x'.repeat(73), senhaLonga],
    ['de 74 bytes em 37 letras', 'ã'.repeat(37), senhaLonga],
    ['de 12 letras', 'x'.repeat(12), null],
    ['de 72 bytes', 'x'.repeat(72), null],
    ['uma frase comum', ' a borboleta azul ', null],
  ])('senha nova %s', (_caso, valor, erro) => {
    expect(conferirSenhaNova(valor)).toEqual({ senha: valor ?? '', erro })
  })

  it('o código do link: só letras, números, `_` e `-`, num tamanho razoável', () => {
    for (const valor of ['a'.repeat(56), `pkce_${'0'.repeat(56)}`])
      expect(codigoTemForma(valor), valor).toBe(true)
    const ruins = ['', 'curto', 'a'.repeat(201), `${'a'.repeat(30)} b`, `${'a'.repeat(30)}\n`]
    for (const valor of [...ruins, null, undefined, ['a'.repeat(56)], new File([], 'a')])
      expect(codigoTemForma(valor)).toBe(false)
  })

  it('RP-12, o aviso: só o valor da lista, e qualquer outro é ignorado', () => {
    expect(temAvisoDosOutrosAparelhos('outros-aparelhos')).toBe(true)
    const outros = ['', 'outros', 'OUTROS-APARELHOS', ' outros-aparelhos', '<b>x</b>', 'true']
    for (const valor of [...outros, undefined, null, ['outros-aparelhos'], 1])
      expect(temAvisoDosOutrosAparelhos(valor)).toBe(false)
  })
})
