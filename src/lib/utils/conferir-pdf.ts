/*
 * A CONFERÊNCIA DO PDF que alguém da diretoria envia (change edital-como-arquivo, D4). Só lê: o arquivo aceito é
 * guardado sem nenhum byte mudado. Só no servidor, sem dependência, e o nome e o tipo que o navegador declara não são
 * lidos.
 *
 * A ORDEM DAS RECUSAS é a do D4: o peso; o começo; o fim e o índice; a proteção; e os nomes que trazem programa,
 * arquivo ou formulário, também nas partes comprimidas que guardam objetos (`ObjStm`). O conteúdo das outras partes,
 * que são as páginas, as imagens e as letras, é pulado: ali os bytes são quase ao acaso.
 *
 * O ARQUIVO É DE FORA, e por isso:
 *   - anda-se sempre para a frente, um byte por vez, sem expressão regular. O que se procura e não se acha não se
 *     procura de novo (`desconfia`), e a descrição que várias partes dividem é lida uma vez só
 *     (`partesLimpas`): sem isso, um arquivo feito para isso custaria o quadrado do peso, ou as partes vezes o peso;
 *   - o teto do que se abre vale durante a descompressão, e não depois;
 *   - na dúvida, recusa. O que ela não alcança é o PDF feito de propósito para enganá-la: não é antivírus.
 */
import { inflateSync } from 'node:zlib'
import { PESO_MAXIMO_DO_PDF } from './peso-do-pdf'

/** Quantas partes que guardam objetos se abrem, e quantos bytes abertos elas podem somar. */
export const PARTES_NO_MAXIMO = 1_000
export const BYTES_ABERTOS_NO_MAXIMO = 16 * 1024 * 1024

/** `cortado` também é o arquivo que não pôde ser lido; `com-programa`, a parte de objetos que não se conseguiu abrir. */
export type RecusaDoPdf =
  'vazio' | 'grande-demais' | 'nao-e-pdf' | 'cortado' | 'com-protecao' | 'com-programa'

export type PdfConferido =
  | { readonly ok: true; readonly bytes: Buffer }
  | { readonly ok: false; readonly motivo: RecusaDoPdf }

const recusar = (motivo: RecusaDoPdf) => ({ ok: false, motivo }) as const

/** Confere o PDF e devolve os mesmos bytes, ou o motivo da recusa. Nunca rejeita. */
export async function conferirPdf(arquivo: Blob): Promise<PdfConferido> {
  /* Antes de ler: o arquivo grande demais nem ocupa a memória. */
  if (arquivo.size === 0) return recusar('vazio')
  if (arquivo.size > PESO_MAXIMO_DO_PDF) return recusar('grande-demais')
  try {
    const bytes = Buffer.from(await arquivo.arrayBuffer())
    const motivo = oQueHaDeErrado(bytes)
    return motivo ? recusar(motivo) : { ok: true, bytes }
  } catch {
    return recusar('cortado')
  }
}

function oQueHaDeErrado(bytes: Buffer): RecusaDoPdf | null {
  if (!temEm(bytes, 0, COMECO)) return 'nao-e-pdf'
  if (!chegaAoFim(bytes)) return 'cortado'
  const { protegido, comPrograma, partes } = varrer(bytes, 'arquivo')
  if (protegido) return 'com-protecao'
  return comPrograma || !partesLimpas(bytes, partes) ? 'com-programa' : null
}

/* ---------- AS PALAVRAS DO PDF ------------------------------------------------------------ */

const COMUM = 0
const ESPACO = 1
const DELIMITADOR = 2
const TIPO = new Uint8Array(256)
for (const byte of [0, 9, 10, 12, 13, 32]) TIPO[byte] = ESPACO
for (const byte of Buffer.from('()<>[]{}/%')) TIPO[byte] = DELIMITADOR

const codigo = (caractere: string) => caractere.charCodeAt(0)
const LINHA_NOVA = 10
const RETORNO = 13
const BARRA = codigo('/')
const CERQUILHA = codigo('#')
const PORCENTO = codigo('%')
const ABRE_TEXTO = codigo('(')
const FECHA_TEXTO = codigo(')')
const ESCAPE = codigo('\\')
const MENOR = codigo('<')
const MAIOR = codigo('>')
const ABRE_LISTA = codigo('[')
const FECHA_LISTA = codigo(']')

