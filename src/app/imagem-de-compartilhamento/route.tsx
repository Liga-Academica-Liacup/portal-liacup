import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { IMAGEM_DE_COMPARTILHAMENTO } from '@/lib/utils/metadados'
import { numeroDoToken, valorDoToken } from '@/lib/utils/valor-do-token'
import { ComposicaoDaImagem, type CoresDaImagem } from './ComposicaoDaImagem'

/*
 * A imagem de compartilhamento, endereço /imagem-de-compartilhamento: a que
 * aparece quando alguém manda o link de uma página do site numa rede social ou
 * num aplicativo de mensagem (preparar-lancamento, Q4 (a); design.md, D7).
 *
 * Gerada uma vez, na compilação (force-static), e não guardada no repositório:
 * nenhum binário novo em public/ (RP-13). Lê a logo de assets/logo-liacup.png,
 * a maior variante, e as cores de src/estilos/tokens.css. A medida, 1200 por
 * 630, mora em IMAGEM_DE_COMPARTILHAMENTO, a mesma que os metadados anunciam.
 *
 * Só as páginas da lista apontam para ela, pela função de metadados
 * (src/lib/utils/metadados.ts). Com o site não publicado, o interruptor manda
 * este endereço para a raiz, como qualquer outro.
 */
export const dynamic = 'force-static'

export async function GET() {
  const raiz = process.cwd()
  const [tokens, logo] = await Promise.all([
    readFile(join(raiz, 'src/estilos/tokens.css'), 'utf8'),
    readFile(join(raiz, 'assets/logo-liacup.png'), 'base64'),
  ])

  const cores: CoresDaImagem = {
    fundo: valorDoToken(tokens, '--color-bg'),
    lilas400: valorDoToken(tokens, '--color-accent-400'),
    lilas300: valorDoToken(tokens, '--color-accent-300'),
    lilas200: valorDoToken(tokens, '--color-accent-200'),
    lilas100: valorDoToken(tokens, '--color-accent-100'),
    opacidadeDaAsaClara: numeroDoToken(tokens, '--opacidade-borboleta-asa-clara'),
    opacidadeDaAsaMaisClara: numeroDoToken(tokens, '--opacidade-borboleta-asa-mais-clara'),
    espessuraDaAntena: numeroDoToken(tokens, '--espessura-antena-da-borboleta'),
  }

  return new ImageResponse(
    <ComposicaoDaImagem cores={cores} logo={`data:image/png;base64,${logo}`} />,
    { width: IMAGEM_DE_COMPARTILHAMENTO.largura, height: IMAGEM_DE_COMPARTILHAMENTO.altura }
  )
}
