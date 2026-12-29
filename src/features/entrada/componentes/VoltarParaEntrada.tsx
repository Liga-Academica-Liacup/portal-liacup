'use client'

/*
 * "Voltar para a entrada", nas telas da recuperação da senha (changes recuperar-a-senha, D4, e
 * painel-em-subdominio, D8).
 *
 * Sem `prefetch`: abrir a tela de entrada apaga a sessão, e o Next abre os links antes do toque.
 * Mostrar este caminho não pode encerrar a sessão de ninguém.
 */
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { TEXTOS_DA_RECUPERACAO } from '../conteudo'

export function VoltarParaEntrada() {
  return (
    <Link
      href={enderecosDoPainel(useLadoDoPainel()).entrada}
      prefetch={false}
      className={aparenciaDeBotao('fantasma')}
    >
      {TEXTOS_DA_RECUPERACAO.voltarParaEntrada}
    </Link>
  )
}
