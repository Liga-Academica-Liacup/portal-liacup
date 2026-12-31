/*
 * A TELA DO EDITAL NO PAINEL (change edital-como-arquivo, D8), com as ações trocadas por falsas: o que elas fazem está em
 * ../acoes.test.ts. O envio sem JavaScript está em src/app/(painel)/telas-do-edital.test.tsx.
 */
import { readFileSync } from 'node:fs'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { PESO_MAXIMO_DO_PDF } from '@/lib/utils/peso-do-pdf'
import { enviarEdital } from '../acoes'
import { AVISOS_DO_EDITAL, ERRO_DO_NUMERO, ERROS_DO_ARQUIVO, TEXTOS_DA_TELA } from '../conteudo'
import type { AvisoDoEdital } from '../regras'
import type { EditalNoPainel, EstadoDoEnvio, LeituraDoPainel } from '../tipos'
import { TelaDoEdital } from './TelaDoEdital'
import estilos from './TelaDoEdital.module.css'

vi.mock('../acoes', () => ({
  enviarEdital: vi.fn(),
  publicarEdital: vi.fn(),
  tirarEditalDoAr: vi.fn(),
  descartarEdital: vi.fn(),
}))

const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const NO_SITE = { numero: '02/2026', arquivo: 'aaaa', tamanho: 1_258_291 }
const A_ESPERA = { numero: '03/2026', arquivo: 'bbbb', tamanho: 921_600 }
const lida = (lugares: Partial<EditalNoPainel> = {}): LeituraDoPainel => ({
  ...{ situacao: 'disponivel', noSite: null, aEspera: null, versao: VERSAO },
  ...lugares,
})
const tela = (leitura = lida(), nome: AvisoDoEdital | null = null, lado: Lado = 'painel') => (
  <TelaDoEdital leitura={leitura} lado={lado} aviso={nome && { nome, chave: nome }} />
)

/** O arquivo no campo. O jsdom não o põe nos dados do formulário, como faz o navegador: quem põe é o `FormData` daqui. */
let noCampo: File | null = null
const campo = (nome: string) => document.querySelector<HTMLInputElement>(`[name="${nome}"]`)!
const escolher = (bytes: number) => {
  noCampo = new File([new Uint8Array(bytes)], 'edital.pdf', { type: 'application/pdf' })
  fireEvent.change(campo('arquivo'), { target: { files: [noCampo] } })
}
const digitar = (value: string) => fireEvent.change(campo('numero'), { target: { value } })
const enviar = () =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Enviar e revisar' })))
const responder = (resposta: Partial<EstadoDoEnvio>) =>
  vi.mocked(enviarEdital).mockImplementation(async (_, dados) => ({
    numero: String(dados.get('numero')),
    versao: String(dados.get('versao')),
    erros: { numero: null, arquivo: null },
    aviso: null,
    ...resposta,
  }))

beforeEach(() => {
  noCampo = null
  Element.prototype.scrollIntoView = vi.fn()
  vi.mocked(enviarEdital).mockReset()
  const Original = FormData
  vi.stubGlobal(
    'FormData',
    class extends Original {
      constructor(formulario?: HTMLFormElement) {
        super(formulario)
        if (noCampo) this.set('arquivo', noCampo)
      }
    }
  )
})
afterEach(() => vi.unstubAllGlobals())

