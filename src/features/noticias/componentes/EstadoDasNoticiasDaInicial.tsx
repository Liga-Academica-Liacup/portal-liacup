/*
 * O que o bloco das notícias da inicial mostra no lugar dos cartões (change
 * inicio-com-agenda-e-noticias, D5b): o painel do EstadoDaLista. Os textos e os rótulos são
 * os de /noticias, do conteudo.ts, sem cópia.
 *
 *   vazio          sem botão: a ação é o @ da frase, que é o link do Instagram, para o botão
 *                  da agenda, logo acima, não se repetir (Gabriel, 22/12/2026 14:44)
 *   indisponivel   "Tentar de novo"
 */
import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { FraseComInstagram } from '@/componentes/padroes/FraseComInstagram'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import type { NoticiaPublica } from '../tipos'

type PropsDoEstado = {
  situacao: ResultadoDeLeitura<NoticiaPublica>['situacao']
}

const { vazio, indisponivel, acoes } = CONTEUDO_DAS_NOTICIAS.estadosDaLista

export function EstadoDasNoticiasDaInicial({ situacao }: PropsDoEstado) {
  if (situacao === 'indisponivel') {
    return (
      <EstadoDaLista
        variante="indisponivel"
        apresentacao="painel"
        nivelDoTitulo={3}
        {...indisponivel}
        acoes={
          /* Um <a> comum, e não o Link do Next: recarrega a inicial, com ou sem JavaScript. */
          /* eslint-disable-next-line @next/next/no-html-link-for-pages -- ver acima */
          <a href="/" className={aparenciaDeBotao('secundario')}>
            {acoes.tentarDeNovo}
          </a>
        }
      />
    )
  }

  return (
    <EstadoDaLista
      variante="vazio"
      apresentacao="painel"
      nivelDoTitulo={3}
      titulo={vazio.titulo}
      texto={<FraseComInstagram texto={vazio.texto} fundo="claro" />}
    />
  )
}
