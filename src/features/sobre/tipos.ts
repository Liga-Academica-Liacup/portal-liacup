/*
 * Os tipos do conteúdo da página Sobre.
 *
 * O conteúdo mora em `conteudo.ts`, separado da composição, para que trocar um
 * parágrafo não mexa em nenhum componente. Os docentes orientadores, que o
 * Sobre também mostra, são dado da Equipe e moram em src/features/equipe (Q5
 * (a) da change pagina-sobre-e-equipe): quem junta os dois é a rota.
 */
import type { TextoDoTituloDeSecao } from '@/componentes/padroes/TituloDeSecao'

/** Um item de "O que a Liga se propõe a fazer": o nome da seção do documento e os parágrafos dela. */
export type ItemDosObjetivos = {
  readonly nome: string
  readonly paragrafos: readonly string[]
}

/** A faixa do topo: sobretítulo, título principal e a frase abaixo dele. */
export type TextoDaFaixaDoSobre = {
  /** "Sobre a LIACUP", rótulo de interface (REFERENCIA-VISUAL.md, seção 7). */
  readonly sobretitulo: string
  /** O título principal, seção 2.7. */
  readonly titulo: string
  /** A frase logo abaixo do título, seção 2.7. */
  readonly frase: string
}

export type ConteudoDoSobre = {
  /** A faixa do topo, como no protótipo (Q5 (a) da respostas-da-liga). */
  readonly faixa: TextoDaFaixaDoSobre
  readonly historia: {
    readonly secao: TextoDoTituloDeSecao
    /** A apresentação, seção 2.1, e depois a história, seção 2.2 (Q5 (a)). */
    readonly paragrafos: readonly string[]
  }
  readonly objetivos: {
    readonly secao: TextoDoTituloDeSecao
    /** As seções 2.3 a 2.6, na ordem do documento (Q3 (a)). */
    readonly itens: readonly ItemDosObjetivos[]
  }
  /** O título do bloco dos docentes no Sobre (Q4 (a)). */
  readonly secaoDosDocentes: TextoDoTituloDeSecao
}
