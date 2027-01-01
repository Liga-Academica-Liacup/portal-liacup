/*
 * O edital na faixa da página do processo seletivo, embaixo do aviso das inscrições (change edital-como-arquivo, D7) ou, com
 * elas abertas, ao lado de "Fazer inscrição" (change estado-das-inscricoes, D6). Ali, o lugar dos botões é o de quem os põe
 * lado a lado: estas caixas deixam de contar para o desenho, e o botão e a linha entram direto na fila dele.
 *
 * SEM EDITAL, NADA: nem um elemento vazio, e a página é a de antes. Não saber se há um é outra coisa, e a tela diz isso.
 * Carregando não tem desenho: a página espera a resposta, por no máximo 1,5 segundo, e chega inteira.
 */
import { TEXTOS_NO_SITE } from '../conteudo'
import { enderecoDoEditalNoSite } from '../enderecos'
import type { EditalDoSite, MomentoDoEdital } from '../tipos'
import { DownloadDoEdital } from './DownloadDoEdital'
import estilos from './EditalNaFaixa.module.css'

type PropsDoEdital = {
  leitura: EditalDoSite
  /** Padrão: `para-consulta`. */
  momento?: MomentoDoEdital
}

export function EditalNaFaixa({ leitura, momento = 'para-consulta' }: PropsDoEdital) {
  if (leitura.situacao === 'sem-edital') return null
  return (
    <div className={momento === 'para-consulta' ? estilos.lugar : estilos.naFila}>
      {leitura.situacao === 'com-edital' ? (
        <DownloadDoEdital
          edital={leitura.edital}
          endereco={enderecoDoEditalNoSite(leitura.edital.arquivo)}
          momento={momento}
        />
      ) : (
        <p className={estilos.indisponivel}>{TEXTOS_NO_SITE.indisponivel}</p>
      )}
    </div>
  )
}
