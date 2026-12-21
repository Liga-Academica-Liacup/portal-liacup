/*
 * O topo da página de Notícias, como no protótipo: o sobretítulo "Notícias", o único título
 * de nível 1 e a abertura. O filtro, que no protótipo fica logo abaixo, mora no
 * ResultadoDasNoticias, porque só aparece quando o banco responde (design.md, D7).
 *
 * Os tokens do título são os do h1 da Equipe e de Projetos, que o protótipo escreve igual.
 * Uma feature não importa de outra, então a forma se repete aqui (PADROES-DE-CODIGO.md, 1).
 */
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import estilos from './TopoDasNoticias.module.css'

export function TopoDasNoticias() {
  const { sobretitulo, titulo, abertura } = CONTEUDO_DAS_NOTICIAS

  return (
    <section className={estilos.topo} aria-labelledby="titulo-da-pagina">
      <div className={estilos.conteudo}>
        <p className={estilos.sobretitulo}>{sobretitulo}</p>
        <h1 id="titulo-da-pagina" className={estilos.titulo}>
          {titulo}
        </h1>
        <p className={estilos.abertura}>{abertura}</p>
      </div>
    </section>
  )
}
