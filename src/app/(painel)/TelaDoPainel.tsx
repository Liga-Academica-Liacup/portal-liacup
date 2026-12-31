/*
 * A tela de quem já entrou: junta a moldura, que não conhece feature nenhuma, com os destinos do menu, os
 * textos e o "Sair" (change painel-de-noticias, D2).
 *
 * ELA NÃO PROTEGE NADA, e mostra o e-mail da conta: cada página a usa DEPOIS da própria guarda, com a
 * conta que a guarda devolveu.
 *
 * O MENU SÓ TEM TELA QUE EXISTE. Tela nova do painel entra nesta lista junto com a página dela: o
 * telas-com-sessao.test.tsx confere que todo destino tem página, e que toda página com esta moldura está no
 * menu ou embaixo de um item dele.
 */
import type { ReactNode } from 'react'
import { MenuDoPainel } from '@/componentes/layout/MenuDoPainel'
import { MolduraDoPainel } from '@/componentes/layout/MolduraDoPainel'
import { FormularioDeSair } from '@/features/entrada/componentes/FormularioDeSair'
import { TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import { TEXTOS_DA_MOLDURA } from '@/features/noticias/conteudo'
import { enderecoDaVoltaAoSite, type Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'

const DESTINOS = ['inicio', 'noticias'] as const

type PropsDaTela = {
  /** O e-mail que a guarda devolveu. */
  conta: string
  lado: Lado
  /** O item do menu desta tela. A notícia nova e a edição são de `noticias`. */
  atual: (typeof DESTINOS)[number]
  titulo: string
  subtitulo?: ReactNode
  acoes?: ReactNode
  children: ReactNode
}

export function TelaDoPainel(props: PropsDaTela) {
  const { conta, lado, atual, titulo, subtitulo = null, acoes = null, children } = props
  const enderecos = enderecosDoPainel(lado)
  return (
    <MolduraDoPainel
      menu={
        <MenuDoPainel
          conta={conta}
          destinos={DESTINOS.map((destino) => ({
            rotulo: TEXTOS_DA_MOLDURA[destino],
            endereco: enderecos[destino],
            atual: destino === atual,
          }))}
          voltaAoSite={{
            rotulo: TEXTOS_DA_ENTRADA.voltar,
            endereco: enderecoDaVoltaAoSite(lado),
            foraDaqui: lado !== 'junto',
          }}
          sair={<FormularioDeSair />}
          textos={TEXTOS_DA_MOLDURA}
        />
      }
      abrirMenu={TEXTOS_DA_MOLDURA.abrirMenu}
      titulo={titulo}
      subtitulo={subtitulo}
      acoes={acoes}
    >
      {children}
    </MolduraDoPainel>
  )
}
