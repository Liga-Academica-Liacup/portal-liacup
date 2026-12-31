import type { Metadata } from 'next'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import {
  telaDaConfirmacao,
  tituloDaConfirmacao,
  type PropsDaConfirmacao,
} from '../../../../telaDaConfirmacao'

/* A confirmação de publicar (change publicar-eventos, D4). A guarda vem antes de tudo, nas duas. */
export async function generateMetadata({ params }: PropsDaConfirmacao): Promise<Metadata> {
  await exigirPapelDaDiretoria()
  return tituloDaConfirmacao('eventos', (await params).id, 'publicar')
}

export default async function PaginaDePublicar({ params }: PropsDaConfirmacao) {
  const { email } = await exigirPapelDaDiretoria()
  return telaDaConfirmacao('eventos', email, (await params).id, 'publicar')
}
