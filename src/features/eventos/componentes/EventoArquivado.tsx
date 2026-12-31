/*
 * O evento arquivado, só para ler (change painel-de-eventos, D6 e D9): os mesmos campos, em texto, no desenho do
 * LeituraDoArquivado. Sem hora de início, ele diz "Sem hora informada". O fim que o formulário não sabe mostrar aparece
 * aqui com o dia; o que não é um instante, com a frase que diz que ele existe.
 *
 * O link aparece escrito, e não se abre daqui: quem o digitou foi uma pessoa, e esta tela é de conferência.
 */
import Link from 'next/link'
import { CartaoLateral } from '@/componentes/padroes/CartaoLateral'
import { LeituraDoArquivado } from '@/componentes/padroes/LeituraDoArquivado'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import {
  EXPLICACAO_DA_SITUACAO,
  FIM_QUE_NAO_SE_MOSTRA,
  ROTULO_DA_SITUACAO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import { dataDoEventoParaGravar, quandoDoEvento } from '../regras'
import {
  CAMPOS_DO_FORMULARIO,
  type EventoParaEditar,
  type FimForaDoFormulario,
  type ValoresDoFormulario,
} from '../tipos'

/** "2027-08-22", do campo, vira "22 de agosto de 2027". */
function diaPorExtenso(dia: string): string {
  const instante = dataDoEventoParaGravar(dia, null)
  return (instante && quandoDoEvento(instante)?.porExtenso) || dia
}

/** "19:00", do campo, vira "19h00". */
const horaParaLer = (hora: string) => hora.replace(':', 'h')

function fimParaLer(fim: string, fora: FimForaDoFormulario | null): string {
  if (!fora) return horaParaLer(fim)
  return fora.gravado ? `${fora.gravado.dia}, às ${fora.gravado.hora}` : FIM_QUE_NAO_SE_MOSTRA
}

type PropsDoArquivado = {
  evento: Pick<EventoParaEditar, 'valores' | 'fimFora'>
  /** O endereço da lista. */
  enderecoDaLista: string
}

export function EventoArquivado({ evento, enderecoDaLista }: PropsDoArquivado) {
  const { valores, fimFora } = evento
  const naTela: ValoresDoFormulario = {
    ...valores,
    data: diaPorExtenso(valores.data),
    inicio: horaParaLer(valores.inicio) || TEXTOS_DO_FORMULARIO.semHora,
    fim: fimParaLer(valores.fim, fimFora),
  }

  return (
    <LeituraDoArquivado
      campos={CAMPOS_DO_FORMULARIO.map((campo) => ({
        nome: TEXTOS_DO_FORMULARIO.campos[campo],
        valor: naTela[campo],
      }))}
    >
      <CartaoLateral
        titulo={ROTULO_DA_SITUACAO.arquivada}
        explicacoes={[EXPLICACAO_DA_SITUACAO.arquivada]}
      >
        <Link href={enderecoDaLista} prefetch={false} className={aparenciaDeBotao('secundario')}>
          {TEXTOS_DO_FORMULARIO.voltarALista}
        </Link>
      </CartaoLateral>
    </LeituraDoArquivado>
  )
}
