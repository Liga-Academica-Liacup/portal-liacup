/*
 * Os tipos do conteúdo da página Equipe, e dos docentes que a página Sobre
 * também mostra.
 *
 * O conteúdo mora em `conteudo.ts`, separado da composição, para que trocar um
 * nome ou uma linha não mexa em nenhum componente. Na R3, nomes e fotos da
 * diretoria viram dado do banco, e o `dados.ts` desta pasta passa a ler com
 * estes mesmos tipos.
 */

/**
 * Um cargo da diretoria: o nome do cargo, quem o ocupa e a linha que o resume
 * (seção 4.3). A mesma pessoa pode ocupar dois cargos.
 */
export type CargoDaDiretoria = {
  readonly cargo: string
  /** O nome completo de quem ocupa o cargo, da lista "Quem ocupa cada cargo". */
  readonly ocupante: string
  readonly linha: string
}

/** Um docente orientador: o nome com o tratamento, o cargo e a formação (seção 4.1). */
export type Docente = {
  readonly nome: string
  readonly cargo: string
  readonly formacao: string
}

/**
 * Uma pessoa da diretoria: um cartão da página, com uma linha de cargo e uma
 * descrição, mesmo para quem ocupa mais de um cargo. Sai dos cargos do
 * conteúdo, por `pessoasDaDiretoria`, e não se escreve à mão.
 */
export type PessoaDaDiretoria = {
  readonly nome: string
  /** O cargo, ou os cargos ligados por " e ". */
  readonly cargo: string
  /** A linha do cargo, ou as linhas ligadas por ". ". */
  readonly descricao: string
}

export type ConteudoDaEquipe = {
  /** O sobretítulo e o título principal da faixa, rótulos de interface (Q2 (b)). */
  readonly faixa: {
    readonly sobretitulo: string
    readonly titulo: string
  }
  /** Os títulos dos blocos, rótulos de interface (Q4 (a)). */
  readonly titulos: {
    readonly diretoria: string
    readonly docentes: string
  }
  /** Os seis cargos da seção 4.3, na ordem do documento. */
  readonly cargos: readonly CargoDaDiretoria[]
  /** As duas docentes da seção 4.1, na ordem do documento. */
  readonly docentes: readonly Docente[]
}
