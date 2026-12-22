/*
 * Os três estados de /eventos sem cartão (change pagina-eventos, D5), pelo padrão único
 * EstadoDaLista:
 *
 *   nenhum próximo   a frase da agenda e o Instagram
 *   nenhum anterior  a frase e "Ver os próximos eventos"
 *   indisponível     a frase, "Tentar de novo" para a mesma aba, e o Instagram
 *
 * Os textos são os do conteudo.ts; nada do banco aparece. O Instagram é só um link, em nova
 * aba: nenhum pedido externo.
 */
import Link from 'next/link'
import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { LinkDoInstagram } from '@/componentes/padroes/LinkDoInstagram'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import { enderecoDoLado } from '../regras'
import type { EventoPublico, LadoDaAgenda } from '../tipos'

type PropsDoEstado = {
  situacao: ResultadoDeLeitura<EventoPublico>['situacao']
  /** A aba do endereço, para o "Tentar de novo" voltar ao mesmo lugar. */
  lado: LadoDaAgenda
}

const { estadosDaLista } = CONTEUDO_DOS_EVENTOS
const { acoes } = estadosDaLista

export function EstadoDosEventos({ situacao, lado }: PropsDoEstado) {
  if (situacao === 'indisponivel') {
    return (
      <EstadoDaLista
        variante="indisponivel"
        {...estadosDaLista.indisponivel}
        acoes={
          <>
            {/* Um <a> comum, e não o Link do Next: recarrega a página inteira, com ou sem
                JavaScript, e pede ao banco de novo. */}
            <a href={enderecoDoLado(lado)} className={aparenciaDeBotao('primario')}>
              {acoes.tentarDeNovo}
            </a>
            <LinkDoInstagram variante="secundario">{acoes.instagram}</LinkDoInstagram>
          </>
        }
      />
    )
  }

  if (lado === 'anteriores') {
    return (
      <EstadoDaLista
        variante="sem-resultado"
        {...estadosDaLista.semAnteriores}
        acoes={
          <Link href={enderecoDoLado('proximos')} className={aparenciaDeBotao('secundario')}>
            {acoes.verProximos}
          </Link>
        }
      />
    )
  }

  return (
    <EstadoDaLista
      variante="vazio"
      {...estadosDaLista.semProximos}
      acoes={<LinkDoInstagram variante="primario">{acoes.instagram}</LinkDoInstagram>}
    />
  )
}
