/** Os dados de um edital, no site ou à espera. */
export type Edital = {
  /** Como `02/2026`. */
  readonly numero: string
  /** O nome sorteado do arquivo, que entra no endereço dele. */
  readonly arquivo: string
  /** Em bytes. Para mostrar, `pesoParaMostrar`. */
  readonly tamanho: number
}

/**
 * O que a página do site sabe. `sem-edital` é resposta do banco, ou o painel desligado; `indisponivel` é não saber, e a
 * página diz isso, em vez de dizer que não há.
 */
export type EditalDoSite =
  | { readonly situacao: 'com-edital'; readonly edital: Edital }
  | { readonly situacao: 'sem-edital' }
  | { readonly situacao: 'indisponivel' }

/** O que a tela do painel e as confirmações leem. `versao` vai no campo escondido de cada formulário. */
export type EditalNoPainel = {
  readonly noSite: Edital | null
  readonly aEspera: Edital | null
  readonly versao: string
}

export type LeituraDoPainel =
  ({ readonly situacao: 'disponivel' } & EditalNoPainel) | { readonly situacao: 'indisponivel' }

/** Com as inscrições abertas, a linha do edital não diz "para consulta", e o botão fica ao lado do de inscrição. */
export type MomentoDoEdital = 'para-consulta' | 'inscricoes-abertas'

/**
 * Como estão as inscrições, para a confirmação de publicar. Vem da rota, que as lê em processo-seletivo: uma feature não
 * importa da outra (change estado-das-inscricoes, D7). As datas são como `2026-08-14`.
 */
export type InscricoesAgora =
  | { readonly estado: 'fechado' | 'indisponivel' }
  | { readonly estado: 'marcado'; readonly datas: { readonly inicio: string } }
  | { readonly estado: 'aberto' | 'encerrado'; readonly datas: { readonly fim: string } }

/** O arquivo, para as duas portas. `numero` é o do banco, e dele sai o nome do anexo. */
export type LeituraDoArquivo =
  | { readonly situacao: 'aberto'; readonly bytes: Blob; readonly numero: string }
  | { readonly situacao: 'nao-encontrado' }
  | { readonly situacao: 'indisponivel' }

/**
 * O estado do formulário de enviar, para `useActionState`. O arquivo escolhido nunca volta: nenhum navegador deixa a página
 * preencher esse campo.
 */
export type EstadoDoEnvio = {
  /** O que foi digitado. */
  readonly numero: string
  /** A versão que a pessoa viu, para o campo escondido. É a do estado, e não a que a página acabou de ler. */
  readonly versao: string
  readonly erros: { readonly numero: string | null; readonly arquivo: string | null }
  /**
   * `invalida`: há erro nos campos, e nada foi guardado. `recusada`: nada foi guardado, com certeza.
   * `sem-confirmacao` só nasce no navegador, quando a resposta não chega: o servidor, nesse caso, leva à tela.
   * Os nomes são os de `AvisoDeNaoSalvou`, do quadro comum de salvar.
   */
  readonly aviso: 'invalida' | 'recusada' | 'sem-confirmacao' | null
}
