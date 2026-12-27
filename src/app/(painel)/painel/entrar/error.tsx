'use client'

/* O envio não chegou ao servidor. O porquê do link e do foco está no FalhaDoEnvio. */
import { FalhaDoEnvio } from '@/features/entrada/componentes/FalhaDoEnvio'
import { MENSAGENS_DA_ENTRADA, TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import { ENDERECO_DA_ENTRADA } from '@/lib/utils/painel-publicado'

export default function FalhaDaEntrada() {
  return (
    <FalhaDoEnvio
      aviso={MENSAGENS_DA_ENTRADA.indisponivel}
      endereco={ENDERECO_DA_ENTRADA}
      texto={TEXTOS_DA_ENTRADA.entrar}
    />
  )
}
