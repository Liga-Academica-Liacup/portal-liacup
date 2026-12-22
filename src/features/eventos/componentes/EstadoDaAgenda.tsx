/*
 * O que a agenda da inicial mostra no lugar das linhas (change inicio-com-agenda-e-noticias,
 * D5b): o painel do EstadoDaLista, no tamanho de uma linha, com uma ação só. Os textos e os
 * rótulos são os de /eventos, do conteudo.ts; o @ da frase é texto, porque a ação já leva ao
 * Instagram.
 */
import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { LinkDoInstagram } from '@/componentes/padroes/LinkDoInstagram'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import type { EventoPublico } from '../tipos'

type PropsDoEstado = {
  situacao: ResultadoDeLeitura<EventoPublico>['situacao']
}

const { semProximos, indisponivel, acoes } = CONTEUDO_DOS_EVENTOS.estadosDaLista

export function EstadoDaAgenda({ situacao }: PropsDoEstado) {
  if (situacao === 'indisponivel') {
    return (
      <EstadoDaLista
        variante="indisponivel"
        apresentacao="painel-no-escuro"
        nivelDoTitulo={3}
        {...indisponivel}
        acoes={
          /* Um <a> comum, e não o Link do Next: recarrega a inicial, com ou sem JavaScript. */
          /* eslint-disable-next-line @next/next/no-html-link-for-pages -- ver acima */
          <a href="/" className={aparenciaDeBotao('contorno')}>
            {acoes.tentarDeNovo}
          </a>
        }
      />
    )
  }

  return (
    <EstadoDaLista
      variante="vazio"
      apresentacao="painel-no-escuro"
      nivelDoTitulo={3}
      {...semProximos}
      acoes={<LinkDoInstagram variante="contorno">{acoes.instagram}</LinkDoInstagram>}
    />
  )
}
