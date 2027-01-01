/*
 * A CONFERÊNCIA DO CRONOGRAMA E DO LINK (change estado-das-inscricoes, D1, D4 e D5). A regra do banco, e a comparação das
 * duas, estão em tests/politicas/inscricoes.test.ts e tests/banco/inscricoes-do-painel.test.ts.
 */
import { afterAll, describe, expect, it } from 'vitest'
import { DO_SITE, linhaCom } from '../../../tests/inscricoes-falsas'
import { LINKS_ACEITOS, LINKS_DE_EDITAR, LINKS_RECUSADOS } from '../../../tests/links-de-formulario'
import { ERROS_DOS_CAMPOS, ROTULOS_DOS_CAMPOS } from './conteudo-do-painel'
import {
  conferirCronograma,
  cronogramaDoLugar,
  ehLinkDoFormulario,
  paraCadaCampo,
  prepararValores,
} from './regras-do-cronograma'
import { CAMPOS_DO_CRONOGRAMA, type CampoDoCronograma, type Cronograma } from './tipos'

/** Só os campos com erro. */
function errosDe(mudanca: Partial<Cronograma>) {
  const conferencia = conferirCronograma(prepararValores({ ...DO_SITE, ...mudanca }))
  return conferencia.aceito ? {} : soOsErros(conferencia.erros)
}
const soOsErros = (erros: Readonly<Record<string, string | null>>) =>
  Object.fromEntries(Object.entries(erros).filter(([, erro]) => erro !== null))

afterAll(() => {
  process.stdout.write(
    `links do formulário: ${LINKS_ACEITOS.length} aceitos, ${LINKS_RECUSADOS.length} recusados e ` +
      `${LINKS_DE_EDITAR.length} de editar\n`
  )
})

describe('os sete campos', () => {
  it('certos: aceita, e devolve só os sete', () => {
    const conferencia = conferirCronograma({ ...DO_SITE, outro: 'x' } as Cronograma)
    expect(conferencia).toEqual({ aceito: true, cronograma: DO_SITE })
  })

  it('vazios, ou só com espaços: um erro em cada um, todos de uma vez', () => {
    const vazio = prepararValores(paraCadaCampo(() => '  '))
    expect(conferirCronograma(vazio)).toEqual({
      aceito: false,
      erros: paraCadaCampo(() => ERROS_DOS_CAMPOS.obrigatorio),
    })
  })

  it.each([
    '2026-04-31',
    '2026-02-29',
    '2026-13-01',
    '2026-00-10',
    '2026-08-00',
    '14/08/2026',
    '2026-8-14',
    '0206-08-14',
    '1999-12-31',
    '2101-01-01',
    '12026-08-14',
    '2026-08-14T00:00',
    'infinity',
  ])('a data %s não existe, ou não está entre 2000 e 2100', (data) => {
    expect(errosDe({ inicio: data })).toEqual({ inicio: ERROS_DOS_CAMPOS.data })
  })

  it('29/02 em ano bissexto, 31/12 e o primeiro e o último ano existem', () => {
    const dia = (data: string) => ({
      ...DO_SITE,
      ...{ inicio: data, fim: data, entrevistas_inicio: data, entrevistas_fim: data },
      resultado: data,
    })
    for (const data of ['2028-02-29', '2026-12-31', '2000-01-01', '2100-12-31'])
      expect(errosDe(dia(data)), data).toEqual({})
  })

  it.each(['24:00', '23:60', '9:00', '23h59', '23:59:00', '-1:00'])('a hora %s', (hora) => {
    expect(errosDe({ fim_hora: hora })).toEqual({ fim_hora: ERROS_DOS_CAMPOS.hora })
  })
  it('00:00 e 23:59 são horas', () => {
    expect([errosDe({ fim_hora: '00:00' }), errosDe({ fim_hora: '23:59' })]).toEqual([{}, {}])
  })
})

describe('a ordem', () => {
  const DATAS = CAMPOS_DO_CRONOGRAMA.filter((c) => c !== 'fim_hora' && c !== 'formulario')
  const pares = DATAS.slice(1).map((campo, i): [CampoDoCronograma, CampoDoCronograma] => [
    campo,
    DATAS[i]!,
  ])

  it.each(pares)('%s antes de %s: o erro é no segundo, com o nome do anterior', (campo, antes) => {
    const umDiaAntes = new Date(Date.parse(DO_SITE[antes]) - 86_400_000).toISOString().slice(0, 10)
    expect(errosDe({ [campo]: umDiaAntes })).toMatchObject({
      [campo]: `Esta data não pode ser antes de: ${ROTULOS_DOS_CAMPOS[antes]}.`,
    })
    expect(errosDe({ [campo]: DO_SITE[antes] }), 'o mesmo dia vale').toEqual({})
  })

  it('a data que não existe não conta: a seguinte se compara com a de antes dela', () => {
    expect(errosDe({ fim: '2026-02-30', entrevistas_inicio: '2026-08-13' })).toEqual({
      fim: ERROS_DOS_CAMPOS.data,
      entrevistas_inicio: ERROS_DOS_CAMPOS.ordem(ROTULOS_DOS_CAMPOS.inicio),
    })
  })
})

describe('o link', () => {
  it.each(LINKS_ACEITOS)('aceito: %s', (link) => {
    expect(ehLinkDoFormulario(link)).toBe(true)
  })
  it.each(LINKS_RECUSADOS)('recusado: %j', (link) => {
    expect(ehLinkDoFormulario(link)).toBe(false)
  })
  it.each(LINKS_DE_EDITAR)('de editar, com a frase própria: %s', (link) => {
    expect(errosDe({ formulario: link })).toEqual({ formulario: ERROS_DOS_CAMPOS.linkDeEditar })
  })
  it('outro endereço leva a frase geral', () => {
    expect(errosDe({ formulario: 'https://example.com/forms' })).toEqual({
      formulario: ERROS_DOS_CAMPOS.link,
    })
  })

  it('saem os espaços das pontas e tudo depois do ? ou do #, e o resto tem de bater inteiro', () => {
    const longo = 'https://docs.google.com/forms/d/e/abc/viewform'
    const preparado = (formulario: string) => prepararValores({ ...DO_SITE, formulario }).formulario
    for (const colado of [
      `  ${longo}?usp=sharing `,
      `${longo}#resposta`,
      `${longo}?a=1#b?c`,
      `${longo}?x\nhttps://example.com`,
    ])
      expect(preparado(colado), colado).toBe(longo)
    expect(ehLinkDoFormulario(preparado('https://example.com/?https://forms.gle/abc'))).toBe(false)
  })
})

describe('um lugar da linha do banco', () => {
  it('cheio, vazio, pela metade e com um link de fora', () => {
    const cheio = linhaCom(DO_SITE, null)
    expect(cheio.fim_hora).toBe('23:59:00')
    expect(cronogramaDoLugar(cheio)).toEqual(DO_SITE)
    expect(cronogramaDoLugar(linhaCom(null, DO_SITE))).toBeNull()
    for (const campo of CAMPOS_DO_CRONOGRAMA)
      expect(cronogramaDoLugar({ ...cheio, [campo]: null }), campo).toBe('nao-confere')
    for (const formulario of ['https://example.com/f', `${DO_SITE.formulario}?a=1`])
      expect(cronogramaDoLugar({ ...cheio, formulario }), formulario).toBe('nao-confere')
  })
})