describe('os cartões', () => {
  const titulos = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
  const cartao = (titulo: string) => screen.getByRole('heading', { name: titulo }).parentElement!
  const linksDe = (onde: HTMLElement) =>
    within(onde)
      .queryAllByRole('link')
      .map((a) => [a.textContent, a.getAttribute('href')])

  it('sem edital nenhum: "No site" diz que não há, e "À espera" não aparece', () => {
    render(tela())
    expect(titulos()).toEqual(['Enviar um edital', 'No site'])
    expect(cartao('No site')).toHaveTextContent('Nenhum edital no site.')
    expect(linksDe(document.body)).toEqual([])
    expect(document.body).not.toHaveTextContent('entra no lugar')
  })

  it('com um no site: o número, o peso, o download pela porta do painel e "Tirar do ar"', () => {
    render(tela(lida({ noSite: NO_SITE })))
    expect(titulos()).toEqual(['Enviar um edital', 'No site'])
    expect(cartao('No site')).toHaveTextContent('Edital 02/2026PDF, 1,2 MB')
    expect(linksDe(cartao('No site'))).toEqual([
      ['Baixar o PDF', '/processo-seletivo/arquivo/aaaa'],
      ['Tirar do ar', '/processo-seletivo/tirar-do-ar'],
    ])
  })

  it('com um à espera: ele diz que não está no site, e o formulário, que o novo entra no lugar dele', () => {
    render(tela(lida({ noSite: NO_SITE, aEspera: A_ESPERA }), null, 'junto'))
    expect(titulos()).toEqual(['Enviar um edital', 'No site', 'À espera'])
    expect(cartao('À espera')).toHaveTextContent(
      'Edital 03/2026PDF, 900 KB. Ainda não está no site.'
    )
    expect(linksDe(cartao('À espera'))).toEqual([
      ['Revisar e publicar', '/painel/processo-seletivo/publicar'],
      ['Descartar', '/painel/processo-seletivo/descartar'],
    ])
    expect(cartao('Enviar um edital')).toHaveTextContent(
      'O arquivo novo entra no lugar do que está à espera.'
    )
  })

  it('com o banco fora: diz que não sabe, tenta de novo nesta tela, e não há formulário', () => {
    render(tela({ situacao: 'indisponivel' }))
    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível conferir agora')
    expect(document.body).not.toHaveTextContent('Nenhum edital')
    expect(document.querySelector('form')).toBeNull()
    expect(linksDe(document.body)).toEqual([['Tentar de novo', '/processo-seletivo']])
  })

  it('o aviso da ação de antes aparece, também com o banco fora', () => {
    const { unmount } = render(tela(lida(), 'publicado'))
    expect(screen.getByRole('alert')).toHaveTextContent('Edital publicado.')
    unmount()
    render(tela({ situacao: 'indisponivel' }, 'fora-do-ar-sem-apagar'))
    expect(screen.getByRole('alert')).toHaveTextContent(
      /^Edital fora do ar\. O arquivo ainda não foi apagado\. .+ avise quem cuida do portal\.$/
    )
  })
})

