/*
 * "Diretoria": os seis cargos da seção 4.3 do documento, na grade do
 * protótipo (quatro colunas no desktop, duas no celular).
 *
 * Cada cartão tem o cargo em <h3>, logo abaixo o nome completo de quem o
 * ocupa e, depois, a linha do cargo (Q6 (a) do Gabriel, 07/12/2026). O
 * Christian ocupa dois cargos e aparece nos dois. Sem curso nem semestre, e
 * sem círculo de foto, borboleta ou imagem: a liga ainda não mandou as fotos.
 * Os círculos voltam com as fotos, numa change própria.
 *
 * Carregando, erro e vazio: o vazio é impossível hoje, porque o dado é
 * estático e o teste de unidade do conteúdo exige os seis cargos. Os três
 * estados chegam na R3, com o banco (design.md da change, D8).
 */
import type { CargoDaDiretoria } from '../tipos'
import estilos from './CartoesDaDiretoria.module.css'
import { TituloDoBloco } from './TituloDoBloco'

type PropsDosCartoesDaDiretoria = {
  titulo: string
  cargos: readonly CargoDaDiretoria[]
}

export function CartoesDaDiretoria({ titulo, cargos }: PropsDosCartoesDaDiretoria) {
  if (cargos.length === 0) return null

  return (
    <section className={estilos.secao} aria-labelledby="titulo-da-diretoria">
      <div className={estilos.conteudo}>
        <TituloDoBloco id="titulo-da-diretoria">{titulo}</TituloDoBloco>
        {/* Papel de lista explícito: o Safari tira o papel de toda lista sem marcador
            (design.md da change pagina-sobre-e-equipe, D7). */}
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit, ver acima */}
        <ul role="list" className={estilos.grade}>
          {cargos.map((item) => (
            <li key={item.cargo} className={estilos.cartao}>
              <h3 className={estilos.cargo}>{item.cargo}</h3>
              <p className={estilos.ocupante}>{item.ocupante}</p>
              <p className={estilos.linha}>{item.linha}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
