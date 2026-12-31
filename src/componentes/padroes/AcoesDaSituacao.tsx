/*
 * O QUE É
 * As ações de um item nas listas do painel, em ícones (changes publicar-noticias, D8, e publicar-eventos, D7): só
 * as que valem para a situação dele. Quem decide de verdade é o banco: um pedido fora de hora não muda nada.
 *
 * Publicar, tirar do ar e arquivar levam à confirmação. Restaurar acontece daqui: nada aparece no site, e
 * arquivar de novo desfaz.
 */
import type { ReactNode } from 'react'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import {
  enderecoDaEdicao,
  enderecoDoPasso,
  type PassoComConfirmacao,
  type SecaoDoPainel,
} from '@/lib/utils/painel-publicado'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import { AcaoDaLinha } from './AcaoDaLinha'
import { AcoesDaLinha } from './AcoesDaLinha'

const PASSOS: Readonly<Record<SituacaoDoConteudo, readonly PassoComConfirmacao[]>> = {
  rascunho: ['publicar', 'arquivar'],
  publicada: ['tirar-do-ar', 'arquivar'],
  arquivada: [],
}

type PropsDasAcoes = {
  /** Escolhe os endereços. */
  secao: SecaoDoPainel
  lado: Lado
  item: { readonly id: string; readonly titulo: string; readonly situacao: SituacaoDoConteudo }
  rotulos: Readonly<Record<'editar' | 'abrir' | PassoComConfirmacao, string>>
  /** O FormularioDaSituacao de restaurar, em ícone. Só aparece no arquivado. */
  restaurar: ReactNode
}

export function AcoesDaSituacao({ secao, lado, item, rotulos, restaurar }: PropsDasAcoes) {
  const { id, titulo, situacao } = item
  const arquivada = situacao === 'arquivada'
  return (
    <AcoesDaLinha>
      <AcaoDaLinha
        icone={arquivada ? 'olho' : 'lapis'}
        rotulo={arquivada ? rotulos.abrir : rotulos.editar}
        titulo={titulo}
        endereco={enderecoDaEdicao(lado, secao, id)}
      />
      {PASSOS[situacao].map((passo) => (
        <AcaoDaLinha
          key={passo}
          icone={passo}
          rotulo={rotulos[passo]}
          titulo={titulo}
          endereco={enderecoDoPasso(lado, secao, id, passo)}
        />
      ))}
      {arquivada ? restaurar : null}
    </AcoesDaLinha>
  )
}
