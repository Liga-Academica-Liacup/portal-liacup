/*
 * A leitura de notícias descarta endereço que não é https, nas duas funções, mesmo que ele
 * já esteja no banco (LB-19; change papeis-da-diretoria-no-banco-2, D5). O cliente do
 * banco é falso: nenhum caso fala com a rede.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { listarNoticiasArquivadas, listarNoticiasPublicadas } from './dados'

const banco = vi.hoisted(() => ({ linhas: [] as Record<string, unknown>[] }))

vi.mock('@/lib/supabase/servidor', () => {
  const consulta = {
    select: () => consulta,
    eq: () => consulta,
    order: () => Promise.resolve({ data: banco.linhas, error: null }),
  }
  const cliente = () => ({ from: () => consulta })
  return { criarClienteDeLeituraPublica: cliente, criarClienteDeServidor: cliente }
})

const linha = (endereco: string | null) => ({
  id: 'a',
  titulo: 'Título',
  resumo: null,
  imagem_url: endereco,
  link_externo: endereco,
  data_noticia: '2026-08-01',
})

beforeEach(() => {
  banco.linhas = []
})

describe.each([
  ['listarNoticiasPublicadas', listarNoticiasPublicadas],
  ['listarNoticiasArquivadas', listarNoticiasArquivadas],
])('%s', (_nome, listar) => {
  it.each([
    'javascript:alert(1)',
    'http://example.com/a',
    ' https://example.com/a',
    '//example.com/a',
    'data:text/html,a',
    '',
  ])('devolve a notícia sem o endereço %j', async (endereco) => {
    banco.linhas = [linha(endereco)]
    expect(await listar()).toEqual([
      {
        id: 'a',
        titulo: 'Título',
        resumo: null,
        imagemUrl: null,
        linkExterno: null,
        dataNoticia: '2026-08-01',
      },
    ])
  })

  it('mantém o endereço https, e o vazio continua vazio', async () => {
    banco.linhas = [linha('https://example.com/a'), linha(null)]
    const lidas = await listar()
    expect(lidas.map((n) => [n.imagemUrl, n.linkExterno])).toEqual([
      ['https://example.com/a', 'https://example.com/a'],
      [null, null],
    ])
  })
})
