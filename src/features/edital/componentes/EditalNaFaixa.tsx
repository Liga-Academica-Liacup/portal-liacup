/*
 * O edital na faixa da página do processo seletivo, embaixo do aviso das inscrições (change edital-como-arquivo, D7).
 *
 * SEM EDITAL, NADA: nem um elemento vazio, e a página é a de antes. Não saber se há um é outra coisa, e a tela diz isso.
 * Carregando não tem desenho: a página espera a resposta, por no máximo 1,5 segundo, e chega inteira.
 */
import { TEXTOS_NO_SITE } from '../conteudo'
import { enderecoDoEditalNoSite } from '../enderecos'
import type { EditalDoSite } from '../tipos'
import { DownloadDoEdital } from './DownloadDoEdital'
import estilos from './EditalNaFaixa.module.css'

export function EditalNaFaixa({ leitura }: { leitura: EditalDoSite }) {
  if (leitura.situacao === 'sem-edital') return null
  return (
    <div className={estilos.lugar}>
      {leitura.situacao === 'com-edital' ? (
        <DownloadDoEdital
          edital={leitura.edital}
          endereco={enderecoDoEditalNoSite(leitura.edital.arquivo)}
        />
      ) : (
        <p className={estilos.indisponivel}>{TEXTOS_NO_SITE.indisponivel}</p>
      )}
    </div>
  )
}
