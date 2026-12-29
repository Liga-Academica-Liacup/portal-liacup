'use client'

/*
 * O envio não chegou ao servidor. O porquê do link e do foco está no FalhaDoEnvio. O link leva o
 * código de volta, tirado do próprio endereço da página: o envio que não chegou não o gastou.
 */
import { useSearchParams } from 'next/navigation'
import { FalhaDoEnvio } from '@/features/entrada/componentes/FalhaDoEnvio'
import { LinkParaPedirOutro } from '@/features/entrada/componentes/LinkVencido'
import { VoltarParaEntrada } from '@/features/entrada/componentes/VoltarParaEntrada'
import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_RECUPERACAO } from '@/features/entrada/conteudo'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'

export default function FalhaDaTroca() {
  const busca = useSearchParams()
  const { troca } = enderecosDoPainel(useLadoDoPainel())
  return (
    <FalhaDoEnvio
      aviso={MENSAGENS_DA_RECUPERACAO.trocaIndisponivel}
      endereco={`${troca}?${busca}`}
      texto={TEXTOS_DA_RECUPERACAO.tituloDaTroca}
    >
      <LinkParaPedirOutro aparencia="fantasma" />
      <VoltarParaEntrada />
    </FalhaDoEnvio>
  )
}
