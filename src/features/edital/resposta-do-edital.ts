/*
 * A RESPOSTA DAS DUAS PORTAS DO EDITAL (change edital-como-arquivo, D5), montada num lugar só. O tipo é sempre
 * `application/pdf`, o navegador não adivinha outro (`nosniff`), e o arquivo desce como anexo, com o nome montado do número
 * que está no banco. NADA DO ARMAZENAMENTO PASSA: nem cabeçalho, nem mensagem, nem o nome sorteado. Só os bytes.
 *
 * SEM O ARQUIVO, NENHUMA CÓPIA: guardado, o desvio de um edital à espera continuaria depois de publicar, e a falha, depois
 * de o banco voltar.
 */
import { FRASE_DO_DOWNLOAD_FORA } from './conteudo'
import { nomeDoAnexo } from './regras'
import type { LeituraDoArquivo } from './tipos'

const SEM_COPIA = 'private, no-store'

/**
 * Só na porta pública: a cópia é a da Vercel, por 60 segundos, e nenhum navegador guarda. Somada aos 60 da memória, dá os
 * cerca de 2 minutos em que o arquivo que saiu ainda abre.
 */
export const COPIA_DE_60_SEGUNDOS = 'public, max-age=0, must-revalidate, s-maxage=60'

const comuns = (copia: string) => ({
  'Cache-Control': copia,
  'X-Content-Type-Options': 'nosniff',
})

/** Como um endereço que não existe: o site não publicado, ou o painel desligado. */
export const responderQueNaoExiste = () =>
  new Response(null, { status: 404, headers: comuns(SEM_COPIA) })

/** `desvio` é para onde vai quem pede um arquivo que não é o daquela porta. `copia` só vale com o arquivo. */
export function responderComOEdital(
  leitura: LeituraDoArquivo,
  { desvio, copia = SEM_COPIA }: { readonly desvio: string; readonly copia?: string }
): Response {
  if (leitura.situacao === 'aberto')
    return new Response(leitura.bytes, {
      headers: {
        ...comuns(copia),
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${nomeDoAnexo(leitura.numero)}"`,
      },
    })
  if (leitura.situacao === 'nao-encontrado')
    return new Response(null, { status: 307, headers: { ...comuns(SEM_COPIA), Location: desvio } })
  return new Response(FRASE_DO_DOWNLOAD_FORA, {
    status: 503,
    headers: { ...comuns(SEM_COPIA), 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
