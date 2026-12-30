/*
 * O QUE É
 * O menu das telas do painel com sessão (change painel-de-noticias, D2): os destinos, a conta de quem
 * entrou, "Voltar ao site" e "Sair". Quem o põe na tela é a MolduraDoPainel, que tem o botão de abrir.
 *
 * NO CELULAR ELE É DO PRÓPRIO HTML: o atributo `popover` esconde o trecho, e o botão com o nome dele o
 * mostra. Por isso ele abre, fecha, atende o Esc e o toque fora também SEM JAVASCRIPT. O que falta para
 * ser como o menu do site está no GavetaDoPainel. O trecho é um só: no computador, o CSS o deixa à vista.
 *
 * Não conhece sessão, rota nem feature: os destinos, os textos e o "Sair" chegam prontos. O item atual
 * também: em painel.liacup.com.br, o caminho que o navegador vê não é o da página por dentro.
 *
 * Os links não se abrem antes do toque (`prefetch`): cada um passaria pela conferência da sessão.
 */
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { SinalDeEspera } from '@/componentes/padroes/SinalDeEspera'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { GavetaDoPainel } from './GavetaDoPainel'
import { IconeDeMenu } from './IconeDeMenu'
import estilos from './MenuDoPainel.module.css'

/** O nome do trecho, para o botão que o abre. */
export const ID_DO_MENU = 'menu-do-painel'

export type DestinoDoMenu = {
  readonly rotulo: string
  readonly endereco: string
  /** É a tela aberta, ou a tela aberta é dela. */
  readonly atual: boolean
}

type PropsDoMenu = {
  /** O e-mail de quem entrou. */
  conta: string
  destinos: readonly DestinoDoMenu[]
  /** `foraDaqui` quando o site está em outro endereço, e o link é um <a> comum. */
  voltaAoSite: {
    readonly rotulo: string
    readonly endereco: string
    readonly foraDaqui: boolean
  }
  /** O formulário de sair. */
  sair: ReactNode
  textos: Readonly<Record<'marca' | 'lugar' | 'fecharMenu', string>>
}

export function MenuDoPainel({ conta, destinos, voltaAoSite, sair, textos }: PropsDoMenu) {
  const VoltaAoSite = voltaAoSite.foraDaqui ? 'a' : Link

  return (
    <GavetaDoPainel id={ID_DO_MENU} className={estilos.gaveta}>
      <div className={estilos.topo}>
        {/* alt vazio: o nome, ao lado, já diz o que a logo diz. */}
        <Image src="/logo-liacup-256.png" alt="" width={36} height={36} className={estilos.logo} />
        <p className={estilos.marca}>
          {textos.marca} <span className={estilos.lugar}>{textos.lugar}</span>
        </p>
        <button
          type="button"
          popoverTarget={ID_DO_MENU}
          popoverTargetAction="hide"
          aria-label={textos.fecharMenu}
          className={estilos.fechar}
        >
          <IconeDeMenu desenho="fechar" />
        </button>
      </div>
      <nav>
        {/* Papel de lista explícito: o Safari o tira de toda lista sem marcador. */}
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit, ver acima */}
        <ul role="list" className={estilos.destinos}>
          {destinos.map(({ rotulo, endereco, atual }) => (
            <li key={endereco}>
              <Link
                href={endereco}
                prefetch={false}
                aria-current={atual ? 'page' : undefined}
                className={estilos.destino}
              >
                <SinalDeEspera>{rotulo}</SinalDeEspera>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={estilos.fim}>
        <p className={estilos.conta}>
          <span className={estilos.inicial} aria-hidden="true">
            {conta.charAt(0)}
          </span>
          <span className={estilos.email}>{conta}</span>
        </p>
        <VoltaAoSite href={voltaAoSite.endereco} className={aparenciaDeBotao('contorno')}>
          {voltaAoSite.rotulo}
        </VoltaAoSite>
        {sair}
      </div>
    </GavetaDoPainel>
  )
}
