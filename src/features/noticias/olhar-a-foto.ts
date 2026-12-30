/*
 * O QUE SE OLHA NUM ARQUIVO ANTES DE O NAVEGADOR O ABRIR (change imagem-das-noticias, D4 e D7).
 *
 * QUEM CONFERE A FOTO É O SERVIDOR (lib/utils/tratar-foto.ts). Aqui só se olha o que a cópia reduzida
 * esconderia dele: ela é sempre um JPG parado, pequeno e inteiro. Sem isto, uma imagem com movimento viraria
 * uma parada, um AVIF viraria uma foto aceita, e uma foto cortada, que o Safari abre, sairia com um pedaço
 * cinza. O olhar-a-foto.test.ts compara as respostas daqui com as do servidor, arquivo por arquivo.
 *
 * Só no navegador. Nada sai do aparelho.
 */
import type { RecusaDaFoto } from '@/lib/utils/tratar-foto'

/** O mesmo limite do servidor. Aberta, uma foto deste tamanho já ocupa perto de 200 MB no aparelho. */
export const PONTOS_NO_MAXIMO = 50_000_000

const JPG = [0xff, 0xd8, 0xff]
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

/** O motivo da recusa, ou `null` se vale a pena abrir. */
export function olharAFoto(bytes: Uint8Array): RecusaDaFoto | null {
  const comecaCom = (assinatura: number[]) => assinatura.every((byte, i) => bytes[i] === byte)
  if (comecaCom(JPG)) return jpgInteiro(bytes) ? null : 'nao-abre'
  if (comecaCom(PNG)) return olharPng(bytes)
  if (nomeEm(bytes, 0) === 'RIFF' && nomeEm(bytes, 8) === 'WEBP') return olharWebp(bytes)
  return 'nao-e-foto'
}

const nomeEm = (bytes: Uint8Array, onde: number) =>
  String.fromCharCode(...bytes.subarray(onde, onde + 4))
const leitor = ({ buffer, byteOffset, byteLength }: Uint8Array) =>
  new DataView(buffer, byteOffset, byteLength)

/**
 * O JPG acaba na marca FF D9. A miniatura escondida no começo do arquivo tem a dela: por isso se pulam os
 * pedaços, que dizem o próprio tamanho, até o começo da foto (FF DA), e só dali se procura.
 */
function jpgInteiro(bytes: Uint8Array): boolean {
  let onde = 2
  while (onde + 4 <= bytes.length && bytes[onde] === 0xff && bytes[onde + 1] !== 0xda)
    /* Um FF a mais entre dois pedaços é enchimento. */
    onde += bytes[onde + 1] === 0xff ? 1 : 2 + leitor(bytes).getUint16(onde + 2)
  for (let i = onde; i + 1 < bytes.length; i += 1)
    if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) return true
  return false
}

/** Cada pedaço do PNG é o tamanho, o nome, o conteúdo e quatro bytes de conferência. O último é `IEND`. */
function olharPng(bytes: Uint8Array): RecusaDaFoto | null {
  const dados = leitor(bytes)
  let comMovimento = false
  let onde = PNG.length
  while (onde + 12 <= bytes.length) {
    const fim = onde + 12 + dados.getUint32(onde)
    if (fim > bytes.length) break
    const nome = nomeEm(bytes, onde + 4)
    /* As dimensões vêm primeiro: um arquivo pequeno pode travar o aparelho ao abrir. */
    if (nome === 'IHDR') {
      const pontos = dados.getUint32(onde + 8) * dados.getUint32(onde + 12)
      if (pontos > PONTOS_NO_MAXIMO) return 'grande-demais'
    }
    if (nome === 'acTL') comMovimento = dados.getUint32(onde + 8) > 1
    if (nome === 'IEND') return comMovimento ? 'com-movimento' : null
    onde = fim
  }
  return 'nao-abre'
}

/** O WebP diz o tamanho do arquivo no começo. Cada quadro de um com movimento é um pedaço `ANMF`. */
function olharWebp(bytes: Uint8Array): RecusaDaFoto | null {
  const dados = leitor(bytes)
  if (dados.getUint32(4, true) + 8 > bytes.length) return 'nao-abre'
  let quadros = 0
  for (let onde = 12; onde + 8 <= bytes.length;) {
    if (nomeEm(bytes, onde) === 'ANMF') quadros += 1
    const tamanho = dados.getUint32(onde + 4, true)
    onde += 8 + tamanho + (tamanho % 2)
  }
  return quadros > 1 ? 'com-movimento' : null
}
