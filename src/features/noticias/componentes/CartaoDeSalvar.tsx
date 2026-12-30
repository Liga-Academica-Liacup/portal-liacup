/*
 * O cartão ao lado dos campos (change painel-de-noticias, D7): o que a tela faz, o que acontece com a
 * notícia ao salvar, o aviso de quando não salvou, "Salvar" e "Cancelar".
 *
 * NO CONFLITO, o link abre a versão salva pela outra pessoa. É um <a> comum, que recarrega a página: com
 * o <Link>, o endereço seria o mesmo e o formulário continuaria com o texto antigo.
 */
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Aviso } from '@/componentes/ui/Aviso'
import { Botao } from '@/componentes/ui/Botao'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { enderecoDaNoticia, enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { AVISOS_DO_FORMULARIO, EXPLICACAO_DA_SITUACAO, TEXTOS_DO_FORMULARIO } from '../conteudo'
import type { AvisoDoFormulario, SituacaoDaNoticia } from '../tipos'
import estilos from './FormularioDaNoticia.module.css'

type PropsDoCartao = {
  aviso: AvisoDoFormulario | null
  salvando: boolean
  /** A notícia que se edita. Sem ela, é uma nova. Sem a situação lida, o cartão não diz nenhuma. */
  noticia: { readonly id: string; readonly situacao: SituacaoDaNoticia | null } | undefined
}

export function CartaoDeSalvar({ aviso, salvando, noticia }: PropsDoCartao) {
  const lado = useLadoDoPainel()
  const { criando, editando, salvar, cancelar, abrirVersaoSalva } = TEXTOS_DO_FORMULARIO
  const textoDaEspera = TEXTOS_DO_FORMULARIO.salvando
  const situacao = noticia ? noticia.situacao : 'rascunho'

  return (
    <div className={estilos.lateral}>
      <h2 className={estilos.tituloDoCartao}>{noticia ? editando : criando}</h2>
      {situacao ? <p className={estilos.explicacao}>{EXPLICACAO_DA_SITUACAO[situacao]}</p> : null}
      {aviso ? (
        <Aviso>
          {AVISOS_DO_FORMULARIO[aviso]}
          {aviso === 'conflito' && noticia ? (
            <a href={enderecoDaNoticia(lado, noticia.id)}>{abrirVersaoSalva}</a>
          ) : null}
        </Aviso>
      ) : null}
      <Botao type="submit" aria-disabled={salvando ? true : undefined}>
        {salvando ? textoDaEspera : salvar}
      </Botao>
      <Link
        href={enderecosDoPainel(lado).noticias}
        prefetch={false}
        className={aparenciaDeBotao('secundario')}
      >
        {cancelar}
      </Link>
      {/* Quem envia pela tecla Enter está no campo, e não ouviria o botão mudar. */}
      <span role="status" className={estilos.soParaLeitorDeTela}>
        {salvando ? textoDaEspera : null}
      </span>
    </div>
  )
}
