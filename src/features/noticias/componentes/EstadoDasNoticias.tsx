/*
 * Os três estados de /noticias que têm mensagem (change pagina-noticias, D7; rodada 5, nota
 * de design D2 a D6), pelo padrão único EstadoDaLista:
 *
 *   vazio          nenhuma notícia publicada: a frase e o Instagram
 *   sem-resultado  nenhuma na categoria escolhida: a frase e "Ver todas as notícias"
 *   indisponivel   o banco não respondeu: a frase da Q4 e "Tentar de novo", que é um link
 *                  comum para o mesmo endereço (recarrega, e funciona sem JavaScript), e o
 *                  Instagram
 *
 * Os textos e os rótulos são os do conteudo.ts. O Instagram é só um link, em nova aba:
 * nenhum pedido externo.
 */
import Link from 'next/link'
import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { LinkDoInstagram } from '@/componentes/padroes/LinkDoInstagram'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import { enderecoDaCategoria } from '../regras'
import type { CategoriaDaNoticia } from '../tipos'

type PropsDoEstado =
  | { variante: 'vazio' }
  | { variante: 'sem-resultado' }
  | {
      variante: 'indisponivel'
      /** A categoria do endereço, para o "Tentar de novo" voltar ao mesmo lugar. */
      categoria: CategoriaDaNoticia | undefined
    }

const { estadosDaLista } = CONTEUDO_DAS_NOTICIAS
const { acoes } = estadosDaLista

export function EstadoDasNoticias(props: PropsDoEstado) {
  if (props.variante === 'vazio') {
    return (
      <EstadoDaLista
        variante="vazio"
        {...estadosDaLista.vazio}
        acoes={<LinkDoInstagram variante="primario">{acoes.instagram}</LinkDoInstagram>}
      />
    )
  }

  if (props.variante === 'sem-resultado') {
    return (
      <EstadoDaLista
        variante="sem-resultado"
        {...estadosDaLista.semResultado}
        acoes={
          <Link href={enderecoDaCategoria(undefined)} className={aparenciaDeBotao('secundario')}>
            {acoes.verTodas}
          </Link>
        }
      />
    )
  }

  return (
    <EstadoDaLista
      variante="indisponivel"
      {...estadosDaLista.indisponivel}
      acoes={
        <>
          {/* Um <a> comum, e não o Link do Next: recarrega a página inteira, com ou sem
              JavaScript, e pede ao banco de novo. */}
          <a href={enderecoDaCategoria(props.categoria)} className={aparenciaDeBotao('primario')}>
            {acoes.tentarDeNovo}
          </a>
          <LinkDoInstagram variante="secundario">{acoes.instagram}</LinkDoInstagram>
        </>
      }
    />
  )
}
