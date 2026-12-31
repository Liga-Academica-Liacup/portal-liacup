'use client'

/*
 * O lugar do aviso de quando o envio de uma ação não chegou, ou a resposta dele não voltou (change
 * publicar-noticias, D2): sem internet, por exemplo. A mudança pode ter acontecido, e a frase não diz que não.
 *
 * Quem percebe a falha é o FormularioDaAcao, que pode ser um ícone no meio da tabela, onde não cabe uma
 * frase. Por isso ele só avisa, e o aviso sai aqui, em cima do que este componente envolve: na lista, no
 * mesmo lugar dos outros avisos; na confirmação, logo acima dos botões. A tela rola até ele, se preciso.
 */
import { createContext, use, useState, type ReactNode } from 'react'
import { AvisoDoPainel } from '@/componentes/padroes/AvisoDoPainel'
import { AVISOS_DA_LISTA } from '../conteudo'

const AvisarFalha = createContext<(falhou: boolean) => void>(() => {})

/** Diz se o último envio falhou. Chame com `false` ao enviar de novo: o aviso antigo some. */
export const useAvisarFalha = () => use(AvisarFalha)

type PropsDoAviso = {
  /** O aviso de antes, que este substitui. */
  outroAviso?: ReactNode
  children: ReactNode
}

export function AvisoDaFalha({ outroAviso = null, children }: PropsDoAviso) {
  const [falhou, setFalhou] = useState(false)
  return (
    <AvisarFalha value={setFalhou}>
      {falhou ? (
        <AvisoDoPainel aoAparecer="fica-a-vista">
          {AVISOS_DA_LISTA['sem-confirmacao']}
        </AvisoDoPainel>
      ) : (
        outroAviso
      )}
      {children}
    </AvisarFalha>
  )
}
