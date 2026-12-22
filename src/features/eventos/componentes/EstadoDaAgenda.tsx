/*
 * O que a agenda da inicial mostra no lugar das linhas (change inicio-com-agenda-e-noticias,
 * D5; Q3 (a)): uma frase calma, sem borboleta nem botão, porque a inicial tem outros blocos.
 * O título e o link do bloco continuam no lugar.
 *
 * As frases são as de /eventos, do conteudo.ts, com título e apoio juntos, sem cópia. O @ da
 * frase sem eventos é o link do Instagram, e o anel de foco envolve
 * também a pontuação colada nele. A região é a `status` do EstadoDaLista, o padrão
 * do site para uma lista sem itens. Acima dos últimos eventos (D3b), a mesma frase é texto
 * corrido, porque ali há lista: sem o papel de estado.
 */
import { CONTATO_DA_LIGA } from '@/componentes/padroes/contato-da-liga'
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import type { EventoPublico } from '../tipos'
import estilos from './EstadoDaAgenda.module.css'

type PropsDoEstado = {
  situacao: ResultadoDeLeitura<EventoPublico>['situacao']
  /** No lugar da lista, ou acima dela. Padrão: no lugar. */
  posicao?: 'no lugar da lista' | 'acima da lista'
}

const { blocoDaInicial, estadosDaLista } = CONTEUDO_DOS_EVENTOS
const { valor, endereco } = CONTATO_DA_LIGA.instagram

export function EstadoDaAgenda({ situacao, posicao = 'no lugar da lista' }: PropsDoEstado) {
  if (situacao === 'indisponivel') {
    const { titulo, texto } = estadosDaLista.indisponivel
    return <p role="status" className={estilos.frase}>{`${titulo} ${texto}`}</p>
  }

  const { titulo, texto } = estadosDaLista.semProximos
  const [antes, depois = ''] = `${titulo} ${texto}`.split(valor)
  /* O que vem colado no link, até o primeiro espaço ou o fim: aqui, o ponto final. */
  const [pontuacao = ''] = depois.split(' ', 1)

  return (
    <p role={posicao === 'no lugar da lista' ? 'status' : undefined} className={estilos.frase}>
      {antes}
      <span className={estilos.trecho}>
        <a
          className={estilos.link}
          href={endereco}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={blocoDaInicial.nomeDoLinkDoInstagram}
        >
          {valor}
        </a>
        {pontuacao}
      </span>
      {depois.slice(pontuacao.length)}
    </p>
  )
}
