/*
 * A frase da agenda acima dos últimos eventos, na inicial (change
 * inicio-com-agenda-e-noticias, D3b e D5b): a de /eventos, do conteudo.ts, com título e apoio
 * juntos, sem cópia, na largura dos cartões. É texto corrido, sem papel de estado, porque ali
 * há lista. O @ é o link do Instagram, e o anel de foco envolve também a pontuação colada nele.
 */
import { CONTATO_DA_LIGA } from '@/componentes/padroes/contato-da-liga'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import estilos from './FraseSemProximos.module.css'

const { blocoDaInicial, estadosDaLista } = CONTEUDO_DOS_EVENTOS
const { valor, endereco } = CONTATO_DA_LIGA.instagram

export function FraseSemProximos() {
  const { titulo, texto } = estadosDaLista.semProximos
  const [antes, depois = ''] = `${titulo} ${texto}`.split(valor)
  /* O que vem colado no link, até o primeiro espaço ou o fim: aqui, o ponto final. */
  const [pontuacao = ''] = depois.split(' ', 1)

  return (
    <p className={estilos.frase}>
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
