/*
 * AS RECUSAS DA FOTO DE UMA NOTÍCIA, E A FRASE DE CADA UMA (change imagem-das-noticias, 4.1 e 4.2). Não é teste: o
 * caminho delas está em foto-no-formulario.painel.ts, e as telas medidas, em telas-da-foto.painel.ts.
 */
import { ERROS_DA_FOTO, ERROS_DOS_CAMPOS } from '../../src/features/noticias/conteudo'
import { bomba, lisa, pngComQuadros, SVG, webpComMovimento } from '../banco/fotos-geradas'

export const DESCRICAO = 'Uma mancha azul.'
export const boa = () => lisa(640, 480).jpeg().toBuffer()
/** Passa do limite do arquivo, de 3,5 MB, e cabe no do pedido, de 4 MB. O que sobra é zero, no fim. */
const pesada = async () => Buffer.concat([await boa(), Buffer.alloc(3_700_000)])

export type Recusa = {
  caso: string
  /** O arquivo escolhido, se há um. */
  arquivo?: () => Promise<Buffer | string>
  descricao: string
  erroDaFoto?: string
  erroDaDescricao?: string
  /** Com JavaScript, a foto pesada é reduzida antes do envio, e não há recusa. */
  soSemJavaScript?: true
}
export const RECUSAS: readonly Recusa[] = [
  {
    caso: 'um desenho com script dentro, com o nome de um JPG',
    arquivo: async () => SVG,
    descricao: DESCRICAO,
    erroDaFoto: ERROS_DA_FOTO['nao-e-foto'],
  },
  {
    caso: 'cortada no meio',
    arquivo: async () => {
      const inteira = await boa()
      return inteira.subarray(0, inteira.length / 2)
    },
    descricao: DESCRICAO,
    erroDaFoto: ERROS_DA_FOTO['nao-abre'],
  },
  {
    caso: 'um WebP com movimento',
    arquivo: webpComMovimento,
    descricao: DESCRICAO,
    erroDaFoto: ERROS_DA_FOTO['com-movimento'],
  },
  {
    caso: 'um PNG com movimento',
    arquivo: async () => pngComQuadros(3),
    descricao: DESCRICAO,
    erroDaFoto: ERROS_DA_FOTO['com-movimento'],
  },
  {
    caso: 'cem milhões de pontos num arquivo pequeno',
    arquivo: bomba,
    descricao: DESCRICAO,
    erroDaFoto: ERROS_DA_FOTO['grande-demais'],
  },
  {
    caso: 'pesada',
    arquivo: pesada,
    descricao: DESCRICAO,
    erroDaFoto: ERROS_DA_FOTO['grande-demais'],
    soSemJavaScript: true,
  },
  {
    caso: 'sem descrição',
    arquivo: boa,
    descricao: '',
    erroDaDescricao: ERROS_DA_FOTO.semDescricao,
  },
  {
    caso: 'com a descrição só de espaços',
    arquivo: boa,
    descricao: '   \n ',
    erroDaDescricao: ERROS_DA_FOTO.semDescricao,
  },
  {
    caso: 'com 201 caracteres na descrição',
    arquivo: boa,
    descricao: 'é'.repeat(201),
    erroDaDescricao: ERROS_DOS_CAMPOS.tamanho(200),
  },
  { caso: 'só com descrição', descricao: DESCRICAO, erroDaFoto: ERROS_DA_FOTO.semFoto },
]
