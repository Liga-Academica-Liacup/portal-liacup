/*
 * A FOTO NO FORMULÁRIO (change imagem-das-noticias, D5 e D7), com as ações trocadas por falsas. O navegador dos
 * testes não abre imagem nem desenha: `createImageBitmap` e o `canvas` são de mentira, e a cópia é um arquivo
 * marcado. O que se confere no servidor está em ../acoes-da-foto.test.ts.
 */
import { readFileSync } from 'node:fs'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { criarNoticia, salvarNoticia } from '../acoes'
import { ERROS_DA_FOTO, TEXTOS_DA_FOTO } from '../conteudo'
import { prepararFoto } from '../copia-da-foto'
import { OPCOES_DE_CATEGORIA } from '../opcoes-de-categoria'
import { estadoDaEdicao, estadoDaNoticiaNova } from '../regras'
import { FOTO_VAZIA } from '../regras-da-foto'
import type { EstadoDaFoto, EstadoDoFormulario } from '../tipos'
import { FormularioDaNoticia } from './FormularioDaNoticia'
import { NoticiaArquivada } from './NoticiaArquivada'

vi.mock('../acoes', () => ({ criarNoticia: vi.fn(), salvarNoticia: vi.fn() }))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const GUARDADA = { endereco: '/noticias/foto/a', descricao: 'Uma roda de conversa.' }
const nova = estadoDaNoticiaNova('2026-12-30')
const daEdicao = estadoDaEdicao({
  id: ID,
  valores: { ...nova.valores, titulo: 'O título salvo' },
  situacao: 'rascunho',
  versao: '2031-06-10T12:00:00+00:00',
  foto: { arquivo: 'a', descricao: GUARDADA.descricao },
})

const formularioNovo = (estado: EstadoDoFormulario = nova) => (
  <FormularioDaNoticia estadoInicial={estado} categorias={OPCOES_DE_CATEGORIA} />
)
const edicao = (
  <FormularioDaNoticia
    estadoInicial={daEdicao}
    categorias={OPCOES_DE_CATEGORIA}
    noticia={{ id: ID, situacao: 'rascunho', foto: GUARDADA }}
  />
)
const comFoto = (foto: Partial<EstadoDaFoto>): EstadoDoFormulario => ({
  ...nova,
  aviso: 'invalida',
  foto: { ...FOTO_VAZIA, ...foto },
})

/* Só o começo e o fim de um JPG: o bastante para o que se olha antes de abrir. */
const jpg = (nome = 'nome-de-uma-pessoa.jpg') =>
  new File([Uint8Array.from([0xff, 0xd8, 0xff, 0xda, 0, 2, 0xff, 0xd9])], nome)
const ORIGINAL = jpg()
const abrirImagem = vi.fn()
const pincel = { fillStyle: '', imageSmoothingQuality: '', fillRect: vi.fn(), drawImage: vi.fn() }

const falhar = () => {
  throw new Error('x')
}

const campoDaFoto = () => document.querySelector<HTMLInputElement>('[name="foto"]')!
const descricao = () => screen.getByLabelText('Descrição da imagem')
const titulo = () => screen.getByLabelText('Título')
const previa = () => screen.queryByRole('img', { name: 'Prévia da foto escolhida' })
const tirar = () => screen.queryByRole('checkbox', { name: 'Tirar a foto' })
const naoUsar = () => screen.queryByRole('button', { name: 'Não usar esta foto' })
const RECUSADO = new File(['texto'], 'foto.jpg')
/** O jsdom não esvazia o campo trocado pelo teste, como o navegador faz. */
const esvaziarDeVerdade = () =>
  Object.defineProperty(campoDaFoto(), 'value', {
    configurable: true,
    set: () => Object.defineProperty(campoDaFoto(), 'files', { configurable: true, value: [] }),
  })
const escolher = (...files: File[]) =>
  act(async () => void fireEvent.change(campoDaFoto(), { target: { files } }))
