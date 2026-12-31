/*
 * FOTOS GERADAS POR PROGRAMA, para os testes (change imagem-das-noticias, D11). Não é teste. Nenhuma é de
 * pessoa: são manchas e ruído.
 *
 * A FOTO COM DADOS ESCONDIDOS leva localização, aparelho, data e orientação escritos aqui, e
 * `dadosEscondidos` os lê de volta. Quem prova que a foto guardada não os tem confere primeiro que a de
 * entrada TEM: sem isso, passaria por não ter o que tirar.
 */
import { crc32, deflateSync } from 'node:zlib'
import { randomBytes } from 'node:crypto'
import sharp from 'sharp'

export const VERMELHO = { r: 200, g: 60, b: 40 }
const AZUL = { r: 40, g: 60, b: 200 }

/** O arquivo como o navegador o envia. O nome e o tipo são sempre os de um JPG, também quando mentem. */
export const comoJpg = (bytes: Uint8Array | string) =>
  new File([bytes as BlobPart], 'foto.jpg', { type: 'image/jpeg' })

export const lisa = (width: number, height: number, background = AZUL) =>
  sharp({ create: { width, height, channels: 3, background } })

/** 1600 × 900, azul, com o canto de cima à esquerda vermelho, e deitada: a orientação 6 a põe em pé. */
export async function fotoComDados(): Promise<Buffer> {
  const canto = await lisa(800, 450, VERMELHO).png().toBuffer()
  return lisa(1600, 900)
    .composite([{ input: canto, left: 0, top: 0 }])
    .withMetadata({ orientation: 6 })
    .withExifMerge({
      IFD0: { Make: 'Fabricante', Model: 'Aparelho de teste', DateTime: '2026:12:30 10:00:00' },
      IFD3: {
        GPSLatitudeRef: 'S',
        GPSLatitude: '15/1 45/1 0/1',
        GPSLongitudeRef: 'W',
        GPSLongitude: '47/1 52/1 0/1',
      },
    })
    .jpeg({ quality: 90 })
    .toBuffer()
}

/** O que a foto traz escondido. Só lê o formato que `fotoComDados` escreve. */
export async function dadosEscondidos(foto: Buffer) {
  const { exif, orientation, icc, xmp, iptc } = await sharp(foto).metadata()
  const inicio = exif?.indexOf('II*\0', 0, 'latin1') ?? -1
  const tiff = exif && inicio >= 0 ? exif.subarray(inicio) : undefined
  const ler = (ifd: number, etiqueta: number) => {
    if (!tiff) return undefined
    for (let n = 0; n < tiff.readUInt16LE(ifd); n += 1) {
      const onde = ifd + 2 + n * 12
      if (tiff.readUInt16LE(onde) === etiqueta)
        return { quantos: tiff.readUInt32LE(onde + 4), valor: tiff.readUInt32LE(onde + 8) }
    }
    return undefined
  }
  const texto = (etiqueta: number) => {
    const achado = tiff && ler(tiff.readUInt32LE(4), etiqueta)
    return achado && tiff.toString('latin1', achado.valor, achado.valor + achado.quantos - 1)
  }
  const gps = tiff && ler(tiff.readUInt32LE(4), 0x8825)
  const latitude = tiff && gps && ler(gps.valor, 2)
  return {
    aparelho: texto(0x0110),
    data: texto(0x0132),
    graus: tiff && latitude ? tiff.readUInt32LE(latitude.valor) : undefined,
    orientacao: orientation,
    outros: [exif, icc, xmp, iptc].filter((dado) => dado !== undefined).length,
  }
}

/** Os pedaços de um WebP, pelo nome: os de dado escondido são `EXIF`, `XMP ` e `ICCP`. */
export function pedacosDoWebp(webp: Buffer): string[] {
  const nomes: string[] = []
  for (let onde = 12; onde + 8 <= webp.length;) {
    nomes.push(webp.toString('latin1', onde, onde + 4))
    const tamanho = webp.readUInt32LE(onde + 4)
    onde += 8 + tamanho + (tamanho % 2)
  }
  return nomes
}

/** A cor de um ponto, em vermelho, verde e azul. */
export async function corEm(foto: Buffer, left: number, top: number): Promise<number[]> {
  const ponto = await sharp(foto)
    .extract({ left, top, width: 1, height: 1 })
    .removeAlpha()
    .raw()
    .toBuffer()
  return [...ponto]
}

/** Uma imagem de muito detalhe, em que cada ponto é sorteado: o pior caso para o peso. */
export const ruido = (width: number, height: number, channels: 3 | 4 = 3) =>
  sharp(randomBytes(width * height * channels), { raw: { width, height, channels } })

/** Parecida com uma foto de muito detalhe, como folhas e tecido: 4000 × 3000, perto do limite do envio. */
export async function fotoDeMuitoDetalhe(): Promise<Buffer> {
  const textura = await ruido(2000, 1500).blur(0.8).png().toBuffer()
  return sharp(textura).resize(4000, 3000).jpeg({ quality: 82 }).toBuffer()
}

/** Cem milhões de pontos num arquivo pequeno. */
export const bomba = () => lisa(10_000, 10_000).png({ compressionLevel: 9 }).toBuffer()

/** Dois quadros. */
export async function webpComMovimento(): Promise<Buffer> {
  const quadros = Buffer.concat([Buffer.alloc(30 * 30 * 3, 10), Buffer.alloc(30 * 30 * 3, 200)])
  const raw = { width: 30, height: 60, channels: 3, pageHeight: 30 } as const
  return sharp(quadros, { raw })
    .webp({ delay: [100, 100] })
    .toBuffer()
}

/** Um PNG feito à mão, com quantos quadros se pedir. Com 1, é uma imagem parada. */
export function pngComQuadros(quadros: number): Buffer {
  const LADO = 8
  const u32 = (...numeros: number[]) => {
    const bytes = Buffer.alloc(numeros.length * 4)
    numeros.forEach((numero, n) => bytes.writeUInt32BE(numero, n * 4))
    return bytes
  }
  const pedaco = (nome: string, dados: Buffer) => {
    const conferido = Buffer.concat([Buffer.from(nome, 'latin1'), dados])
    return Buffer.concat([u32(dados.length), conferido, u32(crc32(conferido))])
  }
  const imagem = (tom: number) =>
    deflateSync(
      Buffer.concat(
        Array.from({ length: LADO }, () => Buffer.from([0, ...Array<number>(LADO * 3).fill(tom)]))
      )
    )
  const controle = (n: number) =>
    pedaco('fcTL', Buffer.concat([u32(n, LADO, LADO, 0, 0), Buffer.from([0, 1, 0, 10, 0, 0])]))
  const seguintes = Array.from({ length: quadros - 1 }, (_, n) => [
    controle(n * 2 + 1),
    pedaco('fdAT', Buffer.concat([u32(n * 2 + 2), imagem(200)])),
  ])
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pedaco('IHDR', Buffer.concat([u32(LADO, LADO), Buffer.from([8, 2, 0, 0, 0])])),
    pedaco('acTL', u32(quadros, 0)),
    controle(0),
    pedaco('IDAT', imagem(10)),
    ...seguintes.flat(),
    pedaco('IEND', Buffer.alloc(0)),
  ])
}

export const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script>alert(1)</script></svg>'
export const avif = () => lisa(64, 64).avif().toBuffer()
