/*
 * "Diretoria": um cartão por pessoa, na grade do protótipo (quatro colunas
 * no desktop, duas no celular).
 *
 * Cada cartão tem o nome completo em <h3> e, embaixo, uma linha de cargo e uma
 * descrição (seção 4.3 do documento). Quem ocupa dois cargos tem os dois na
 * mesma linha, e as duas descrições numa só: a junção é do `regras.ts`
 * (Gabriel, 12 e 18/12/2026). Sem curso nem semestre, e sem círculo de foto,
 * borboleta ou imagem: a liga ainda não mandou as fotos. Os círculos voltam com
 * as fotos, numa change própria.
 *
 * Carregando, erro e vazio: o vazio é impossível hoje, porque o dado é
 * estático e o teste de unidade do conteúdo exige os seis cargos. Os três
 * estados chegam na R3, com o banco (design.md da change, D8).
 */
import { pessoasDaDiretoria } from '../regras'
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
          {pessoasDaDiretoria(cargos).map((pessoa) => (
            <li key={pessoa.nome} className={estilos.cartao}>
              <h3 className={estilos.nome}>{pessoa.nome}</h3>
              <p className={estilos.cargo}>{pessoa.cargo}</p>
              <p className={estilos.descricao}>{pessoa.descricao}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
