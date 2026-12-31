/*
 * O FORMULÁRIO DO EVENTO (change painel-de-eventos, D4, D6 e D9), com as ações trocadas por falsas: o que elas fazem está
 * em ../acoes.test.ts. O estado que elas devolvem é montado pela função de verdade.
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AVISO_SEM_CONTA } from '@/lib/utils/aviso-sem-conta'
import { criarEvento, salvarEvento } from '../acoes'
import { AVISOS_DO_FORMULARIO } from '../conteudo'
import { estadoDaEdicao, estadoDevolvido, estadoDoEventoNovo } from '../regras-do-formulario'
import {
  CAMPOS_DO_FIM_GRAVADO,
  CAMPOS_DO_FORMULARIO,
  type AvisoDoFormulario,
  type EstadoDoFormulario,
  type EventoParaEditar,
  type FimForaDoFormulario,
  type ValoresDoFormulario,
} from '../tipos'
import { FormularioDoEvento } from './FormularioDoEvento'

vi.mock('../acoes', () => ({ criarEvento: vi.fn(), salvarEvento: vi.fn() }))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const SALVOS: ValoresDoFormulario = {
  titulo: 'Cine Paliativo',
  data: '2027-08-22',
  tipo: 'Cine',
  descricao: 'Um filme e uma conversa.',
  local: 'Auditório',
  inicio: '19:00',
  fim: '21:00',
  observacao: 'Aberto ao público',
  inscricao_url: 'https://example.com/',
}
const DIGITADO: ValoresDoFormulario = {
  ...SALVOS,
  titulo: 'Digitei',
  data: '2027-09-01',
  inicio: '08:30',
  descricao: 'Isto',
}
const NO_DIA_SEGUINTE: FimForaDoFormulario = {
  motivo: 'outro-dia',
  gravado: { dia: '23 de agosto de 2027', hora: '12h00' },
}
const FRASE_DO_FIM =
  'O fim gravado é 23 de agosto de 2027, às 12h00, e este formulário só guarda o fim no mesmo dia do início. Informe outra hora de fim ou marque a caixa para apagar.'

const abrirNovo = () => render(<FormularioDoEvento estadoInicial={estadoDoEventoNovo()} />)
const abrirEdicao = (
  resto: Partial<Pick<EventoParaEditar, 'valores' | 'fimFora'>> = {},
  situacao: 'rascunho' | 'publicada' | null = 'rascunho'
) => {
  const evento = { id: ID, valores: SALVOS, fimFora: null, versao: VERSAO, ...resto }
  const estado = estadoDaEdicao({ ...evento, situacao: situacao ?? 'rascunho' })
  return render(<FormularioDoEvento estadoInicial={estado} evento={{ id: ID, situacao }} />)
}
const abrirComFimFora = () =>
  abrirEdicao({ valores: { ...SALVOS, fim: '' }, fimFora: NO_DIA_SEGUINTE })

const campo = (nome: string) => document.querySelector<HTMLInputElement>(`[name="${nome}"]`)!
const valores = () =>
  Object.fromEntries(CAMPOS_DO_FORMULARIO.map((nome) => [nome, campo(nome).value]))
const digitar = (oQue: Partial<ValoresDoFormulario>) => {
  for (const [nome, value] of Object.entries(oQue))
    fireEvent.change(campo(nome), { target: { value } })
}
const salvar = () =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Salvar' })))
const caixa = () => screen.queryByRole('checkbox', { name: 'Apagar o fim gravado' })
const responder = (
  acao: typeof criarEvento,
  aviso: AvisoDoFormulario,
  erros: Partial<EstadoDoFormulario['erros']> = {}
) =>
  vi.mocked(acao).mockImplementation(async (_, formulario) => {
    const versao = String(formulario.get('versao') ?? '')
    const estado = estadoDevolvido(formulario, { aviso, versao })
    return { ...estado, erros: { ...estado.erros, ...erros } }
  })

beforeEach(() => {
  vi.mocked(criarEvento).mockReset()
  vi.mocked(salvarEvento).mockReset()
})

describe('o que o formulário mostra', () => {
  it('novo: os nove campos, vazios e na ordem da tela, com o dia e as horas nos campos do navegador', () => {
    abrirNovo()
    const naTela = [...document.querySelectorAll<HTMLInputElement>('input, select, textarea')]
    expect(naTela.map((c) => [c.name, c.labels?.[0]?.textContent, c.type])).toEqual([
      ['titulo', 'Título', 'text'],
      ['data', 'Data', 'date'],
      ['tipo', 'Tipo (opcional)', 'text'],
      ['descricao', 'Descrição (opcional)', 'textarea'],
      ['local', 'Local (opcional)', 'text'],
      ['inicio', 'Hora de início (opcional)', 'time'],
      ['fim', 'Hora de fim (opcional)', 'time'],
      ['observacao', 'Observação (opcional)', 'text'],
      ['inscricao_url', 'Link de inscrição (URL) (opcional)', 'url'],
    ])
    expect(Object.values(valores()).join('')).toBe('')
    expect(document.querySelectorAll('[aria-invalid]')).toHaveLength(0)
    expect(screen.getByRole('heading')).toHaveTextContent('Criando um novo item')
    expect(screen.getByRole('link', { name: 'Cancelar' })).toHaveAttribute('href', '/eventos')
    expect(document.body).toHaveTextContent(
      'Ao salvar, o evento fica como rascunho. Quem visita o site não vê.'
    )
  })

  it('só o título e a data são obrigatórios para o leitor de tela', () => {
    abrirNovo()
    const obrigatorios = [...document.querySelectorAll('[aria-required="true"]')]
    expect(obrigatorios.map((c) => c.getAttribute('name'))).toEqual(['titulo', 'data'])
  })

  it('cada ajuda chega junto com o nome do campo; o local não tem nenhuma', () => {
    abrirNovo()
    const lidas = CAMPOS_DO_FORMULARIO.map((nome) => {
      const ids = campo(nome).getAttribute('aria-describedby')?.split(' ') ?? []
      return [nome, ids.map((um) => document.getElementById(um)?.textContent).join(' ')]
    })
    expect(Object.fromEntries(lidas)).toEqual({
      titulo: '',
      data: '',
      tipo: 'Por exemplo, Roda de conversa ou Cine Paliativo.',
      descricao:
        'Pode ter o nome de quem vai falar no evento. Nunca telefone nem dado de paciente.',
      local: '',
      inicio: 'Sem hora, o site mostra só o dia. 00h00 vale como sem hora informada.',
      fim: 'No mesmo dia do início. Se o evento dura mais de um dia, crie um evento para cada dia.',
      observacao: 'Uma linha curta, como Aberto ao público.',
      inscricao_url:
        'Se preenchido, o site mostra o link de inscrição enquanto o evento não passa.',
    })
  })

  it.each([
    ['no novo', abrirNovo, ['Salvar', 'Revisar e publicar']],
    ['no rascunho', () => abrirEdicao(), ['Salvar', 'Revisar e publicar']],
    ['no publicado', () => abrirEdicao({}, 'publicada'), ['Salvar']],
    ['sem a situação lida', () => abrirEdicao({}, null), ['Salvar']],
  ])(
    '%s, não oferece publicar direto, tirar do ar, arquivar nem restaurar',
    (_, abrir, esperados) => {
      abrir()
      const botoes = screen.getAllByRole('button')
      expect(botoes.map((b) => b.textContent)).toEqual(esperados)
      expect(botoes.every((b) => b.getAttribute('type') === 'submit')).toBe(true)
      const explica = document.body.textContent?.includes(
        '“Revisar e publicar” salva o rascunho e mostra como ele fica no site, antes de ir ao ar.'
      )
      expect(explica).toBe(esperados.length === 2)
    }
  )

  it('a edição: os valores salvos, com o identificador e a versão escondidos', () => {
    abrirEdicao()
    expect(valores()).toEqual(SALVOS)
    expect(campo('id')).toHaveValue(ID)
    expect(campo('versao')).toHaveValue(VERSAO)
    expect(screen.getByRole('heading')).toHaveTextContent('Editando um item existente')
  })

  it('sem hora, os dois campos vêm vazios, e não com 00:00', () => {
    abrirEdicao({ valores: { ...SALVOS, inicio: '', fim: '' } })
    expect([campo('inicio').value, campo('fim').value]).toEqual(['', ''])
  })

  it.each([
    [
      'publicada',
      'Este evento está no site. Ao salvar, a mudança vai para lá. Quem está com a página aberta só a vê depois de recarregar.',
    ],
    ['rascunho', 'Ao salvar, o evento fica como rascunho. Quem visita o site não vê.'],
    [null, null],
  ] as const)('com a situação %s, o cartão diz só a frase dela', (situacao, frase) => {
    abrirEdicao({}, situacao)
    const ditas = document.body.textContent?.match(/Este evento está|Ao salvar, o evento/g) ?? []
    expect(ditas).toHaveLength(frase ? 1 : 0)
    if (frase) expect(document.body).toHaveTextContent(frase)
  })
})

describe('"Revisar e publicar"', () => {
  it.each([
    ['ao criar', criarEvento, abrirNovo],
    ['ao editar', salvarEvento, abrirEdicao],
  ] as const)(
    '%s, o envio diz qual botão foi usado; com "Salvar" ou Enter, nenhum',
    async (_, acao, abrir) => {
      responder(acao, 'recusada')
      abrir()
      const revisar = screen.getByRole('button', { name: 'Revisar e publicar' })
      await act(async () => void fireEvent.click(revisar))
      await salvar()
      /* Enter num campo de uma linha: o navegador usa o primeiro botão de envio do formulário. */
      const formulario = document.querySelector('form')!
      const primeiro = formulario.querySelector<HTMLButtonElement>('button[type="submit"]')!
      await act(async () => formulario.requestSubmit(primeiro))
      expect(vi.mocked(acao).mock.calls.map(([, f]) => f.getAll('destino'))).toEqual([
        ['revisar-e-publicar'],
        [],
        [],
      ])
    }
  )

  it('com um campo errado ou o serviço de contas fora, o digitado fica, como em "Salvar"', async () => {
    for (const aviso of ['invalida', 'sem-conta'] as const) {
      responder(criarEvento, aviso)
      const { unmount } = abrirNovo()
      digitar(DIGITADO)
      const revisar = screen.getByRole('button', { name: 'Revisar e publicar' })
      await act(async () => void fireEvent.click(revisar))
      expect(valores()).toEqual(DIGITADO)
      expect(screen.getByRole('alert')).toHaveTextContent(
        aviso === 'sem-conta' ? AVISO_SEM_CONTA : AVISOS_DO_FORMULARIO.invalida
      )
      unmount()
    }
  })
})

