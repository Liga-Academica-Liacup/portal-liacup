import type { Metadata } from 'next'
import { TelaDoEdital } from '@/features/edital/componentes/TelaDoEdital'
import { TEXTOS_DA_TELA } from '@/features/edital/conteudo'
import { lerEditalDoPainel } from '@/features/edital/dados-do-painel'
import { avisoDoEndereco } from '@/features/edital/regras'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { TelaDoPainel } from '../../TelaDoPainel'

/*
 * O edital no painel (change edital-como-arquivo, D8). Em `painel.liacup.com.br`, é o endereço `/processo-seletivo`; no do
 * site, esse é o da página pública.
 *
 * O endereço só diz qual aviso é, de uma lista fechada: nenhum texto vem dele.
 */
export const metadata: Metadata = { title: TEXTOS_DA_TELA.titulo + FIM_DO_TITULO }

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDoEdital({ searchParams }: PropsDaPagina) {
  const { email } = await exigirPapelDaDiretoria()
  const nome = avisoDoEndereco((await searchParams).aviso)
  const lado = await ladoDestePedido()
  const leitura = await lerEditalDoPainel()
  return (
    <TelaDoPainel
      conta={email}
      lado={lado}
      atual="processo-seletivo"
      titulo={TEXTOS_DA_TELA.titulo}
      subtitulo={TEXTOS_DA_TELA.subtitulo}
    >
      <TelaDoEdital
        leitura={leitura}
        lado={lado}
        aviso={nome ? { nome, chave: crypto.randomUUID() } : null}
      />
    </TelaDoPainel>
  )
}
