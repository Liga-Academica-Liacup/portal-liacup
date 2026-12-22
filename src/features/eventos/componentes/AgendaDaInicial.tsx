/*
 * O bloco "Próximos eventos" da inicial, com a R2 ligada (change
 * inicio-com-agenda-e-noticias, D3): o texto e "Ver agenda completa" à esquerda e, à
 * direita, uma linha por evento, na ordem recebida, ou o painel de um estado.
 * Sem evento futuro, os últimos (D3b): outro título, a frase de sempre acima das linhas, e
 * "Ver agenda completa" na aba dos anteriores. Sem evento nenhum, esse link sai: levaria a uma página vazia (D5b).
 *
 * Só desenha: quem lê os eventos e decide se o bloco existe é a rota (D1). Não há
 * carregando, porque a inicial chega pronta do servidor.
 */
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import { enderecoDoLado } from '../regras'
import type { EventosDaInicial } from '../tipos'
import estilos from './AgendaDaInicial.module.css'
import { EstadoDaAgenda } from './EstadoDaAgenda'
import { FraseSemProximos } from './FraseSemProximos'
import { LinhaDoEvento } from './LinhaDoEvento'

type PropsDaAgenda = {
  resultado: EventosDaInicial
}

const ID_DO_TITULO = 'titulo-da-agenda-da-inicial'

/* Com menos linhas que isto, a coluna dos eventos é mais baixa que o texto ao lado, e fica
   centrada na altura dele (gestor, 22/12/2026). */
const LINHAS_QUE_ENCHEM_A_COLUNA = 3

export function AgendaDaInicial({ resultado }: PropsDaAgenda) {
  const { sobretitulo, titulo, tituloSemProximos, apoio, verAgenda } =
    CONTEUDO_DOS_EVENTOS.blocoDaInicial
  const { lado, nenhumEvento } = resultado
  const eventos = resultado.situacao === 'disponivel' ? resultado.itens : []
  const coluna =
    eventos.length < LINHAS_QUE_ENCHEM_A_COLUNA
      ? `${estilos.eventos} ${estilos.centrada}`
      : estilos.eventos

  const lista = (
    /* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit tira o papel da lista sem marcador */
    <ul role="list" className={coluna}>
      {eventos.map((evento) => (
        <li key={evento.id}>
          <LinhaDoEvento evento={evento} lado={lado} />
        </li>
      ))}
    </ul>
  )

  return (
    <section className={estilos.secao} aria-labelledby={ID_DO_TITULO}>
      <div
        className={eventos.length === 0 ? `${estilos.grade} ${estilos.emEstado}` : estilos.grade}
      >
        <div>
          <p className={estilos.sobretitulo}>{sobretitulo}</p>
          <h2 id={ID_DO_TITULO} className={estilos.titulo}>
            {lado === 'proximos' ? titulo : tituloSemProximos}
          </h2>
          <p className={estilos.apoio}>{apoio}</p>
          {nenhumEvento ? null : (
            <Link href={enderecoDoLado(lado)} className={aparenciaDeBotao('contorno')}>
              {verAgenda}
            </Link>
          )}
        </div>
        {eventos.length === 0 ? (
          <div className={coluna}>
            <EstadoDaAgenda situacao={resultado.situacao} />
          </div>
        ) : lado === 'anteriores' ? (
          <div className={`${estilos.semProximos} ${estilos.centrada}`}>
            <FraseSemProximos />
            {lista}
          </div>
        ) : (
          lista
        )}
      </div>
    </section>
  )
}
