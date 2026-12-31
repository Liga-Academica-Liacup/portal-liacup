import { afterAll, describe, expect, it } from 'vitest'
import { filtroDaLista } from '@/lib/utils/busca-da-lista'
import { AVISOS_DA_LISTA_DO_PAINEL } from '@/lib/utils/painel-publicado'
import {
  avisoDaLista,
  conferirFormulario,
  contagemDaLista,
  estadoDaEdicao,
  estadoDoEventoNovo,
  temCampoAMais,
  valoresDigitados,
} from './regras-do-formulario'
import { CAMPOS_DO_FORMULARIO, type EventoParaEditar, type ValoresDoFormulario } from './tipos'

/* O pedido inteiro está em acoes.test.ts; o dia e as horas, em regras.test.ts. */
const CERTO: ValoresDoFormulario = {
  ...estadoDoEventoNovo().valores,
  titulo: 'T',
  data: '2031-08-22',
}
const errosDe = (campos: Partial<ValoresDoFormulario>) => {
  const conferencia = conferirFormulario({ ...CERTO, ...campos })
  return conferencia.aceito
    ? {}
    : Object.fromEntries(Object.entries(conferencia.erros).filter(([, erro]) => erro !== null))
}

let limites = 0
afterAll(() => {
  process.stdout.write(
    `Limites dos campos do evento, no último que cabe e no seguinte: ${limites}\n`
  )
})

describe('o estado do formulário', () => {
  it('o novo abre vazio, também na data', () => {
    const { valores, erros, ...resto } = estadoDoEventoNovo()
    expect(Object.keys(valores)).toEqual([...CAMPOS_DO_FORMULARIO])
    expect(new Set(Object.values(valores))).toEqual(new Set(['']))
    expect(new Set(Object.values(erros))).toEqual(new Set([null]))
    expect(resto).toEqual({ versao: '', aviso: null, fimGravado: null })
  })

  it('a edição traz os valores e a versão, e o erro do fim que não cabe', () => {
    const evento: EventoParaEditar = {
      id: 'x',
      valores: CERTO,
      fimFora: null,
      situacao: 'rascunho',
      versao: 'v',
    }
    const comum = estadoDaEdicao(evento)
    expect(comum).toEqual({ ...estadoDoEventoNovo(), valores: CERTO, versao: 'v' })
    const gravado = { dia: '23 de agosto de 2031', hora: '12h00' }
    expect(estadoDaEdicao({ ...evento, fimFora: { motivo: 'outro-dia', gravado } })).toEqual({
      ...comum,
      erros: {
        ...comum.erros,
        fim: 'O fim gravado é 23 de agosto de 2031, às 12h00, e este formulário só guarda o fim no mesmo dia do início. Informe outra hora de fim ou marque a caixa para apagar.',
      },
      fimGravado: { apagar: false },
    })
  })

  it('um arquivo no lugar do texto é vazio, e só os nove campos se leem', () => {
    const formulario = new FormData()
    formulario.set('titulo', new File(['x'], 'x.txt'))
    formulario.set('local', ' Sala 1 ')
    formulario.set('publicado', 'true')
    expect(valoresDigitados(formulario)).toEqual({
      ...estadoDoEventoNovo().valores,
      local: ' Sala 1 ',
    })
    expect(temCampoAMais(formulario)).toBe(true)
    formulario.delete('publicado')
    expect(temCampoAMais(formulario)).toBe(false)
  })
})

describe('a conferência', () => {
  it.each([
    ['titulo', 200, '200'],
    ['tipo', 60, '60'],
    ['descricao', 2_000, '2.000'],
    ['local', 200, '200'],
    ['observacao', 120, '120'],
  ] as const)('%s cabe até %i, contando um emoji como um', (campo, maximo, escrito) => {
    expect(errosDe({ [campo]: '🙂'.repeat(maximo) })).toEqual({})
    expect(errosDe({ [campo]: 'x'.repeat(maximo + 1) })).toEqual({
      [campo]: `Use até ${escrito} caracteres.`,
    })
    limites += 2
  })

  it('o link cabe até 2.000, só com https, com domínio e sem usuário nem senha', () => {
    const comTamanho = (n: number) => 'https://exemplo.org/'.padEnd(n, 'x')
    expect(errosDe({ inscricao_url: comTamanho(2_000) })).toEqual({})
    expect(errosDe({ inscricao_url: comTamanho(2_001) })).toEqual({
      inscricao_url: 'Use até 2.000 caracteres.',
    })
    limites += 2
    for (const ruim of [
      'http://exemplo.org',
      'exemplo.org',
      'https://',
      'https://a:b@exemplo.org',
      'javascript:alert(1)',
    ])
      expect(errosDe({ inscricao_url: ruim }), ruim).toEqual({
        inscricao_url: 'Informe um endereço completo, começando com https://.',
      })
  })

  it('sem título e sem data, os dois são obrigatórios', () => {
    expect(errosDe({ titulo: ' ', data: '' })).toEqual({
      titulo: 'Campo obrigatório.',
      data: 'Campo obrigatório.',
    })
  })

  it('cada erro do dia e das horas, no campo dele', () => {
    const casos: [Partial<ValoresDoFormulario>, object][] = [
      [{ data: '2031-02-30' }, { data: 'Informe uma data que existe.' }],
      [{ data: '0000-01-05' }, { data: 'Informe uma data que existe.' }],
      /* Existe, mas em UTC já é o ano 10000, que o contrato não aceita. */
      [{ data: '9999-12-31', inicio: '22:00' }, { data: 'Informe uma data que existe.' }],
      [{ inicio: '24:00' }, { inicio: 'Informe uma hora que existe.' }],
      [{ inicio: '19:00', fim: '19:60' }, { fim: 'Informe uma hora que existe.' }],
      [
        { inicio: '19:00', fim: '19:00' },
        {
          fim: 'O fim precisa ser depois do início, no mesmo dia. Mude a hora ou deixe o fim em branco.',
        },
      ],
      [{ fim: '21:00' }, { inicio: 'Informe a hora de início ou apague a de fim.' }],
    ]
    for (const [campos, erros] of casos) expect(errosDe(campos)).toEqual(erros)
  })
})

describe('a lista', () => {
  it('o aviso do endereço é um dos nove, ou nenhum', () => {
    expect(AVISOS_DA_LISTA_DO_PAINEL).toHaveLength(9)
    for (const aviso of AVISOS_DA_LISTA_DO_PAINEL) expect(avisoDaLista(aviso)).toBe(aviso)
    for (const outro of ['excluida', '', undefined, ['rascunho-salvo']])
      expect(avisoDaLista(outro)).toBeNull()
  })

  it('a contagem diz quantos, quais vieram e o que fazer', () => {
    const itens = Array.from({ length: 100 }, () => ({}) as never)
    const lista = { situacao: 'disponivel', itens, total: 101 } as const
    expect(contagemDaLista({ ...lista, total: 100 })).toBe('100 itens nesta seção')
    expect(contagemDaLista(lista)).toBe(
      '101 itens nesta seção · Mostrando os 100 de data mais distante no futuro.'
    )
    expect(contagemDaLista(lista, filtroDaLista({ busca: 'cine' }))).toBe(
      '101 itens encontrados · Mostrando os 100 de data mais distante no futuro. Escreva mais do título para achar os outros.'
    )
    expect(contagemDaLista({ situacao: 'indisponivel' })).toBeUndefined()
  })
})
