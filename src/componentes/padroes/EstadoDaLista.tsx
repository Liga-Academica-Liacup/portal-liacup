/*
 * O QUE É
 * O que uma lista mostra quando não mostra a lista: um padrão só, com quatro variantes
 * (change pagina-noticias, rodada 5, nota de design D1 a D7; briefing do gestor de
 * 21/12/2026 14:55).
 *
 *   carregando     o aviso só para leitor de tela e, à vista, os fantasmas que quem usa
 *                  passa como filhos, escondidos do leitor de tela
 *   vazio          a borboleta no círculo lilás, o título, a frase e as ações
 *   sem-resultado  o mesmo, mais compacto: o filtro acima já orienta
 *   indisponivel   a borboleta mais clara no círculo sálvia: pausa, e não alarme
 *
 * QUANDO USAR
 * No lugar de uma lista que vem do banco: a de notícias, a de eventos, os blocos da
 * inicial. Não conhece notícia, rota nem banco: quem usa passa os textos e as ações.
 *
 * QUANDO NÃO USAR
 * Como aviso geral da página, ou dentro de um cartão. O estado é um momento da página, e
 * não uma caixa: não tem borda nem fundo.
 *
 * A mensagem fica numa região `status` (educada) em todas as variantes, inclusive a
 * indisponível: num site de cuidados paliativos o aviso não interrompe quem usa leitor de
 * tela (D6). As ações ficam fora da região. A borboleta é decorativa (BorboletaDaLiga).
 *
 * O EstadoVazio, ao lado, continua para quem já o usa (a vitrine e a feature exemplo).
 */
import type { ReactNode } from 'react'
import { BorboletaDaLiga } from '@/componentes/ui/BorboletaDaLiga'
import estilos from './EstadoDaLista.module.css'

export type VarianteComMensagem = 'vazio' | 'sem-resultado' | 'indisponivel'

type PropsDoCarregando = {
  variante: 'carregando'
  /** O que o leitor de tela ouve, ex.: "Carregando as notícias.". */
  aviso: string
  /** Os fantasmas do componente real, na grade real. */
  children: ReactNode
}

type PropsDaMensagem = {
  variante: VarianteComMensagem
  /** Título curto. */
  titulo: string
  /** A frase de apoio. */
  texto: string
  /** Os links ou botões do estado, ou nada. */
  acoes?: ReactNode
  /** 2 numa página com h1 e cartões h2; 3 dentro de uma seção com h2. */
  nivelDoTitulo?: 2 | 3
}

type PropsDoEstadoDaLista = PropsDoCarregando | PropsDaMensagem

const CLASSE_DA_VARIANTE: Record<VarianteComMensagem, string | undefined> = {
  vazio: estilos.vazio,
  'sem-resultado': estilos.semResultado,
  indisponivel: estilos.indisponivel,
}

export function EstadoDaLista(props: PropsDoEstadoDaLista) {
  if (props.variante === 'carregando') {
    return (
      <div>
        <p role="status" className={estilos.soParaLeitorDeTela}>
          {props.aviso}
        </p>
        <div aria-hidden="true">{props.children}</div>
      </div>
    )
  }

  const { variante, titulo, texto, acoes = null, nivelDoTitulo = 2 } = props
  const Titulo = nivelDoTitulo === 3 ? 'h3' : 'h2'

  return (
    <div className={`${estilos.estado} ${CLASSE_DA_VARIANTE[variante] ?? ''}`}>
      <span className={estilos.circulo} aria-hidden="true">
        <BorboletaDaLiga className={estilos.borboleta} />
      </span>
      <div role="status" className={estilos.mensagem}>
        <Titulo className={estilos.titulo}>{titulo}</Titulo>
        <p className={estilos.texto}>{texto}</p>
      </div>
      {acoes ? <div className={estilos.acoes}>{acoes}</div> : null}
    </div>
  )
}
