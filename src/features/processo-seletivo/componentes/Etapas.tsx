/*
 * "Como funciona": a linha do tempo do protótipo, com as cinco etapas da
 * seleção (conteudo-institucional.md, seção 5.5). Com um cronograma à vista, três
 * delas trazem a data antes do nome, na mesma linha, como no protótipo (change
 * estado-das-inscricoes, D6). Quem decide é etapasDaPagina.
 *
 * Cada etapa mostra o nome, com a letra dos títulos, e abaixo o caráter dela.
 * O " · " do documento vira essa quebra de linha (design.md da change, D4). É
 * uma lista numerada, porque a ordem importa; as bolinhas da linha do tempo
 * são decorativas e não são anunciadas. O " · " depois da data tem letra própria,
 * porque a fonte dos títulos não tem esse sinal (ver TituloDoPainel.tsx).
 *
 * Carregando, erro e vazio: as etapas são fixas, e o teste de unidade do
 * conteúdo exige as cinco. Com o banco fora, só as datas não aparecem.
 */
import { TituloDeSecao, type TextoDoTituloDeSecao } from '@/componentes/padroes/TituloDeSecao'
import type { EtapaNaTela } from '../tipos'
import estilos from './Etapas.module.css'

type PropsDasEtapas = {
  titulo: TextoDoTituloDeSecao
  etapas: readonly EtapaNaTela[]
}

export function Etapas({ titulo, etapas }: PropsDasEtapas) {
  if (etapas.length === 0) return null

  return (
    <section aria-labelledby="titulo-das-etapas">
      <TituloDeSecao titulo={titulo} id="titulo-das-etapas" />
      {/* Papel de lista explícito: o Safari tira o papel de toda lista sem marcador,
          e o VoiceOver deixa de dizer quantos itens há (design.md da change
          pagina-sobre-e-equipe, D7). */}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit, ver acima */}
      <ol role="list" className={estilos.linhaDoTempo}>
        {etapas.map((etapa) => (
          <li key={etapa.nome} className={estilos.etapa}>
            <p className={estilos.nome}>
              {etapa.data ? (
                <>
                  {etapa.data} <span className={estilos.ponto}>·</span>{' '}
                </>
              ) : null}
              {etapa.nome}
            </p>
            <p className={estilos.carater}>{etapa.carater}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
