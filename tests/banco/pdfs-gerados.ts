/*
 * PDFs FEITOS POR PROGRAMA, para a conferência do edital (change edital-como-arquivo, D4). Não é teste. Tudo neles é
 * fictício. Os textos vão em latin1: um caractere, um byte.
 */
import { deflateSync } from 'node:zlib'

type Pedaco = string | Buffer
const emBytes = (pedaco: Pedaco) =>
  typeof pedaco === 'string' ? Buffer.from(pedaco, 'latin1') : pedaco
const juntar = (...pedacos: readonly Pedaco[]) => Buffer.concat(pedacos.map(emBytes))

export const arquivoDe = (bytes: Pedaco, nome = 'edital.pdf', tipo = 'application/pdf') =>
  new File([new Uint8Array(emBytes(bytes))], nome, { type: tipo })

/** Uma parte com conteúdo. `descricao` é o que vai no dicionário, fora o tamanho. */
export const parte = (descricao: string, conteudo: Pedaco): Buffer =>
  juntar(`<<${descricao}/Length ${emBytes(conteudo).length}>>\nstream\r\n`, conteudo, '\nendstream')
export const comprimida = (descricao: string, conteudo: Pedaco): Buffer =>
  parte(`${descricao}/Filter/FlateDecode`, deflateSync(emBytes(conteudo)))

/** Uma parte que guarda objetos, com os números deles na frente, a partir de `primeiro`. */
export function guardaObjetos(
  objetos: readonly string[],
  { primeiro = 10, extra = '', fazer = comprimida } = {}
): Buffer {
  let onde = 0
  const numeros = objetos.map((objeto, i) => {
    const par = `${primeiro + i} ${onde} `
    onde += objeto.length + 1
    return par
  })
  const comeco = numeros.join('')
  return fazer(
    `/Type/ObjStm/N ${objetos.length}/First ${comeco.length}${extra}`,
    `${comeco}${objetos.join(' ')}`
  )
}

const PAGINA = 'BT /F1 18 Tf 72 720 Td (Edital de teste, com conteudo ficticio) Tj ET'

export type OpcoesDoPdf = {
  /** O que entra no catálogo, na página e no fim do arquivo. */
  readonly catalogo?: string
  readonly pagina?: string
  readonly trailer?: string
  /** O conteúdo da página, já como parte. */
  readonly conteudo?: Buffer
  /** Objetos a mais, a partir do 5. */
  readonly mais?: readonly Pedaco[]
  /** Bytes soltos entre os objetos e o índice. */
  readonly solto?: Pedaco
  /** O índice comprimido, num objeto, no lugar da tabela. */
  readonly indiceComprimido?: boolean
}

/** Um PDF inteiro, de uma página, com o índice certo. */
export function pdf(opcoes: OpcoesDoPdf = {}): Buffer {
  const { catalogo = '', pagina = '', trailer = '', mais = [], solto = '' } = opcoes
  const objetos: Pedaco[] = [
    `<</Type/Catalog/Pages 2 0 R${catalogo}>>`,
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R${pagina}>>`,
    opcoes.conteudo ?? comprimida('', PAGINA),
    ...mais,
  ]
  const pedacos: Buffer[] = [emBytes('%PDF-1.7\n%\xe2\xe3\xcf\xd3\n')]
  let onde = pedacos[0]!.length
  const lugares = objetos.map((objeto, i) => {
    const lugar = onde
    const inteiro = juntar(`${i + 1} 0 obj\n`, objeto, '\nendobj\n')
    pedacos.push(inteiro)
    onde += inteiro.length
    return lugar
  })
  pedacos.push(emBytes(solto))
  onde += emBytes(solto).length

  const tamanho = objetos.length + 1
  if (opcoes.indiceComprimido) {
    const linhas = Buffer.alloc(tamanho * 5)
    lugares.forEach((lugar, i) => {
      linhas[(i + 1) * 5] = 1
      linhas.writeUInt32BE(lugar, (i + 1) * 5 + 1)
    })
    const indice = comprimida(`/Type/XRef/Size ${tamanho}/W[1 4 0]/Root 1 0 R${trailer}`, linhas)
    pedacos.push(juntar(`${tamanho} 0 obj\n`, indice, '\nendobj\n'))
  } else {
    const linhas = lugares.map((lugar) => `${String(lugar).padStart(10, '0')} 00000 n \n`)
    pedacos.push(
      emBytes(
        `xref\n0 ${tamanho}\n0000000000 65535 f \n${linhas.join('')}` +
          `trailer\n<</Size ${tamanho}/Root 1 0 R${trailer}>>\n`
      )
    )
  }
  return juntar(...pedacos, `startxref\n${onde}\n%%EOF\n`)
}

/** Uma gravação a mais no fim do arquivo, como a de quem assina: o de antes continua inteiro. */
export function comOutraVersao(antes: Buffer, objeto: string, numero = 9): Buffer {
  const onde = antes.length
  const inteiro = `${numero} 0 obj\n${objeto}\nendobj\n`
  const anterior = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(antes.toString('latin1'))?.[1]
  return juntar(
    antes,
    inteiro,
    `xref\n${numero} 1\n${String(onde).padStart(10, '0')} 00000 n \n` +
      `trailer\n<</Size ${numero + 1}/Root 1 0 R/Prev ${anterior}>>\n` +
      `startxref\n${onde + inteiro.length}\n%%EOF\n`
  )
}

/** O mesmo arquivo com `encher` bytes a mais, para chegar a um peso certo sem mudar o que ele é. */
export function comPeso(peso: number, encher = (bytes: number): Pedaco => Buffer.alloc(bytes, 32)) {
  /* O lugar do índice muda de tamanho com o peso: ajusta até bater. */
  for (let falta = peso - pdf().length, vezes = 0; vezes < 5; vezes += 1) {
    const feito = pdf({ solto: encher(falta) })
    if (feito.length === peso) return feito
    falta += peso - feito.length
  }
  throw new Error('o PDF de teste não chegou ao peso pedido')
}
