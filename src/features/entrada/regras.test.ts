import { afterAll, describe, expect, it } from 'vitest'
import { MENSAGENS_DA_ENTRADA } from './conteudo'
import { conferirCampos } from './regras'

/* A forma dos dois campos da entrada (change entrar-no-painel, D4). */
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
