'use client'

/*
 * O aviso que chega pelo endereço, na linha de aviso da entrada (change painel-em-subdominio, D8). Quem
 * o mostra uma vez só, e diz por quê, é o AvisarUmaVez.
 */
import { AvisarUmaVez } from '@/componentes/padroes/AvisarUmaVez'
import type { Chegada } from '../tipos'
import { AvisoDaEntrada } from './AvisoDaEntrada'

export function AvisoDaChegada({ aviso, chave }: Chegada) {
  return (
    <AvisarUmaVez chave={chave}>
      <AvisoDaEntrada aviso={aviso} />
    </AvisarUmaVez>
  )
}
