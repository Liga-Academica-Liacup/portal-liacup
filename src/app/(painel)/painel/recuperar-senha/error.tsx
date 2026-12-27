'use client'

/* O envio não chegou ao servidor. O porquê do link e do foco está no FalhaDoEnvio. */
import { FalhaDoEnvio } from '@/features/entrada/componentes/FalhaDoEnvio'
import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_RECUPERACAO } from '@/features/entrada/conteudo'
import { ENDERECO_DO_PEDIDO } from '@/lib/utils/painel-publicado'

export default function FalhaDoPedido() {
  return (
    <FalhaDoEnvio
      aviso={MENSAGENS_DA_RECUPERACAO.pedidoIndisponivel}
      endereco={ENDERECO_DO_PEDIDO}
      texto={TEXTOS_DA_RECUPERACAO.tituloDoPedido}
    />
  )
}
