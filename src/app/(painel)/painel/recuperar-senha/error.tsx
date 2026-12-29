'use client'

/*
 * O envio não chegou ao servidor. O porquê do link e do foco está no FalhaDoEnvio. Embaixo dele, a
 * saída para a entrada, como na tela da troca (change enderecos-do-painel, D7).
 */
import { FalhaDoEnvio } from '@/features/entrada/componentes/FalhaDoEnvio'
import { VoltarParaEntrada } from '@/features/entrada/componentes/VoltarParaEntrada'
import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_RECUPERACAO } from '@/features/entrada/conteudo'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'

export default function FalhaDoPedido() {
  return (
    <FalhaDoEnvio
      aviso={MENSAGENS_DA_RECUPERACAO.pedidoIndisponivel}
      endereco={enderecosDoPainel(useLadoDoPainel()).pedido}
      texto={TEXTOS_DA_RECUPERACAO.tituloDoPedido}
    >
      <VoltarParaEntrada />
    </FalhaDoEnvio>
  )
}
