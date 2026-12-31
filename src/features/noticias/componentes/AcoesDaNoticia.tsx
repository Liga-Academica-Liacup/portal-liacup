/*
 * As ações de uma notícia na lista do painel, em ícones (change publicar-noticias, D8): só as que valem para
 * a situação dela. Quem decide de verdade é o banco: um pedido fora de hora não muda nada.
 *
 * Publicar, tirar do ar e arquivar levam à confirmação. Restaurar acontece daqui: nada aparece no site, e
 * arquivar de novo desfaz.
 */
import { AcaoDaLinha } from '@/componentes/padroes/AcaoDaLinha'
import { AcoesDaLinha } from '@/componentes/padroes/AcoesDaLinha'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import {
  enderecoDaConfirmacao,
  enderecoDaNoticia,
  type PassoComConfirmacao,
} from '@/lib/utils/painel-publicado'
import { ROTULO_DA_ACAO, TEXTOS_DA_LISTA } from '../conteudo'
import type { NoticiaDaLista, SituacaoDaNoticia } from '../tipos'
import { FormularioDaAcao } from './FormularioDaAcao'

const PASSOS: Readonly<Record<SituacaoDaNoticia, readonly PassoComConfirmacao[]>> = {
  rascunho: ['publicar', 'arquivar'],
  publicada: ['tirar-do-ar', 'arquivar'],
  arquivada: [],
}

type PropsDasAcoes = {
  noticia: Pick<NoticiaDaLista, 'id' | 'titulo' | 'situacao' | 'versao'>
  lado: Lado
}

export function AcoesDaNoticia({ noticia, lado }: PropsDasAcoes) {
  const { id, titulo, situacao } = noticia
  const arquivada = situacao === 'arquivada'
  return (
    <AcoesDaLinha>
      <AcaoDaLinha
        icone={arquivada ? 'olho' : 'lapis'}
        rotulo={arquivada ? TEXTOS_DA_LISTA.abrir : TEXTOS_DA_LISTA.editar}
        titulo={titulo}
        endereco={enderecoDaNoticia(lado, id)}
      />
      {PASSOS[situacao].map((passo) => (
        <AcaoDaLinha
          key={passo}
          icone={passo}
          rotulo={ROTULO_DA_ACAO[passo]}
          titulo={titulo}
          endereco={enderecoDaConfirmacao(lado, id, passo)}
        />
      ))}
      {arquivada ? <FormularioDaAcao acao="restaurar" noticia={noticia} forma="icone" /> : null}
    </AcoesDaLinha>
  )
}
