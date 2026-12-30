/*
 * Um ícone que leva a outra tela, na linha de uma notícia da lista do painel (change painel-de-noticias, D7;
 * pedido do Gabriel, 29/12/2026): a edição, a leitura da arquivada ou a confirmação de um passo.
 *
 * O NOME DIZ A AÇÃO E O TÍTULO: quem ouve só os links da página não ouve cem vezes "Editar". Ele começa
 * pelo que a dica mostra, para quem fala o nome com controle por voz (WCAG 2.5.3).
 */
import Link from 'next/link'
import { SinalDeEspera } from '@/componentes/padroes/SinalDeEspera'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Dica } from '@/componentes/ui/Dica'
import { Icone, type NomeDoIcone } from '@/componentes/ui/Icone'
import estilos from './AcoesDaNoticia.module.css'

type PropsDaAcao = {
  icone: NomeDoIcone
  /** O nome da ação: a dica e o começo do nome falado. */
  rotulo: string
  /** O título da notícia. */
  titulo: string
  endereco: string
}

export function AcaoDaNoticia({ icone, rotulo, titulo, endereco }: PropsDaAcao) {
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