describe('o formulário', () => {
  it('tem o número e o arquivo, com as ajudas ligadas, e a versão escondida', () => {
    render(tela())
    expect(screen.getByLabelText('Número do edital')).toHaveAccessibleDescription(
      /como 02\/2026\.$/
    )
    expect(screen.getByLabelText('Número do edital')).toHaveAttribute('aria-required', 'true')
    const arquivo = screen.getByLabelText('Escolher o PDF')
    expect(arquivo).toHaveAttribute('type', 'file')
    expect(arquivo).toHaveAccessibleDescription(
      /^Até 3,5 MB, sem senha\..*nas propriedades dele\.$/
    )
    expect(campo('versao')).toHaveValue(VERSAO)
    expect(document.querySelectorAll('input')).toHaveLength(3)
  })

  it('envia o número, o arquivo e a versão que se viu', async () => {
    responder({})
    render(tela())
    digitar('03/2026')
    escolher(10)
    await enviar()
    const [, dados] = vi.mocked(enviarEdital).mock.calls[0]!
    expect([...dados.keys()].sort()).toEqual(['arquivo', 'numero', 'versao'])
    expect(dados.get('numero')).toBe('03/2026')
    expect(dados.get('versao')).toBe(VERSAO)
    expect(dados.get('arquivo')).toBe(noCampo)
  })

  it('a versão escondida é a do estado, e não a que a página acabou de reler', () => {
    const { rerender } = render(tela())
    rerender(tela(lida({ versao: '2031-06-11T09:00:00+00:00', noSite: NO_SITE })))
    expect(campo('versao')).toHaveValue(VERSAO)
  })

  /* A quebra só se vê no navegador: aqui, a regra e quem a usa. */
  it('a ajuda do arquivo não quebra "e-mail" no hífen, e o texto é o mesmo', () => {
    render(tela())
    const inteiro = screen.getByText('e-mail')
    expect(inteiro).toHaveClass(estilos.semQuebra!)
    expect(readFileSync('src/features/edital/componentes/TelaDoEdital.module.css', 'utf8')).toMatch(
      /\.semQuebra \{\s*white-space: nowrap;\s*\}/
    )
    expect(inteiro.parentElement!.textContent).toBe(TEXTOS_DA_TELA.enviar.ajudaDoArquivo)
    expect(campo('arquivo')).toHaveAccessibleDescription(TEXTOS_DA_TELA.enviar.ajudaDoArquivo)
  })

  it('com erro nos dois: cada campo diz o seu, o foco vai ao primeiro, e o digitado fica', async () => {
    responder({
      erros: { numero: ERRO_DO_NUMERO, arquivo: ERROS_DO_ARQUIVO['com-protecao'] },
      aviso: 'invalida',
    })
    render(tela())
    digitar('3/2026')
    escolher(10)
    await enviar()
    expect(campo('numero')).toHaveFocus()
    expect(campo('numero')).toHaveValue('3/2026')
    expect(campo('numero')).toHaveAccessibleDescription(/Informe o número assim: 02\/2026\./)
    expect(campo('arquivo')).toBeInvalid()
    expect(campo('arquivo')).toHaveAccessibleDescription(/tem senha ou proteção/)
    expect(document.body).toHaveTextContent('Confira os campos destacados antes de enviar.')
    /* O arquivo continua no campo: não se pede para escolher de novo. */
    expect(document.body).not.toHaveTextContent('Escolha o PDF do edital.')
  })

  it('o arquivo escolhido antes de o JavaScript chegar continua no campo, e não se pede de novo', async () => {
    responder({ erros: { numero: ERRO_DO_NUMERO, arquivo: null }, aviso: 'invalida' })
    render(tela())
    /* Sem o evento da escolha: ninguém daqui a viu. */
    noCampo = new File(['%PDF'], 'edital.pdf')
    await enviar()
    expect(campo('numero')).toBeInvalid()
    expect(document.body).not.toHaveTextContent('Escolha o PDF do edital.')
  })

  it('o erro do arquivo some na escolha de outro, e não volta durante o envio dele', async () => {
    responder({ erros: { numero: null, arquivo: ERROS_DO_ARQUIVO.vazio }, aviso: 'invalida' })
    render(tela())
    escolher(1)
    await enviar()
    expect(campo('arquivo')).toBeInvalid()
    escolher(2)
    expect(campo('arquivo')).toBeValid()
    const { promise, resolve: terminar } = Promise.withResolvers<EstadoDoEnvio>()
    vi.mocked(enviarEdital).mockReturnValue(promise)
    await enviar()
    expect(screen.getByRole('button', { name: 'Salvando' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
    expect(screen.getByRole('status')).toHaveTextContent('Salvando')
    expect(campo('arquivo')).toBeValid()
    const erros = { numero: null, arquivo: null }
    await act(async () => terminar({ numero: '', versao: VERSAO, erros, aviso: 'recusada' }))
  })

  it('o arquivo grande demais é avisado na escolha, e não sai do aparelho; no limite, sai', async () => {
    responder({ aviso: 'recusada' })
    render(tela())
    digitar('3')
    escolher(PESO_MAXIMO_DO_PDF + 1)
    expect(campo('arquivo')).toHaveAccessibleDescription(/Este arquivo passa de 3,5 MB\./)
    await enviar()
    expect(enviarEdital).not.toHaveBeenCalled()
    expect(campo('arquivo')).toHaveAccessibleDescription(/Este arquivo passa de 3,5 MB\./)
    /* O do número junto, para a pessoa não descobrir um de cada vez. */
    expect(campo('numero')).toHaveAccessibleDescription(/Informe o número assim/)
    expect(campo('numero')).toHaveFocus()
    expect(campo('versao')).toHaveValue(VERSAO)

    digitar('03/2026')
    escolher(PESO_MAXIMO_DO_PDF)
    expect(campo('arquivo')).toBeValid()
    await enviar()
    expect(enviarEdital).toHaveBeenCalledTimes(1)
  })

  it('a recusa diz que nada foi feito, e a resposta que não chega, que pode ter sido', async () => {
    responder({ aviso: 'recusada' })
    render(tela())
    digitar('03/2026')
    await enviar()
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_EDITAL['nao-feito'])
    vi.mocked(enviarEdital).mockRejectedValue(new TypeError('Failed to fetch'))
    await enviar()
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_EDITAL['sem-confirmacao'])
    expect(campo('numero')).toHaveValue('03/2026')
  })
})
