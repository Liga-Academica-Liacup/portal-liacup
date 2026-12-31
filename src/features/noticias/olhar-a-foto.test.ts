// @vitest-environment node
/*
 * O QUE SE OLHA NO NAVEGADOR (change imagem-das-noticias, D7), ao lado do servidor: para o mesmo arquivo, as duas
 * respostas são a mesma. Fotos geradas por programa.
 */
import { describe, expect, it } from 'vitest'
import {
  avif,
  bomba,
  comoJpg,
  fotoComDados,
  lisa,
  pngComQuadros,
  SVG,
  webpComMovimento,
} from '../../../tests/banco/fotos-geradas'
import { tratarFoto } from '@/lib/utils/tratar-foto'
import { olharAFoto } from './olhar-a-foto'

const metade = (foto: Buffer) => foto.subarray(0, Math.floor(foto.length / 2))
const png = () => lisa(300, 200).png().toBuffer()
const webp = () => lisa(300, 200).webp({ quality: 100 }).toBuffer()

const CASOS: [string, () => Promise<Buffer>, ReturnType<typeof olharAFoto>][] = [
  ['um JPG com dados escondidos', fotoComDados, null],
  ['um JPG progressivo', () => lisa(300, 200).jpeg({ progressive: true }).toBuffer(), null],
  ['um PNG', png, null],
  ['um PNG de um quadro só', async () => pngComQuadros(1), null],
  ['um WebP', webp, null],
  ['um PNG com movimento', async () => pngComQuadros(2), 'com-movimento'],
  ['um WebP com movimento', webpComMovimento, 'com-movimento'],
  ['um PNG de cem milhões de pontos', bomba, 'grande-demais'],
  ['um AVIF', avif, 'nao-e-foto'],
  ['um SVG', async () => Buffer.from(SVG), 'nao-e-foto'],
  ['um arquivo vazio', async () => Buffer.alloc(0), 'nao-e-foto'],
  ['um JPG cortado', async () => metade(await fotoComDados()), 'nao-abre'],
  ['um PNG cortado', async () => metade(await png()), 'nao-abre'],
  ['um WebP cortado', async () => metade(await webp()), 'nao-abre'],
]

describe('olharAFoto', () => {
  it.each(CASOS)('%s: a resposta é a do servidor', async (_, gerar, motivo) => {
    const foto = await gerar()
    expect(olharAFoto(new Uint8Array(foto))).toBe(motivo)
    const doServidor = await tratarFoto(comoJpg(foto))
    expect(doServidor.ok ? null : doServidor.motivo).toBe(motivo)
  })

  it('a miniatura inteira no começo de um JPG cortado não o faz passar por inteiro', () => {
    const miniatura = [0xff, 0xd8, 0xff, 0xda, 0, 2, 7, 0xff, 0xd9]
    const comMiniatura = [0xff, 0xd8, 0xff, 0xe1, 0, miniatura.length + 2, ...miniatura]
    const cortado = [...comMiniatura, 0xff, 0xda, 0, 2, 9, 9]
    expect(olharAFoto(Uint8Array.from(cortado))).toBe('nao-abre')
    expect(olharAFoto(Uint8Array.from([...cortado, 0xff, 0xd9]))).toBeNull()
  })

  it.each([
    ['PNG', async () => (await png()).subarray(0, 20)],
    ['WebP', async () => (await webp()).subarray(0, 14)],
    ['JPG', async () => Buffer.from([0xff, 0xd8, 0xff, 0xe0])],
  ])('um %s só com o começo não quebra a leitura', async (_, gerar) => {
    expect(olharAFoto(new Uint8Array(await gerar()))).toBe('nao-abre')
  })
})
