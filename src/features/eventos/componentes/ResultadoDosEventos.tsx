/*
 * O que a página mostra abaixo das abas depois que a leitura volta (change pagina-eventos,
 * D4 e D5): um cartão por evento, na ordem recebida, ou um dos três estados. Só desenha:
 * quem busca é o LeituraDosEventos, e as abas são do TopoDosEventos.
 */
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'
import type { EventoPublico, LadoDaAgenda } from '../tipos'
import { CartaoDoEvento } from './CartaoDoEvento'
import { EstadoDosEventos } from './EstadoDosEventos'
import estilos from './ResultadoDosEventos.module.css'

type PropsDoResultado = {
  resultado: ResultadoDeLeitura<EventoPublico>
  /** A aba do endereço. */
  lado: LadoDaAgenda
}

export function ResultadoDosEventos({ resultado, lado }: PropsDoResultado) {
  const eventos = resultado.situacao === 'disponivel' ? resultado.itens : []

  return (
    <div className={estilos.secao}>
      <div className={estilos.conteudo}>
        {eventos.length === 0 ? (
          <EstadoDosEventos situacao={resultado.situacao} lado={lado} />
        ) : (
          /* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit tira o papel da lista sem marcador */
          <ul role="list" className={estilos.lista}>
            {eventos.map((evento) => (
              <li key={evento.id}>
                <CartaoDoEvento evento={evento} lado={lado} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
