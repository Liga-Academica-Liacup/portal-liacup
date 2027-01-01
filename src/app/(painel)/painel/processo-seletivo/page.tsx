import type { Metadata } from 'next'
import { TelaDoEdital } from '@/features/edital/componentes/TelaDoEdital'
import { TEXTOS_DA_TELA } from '@/features/edital/conteudo'
import { lerEditalDoPainel } from '@/features/edital/dados-do-painel'
import { avisoDoEndereco } from '@/features/edital/regras'
import { SecaoDasInscricoes } from '@/features/processo-seletivo/componentes/SecaoDasInscricoes'
import { lerInscricoesDoPainel } from '@/features/processo-seletivo/dados-do-painel'
import { avisoDoEndereco as avisoDasInscricoes } from '@/features/processo-seletivo/regras-do-painel'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { TelaDoPainel } from '../../TelaDoPainel'

/*
 * O edital (change edital-como-arquivo, D8) e, embaixo, as inscrições (change estado-das-inscricoes, D7) no
 * painel. Em `painel.liacup.com.br`, é o endereço `/processo-seletivo`; no do site, esse é o da página pública.
 *
 * São duas leituras, e a falha de uma não esconde a outra. Uma feature não importa da outra: quem as junta é esta rota.
 *
 * O endereço só diz qual aviso é, de uma lista fechada: nenhum texto vem dele. Os nomes das duas partes são diferentes,
 * e cada uma só mostra o seu.
 */
export const metadata: Metadata = { title: TEXTOS_DA_TELA.titulo + FIM_DO_TITULO }

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDoProcessoSeletivoNoPainel({ searchParams }: PropsDaPagina) {
  const { email } = await exigirPapelDaDiretoria()
  const { aviso } = await searchParams
  const doEdital = avisoDoEndereco(aviso)
  const dasInscricoes = avisoDasInscricoes(aviso)
  const lado = await ladoDestePedido()
  const [edital, inscricoes] = await Promise.all([lerEditalDoPainel(), lerInscricoesDoPainel()])
  return (
    <TelaDoPainel
      conta={email}
      lado={lado}
      atual="processo-seletivo"
      titulo={TEXTOS_DA_TELA.titulo}
      subtitulo={TEXTOS_DA_TELA.subtitulo}
    >
      <TelaDoEdital
        leitura={edital}
        lado={lado}
        aviso={doEdital ? { nome: doEdital, chave: crypto.randomUUID() } : null}
      />
      <SecaoDasInscricoes
        leitura={inscricoes}
        lado={lado}
        aviso={dasInscricoes ? { nome: dasInscricoes, chave: crypto.randomUUID() } : null}
        agora={new Date()}
      />
    </TelaDoPainel>
  )
}
