/*
 * O ENDEREÇO DE UMA FOTO (change imagem-das-noticias, D2 e D8). Um lugar só, para nenhuma tela o escrever à mão.
 * Serve ao servidor e ao navegador.
 */
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'

/**
 * O endereço da foto, sempre no próprio portal e sem extensão de imagem.
 *
 * AS PÁGINAS DO SITE PASSAM `'site'`, ESCRITO, e nunca o lado do pedido: na prévia, ele é `junto` também para
 * elas, e levaria à porta do painel, que pede sessão. As telas do painel passam o lado delas.
 *
 *   'site'     /noticias/foto/<arquivo>           a porta pública
 *   'painel'   /noticias/foto/<arquivo>           o mesmo texto, no endereço do painel: a porta dele
 *   'junto'    /painel/noticias/foto/<arquivo>    a porta do painel, na prévia
 *
 * `arquivo` é o `foto.arquivo` da leitura, que já vem conferido.
 */
export function enderecoDaFoto(lado: Lado, arquivo: string): string {
  return `${enderecosDoPainel(lado).noticias}/foto/${arquivo}`
}
