/*
 * As ações de um evento na lista do painel, em ícones (change publicar-eventos, D7): o AcoesDaSituacao com os rótulos e o
 * "Restaurar" dos eventos.
 *
 * O NOME DE CADA ÍCONE leva também a data e a hora: a liga repete o mesmo encontro com o mesmo título, e só com ele
 * dois ícones da página teriam o mesmo nome e fariam coisas diferentes.
 */
import { AcoesDaSituacao } from '@/componentes/padroes/AcoesDaSituacao'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { ROTULO_DA_ACAO, TEXTOS_DA_LISTA } from '../conteudo'
import type { EventoDaLista } from '../tipos'
import { FormularioDaAcao } from './FormularioDaAcao'

const ROTULOS = {
  ...ROTULO_DA_ACAO,
  editar: TEXTOS_DA_LISTA.editar,
  abrir: TEXTOS_DA_LISTA.abrir,
}

export function AcoesDoEvento({ evento, lado }: { evento: EventoDaLista; lado: Lado }) {
  const { id, quando, situacao, versao } = evento
  const titulo = [evento.titulo, quando?.porExtenso, quando?.hora].filter(Boolean).join(', ')
  return (
    <AcoesDaSituacao
      secao="eventos"
      lado={lado}
      item={{ id, titulo, situacao }}
      rotulos={ROTULOS}
      restaurar={
        <FormularioDaAcao acao="restaurar" evento={{ id, titulo, versao }} forma="icone" />
      }
    />
  )
}
