/*
 * O QUE É
 * Um ícone que leva a outra tela, na linha de um item das listas do painel (change painel-de-noticias, D7;
 * pedido do Gabriel, 29/12/2026): a edição ou a leitura do arquivado, por exemplo. Vai dentro de um AcoesDaLinha.
 *
 * O NOME DIZ A AÇÃO E O TÍTULO: quem ouve só os links da página não ouve cem vezes "Editar". Ele começa
 * pelo que a dica mostra, para quem fala o nome com controle por voz (WCAG 2.5.3).
 */
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Dica } from '@/componentes/ui/Dica'
import { Icone, type NomeDoIcone } from '@/componentes/ui/Icone'
import estilos from './AcoesDaLinha.module.css'
import { SinalDeEspera } from './SinalDeEspera'

type PropsDaAcao = {
  icone: NomeDoIcone
  /** O nome da ação: a dica e o começo do nome falado. */
  rotulo: string
  /** O título do item. */
  titulo: string
  endereco: string
}

export function AcaoDaLinha({ icone, rotulo, titulo, endereco }: PropsDaAcao) {
  return (
    <Dica texto={rotulo}>
      {/* Sem `prefetch`: seriam centenas de pedidos ao abrir a lista, cada um com a conferência da sessão. */}
      <Link
        href={endereco}
        prefetch={false}
        aria-label={`${rotulo}: ${titulo}`}
        className={aparenciaDeBotao('icone')}
      >
        <SinalDeEspera>
          <span className={estilos.desenho}>
            <Icone nome={icone} />
          </span>
        </SinalDeEspera>
      </Link>
    </Dica>
  )
}