const COMECO = Buffer.from('%PDF-')
const FIM = Buffer.from('%%EOF')
const ONDE_ESTA_O_INDICE = Buffer.from('startxref')
const INDICE = Buffer.from('xref')
const OBJETO = Buffer.from('obj')
const FIM_DO_OBJETO = Buffer.from('endobj')
const PARTE = Buffer.from('stream')
const FIM_DA_PARTE = Buffer.from('endstream')

const PROIBIDOS = new Set([
  'JavaScript',
  'JS',
  'Launch',
  'EmbeddedFile',
  'EmbeddedFiles',
  'RichMedia',
  'SubmitForm',
  'ImportData',
  'XFA',
])

/** Todo nome que a conferência distingue, pelo resumo dele: assim os outros não viram texto na memória. */
const CONHECIDOS = new Map(
  [
    ...PROIBIDOS,
    ...['Encrypt', 'XRef', 'ObjStm', 'N', 'First'],
    ...['Filter', 'FlateDecode', 'Fl', 'DecodeParms', 'DP', 'F'],
  ].map((nome) => [[...Buffer.from(nome)].reduce(resumir, 0), nome])
)

function resumir(resumo: number, byte: number): number {
  return (Math.imul(resumo, 257) + byte) | 0
}

/* Depois do fim do arquivo, o byte é -1, que não é de tipo nenhum. */
const byteEm = (bytes: Buffer, onde: number) => bytes[onde] ?? -1
const ehComum = (bytes: Buffer, onde: number) => TIPO[byteEm(bytes, onde)] === COMUM
const ehEspaco = (bytes: Buffer, onde: number) => TIPO[byteEm(bytes, onde)] === ESPACO
const ehCodigo = (bytes: Buffer, onde: number) =>
  ehEspaco(bytes, onde) || valorHexadecimal(byteEm(bytes, onde)) >= 0
const ehNumero = (bytes: Buffer, onde: number) => {
  const byte = byteEm(bytes, onde)
  return byte >= 48 && byte <= 57
}

function temEm(bytes: Buffer, onde: number, palavra: Buffer): boolean {
  for (let i = 0; i < palavra.length; i += 1) if (bytes[onde + i] !== palavra[i]) return false
  return true
}

function depoisDe(bytes: Buffer, onde: number, continua: typeof ehComum): number {
  let i = onde
  while (continua(bytes, i)) i += 1
  return i
}

function valorHexadecimal(byte: number): number {
  if (byte >= 48 && byte <= 57) return byte - 48
  const minuscula = byte | 32
  return minuscula >= 97 && minuscula <= 102 ? minuscula - 87 : -1
}

/** O byte do nome que está em `onde`: escrito como é, ou em código, como `#4a`. */
function byteDoNome(bytes: Buffer, onde: number): { byte: number; tamanho: number } {
  if (bytes[onde] === CERQUILHA) {
    const alto = valorHexadecimal(byteEm(bytes, onde + 1))
    const baixo = valorHexadecimal(byteEm(bytes, onde + 2))
    if (alto >= 0 && baixo >= 0) return { byte: alto * 16 + baixo, tamanho: 3 }
  }
  return { byte: byteEm(bytes, onde), tamanho: 1 }
}

/** O nome que começa na barra em `onde`, se for um dos conhecidos, e onde ele acaba. O nome vale inteiro. */
function lerNome(bytes: Buffer, onde: number): { nome: string | null; fim: number } {
  let resumo = 0
  let fim = onde + 1
  while (ehComum(bytes, fim)) {
    const { byte, tamanho } = byteDoNome(bytes, fim)
    resumo = resumir(resumo, byte)
    fim += tamanho
  }
  const candidato = CONHECIDOS.get(resumo)
  return { nome: candidato && ehONome(bytes, onde + 1, fim, candidato) ? candidato : null, fim }
}

/** Dois nomes diferentes podem ter o mesmo resumo. */
function ehONome(bytes: Buffer, inicio: number, fim: number, nome: string): boolean {
  let i = inicio
  for (const letra of Buffer.from(nome)) {
    if (i >= fim) return false
    const { byte, tamanho } = byteDoNome(bytes, i)
    if (byte !== letra) return false
    i += tamanho
  }
  return i === fim
}

