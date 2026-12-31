import type { Metadata } from 'next'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import {
  telaDaConfirmacao,
  tituloDaConfirmacao,
  type PropsDaConfirmacao,
} from '../../../../telaDaConfirmacao'

/* A confirmação de publicar (change publicar-noticias, D3). A guarda vem antes de tudo, nas duas. */
export async function generateMetadata({ params }: PropsDaConfirmacao): Promise<Metadata> {
  await exigirPapelDaDiretoria()
  return tituloDaConfirmacao('noticias', (await params).id, 'publicar')
}

export default async function PaginaDePublicar({ params }: PropsDaConfirmacao) {
  const { email } = await exigirPapelDaDiretoria()
  return telaDaConfirmacao('noticias', email, (await params).id, 'publicar')
}
