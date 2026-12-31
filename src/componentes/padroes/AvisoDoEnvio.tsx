'use client'

/*
 * O QUE É
 * O lugar do aviso de quando o envio de uma ação não chegou, ou a resposta dele não voltou (changes
 * publicar-noticias, D2, e publicar-eventos, D7): sem internet, por exemplo. A mudança pode ter acontecido, e a
 * frase, que é de cada seção, não diz que não.
 *
 * Quem percebe a falha é o FormularioDaSituacao, que pode ser um ícone no meio da tabela, onde não cabe uma
 * frase. Por isso ele só avisa, e o aviso sai aqui, em cima do que este componente envolve: na lista, no
 * mesmo lugar dos outros avisos; na confirmação, logo acima dos botões. A tela rola até ele, se preciso.
 */
import { createContext, use, useState, type ReactNode } from 'react'
import { AvisoDoPainel } from './AvisoDoPainel'

const AvisarFalha = createContext<(falhou: boolean) => void>(() => {})

/** Diz se o último envio falhou. Chame com `false` ao enviar de novo: o aviso antigo some. */
export const useAvisarFalha = () => use(AvisarFalha)

type PropsDoAviso = {
  /** A de `sem-confirmacao`, no gênero da seção. */
  frase: string
  /** O aviso de antes, que este substitui. Padrão: nenhum. */
  outroAviso?: ReactNode
  children: ReactNode
}

export function AvisoDoEnvio({ frase, outroAviso = null, children }: PropsDoAviso) {
  const [falhou, setFalhou] = useState(false)
  return (
    <AvisarFalha value={setFalhou}>
      {falhou ? <AvisoDoPainel aoAparecer="fica-a-vista">{frase}</AvisoDoPainel> : outroAviso}
      {children}
    </AvisarFalha>
  )
}