/* ---------- O FIM E O ÍNDICE -------------------------------------------------------------- */

/** O fim do PDF está nos últimos 1.024 bytes, e o índice, onde o arquivo diz que está. */
function chegaAoFim(bytes: Buffer): boolean {
  const fim = bytes.lastIndexOf(FIM)
  if (fim < 0 || fim < bytes.length - 1_024) return false
  const aviso = bytes.lastIndexOf(ONDE_ESTA_O_INDICE, fim)
  if (aviso < 0) return false
  const inicio = depoisDe(bytes, aviso + ONDE_ESTA_O_INDICE.length, ehEspaco)
  const depois = depoisDe(bytes, inicio, ehNumero)
  /* Dez números bastam para qualquer arquivo daqui. */
  if (depois === inicio || depois - inicio > 10) return false
  return ehIndice(bytes, Number(bytes.toString('latin1', inicio, depois)))
}

/** O índice é a tabela `xref` ou, comprimido, um objeto do tipo `XRef`. */
function ehIndice(bytes: Buffer, onde: number): boolean {
  const inicio = depoisDe(bytes, onde, ehEspaco)
  if (temEm(bytes, inicio, INDICE)) return !ehComum(bytes, inicio + INDICE.length)

  const numero = depoisDe(bytes, inicio, ehNumero)
  const versao = depoisDe(bytes, numero, ehEspaco)
  const depoisDaVersao = depoisDe(bytes, versao, ehNumero)
  const palavra = depoisDe(bytes, depoisDaVersao, ehEspaco)
  if (numero === inicio || depoisDaVersao === versao || !temEm(bytes, palavra, OBJETO)) return false
  const parte = bytes.indexOf(PARTE, palavra)
  for (let i = palavra; i < parte;) {
    if (bytes[i] !== BARRA) i += 1
    else {
      const { nome, fim } = lerNome(bytes, i)
      if (nome === 'XRef') return true
      i = fim
    }
  }
  return false
}

/* ---------- A LEITURA DO ARQUIVO INTEIRO -------------------------------------------------- */

/** Uma parte que guarda objetos: onde começam a descrição e o conteúdo dela, e onde o conteúdo acaba. */
type Parte = { readonly descricao: number; readonly conteudo: number; readonly fim: number }

type Varredura = { protegido: boolean; comPrograma: boolean; partes: Parte[] }

/**
 * Lê os bytes do começo ao fim, uma vez. No arquivo, pula os textos e o conteúdo de cada parte, e esquece o que um
 * objeto disse quando ele acaba. Numa parte já aberta não há outra dentro, nem um objeto com o número na frente: ali só
 * os textos são pulados.
 *
 * `desconfia`: quem abre o PDF vai direto a cada objeto, e pode ver um texto, um comentário ou o fim de um objeto onde
 * esta leitura não vê, ou o contrário. Achado um sinal disso, dali até o fim do arquivo nada mais é pulado nem
 * esquecido, e nenhuma parte que guarda objetos é aceita. Os sinais: um texto que não acaba ou com um objeto dentro; um
 * código `<...>` com o que não é código; um `>` sem par; uma parte que não acaba; e a palavra que abre uma parte, ou que começa ou acaba
 * um objeto ou uma parte, num comentário ou no meio de uma descrição.
 */
