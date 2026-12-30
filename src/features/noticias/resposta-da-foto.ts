/*
 * A RESPOSTA DAS DUAS PORTAS DA FOTO (change imagem-das-noticias, D2), montada num lugar só: o tipo é sempre
 * `image/webp`, também se o arquivo guardado disser outra coisa, e o navegador não adivinha outro (`nosniff`).
 *
 * NADA DO ARMAZENAMENTO PASSA: nem cabeçalho, nem mensagem. Só os bytes da foto.
 *
 * SEM FOTO, NENHUMA CÓPIA: o 404 e a falha saem sem corpo e com `no-store`. Guardado, o 404 de um rascunho
 * continuaria depois de publicar, e a falha, depois de o armazenamento voltar.
 *
 * A política de conteúdo não se põe aqui: o interruptor (src/proxy.ts) já escreveu a dele, e o Next descarta o
 * cabeçalho repetido da rota.
 */
import type { LeituraDaFoto } from './tipos'

const SEM_COPIA = 'private, no-store'

/**
 * Só para a foto pública (Q4 (a)): `max-age` é a cópia do navegador, e `s-maxage`, a da Vercel. É quanto uma foto
 * retirada ainda pode ser vista em cada uma das duas. `segundos` é o que resta da leitura (memoria-da-foto.ts), e
 * nunca um valor fixo: somado à idade dela, o prazo prometido cresceria.
 */
export const copiaPor = (segundos: number) =>
  segundos > 0 ? `public, max-age=${segundos}, s-maxage=${segundos}` : SEM_COPIA

/** A foto, ou a resposta vazia de quando ela não há. `copia` só vale com a foto. */
export function responderComAFoto(leitura: LeituraDaFoto, copia: string = SEM_COPIA): Response {
  const nosniff = { 'X-Content-Type-Options': 'nosniff' }
  if (leitura.situacao === 'aberta')
    return new Response(leitura.foto, {
      headers: { ...nosniff, 'Content-Type': 'image/webp', 'Cache-Control': copia },
    })
  return new Response(null, {
    status: leitura.situacao === 'nao-encontrada' ? 404 : 503,
    headers: { ...nosniff, 'Cache-Control': SEM_COPIA },
  })
}
