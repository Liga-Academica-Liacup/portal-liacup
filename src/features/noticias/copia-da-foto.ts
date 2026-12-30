/*
 * A CÓPIA REDUZIDA DA FOTO, FEITA NO NAVEGADOR (change imagem-das-noticias, D4 e D7): um JPG de até 1.600
 * pontos no lado maior, que vai no envio no lugar do original. Sem ela, a foto de um celular passaria do que o
 * servidor aceita. A mesma cópia é a prévia.
 *
 * É DESENHADA NUM `canvas`: a política do painel recusa imagem com endereço `blob:` ou `data:`. O navegador já
 * a abre na posição certa, e o desenho não leva o lugar, o aparelho nem a data. A limpeza que conta é a do
 * servidor.
 *
 * O JPG NÃO TEM TRANSPARÊNCIA: o que é transparente vira a cor do cartão, a que se veria atrás da foto. Sem
 * isso, sairia preto.
 */
import type { RecusaDaFoto } from '@/lib/utils/tratar-foto'
import { olharAFoto, PONTOS_NO_MAXIMO } from './olhar-a-foto'
import { CAMPOS_DA_FOTO } from './tipos'

const LADO_MAIOR = 1_600
const QUALIDADE = 0.85
const COR_DO_FUNDO = '--color-surface'

/** Quanto se espera, no máximo. Sem isto, um navegador que não respondesse deixaria "Salvando" para sempre. */
const ESPERA = 30_000

export type FotoPreparada =
  | { readonly ok: true; readonly copia: File; readonly desenho: HTMLCanvasElement }
  | { readonly ok: false; readonly motivo: RecusaDaFoto }

const recusar = (motivo: RecusaDaFoto) => ({ ok: false, motivo }) as const

/** Faz a cópia, ou diz por que não. Nunca rejeita. */
export async function prepararFoto(arquivo: File): Promise<FotoPreparada> {
  let espera: ReturnType<typeof setTimeout> | undefined
  try {
    /* `new Promise`, e não `Promise.withResolvers`: ela falta no Safari 16.4 e no Chrome 111, que o Next atende. */
    const desistir = new Promise<FotoPreparada>((responder) => {
      espera = setTimeout(() => responder(recusar('nao-abre')), ESPERA)
    })
    return await Promise.race([copiar(arquivo), desistir])
  } catch {
    return recusar('nao-abre')
  } finally {
    clearTimeout(espera)
  }
}

async function copiar(arquivo: File): Promise<FotoPreparada> {
  const motivo = olharAFoto(new Uint8Array(await arquivo.arrayBuffer()))
  if (motivo) return recusar(motivo)

  const foto = await createImageBitmap(arquivo)
  try {
    if (foto.width * foto.height > PONTOS_NO_MAXIMO) return recusar('grande-demais')
    const desenho = desenhar(foto)
    const copia = await new Promise<Blob | null>((pronta) =>
      desenho.toBlob(pronta, 'image/jpeg', QUALIDADE)
    )
    if (!copia) return recusar('nao-abre')
    /* Um nome só para todas: o do arquivo pode trazer o de uma pessoa, e o servidor não o usa. */
    return { ok: true, copia: new File([copia], 'foto.jpg', { type: 'image/jpeg' }), desenho }
  } finally {
    foto.close()
  }
}

function desenhar(foto: ImageBitmap): HTMLCanvasElement {
  const reducao = Math.min(1, LADO_MAIOR / Math.max(foto.width, foto.height))
  const desenho = document.createElement('canvas')
  desenho.width = Math.max(1, Math.round(foto.width * reducao))
  desenho.height = Math.max(1, Math.round(foto.height * reducao))
  const pincel = desenho.getContext('2d')
  if (!pincel) throw new Error('sem canvas')
  pincel.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(COR_DO_FUNDO)
  pincel.fillRect(0, 0, desenho.width, desenho.height)
  pincel.imageSmoothingQuality = 'high'
  pincel.drawImage(foto, 0, 0, desenho.width, desenho.height)
  return desenho
}

/**
 * Põe a cópia no pedido, no lugar do original, e espera a que ainda está sendo feita: "Salvar" pode ser tocado
 * a qualquer momento, e o original nunca vai. Devolve o motivo se a foto não serve; aí, não envie.
 */
export async function porACopia(
  pedido: FormData,
  preparo: Promise<FotoPreparada> | null
): Promise<RecusaDaFoto | null> {
  if (!preparo) return null
  const preparada = await preparo
  if (!preparada.ok) return preparada.motivo
  pedido.set(CAMPOS_DA_FOTO.arquivo, preparada.copia)
  return null
}
