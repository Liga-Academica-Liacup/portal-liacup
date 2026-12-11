/*
 * "Como a Liga começou": a apresentação da seção 2.1 e a história da seção
 * 2.2 do documento, um parágrafo cada, nessa ordem (Q5 (a) do Gabriel,
 * 07/12/2026), ao lado do quadro da foto no desktop e acima dele no celular,
 * como no protótipo.
 *
 * Sem o cartão tracejado "Pendente" do protótipo: o texto chegou, e vai em
 * parágrafos. O quadro fica sem foto, com a borboleta da liga, como o hero da
 * inicial (REFERENCIA-VISUAL.md, seção 7), e é decorativo.
 *
 * Carregando, erro e vazio: o vazio é impossível hoje, porque o dado é
 * estático e o teste de unidade do conteúdo exige os dois parágrafos. Se um
 * dia chegar sem parágrafo, o bloco inteiro some, título e quadro incluídos,
 * como os outros blocos (PADROES-DE-CODIGO.md, 2.6). Os três estados chegam na
 * R3, com o banco.
 */
import { QuadroSemFoto } from '@/componentes/padroes/QuadroSemFoto'
import { TituloDeSecao, type TextoDoTituloDeSecao } from '@/componentes/padroes/TituloDeSecao'
import estilos from './HistoriaDaLiga.module.css'

type PropsDaHistoriaDaLiga = {
  titulo: TextoDoTituloDeSecao
  paragrafos: readonly string[]
}

export function HistoriaDaLiga({ titulo, paragrafos }: PropsDaHistoriaDaLiga) {
  if (paragrafos.length === 0) return null

  return (
    <section className={estilos.secao} aria-labelledby="titulo-da-historia">
      <div className={estilos.grade}>
        <div>
          <TituloDeSecao
            titulo={titulo}
            id="titulo-da-historia"
            tamanho="grande"
            espacoAbaixo="curto"
          />
          {paragrafos.map((paragrafo) => (
            <p key={paragrafo} className={estilos.texto}>
              {paragrafo}
            </p>
          ))}
        </div>
        <QuadroSemFoto className={estilos.quadro} />
      </div>
    </section>
  )
}
