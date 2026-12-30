/*
 * O ícone que abre uma notícia, na lista do painel (change painel-de-noticias, D7; pedido do Gabriel,
 * 29/12/2026): o lápis de "Editar" e, na arquivada, que só se lê, o olho de "Abrir".
 *
 * O NOME DIZ A AÇÃO E O TÍTULO: quem ouve só os links da página não ouve cem vezes "Editar". Ele começa
 * pelo que a dica mostra, para quem fala o nome com controle por voz (WCAG 2.5.3).
 */
import Link from 'next/link'
import { SinalDeEspera } from '@/componentes/padroes/SinalDeEspera'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Dica } from '@/componentes/ui/Dica'
import { Icone } from '@/componentes/ui/Icone'
import { TEXTOS_DA_LISTA } from '../conteudo'
import type { NoticiaDaLista } from '../tipos'
import estilos from './AcaoDaNoticia.module.css'

type PropsDaAcao = {
  noticia: Pick<NoticiaDaLista, 'titulo' | 'situacao'>
  /** O endereço da edição. */
  endereco: string
}

export function AcaoDaNoticia({ noticia: { titulo, situacao }, endereco }: PropsDaAcao) {
  const arquivada = situacao === 'arquivada'
  const acao = arquivada ? TEXTOS_DA_LISTA.abrir : TEXTOS_DA_LISTA.editar
  return (
    <Dica texto={acao}>
      {/* Sem `prefetch`: seriam cem pedidos ao abrir a lista, cada um com a conferência da sessão. */}
      <Link
        href={endereco}
        prefetch={false}
        aria-label={`${acao}: ${titulo}`}
        className={aparenciaDeBotao('icone')}
      >
        <SinalDeEspera>
          <span className={estilos.desenho}>
            <Icone nome={arquivada ? 'olho' : 'lapis'} />
          </span>
        </SinalDeEspera>
      </Link>
    </Dica>
  )
}
