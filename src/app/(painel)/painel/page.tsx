import type { Metadata } from 'next'
import { AvisoDaChegada } from '@/features/entrada/componentes/AvisoDaChegada'
import { FormularioDeSair } from '@/features/entrada/componentes/FormularioDeSair'
import { QuadroDoPainel } from '@/features/entrada/componentes/QuadroDoPainel'
import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import { temAvisoDosOutrosAparelhos } from '@/features/entrada/regras'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import estilos from './page.module.css'

/*
 * A primeira página do painel, a mínima: de quem é a conta e "Sair" (change entrar-no-painel, D8).
 * As próximas changes da R3 põem o conteúdo.
 *
 * O aviso vem depois da troca de senha, quando as outras sessões não foram encerradas. O endereço
 * só diz qual aviso é, de uma lista fechada: nenhum texto vem dele (change recuperar-a-senha, D6).
 *
 * Um <Link> daqui para a tela de entrada precisaria de `prefetch={false}`: abri-la apaga a sessão.
 */
export const metadata: Metadata = { title: TEXTOS_DA_ENTRADA.titulo }

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDoPainel({ searchParams }: PropsDaPagina) {
  const { email } = await exigirPapelDaDiretoria()
  const { aviso } = await searchParams
  return (
    <QuadroDoPainel>
      {temAvisoDosOutrosAparelhos(aviso) ? (
        <AvisoDaChegada
          aviso={MENSAGENS_DA_RECUPERACAO.trocouMasOutros}
          chave={crypto.randomUUID()}
        />
      ) : null}
      <p className={estilos.conta}>
        {TEXTOS_DA_ENTRADA.entrouComo} <strong>{email}</strong>
      </p>
      <FormularioDeSair />
    </QuadroDoPainel>
  )
}