describe('quando não salva', () => {
  const naOutraAba = () => {
    const link = screen.getByRole('link', { name: 'Abrir a versão salva (abre em nova aba)' })
    return ['href', 'target', 'rel'].map((atributo) => link.getAttribute(atributo))
  }

  it('com erro: cada campo diz o seu, o foco vai ao primeiro errado, e o digitado fica', async () => {
    responder(criarEvento, 'invalida', { inicio: 'Falta a de início.', observacao: 'Use até 120.' })
    abrirNovo()
    digitar(DIGITADO)
    await salvar()
    expect(valores()).toEqual(DIGITADO)
    expect(campo('inicio')).toHaveFocus()
    expect(campo('inicio')).toHaveAccessibleDescription(/Falta a de início\./)
    expect(campo('observacao')).toHaveAccessibleDescription(/Use até 120\./)
    const errados = [...document.querySelectorAll('[aria-invalid="true"]')]
    expect(errados.map((c) => c.getAttribute('name'))).toEqual(['inicio', 'observacao'])
    expect(document.body).toHaveTextContent(AVISOS_DO_FORMULARIO.invalida)
  })

  it.each(['conflito', 'indisponivel'] as const)(
    '%s: o digitado fica, há o link para a versão salva, e a versão é a que se abriu',
    async (aviso) => {
      responder(salvarEvento, aviso)
      abrirEdicao()
      digitar(DIGITADO)
      await salvar()
      expect(valores()).toEqual(DIGITADO)
      expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_FORMULARIO[aviso])
      expect(naOutraAba()).toEqual([`/eventos/${ID}`, '_blank', 'noopener noreferrer'])
      await salvar()
      const enviadas = vi.mocked(salvarEvento).mock.calls.map(([, f]) => f.get('versao'))
      expect(enviadas).toEqual([VERSAO, VERSAO])
    }
  )

  it.each([
    [criarEvento, abrirNovo],
    [salvarEvento, abrirEdicao],
  ] as const)(
    'o serviço de contas sem resposta: a frase, e o digitado fica (%#)',
    async (a, abrir) => {
      responder(a, 'sem-conta')
      abrir()
      digitar(DIGITADO)
      await salvar()
      expect(valores()).toEqual(DIGITADO)
      expect(screen.getByRole('alert')).toHaveTextContent(AVISO_SEM_CONTA)
      expect(screen.getByRole('alert').querySelector('a')).toBeNull()
    }
  )

  it.each([
    ['ao criar, manda olhar a lista', criarEvento, abrirNovo, 'sem-confirmacao'],
    ['ao editar, manda abrir a versão salva', salvarEvento, abrirEdicao, 'indisponivel'],
  ] as const)('a resposta que não chega, %s, e o digitado fica', async (_, acao, abrir, aviso) => {
    vi.mocked(acao).mockRejectedValue(new TypeError('Failed to fetch'))
    abrir()
    digitar(DIGITADO)
    await salvar()
    expect(valores()).toEqual(DIGITADO)
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_FORMULARIO[aviso])
  })
})

