import type { Metadata } from 'next'
import { AvisoDaChegada } from '@/features/entrada/componentes/AvisoDaChegada'
import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import { temAvisoDosOutrosAparelhos } from '@/features/entrada/regras'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { TelaDoPainel } from '../TelaDoPainel'
import estilos from './page.module.css'

/*
 * O início do painel, a primeira tela de quem entra: de quem é a conta (changes entrar-no-painel, D8, e
 * painel-de-noticias, D2). O menu, com "Sair", é da TelaDoPainel.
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
    <TelaDoPainel
      conta={email}
      lado={await ladoDestePedido()}
      atual="inicio"
      titulo={TEXTOS_DA_ENTRADA.titulo}
      subtitulo={TEXTOS_DA_ENTRADA.subtitulo}
    >
      <div className={estilos.conteudo}>
        {temAvisoDosOutrosAparelhos(aviso) ? (
          <AvisoDaChegada
            aviso={MENSAGENS_DA_RECUPERACAO.trocouMasOutros}
            chave={crypto.randomUUID()}
          />
        ) : null}
        <p className={estilos.conta}>
          {TEXTOS_DA_ENTRADA.entrouComo} <strong>{email}</strong>
        </p>
      </div>
    </TelaDoPainel>
  )
}