const salvar = () =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Salvar' })))
const enviado = (acao = criarNoticia) => vi.mocked(acao).mock.lastCall![1]
const responder = (foto: Partial<EstadoDaFoto>, aviso: EstadoDoFormulario['aviso'] = 'invalida') =>
  vi.mocked(criarNoticia).mockResolvedValue({ ...comFoto(foto), aviso })

beforeEach(() => {
  vi.mocked(criarNoticia).mockReset()
  vi.mocked(salvarNoticia).mockReset()
  responder({}, 'recusada')
  abrirImagem.mockReset().mockResolvedValue({ width: 4000, height: 3000, close: vi.fn() })
  vi.stubGlobal('createImageBitmap', abrirImagem)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(pincel as never)
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
    this: HTMLCanvasElement,
    pronta,
    tipo
  ) {
    pronta(new Blob([`copia de ${this.width} por ${this.height}`], { type: tipo }))
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('o cartão "Imagem"', () => {
  it('é um grupo com nome, com o arquivo e a descrição, antes de "Salvar"', () => {
    render(formularioNovo())
    const grupo = screen.getByRole('group', { name: 'Imagem' })
    expect(screen.getByLabelText('Escolher foto')).toBe(campoDaFoto())
    /* O navegador esconde o <noscript>; o daqui, não, e por isso se compara só o começo. */
    expect(campoDaFoto()).toHaveAccessibleDescription(new RegExp(`^${TEXTOS_DA_FOTO.ajuda}`))
    expect(descricao()).toHaveAttribute('name', 'foto_descricao')
    expect(descricao()).toHaveAccessibleDescription(TEXTOS_DA_FOTO.ajudaDaDescricao)
    const salvarNaTela = screen.getByRole('button', { name: 'Salvar' })
    expect(
      grupo.compareDocumentPosition(salvarNaTela) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(tirar(), 'não há foto para tirar').toBeNull()
  })

  it('a ordem do HTML é a do celular: os campos, a foto e "Salvar"', () => {
    render(formularioNovo())
    const grupo = screen.getByRole('group', { name: 'Imagem' })
    const link = screen.getByLabelText(/^Link de redirecionamento/)
    const cartaoDeSalvar = screen.getByRole('button', { name: 'Salvar' }).parentElement!
    const coluna = grupo.parentElement!
    expect([...coluna.children]).toEqual([grupo, cartaoDeSalvar])
    expect(coluna.previousElementSibling).toContainElement(link)
    expect(cartaoDeSalvar.className).toContain('deSalvar')
    expect(grupo.className).not.toContain('deSalvar')
  })

  it('só com duas colunas "Salvar" sobe, e nada mais troca a ordem pela aparência', () => {
    const css = readFileSync('src/componentes/padroes/FormularioDoPainel.module.css', 'utf8')
    const [emToda, ...cortes] = css.replace(/\/\*[^]*?\*\//g, '').split('@media ')
    expect(css).not.toMatch(/grid-(area|row)/)
    expect(css.match(/\border:/g)).toHaveLength(2)
    expect(emToda).toMatch(/\.deSalvar \{\s*order: -1;\s*\}/)
    /* A largura do corte é medida no navegador, em 1024 e 1025 (tests/painel). */
    const umaColuna = cortes.filter((corte) => corte.includes('grid-template-columns'))
    expect(umaColuna).toHaveLength(1)
    expect(umaColuna[0], 'numa coluna, vale a ordem do HTML').toMatch(
      /^\(max-width: [^]*\.deSalvar \{\s*order: 0;\s*\}/
    )
  })

  it('na edição, mostra a foto guardada, com a descrição dela e "Tirar a foto"', () => {
    render(edicao)
    const imagem = screen.getByRole('img', { name: GUARDADA.descricao })
    expect(imagem).toHaveAttribute('src', GUARDADA.endereco)
    expect(screen.getByLabelText('Trocar a foto')).toBe(campoDaFoto())
    expect(descricao()).toHaveValue(GUARDADA.descricao)
    expect(tirar()).not.toBeChecked()
    expect(tirar()).toHaveAccessibleDescription(TEXTOS_DA_FOTO.ajudaDeTirar)
  })

  it('"Tirar a foto" vai no envio, e só vale ao salvar', async () => {
    vi.mocked(salvarNoticia).mockResolvedValue({ ...daEdicao, aviso: 'recusada' })
    render(edicao)
    fireEvent.click(tirar()!)
    expect(screen.getByRole('img', { name: GUARDADA.descricao })).toBeInTheDocument()
    await salvar()
    expect(enviado(salvarNoticia).get('tirar_foto')).toBe('sim')
  })
})

describe('escolher uma foto', () => {
  it('mostra a prévia desenhada, sem endereço `blob:` nem `data:`, que a política recusa', async () => {
    const criarEndereco = vi.fn(() => 'blob:x')
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: criarEndereco }))
    render(edicao)
    await escolher(ORIGINAL)
    expect(previa()?.tagName).toBe('CANVAS')
    expect(criarEndereco).not.toHaveBeenCalled()
    expect(document.body.innerHTML).not.toMatch(/blob:|data:/)
  })

  it('o que se envia é a cópia reduzida, em JPG e sem o nome do arquivo, e nunca o original', async () => {
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    const foto = enviado().get('foto') as File
    expect([foto.name, foto.type]).toEqual(['foto.jpg', 'image/jpeg'])
    expect(await foto.text()).toBe('copia de 1600 por 1200')
  })

  it('a foto pequena não é aumentada, e o que é transparente fica na cor do cartão', async () => {
    document.documentElement.style.setProperty('--color-surface', 'cor-do-cartao')
    abrirImagem.mockResolvedValue({ width: 300, height: 200, close: vi.fn() })
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    expect(await (enviado().get('foto') as File).text()).toBe('copia de 300 por 200')
    expect(pincel.fillStyle).toBe('cor-do-cartao')
    expect(pincel.fillRect.mock.invocationCallOrder[0]).toBeLessThan(
      pincel.drawImage.mock.invocationCallOrder[0]!
    )
    document.documentElement.removeAttribute('style')
  })

  it('"Salvar" antes de a cópia ficar pronta espera por ela, com "Salvando" na tela', async () => {
    const abrindo = Promise.withResolvers<unknown>()
    abrirImagem.mockReturnValue(abrindo.promise)
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    expect(screen.getByRole('button', { name: 'Salvando' })).toBeInTheDocument()
    expect(criarNoticia).not.toHaveBeenCalled()
    await act(async () => abrindo.resolve({ width: 4000, height: 3000, close: vi.fn() }))
    await vi.waitFor(() => expect(criarNoticia).toHaveBeenCalledTimes(1))
    expect((enviado().get('foto') as File).name).toBe('foto.jpg')
  })

  it('a que nunca abre não deixa a pessoa presa: depois da espera, diz que não abriu', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    abrirImagem.mockReturnValue(new Promise(() => {}))
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    await act(async () => void vi.advanceTimersByTime(30_000))
    vi.useRealTimers()
    expect(campoDaFoto()).toHaveAccessibleDescription(new RegExp(ERROS_DA_FOTO['nao-abre']))
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument()
    expect(criarNoticia).not.toHaveBeenCalled()
  })

  it('num navegador sem `Promise.withResolvers`, como o Safari 16.4, a foto e o texto vão', async () => {
    const original = Object.getOwnPropertyDescriptor(Promise, 'withResolvers')!
    Reflect.deleteProperty(Promise, 'withResolvers')
    try {
      render(formularioNovo())
      await escolher(ORIGINAL)
      expect(previa()).toBeInTheDocument()
      await salvar()
      expect(criarNoticia).toHaveBeenCalledTimes(1)
      expect((enviado().get('foto') as File).name).toBe('foto.jpg')
    } finally {
      Object.defineProperty(Promise, 'withResolvers', original)
    }
  })

  it.each([
    ['ler o arquivo', () => vi.spyOn(ORIGINAL, 'arrayBuffer').mockRejectedValue(new Error('x'))],
    ['abrir a foto', () => vi.stubGlobal('createImageBitmap', undefined)],
    ['desenhar', () => pincel.drawImage.mockImplementationOnce(falhar)],
    [
      'gravar o JPG',
      () => vi.mocked(HTMLCanvasElement.prototype.toBlob).mockImplementation(falhar),
    ],
    ['fechar a foto', () => abrirImagem.mockResolvedValue({ width: 4, height: 3, close: falhar })],
  ])('um erro ao %s vira "não abre", e a promessa não rejeita', async (_passo, estragar) => {
    estragar()
    await expect(prepararFoto(ORIGINAL)).resolves.toEqual({ ok: false, motivo: 'nao-abre' })
  })

  it('duas seguidas: vale a segunda, mesmo que a primeira termine depois', async () => {
    const primeira = Promise.withResolvers<unknown>()
    abrirImagem.mockReturnValueOnce(primeira.promise)
    render(formularioNovo())
    await escolher(ORIGINAL)
    abrirImagem.mockResolvedValue({ width: 10, height: 20, close: vi.fn() })
    await escolher(jpg('outra.jpg'))
    await act(async () => primeira.resolve({ width: 900, height: 900, close: vi.fn() }))
    await salvar()
    expect(await (enviado().get('foto') as File).text()).toBe('copia de 10 por 20')
    expect(previa()).toHaveAttribute('height', '20')
  })

  it('desiste da foto: marcar "Tirar a foto" a solta, e escolher outra desmarca a caixa', async () => {
    render(edicao)
    await escolher(ORIGINAL)
    expect(screen.getByText(ORIGINAL.name)).toBeInTheDocument()
    esvaziarDeVerdade()
    fireEvent.click(tirar()!)
    expect(screen.queryByText(ORIGINAL.name), 'o nome some junto').toBeNull()
    expect(previa()).toBeNull()
    expect(tirar(), 'a caixa não some com o foco dentro').toBeChecked()
    await escolher(ORIGINAL)
    expect(tirar()).not.toBeChecked()
    expect(previa()).toBeInTheDocument()
  })
})

describe('"Ao salvar, ela é apagada" só aparece com uma foto guardada', () => {
  const FRASE = TEXTOS_DA_FOTO.ajudaDeTirar

  it.each([
    ['com a foto escolhida e ainda não salva', () => ORIGINAL],
    ['depois de um arquivo recusado', () => new File(['texto'], 'foto.jpg')],
  ])('sem foto guardada, %s, nem a caixa nem a frase', async (_quando, arquivo) => {
    render(formularioNovo())
    await escolher(arquivo())
    expect(tirar()).toBeNull()
    expect(naoUsar()).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(FRASE)
  })

  it('sem foto guardada nem JavaScript, a caixa também não aparece', () => {
    const depois = renderToString(formularioNovo(comFoto({ tirar: true })))
    expect(depois).not.toContain(TEXTOS_DA_FOTO.tirar)
    expect(depois).not.toContain(FRASE)
  })

  /* Sem JavaScript e com o banco fora, a página volta sem ler a foto. Sem a caixa, o segundo "Salvar" gravaria o
     texto e deixaria a foto, sem avisar. */
  it.each([
    ['marcada, a caixa volta marcada', true],
    ['sem marcar, ela não aparece', false],
  ])('na edição, com a foto que não foi lida: %s', (_, marcada) => {
    const depois = new DOMParser().parseFromString(
      renderToString(
        <FormularioDaNoticia
          estadoInicial={{ ...comFoto({ tirar: marcada }), aviso: 'indisponivel' }}
          categorias={OPCOES_DE_CATEGORIA}
          noticia={{ id: ID, situacao: null, foto: null }}
        />
      ),
      'text/html'
    )
    const caixa = depois.querySelector<HTMLInputElement>('form [name="tirar_foto"]')
    expect(caixa?.checked ?? null).toBe(marcada || null)
    expect(depois.body.textContent.includes(FRASE)).toBe(marcada)
  })

  it('com foto guardada, a frase continua depois de escolher outra, que também a apaga', async () => {
    render(edicao)
    await escolher(ORIGINAL)
    expect(tirar()).toHaveAccessibleDescription(FRASE)
  })
})

/* Change painel-de-eventos, D8. */
describe('"Não usar esta foto"', () => {
  const daEdicaoComErro = (foto: Partial<EstadoDaFoto>) =>
    vi.mocked(salvarNoticia).mockResolvedValue({
      ...daEdicao,
      aviso: 'invalida',
      foto: { ...FOTO_VAZIA, ...foto },
    })

  it('não existe sem arquivo escolhido, com ou sem foto guardada, nem sem JavaScript', () => {
    const { unmount } = render(formularioNovo())
    expect(naoUsar()).toBeNull()
    unmount()
    render(edicao)
    expect(naoUsar()).toBeNull()
    expect(renderToString(edicao)).not.toContain(TEXTOS_DA_FOTO.naoUsar)
  })

  it.each([
    ['aceito', ORIGINAL],
    ['recusado', RECUSADO],
  ])(
    'com o arquivo %s: solta, o foco vai ao botão de escolher, e a guardada fica',
    async (_, a) => {
      vi.mocked(salvarNoticia).mockResolvedValue({ ...daEdicao, aviso: 'recusada' })
      render(edicao)
      fireEvent.change(descricao(), { target: { value: 'Digitada' } })
      await escolher(a)
      esvaziarDeVerdade()
      naoUsar()!.focus()
      fireEvent.click(naoUsar()!)
      expect(salvarNoticia, 'o botão não envia o formulário').not.toHaveBeenCalled()
      expect(campoDaFoto()).toHaveFocus()
      expect(campoDaFoto()).toBeValid()
      expect(screen.queryByRole('alert')).toBeNull()
      expect(screen.queryByText(a.name)).toBeNull()
      expect(previa()).toBeNull()
      expect(naoUsar()).toBeNull()
      expect(screen.getByRole('img', { name: GUARDADA.descricao })).toBeInTheDocument()
      expect(descricao()).toHaveValue('Digitada')
      expect(tirar()).not.toBeChecked()
      await salvar()
      const envio = enviado(salvarNoticia)
      expect((envio.get('foto') as File | null)?.size ?? 0, 'o arquivo ainda vai no envio').toBe(0)
      expect(envio.get('foto_descricao')).toBe('Digitada')
      expect(envio.has('tirar_foto'), 'a guardada seria tirada').toBe(false)
    }
  )

  it('sem foto guardada, o botão volta a dizer "Escolher foto"', async () => {
    render(formularioNovo())
    await escolher(ORIGINAL)
    expect(screen.getByLabelText('Trocar a foto')).toBe(campoDaFoto())
    fireEvent.click(naoUsar()!)
    expect(screen.getByLabelText('Escolher foto')).toBe(campoDaFoto())
  })

  it('a recusa do servidor some com o arquivo recusado', async () => {
    daEdicaoComErro({ erros: { foto: ERROS_DA_FOTO['nao-abre'], foto_descricao: null } })
    render(edicao)
    await escolher(ORIGINAL)
    await salvar()
    expect(campoDaFoto()).toBeInvalid()
    fireEvent.click(naoUsar()!)
    expect(campoDaFoto()).toBeValid()
    expect(document.body).not.toHaveTextContent(ERROS_DA_FOTO['nao-abre'])
  })

  it('antes de a cópia ficar pronta: ela não volta depois, nem vai no envio', async () => {
    const abrindo = Promise.withResolvers<unknown>()
    abrirImagem.mockReturnValue(abrindo.promise)
    render(formularioNovo())
    await escolher(ORIGINAL)
    esvaziarDeVerdade()
    fireEvent.click(naoUsar()!)
    await act(async () => abrindo.resolve({ width: 40, height: 30, close: vi.fn() }))
    expect(previa()).toBeNull()
    await salvar()
    expect((enviado().get('foto') as File | null)?.size ?? 0).toBe(0)
  })
})

describe('a foto que o navegador não abre', () => {
  it.each([
    ['nao-e-foto', () => [new File(['texto'], 'foto.jpg')]],
    ['nao-abre', () => (abrirImagem.mockRejectedValue(new Error('x')), [ORIGINAL])],
    [
      'grande-demais',
      () => (abrirImagem.mockResolvedValue({ width: 9000, height: 9000, close() {} }), [ORIGINAL]),
    ],
  ] as const)('%s: diz antes de enviar, ligado ao campo e anunciado', async (motivo, arquivos) => {
    render(formularioNovo())
    await escolher(...arquivos())
    expect(campoDaFoto()).toBeInvalid()
    expect(campoDaFoto()).toHaveAccessibleDescription(new RegExp(ERROS_DA_FOTO[motivo]))
    expect(screen.getByRole('alert')).toHaveTextContent(ERROS_DA_FOTO[motivo])
    expect(previa()).toBeNull()
  })

  it('"Salvar" não envia nada, leva o foco ao campo, e o que foi digitado fica', async () => {
    render(formularioNovo())
    fireEvent.change(titulo(), { target: { value: 'Digitei' } })
    await escolher(new File(['texto'], 'foto.jpg'))
    await salvar()
    expect(criarNoticia).not.toHaveBeenCalled()
    expect(campoDaFoto()).toHaveFocus()
    expect(titulo()).toHaveValue('Digitei')
    fireEvent.click(naoUsar()!)
    await salvar()
    expect(criarNoticia).toHaveBeenCalledTimes(1)
  })
})

describe('depois de uma recusa do servidor', () => {
  it.each([
    ['só nos campos', true, false, titulo],
    ['só na foto', false, true, campoDaFoto],
    ['nos campos e na foto', true, true, titulo],
  ])(
    'com erro %s, o foco vai ao primeiro, e o aviso é lido',
    async (_, nosCampos, naFoto, onde) => {
      vi.mocked(criarNoticia).mockResolvedValue({
        ...comFoto(
          naFoto ? { erros: { foto: ERROS_DA_FOTO['nao-abre'], foto_descricao: null } } : {}
        ),
        erros: nosCampos ? { ...nova.erros, titulo: 'Campo obrigatório.' } : nova.erros,
      })
      render(formularioNovo())
      await salvar()
      expect(onde()).toHaveFocus()
      const avisos = screen.getAllByRole('alert').map((um) => um.textContent)
      expect(avisos).toContain('Confira os campos destacados antes de salvar.')
    }
  )

  it('o texto, o arquivo e a prévia continuam, e o erro é do campo e é anunciado', async () => {
    responder({ erros: { foto: null, foto_descricao: 'Descreva a foto.' }, escolherDeNovo: true })
    render(formularioNovo())
    fireEvent.change(titulo(), { target: { value: 'Digitei' } })
    await escolher(ORIGINAL)
    await salvar()
    expect(titulo()).toHaveValue('Digitei')
    expect(campoDaFoto().files).toHaveLength(1)
    expect(previa()).toBeInTheDocument()
    expect(descricao()).toHaveFocus()
    expect(descricao()).toBeInvalid()
    expect(descricao()).toHaveAccessibleDescription(/Descreva a foto\.$/)
    expect(screen.getByText('Descreva a foto.').closest('[role="alert"]')).not.toBeNull()
    expect(document.body, 'ela não precisa ser escolhida de novo').not.toHaveTextContent(
      TEXTOS_DA_FOTO.escolherDeNovo
    )
  })

  it('com erro na foto e na descrição, "Salvar" leva o foco à foto, a primeira na tela', async () => {
    responder({ erros: { foto: null, foto_descricao: 'Descreva a foto.' } })
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    expect(descricao()).toHaveFocus()
    /* Escolher não é enviar: o erro novo é anunciado, e o foco só muda no envio. */
    await escolher(new File(['texto'], 'foto.jpg'))
    expect(campoDaFoto()).toBeInvalid()
    expect(descricao()).toBeInvalid()
    await salvar()
    expect(campoDaFoto()).toHaveFocus()
  })

  it('com os dois erros vindos do servidor, o foco também vai à foto', async () => {
    responder({
      erros: { foto: ERROS_DA_FOTO['nao-abre'], foto_descricao: ERROS_DA_FOTO.semDescricao },
    })
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    expect(descricao()).toBeInvalid()
    expect(campoDaFoto()).toHaveFocus()
  })

  it('a foto recusada aqui mesmo apaga também o erro antigo da descrição, já preenchida', async () => {
    responder({ erros: { foto: null, foto_descricao: ERROS_DA_FOTO.semDescricao } })
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    expect(descricao()).toBeInvalid()
    fireEvent.change(descricao(), { target: { value: 'Uma roda.' } })
    await escolher(new File(['texto'], 'foto.jpg'))
    await salvar()
    expect(criarNoticia).toHaveBeenCalledTimes(1)
    expect(descricao()).toBeValid()
    expect(descricao()).toHaveValue('Uma roda.')
    expect(campoDaFoto()).toBeInvalid()
    expect(screen.queryByText(ERROS_DA_FOTO.semDescricao)).toBeNull()
  })

  it('o erro da foto some quando a pessoa escolhe outra', async () => {
    responder({ erros: { foto: ERROS_DA_FOTO['nao-abre'], foto_descricao: null } })
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    expect(campoDaFoto()).toBeInvalid()
    await escolher(jpg('outra.jpg'))
    expect(campoDaFoto()).toBeValid()
  })

  it('a foto não foi guardada: a frase diz isso, e nada se perde', async () => {
    responder({ naoGuardada: true, escolherDeNovo: true }, 'recusada')
    render(formularioNovo())
    await escolher(ORIGINAL)
    await salvar()
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_DA_FOTO.naoGuardada)
    expect(previa()).toBeInTheDocument()
    /* A frase não fica para a recusa seguinte. */
    await escolher(new File(['texto'], 'foto.jpg'))
    await salvar()
    expect(document.body).toHaveTextContent('Confira os campos destacados antes de salvar.')
    expect(document.body).not.toHaveTextContent(TEXTOS_DA_FOTO.naoGuardada)
  })
})

