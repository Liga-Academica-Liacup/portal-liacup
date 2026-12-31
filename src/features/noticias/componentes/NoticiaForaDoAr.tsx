/*
 * O banco não respondeu, no lugar do formulário ou da confirmação de uma notícia (change painel-de-noticias, D7).
 * Nunca diz que não há notícias.
 */
import { ForaDoAr } from '@/componentes/padroes/ForaDoAr'
import { FORA_DO_AR } from '../conteudo'

export function NoticiaForaDoAr({ endereco }: { endereco: string }) {
  return <ForaDoAr endereco={endereco} textos={FORA_DO_AR} />
}
