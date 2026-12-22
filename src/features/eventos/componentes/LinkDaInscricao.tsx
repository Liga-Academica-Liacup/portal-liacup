/*
 * O link de inscrição de um evento, num lugar só para o cartão de /eventos e para a linha da
 * inicial (change inicio-com-agenda-e-noticias, D3): o título, "(abre em nova aba)" só para
 * o leitor de tela, e o ícone decorativo. Abre em outra aba, sem dar à página aberta acesso
 * à de origem (noopener) nem o endereço dela (noreferrer), LB-19.
 *
 * As cores, os estados e a camada que estende o link ficam no CSS de quem usa, pelas classes
 * que ele passa: o fundo de cada um é outro, e os pares de contraste também.
 */
import { Icone } from '@/componentes/ui/Icone'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'

type PropsDoLinkDaInscricao = {
  titulo: string
  endereco: string
  classes: {
    link: string | undefined
    icone: string | undefined
    soParaLeitorDeTela: string | undefined
  }
}

export function LinkDaInscricao({ titulo, endereco, classes }: PropsDoLinkDaInscricao) {
  return (
    <a className={classes.link} href={endereco} target="_blank" rel="noopener noreferrer">
      <span>
        {/* O espaço fica fora do trecho escondido: dentro dele, o cálculo do nome acessível o
            descarta, e o nome sairia colado. */}
        {`${titulo} `}
        <span className={classes.soParaLeitorDeTela}>{CONTEUDO_DOS_EVENTOS.abreEmNovaAba}</span>
      </span>
      <span className={classes.icone}>
        <Icone nome="externo" />
      </span>
    </a>
  )
}
