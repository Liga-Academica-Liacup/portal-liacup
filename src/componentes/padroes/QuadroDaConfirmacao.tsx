/*
 * O QUE É
 * O que se lê antes de publicar, tirar do ar ou arquivar um conteúdo do painel (changes publicar-noticias, D3, e
 * publicar-eventos, D4 e D7): o título dele, o que vai acontecer, o cartão como quem visita o site o vê,
 * "Cancelar" e o botão. A pergunta é o título da tela.
 *
 * Fora da situação de partida, só a situação de agora e a volta à lista.
 *
 * O cartão e o botão são de cada seção, que os passa prontos. O desenho do quadro é da MolduraDaConfirmacao.
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import { EtiquetaDaSituacao, type RotulosDaSituacao } from './EtiquetaDaSituacao'
import { Efeito, MolduraDaConfirmacao, PassoQueNaoVale } from './MolduraDaConfirmacao'

export type TextosDaConfirmacao = {
  /** Antes do título: "Você vai publicar". */
  readonly voceVai: string
  /** Antes da situação de agora, quando o passo não vale. */
  readonly naoVale: string
  readonly situacoes: RotulosDaSituacao
  readonly cancelar: string
  readonly voltarALista: string
  /** O aviso de quando o envio não teve resposta. */
  readonly semConfirmacao: string
}

type PropsDoQuadro = {
  titulo: string
  situacao: SituacaoDoConteudo
  /** O que vai acontecer, uma frase por parágrafo. SEM NENHUMA, O PASSO NÃO VALE para esta situação. */
  efeitos: readonly string[]
  textos: TextosDaConfirmacao
  enderecoDaLista: string
  /**
   * `estreita`, para o cartão que no site é uma coluna da grade; `do-cartao-largo`, para o que lá ocupa a largura toda. Sem
   * o cartão, é sempre estreito. Padrão: `estreita`.
   */
  largura?: 'estreita' | 'do-cartao-largo'
  /** O do site, com os dados da leitura pública. */
  cartao: ReactNode
  /** O FormularioDaSituacao do passo, em botão. */
  botao: ReactNode
}

export function QuadroDaConfirmacao(props: PropsDoQuadro) {
  const { titulo, situacao, efeitos, textos, enderecoDaLista, cartao, botao } = props
  const { largura = 'estreita' } = props
  const vale = efeitos.length > 0
  const volta = (
    <Link href={enderecoDaLista} prefetch={false} className={aparenciaDeBotao('secundario')}>
      {vale ? textos.cancelar : textos.voltarALista}
    </Link>
  )

  if (!vale)
    return (
      <PassoQueNaoVale volta={volta}>
        {textos.naoVale} <EtiquetaDaSituacao situacao={situacao} rotulos={textos.situacoes} />
      </PassoQueNaoVale>
    )

  return (
    <MolduraDaConfirmacao
      voceVai={textos.voceVai}
      nome={titulo}
      largura={largura === 'estreita' ? 'estreita' : 'larga'}
      semConfirmacao={textos.semConfirmacao}
      botoes={
        <>
          {volta}
          {botao}
        </>
      }
    >
      {efeitos.map((efeito) => (
        <Efeito key={efeito}>{efeito}</Efeito>
      ))}
      {cartao}
    </MolduraDaConfirmacao>
  )
}