describe('sem JavaScript', () => {
  const html = () => renderToString(formularioNovo())

  it('o campo do arquivo está dentro do formulário, e o limite de peso só aparece ali', () => {
    const pagina = new DOMParser().parseFromString(html(), 'text/html')
    const campo = pagina.querySelector('form input[type="file"][name="foto"]')
    expect(campo).not.toBeNull()
    expect(campo!.matches(':disabled')).toBe(false)
    expect(html()).toContain(`<noscript> ${TEXTOS_DA_FOTO.limiteSemJavaScript}</noscript>`)
    expect(html().match(/3,5 MB/g)).toHaveLength(1)
  })

  it('depois de uma recusa, pede para escolher a foto de novo, e a caixa volta marcada', () => {
    /* Com foto guardada: sem ela, não há o que tirar. */
    const depois = renderToString(
      <FormularioDaNoticia
        estadoInicial={comFoto({ descricao: 'Digitada', escolherDeNovo: true, tirar: true })}
        categorias={OPCOES_DE_CATEGORIA}
        noticia={{ id: ID, situacao: 'rascunho', foto: GUARDADA }}
      />
    )
    expect(depois).toContain(TEXTOS_DA_FOTO.escolherDeNovo)
    expect(depois).toContain('Digitada')
    expect(depois).toMatch(/<input[^>]*type="checkbox"[^>]*checked=""/)
  })
})

describe('a notícia arquivada', () => {
  const valores = { ...nova.valores, titulo: 'O título' }

  it('mostra a foto e a descrição, sem nenhum campo', () => {
    render(<NoticiaArquivada valores={valores} foto={GUARDADA} enderecoDaLista="/noticias" />)
    expect(screen.getByRole('img', { name: GUARDADA.descricao })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Imagem' })).toBeInTheDocument()
    expect(document.querySelector('input, textarea, form')).toBeNull()
  })

  it('a situação fica em cima e a foto embaixo, na tela e no HTML', () => {
    render(<NoticiaArquivada valores={valores} foto={GUARDADA} enderecoDaLista="/noticias" />)
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual([
      'Arquivada',
      'Imagem',
    ])
  })

  it('sem foto, não mostra o cartão dela', () => {
    render(<NoticiaArquivada valores={valores} foto={null} enderecoDaLista="/noticias" />)
    expect(screen.queryByText('Imagem')).toBeNull()
  })
})
