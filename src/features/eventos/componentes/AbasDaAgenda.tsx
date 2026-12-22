/*
 * As abas da agenda, "Próximos" e "Anteriores" (change pagina-eventos, D2).
 *
 * Dois LINKS, e não os botões de rádio do protótipo: cada aba tem endereço próprio
 * (`/eventos` e `/eventos?lista=anteriores`), que funciona sem script e pode ser
 * compartilhado. A aparência é a do controle segmentado do protótipo (.seg). A escolhida é
 * anunciada como a página atual (`aria-current="page"`) e sublinhada, para não depender só
 * da cor (ADR-0006). Enquanto a página nova não chega, a opção tocada mostra o sinal de
 * espera (D6).
 */
import Link from 'next/link'
import { SinalDeEspera } from '@/componentes/padroes/SinalDeEspera'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import { enderecoDoLado } from '../regras'
import { LADOS_DA_AGENDA, type LadoDaAgenda } from '../tipos'
import estilos from './AbasDaAgenda.module.css'

type PropsDasAbas = {
  /** A aba do endereço. */
  escolhida: LadoDaAgenda
}

export function AbasDaAgenda({ escolhida }: PropsDasAbas) {
  return (
    <nav aria-label={CONTEUDO_DOS_EVENTOS.abas.rotulo} className={estilos.abas}>
      {/* Papel de lista explícito: o Safari tira o papel de toda lista sem marcador
          (design.md da pagina-sobre-e-equipe, D7). */}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit, ver acima */}
      <ul role="list" className={estilos.opcoes}>
        {LADOS_DA_AGENDA.map((lado) => (
          <li key={lado} className={estilos.item}>
            <Link
              href={enderecoDoLado(lado)}
              className={estilos.opcao}
              aria-current={lado === escolhida ? 'page' : undefined}
            >
              <SinalDeEspera>{CONTEUDO_DOS_EVENTOS.abas[lado]}</SinalDeEspera>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
