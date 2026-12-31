/*
 * O QUE É
 * O quadro que se lê antes de um passo sem volta no painel, sem saber de quê: a frase "Você vai…" com o nome em destaque,
 * o que quem usa puser no meio, o lugar do aviso de quando o envio não teve resposta e os botões (change
 * edital-como-arquivo, D8). A pergunta é o título da tela.
 *
 * QUANDO USAR
 * O QuadroDaConfirmacao, das notícias e dos eventos, e a confirmação do edital, que não tem situação nem cartão.
 *
 * NO MEIO, cada frase é um `Efeito`. NOS BOTÕES, a volta vem primeiro e o do passo por último, que é a ordem do teclado.
 *
 * O PASSO QUE NÃO VALE tem o próprio quadro, sem botão de passo nenhum.
 */
import type { ReactNode } from 'react'
import { AvisoDoEnvio } from './AvisoDoEnvio'
import estilos from './QuadroDaConfirmacao.module.css'

type PropsDaMoldura = {
  /** Antes do nome: "Você vai publicar". */
  voceVai: string
  /** O nome do que muda, em destaque. */
  nome: string
  /** `larga`: a do cartão que no site ocupa a largura toda. Padrão: `estreita`. */
  largura?: 'estreita' | 'larga'
  /** O aviso de quando o envio não teve resposta. */
  semConfirmacao: string
  botoes: ReactNode
  /** O que vai acontecer. */
  children: ReactNode
}

export function MolduraDaConfirmacao(props: PropsDaMoldura) {
  const { voceVai, nome, largura = 'estreita', semConfirmacao, botoes, children } = props
  return (
    <div className={largura === 'estreita' ? estilos.quadro : `${estilos.quadro} ${estilos.largo}`}>
      <p className={estilos.frase}>
        {voceVai} <strong>{nome}</strong>
      </p>
      {children}
      <div>
        <AvisoDoEnvio frase={semConfirmacao}>
          <div className={estilos.botoes}>{botoes}</div>
        </AvisoDoEnvio>
      </div>
    </div>
  )
}

/** Uma frase do que vai acontecer. */
export function Efeito({ children }: { children: ReactNode }) {
  return <p className={estilos.efeito}>{children}</p>
}

type PropsDoQueNaoVale = {
  /** O link de volta, com a aparência de botão. */
  volta: ReactNode
  /** A frase, que diz por que ou como está agora. */
  children: ReactNode
}

export function PassoQueNaoVale({ volta, children }: PropsDoQueNaoVale) {
  return (
    <div className={estilos.quadro}>
      <p className={estilos.frase}>{children}</p>
      <div className={estilos.botoes}>{volta}</div>
    </div>
  )
}
