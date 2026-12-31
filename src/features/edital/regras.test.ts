import { describe, expect, it } from 'vitest'
import { PESO_MAXIMO_DO_PDF } from '@/lib/utils/peso-do-pdf'
import { arquivoEscolhido } from '@/lib/utils/arquivo-escolhido'
import { enderecoComAviso, enderecoDoEditalNoPainel, enderecoDoEditalNoSite } from './enderecos'
import {
  avisoDoEndereco,
  editalDoPasso,
  ehNumeroDeEdital,
  nomeDoAnexo,
  NOMES_DOS_AVISOS,
  pesoParaMostrar,
} from './regras'

describe('as regras do edital', () => {
  it('o número é dois algarismos, a barra e o ano', () => {
    for (const certo of ['02/2026', '99/9999']) expect(ehNumeroDeEdital(certo), certo).toBe(true)
    const errados = ['', '2/2026', '02-2026', '02/26', ' 02/2026', '02/2026\n', '٠٢/٢٠٢٦', null, 2]
    for (const errado of [...errados, '02/2026"; x="', '02/20266'])
      expect(ehNumeroDeEdital(errado), String(errado)).toBe(false)
  })

  it('o nome do anexo sai do número', () => {
    expect(nomeDoAnexo('02/2026')).toBe('edital-liacup-02-2026.pdf')
  })

  it.each([
    [1, '1 KB'],
    [900 * 1024, '900 KB'],
    [999 * 1024, '999 KB'],
    [1000 * 1024, '1 MB'],
    [1.2 * 1024 * 1024, '1,2 MB'],
    [PESO_MAXIMO_DO_PDF, '3,5 MB'],
  ])('%i bytes: %s', (bytes, texto) => {
    expect(pesoParaMostrar(bytes)).toBe(texto)
  })

  it('cada passo age sobre um lugar, e não vale sem ele', () => {
    const [noSite, aEspera] = ['01', '02'].map((arquivo) => ({ numero: 'n', arquivo, tamanho: 1 }))
    const linha = { noSite: noSite!, aEspera: aEspera! }
    expect(editalDoPasso('publicar', linha)).toBe(aEspera)
    expect(editalDoPasso('descartar', linha)).toBe(aEspera)
    expect(editalDoPasso('tirar-do-ar', linha)).toBe(noSite)
    expect(editalDoPasso('publicar', { ...linha, aEspera: null })).toBeNull()
    expect(editalDoPasso('tirar-do-ar', { ...linha, noSite: null })).toBeNull()
  })

  it('o aviso do endereço é um da lista, ou nenhum', () => {
    for (const nome of NOMES_DOS_AVISOS) expect(avisoDoEndereco(nome)).toBe(nome)
    for (const valor of [undefined, '', 'toString', 'Publicado', ['publicado'], '<b>'])
      expect(avisoDoEndereco(valor)).toBeNull()
  })

  it('os endereços, em cada lado', () => {
    expect(enderecoDoEditalNoSite('x')).toBe('/processo-seletivo/edital/x')
    expect(enderecoDoEditalNoPainel('painel', 'x')).toBe('/processo-seletivo/arquivo/x')
    expect(enderecoDoEditalNoPainel('junto', 'x')).toBe('/painel/processo-seletivo/arquivo/x')
    expect(enderecoComAviso('painel', 'publicado')).toBe('/processo-seletivo?aviso=publicado')
  })

  it('o campo sem arquivo, com e sem JavaScript, não é um arquivo vazio', () => {
    const com = (valor: File | string) => {
      const formulario = new FormData()
      formulario.set('arquivo', valor)
      return arquivoEscolhido(formulario, 'arquivo')
    }
    expect(com(new File([], ''))).toBeNull()
    expect(com(new File([], 'undefined'))).toBeNull()
    expect(com('texto')).toBeNull()
    expect(arquivoEscolhido(new FormData(), 'arquivo')).toBeNull()
    expect(com(new File([], 'vazio.pdf'))?.size).toBe(0)
    expect(com(new File(['x'], ''))?.size).toBe(1)
  })
})