describe('o fim gravado que a tela não sabe mostrar', () => {
  const { ha, apagar, sim } = CAMPOS_DO_FIM_GRAVADO

  it('ao abrir: o campo vazio, o erro com o dia e a hora ligado a ele, e a caixa desmarcada logo depois', () => {
    abrirComFimFora()
    expect(campo('fim')).toHaveValue('')
    expect(campo('fim')).toBeInvalid()
    expect(campo('fim').getAttribute('aria-describedby')?.split(' ')).toHaveLength(2)
    expect(campo('fim')).toHaveAccessibleDescription(new RegExp(FRASE_DO_FIM))
    expect(caixa()).not.toBeChecked()
    expect(campo(ha)).toHaveAttribute('type', 'hidden')
    const ordem = [...document.querySelectorAll<HTMLInputElement>('input, textarea')].map(
      ({ name }) => name
    )
    expect(ordem.slice(ordem.indexOf('fim'), ordem.indexOf('observacao'))).toEqual([
      'fim',
      ha,
      apagar,
    ])
    /* Ainda não houve envio: nenhum aviso de que não salvou. */
    expect(document.body).not.toHaveTextContent(AVISOS_DO_FORMULARIO.invalida)
  })

  it.each([
    ['no novo', abrirNovo],
    ['no evento comum', () => abrirEdicao()],
  ])('%s, não há caixa nem campo escondido dela', (_, abrir) => {
    abrir()
    expect(caixa()).toBeNull()
    expect(campo(ha)).toBeNull()
  })

  it('o envio diz que a caixa estava na tela, e se foi marcada; na volta, ela continua marcada', async () => {
    responder(salvarEvento, 'conflito')
    abrirComFimFora()
    await salvar()
    fireEvent.click(caixa()!)
    await salvar()
    const enviados = vi.mocked(salvarEvento).mock.calls.map(([, f]) => [f.get(ha), f.get(apagar)])
    expect(enviados).toEqual([
      [sim, null],
      [sim, sim],
    ])
    expect(caixa()).toBeChecked()
  })

  it.each([
    ['ninguém respondeu ao erro', () => {}, true],
    ['a caixa foi marcada', () => void fireEvent.click(caixa()!), false],
    ['a hora foi informada', () => digitar({ fim: '22:00' }), false],
  ])('sem internet, e %s: o erro do fim só fica no primeiro caso', async (_, antes, fica) => {
    vi.mocked(salvarEvento).mockRejectedValue(new TypeError('Failed to fetch'))
    abrirComFimFora()
    antes()
    await salvar()
    expect(campo('fim').hasAttribute('aria-invalid')).toBe(fica)
    expect(caixa()).toBeInTheDocument()
  })

  describe('com outro campo errado na resposta', () => {
    const marcar = () => void fireEvent.click(caixa()!)
    /** Como a ação responde: o fim gravado foi lido, e o erro do outro campo vem junto. */
    const salvarComErroEm = async (errado: 'titulo' | 'observacao', antes: () => void) => {
      vi.mocked(salvarEvento).mockImplementation(async ({ versao }, formulario) => {
        const estado = estadoDevolvido(formulario, { aviso: 'invalida', versao }, NO_DIA_SEGUINTE)
        return { ...estado, erros: { ...estado.erros, [errado]: 'Campo obrigatório.' } }
      })
      abrirComFimFora()
      antes()
      await salvar()
      expect(campo(errado)).toBeInvalid()
      expect(campo(errado)).toHaveAccessibleDescription(/Campo obrigatório\.$/)
      expect(campo(errado), 'o foco vai ao campo errado').toHaveFocus()
    }

    it('sem resposta ao fim: os dois erros aparecem, e a caixa continua desmarcada', async () => {
      await salvarComErroEm('titulo', () => {})
      expect(campo('fim')).toBeInvalid()
      expect(campo('fim')).toHaveAccessibleDescription(new RegExp(FRASE_DO_FIM))
      expect(caixa()).toBeInTheDocument()
      expect(caixa()).not.toBeChecked()
    })

    it.each([
      ['a caixa marcada, e o erro antes do fim', 'titulo', marcar, true, ''],
      ['a caixa marcada, e o erro depois do fim', 'observacao', marcar, true, ''],
      ['a hora de fim, e o erro antes', 'titulo', () => digitar({ fim: '22:00' }), false, '22:00'],
      [
        'a hora de fim, e o erro depois',
        'observacao',
        () => digitar({ fim: '22:00' }),
        false,
        '22:00',
      ],
    ] as const)(
      '%s: a resposta fica, e o erro do fim some',
      async (_, errado, antes, marcada, hora) => {
        await salvarComErroEm(errado, antes)
        expect(caixa()).toHaveProperty('checked', marcada)
        expect(campo('fim')).toHaveValue(hora)
        expect(campo('fim')).toBeValid()
        expect(document.body).not.toHaveTextContent(FRASE_DO_FIM)
      }
    )
  })
})