function varrer(bytes: Buffer, onde: 'arquivo' | 'parte'): Varredura {
  const achado: Varredura = { protegido: false, comPrograma: false, partes: [] }
  let desconfia = false
  /* O que o objeto de agora já disse de si, e quantas descrições `<<` estão abertas nele. */
  let descricao = 0
  let dizQueGuarda = false
  let temN = false
  let temFirst = false
  let abertas = 0
  const comecarObjeto = (onde: number) => {
    /* Disse que guarda objetos, e o conteúdo não foi achado: não há como conferir. */
    if (dizQueGuarda) achado.comPrograma = true
    descricao = onde
    dizQueGuarda = temN = temFirst = false
  }

  let noComentario = false
  let fechouDescricao = false
  let i = 0
  while (i < bytes.length) {
    const byte = byteEm(bytes, i)
    if (TIPO[byte] === ESPACO) {
      if (byte === LINHA_NOVA || byte === RETORNO) noComentario = false
      i += 1
      continue
    }
    if (byte === PORCENTO) {
      /* O comentário não é pulado: quem abre o PDF vai direto a cada objeto, também a um que esteja nesta linha. */
      noComentario = true
      i += 1
      continue
    }
    if (byte === MENOR && !noComentario) {
      fechouDescricao = false
      if (bytes[i + 1] === MENOR) {
        abertas += 1
        i += 2
        continue
      }
      const fim = depoisDe(bytes, i + 1, ehCodigo)
      if (bytes[fim] !== MAIOR) desconfia = true
      i = fim + (bytes[fim] === MAIOR ? 1 : 0)
      continue
    }
    if (byte === MAIOR && !noComentario) {
      const depois = depoisDe(bytes, i, (b, onde) => b[onde] === MAIOR)
      const fechadas = Math.floor((depois - i) / 2)
      if ((depois - i) % 2 === 1) desconfia = true
      fechouDescricao = fechadas > 0
      abertas = Math.max(0, abertas - fechadas)
      i = depois
      continue
    }
    if (byte === BARRA) {
      const { nome, fim } = lerNome(bytes, i)
      if (nome === 'Encrypt') achado.protegido = true
      else if (nome === 'ObjStm') dizQueGuarda = true
      else if (nome === 'N') temN = true
      else if (nome === 'First') temFirst = true
      else if (nome && PROIBIDOS.has(nome)) achado.comPrograma = true
      if (!noComentario) fechouDescricao = false
      i = fim
      continue
    }
    if (byte === ABRE_TEXTO && !desconfia && !noComentario) {
      /* Dentro de um texto, como o endereço de um link, um nome é só texto. */
      const fim = fimDoTexto(bytes, i)
      if (fim < 0 || (onde === 'arquivo' && temObjeto(bytes, i, fim))) desconfia = true
      else i = fim - 1
    }
    if (TIPO[byte] === DELIMITADOR) {
      if (!noComentario) fechouDescricao = false
      i += 1
      continue
    }

    const fim = depoisDe(bytes, i, ehComum)
    const ehPalavra = (palavra: Buffer) => fim - i === palavra.length && temEm(bytes, i, palavra)
    const foraDeLugar = noComentario || abertas > 0
    if (onde === 'parte') {
      /* Ali só os nomes contam. */
    } else if (ehPalavra(OBJETO) || ehPalavra(FIM_DO_OBJETO) || ehPalavra(FIM_DA_PARTE)) {
      if (foraDeLugar) desconfia = true
      if (!desconfia) comecarObjeto(fim)
    } else if (ehPalavra(PARTE)) {
      /* `N` e `First` juntos são só das partes que guardam objetos, mesmo que ela não diga o tipo. */
      const guarda = dizQueGuarda || (temN && temFirst)
      if (foraDeLugar) desconfia = true
      if (fechouDescricao && !desconfia) {
        const conteudo = depoisDaLinha(bytes, fim)
        const fimDoConteudo = bytes.indexOf(FIM_DA_PARTE, conteudo)
        if (fimDoConteudo >= 0) {
          if (guarda) achado.partes.push({ descricao, conteudo, fim: fimDoConteudo })
          dizQueGuarda = false
          fechouDescricao = false
          i = fimDoConteudo
          continue
        }
        desconfia = true
      }
      /* Guarda objetos, e o conteúdo não está onde devia, ou não acaba: não há como conferir. */
      if (guarda) achado.comPrograma = true
    }
    if (!noComentario) fechouDescricao = false
    i = fim
  }
  comecarObjeto(i)
  return achado
}

/** Depois da palavra que abre o conteúdo vem uma quebra de linha, que não é dele. */
function depoisDaLinha(bytes: Buffer, onde: number): number {
  const semRetorno = bytes[onde] === RETORNO ? onde + 1 : onde
  return bytes[semRetorno] === LINHA_NOVA ? semRetorno + 1 : semRetorno
}

/** Onde acaba o texto que abre em `onde`, já depois do último parêntese, ou -1. */
function fimDoTexto(bytes: Buffer, onde: number): number {
  let abertos = 0
  for (let i = onde; i < bytes.length; i += 1) {
    const byte = bytes[i]
    if (byte === ESCAPE) i += 1
    else if (byte === ABRE_TEXTO) abertos += 1
    else if (byte === FECHA_TEXTO) {
      abertos -= 1
      if (abertos === 0) return i + 1
    }
  }
  return -1
}

