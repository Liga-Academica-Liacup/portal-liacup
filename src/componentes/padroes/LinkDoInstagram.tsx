/*
 * O link para o Instagram da liga, com aparência de botão (change pagina-noticias, rodada
 * 5, nota de design D5): a saída dos estados vazio e indisponível de uma lista, para quem
 * chegou pelo Instagram ter para onde voltar.
 *
 * O endereço é o de contato-da-liga.ts, ao lado: um lugar só. Abre em nova aba, sem dar à
 * página aberta acesso à de origem nem o endereço de origem (REFERENCIA-VISUAL.md, seção
 * 7). O nome acessível é o rótulo seguido de "(abre em nova aba)", como nos quadros de
 * contato; o ícone é decorativo. É só um link: nenhum pedido sai para o Instagram.
 *
 * O rótulo vem de quem usa (composição), porque é texto de tela da página.
 */
import type { ReactNode } from 'react'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Icone } from '@/componentes/ui/Icone'
import { CONTATO_DA_LIGA } from './contato-da-liga'
import estilos from './LinkDoInstagram.module.css'

type PropsDoLinkDoInstagram = {
  /** `contorno` só sobre fundo escuro. */
  variante: 'primario' | 'secundario' | 'contorno'
  /** O rótulo visível. */
  children: ReactNode
}

const AVISO_DE_NOVA_ABA = '(abre em nova aba)'

export function LinkDoInstagram({ variante, children }: PropsDoLinkDoInstagram) {
  return (
    <a
      className={aparenciaDeBotao(variante)}
      href={CONTATO_DA_LIGA.instagram.endereco}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icone nome="instagram" />
      <span>
        {/* O espaço fica fora do trecho escondido: dentro dele, o cálculo do nome
            acessível o descarta, e o nome sairia colado. */}
        {children} <span className={estilos.soParaLeitorDeTela}>{AVISO_DE_NOVA_ABA}</span>
      </span>
    </a>
  )
}
