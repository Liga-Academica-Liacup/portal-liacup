/*
 * A autoria e a identidade da linha sao do banco (A4; change seguranca-do-painel, D3 e D4;
 * migracao 0018).
 *
 * Nas 11 colecoes, a conta COM papel tenta gravar cada uma das quatro colunas que o banco
 * preenche, ao criar e ao alterar: sao 88 celulas de recusa. A politica a deixa passar, e
 * quem recusa e a concessao por coluna. As de permissao provam que nada se perdeu: a linha
 * criada sem autoria sai com a de quem criou, e arquivar um album ainda leva as fotos.
 */
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  apagarContas,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
  type Conta,
} from './clientes'
import { COLECOES_DE_CONTEUDO, linhaMinima, MARCA } from './colecoes'
import { contagem, linhaMarcada, naoGravaNaColuna, ninguemGravou, permitiu } from './matriz'
import { limpar, semear, semearAlbum, type Semeadura } from './preparo'

/* O `id` vai por ultimo: sem a 0018 ele muda, e a linha some das celulas seguintes. */
const COLUNAS_DO_BANCO = ['autor_id', 'criado_em', 'alterado_em', 'id'] as const
const SEM_PERMISSAO = '42501'

let servico: Cliente
let diretoria: Conta
let outra: Conta
let albumId: string
const semeado = new Map<string, Semeadura>()

const valorPara = (coluna: (typeof COLUNAS_DO_BANCO)[number]): string => {
  if (coluna === 'autor_id') return outra.id
  return coluna === 'id' ? randomUUID() : '2001-01-01T00:00:00+00:00'
}

beforeAll(async () => {
  servico = clienteDeServico()
  diretoria = await criarConta('autoria.teste@example.com', 'administrador')
  outra = await criarConta('outra-autoria.teste@example.com', 'editor')
  await limpar(servico, COLECOES_DE_CONTEUDO)
  albumId = await semearAlbum(servico)
  for (const colecao of COLECOES_DE_CONTEUDO) {
    semeado.set(colecao, await semear(servico, colecao, { albumId }))
  }
}, 120_000)

afterAll(async () => {
  await apagarContas()
  await limpar(servico, COLECOES_DE_CONTEUDO)
}, 120_000)

describe.each(COLECOES_DE_CONTEUDO)('%s — o que o banco preenche', (colecao) => {
  it.each(COLUNAS_DO_BANCO)('a diretoria NAO cria dizendo %s', async (coluna) => {
    contagem.recusas += 1
    const oQue = `${colecao}: diretoria cria dizendo ${coluna}`
    const { linha, achar } = linhaMarcada(colecao, linhaMinima(colecao, { albumId }))
    const r = await semTipos(diretoria.cliente)
      .from(colecao)
      .insert({ ...linha, [coluna]: valorPara(coluna) })
    await ninguemGravou(achar, servico, oQue)
    expect(r.error?.code, `recusou por outro motivo: ${oQue}`).toBe(SEM_PERMISSAO)
    expect(r.error?.message, `nao foi a concessao: ${oQue}`).toMatch(/permission denied/)
  })

  it.each(COLUNAS_DO_BANCO)('a diretoria NAO altera %s', async (coluna) => {
    const { publicado } = semeado.get(colecao)!
    const oQue = `${colecao}: diretoria altera ${coluna}`
    const valor = valorPara(coluna)
    await naoGravaNaColuna(diretoria.cliente, servico, colecao, publicado, coluna, valor, oQue)
  })

  it('a linha criada sem autoria sai com a de quem criou', async () => {
    const r = await semTipos(diretoria.cliente)
      .from(colecao)
      .insert(linhaMinima(colecao, { albumId }))
      .select('autor_id')
    permitiu(r, `${colecao}: diretoria cria sem dizer a autoria`)
    expect(r.data).toEqual([{ autor_id: diretoria.id }])
  })
})

describe('galeria_albuns — arquivar ainda leva as fotos', () => {
  it('desce no arquivamento e volta na restauracao, pela conta da diretoria', async () => {
    const album = await semearAlbum(servico)
    const foto = { album_id: album, legenda: MARCA, publicado: true }
    const { error } = await servico.from('galeria_fotos').insert([foto, foto])
    if (error) throw new Error(`preparacao falhou: ${error.message}`)

    for (const arquivado of [true, false]) {
      const r = await diretoria.cliente
        .from('galeria_albuns')
        .update({ arquivado })
        .eq('id', album)
        .select('arquivado')
      permitiu(r, `galeria_albuns: diretoria grava arquivado ${arquivado}`)
      expect(r.data).toEqual([{ arquivado }])
      const fotos = await servico.from('galeria_fotos').select('arquivado').eq('album_id', album)
      expect(fotos.data, 'as fotos nao acompanharam o album').toEqual([
        { arquivado },
        { arquivado },
      ])
    }
  })
})