/**
 * Se há no trecho o começo de um objeto, como `5 0 obj` ou `5 0obj`. Entre o número e a palavra pode haver um comentário, que vai
 * até o fim da linha: por isso também conta a palavra que começa uma linha, se houver um `%` antes dela.
 */
function temObjeto(bytes: Buffer, inicio: number, fim: number): boolean {
  const trecho = bytes.subarray(inicio, fim)
  const comentario = trecho.indexOf(PORCENTO)
  for (let i = trecho.indexOf(OBJETO); i >= 0; i = trecho.indexOf(OBJETO, i + OBJETO.length)) {
    let antes = i - 1
    let mudouDeLinha = false
    for (; ehEspaco(trecho, antes); antes -= 1)
      if (trecho[antes] === LINHA_NOVA || trecho[antes] === RETORNO) mudouDeLinha = true
    if (ehComum(trecho, i + OBJETO.length)) continue
    if (ehNumero(trecho, antes)) return true
    if (mudouDeLinha && comentario >= 0 && comentario <= antes) return true
  }
  return false
}

/* ---------- AS PARTES QUE GUARDAM OBJETOS ------------------------------------------------- */

/**
 * Abre cada parte, até o teto, e procura nela os mesmos nomes. A que não abre não é limpa.
 *
 * Várias partes podem ter a descrição começando no mesmo lugar, quando o conteúdo de uma acaba sem acabar o objeto, como
 * em `endstreamX`. A leitura da descrição continua de onde a parte anterior parou, com o que já se sabia: cada byte é
 * lido uma vez, e a compressão dita antes não se perde.
 */
function partesLimpas(bytes: Buffer, partes: readonly Parte[]): boolean {
  if (partes.length > PARTES_NO_MAXIMO) return false
  let sobra = BYTES_ABERTOS_NO_MAXIMO
  let descricao = -1
  let lida = 0
  let compressao: Compressao = 'nenhuma'
  for (const parte of partes) {
    if (parte.descricao !== descricao) {
      descricao = lida = parte.descricao
      compressao = 'nenhuma'
    }
    compressao = compressaoDe(bytes.subarray(lida, parte.conteudo), compressao)
    lida = parte.conteudo
    const aberta = abrirParte(bytes.subarray(parte.conteudo, parte.fim), compressao, sobra)
    if (!aberta || varrer(aberta, 'parte').comPrograma) return false
    sobra -= aberta.length
  }
  return true
}

type Compressao = 'nenhuma' | 'comum' | 'outra'

function abrirParte(dados: Buffer, compressao: Compressao, sobra: number): Buffer | null {
  if (compressao === 'nenhuma') return dados.length <= sobra ? dados : null
  if (compressao === 'outra') return null
  try {
    /* `maxOutputLength` para a descompressão no pedaço em que ela passa do que sobra. */
    return inflateSync(dados, { maxOutputLength: sobra })
  } catch {
    return null
  }
}

/**
 * Só a compressão comum, sozinha e sem parâmetros. Com mais de uma, ou com o conteúdo em outro arquivo, é `outra`.
 * `antes` é o que já se sabia do trecho anterior da mesma descrição.
 */
function compressaoDe(descricao: Buffer, antes: Compressao): Compressao {
  let compressao = antes
  for (let i = 0; i < descricao.length;) {
    if (descricao[i] !== BARRA) {
      i += 1
      continue
    }
    const { nome, fim } = lerNome(descricao, i)
    i = fim
    if (nome === 'F' || nome === 'DecodeParms' || nome === 'DP') return 'outra'
    if (nome !== 'Filter') continue
    i = depoisDe(descricao, i, ehEspaco)
    const emLista = descricao[i] === ABRE_LISTA
    if (emLista) i = depoisDe(descricao, i + 1, ehEspaco)
    if (compressao === 'comum' || descricao[i] !== BARRA) return 'outra'
    const valor = lerNome(descricao, i)
    if (valor.nome !== 'FlateDecode' && valor.nome !== 'Fl') return 'outra'
    i = depoisDe(descricao, valor.fim, ehEspaco)
    if (emLista && descricao[i] !== FECHA_LISTA) return 'outra'
    compressao = 'comum'
  }
  return compressao
}
