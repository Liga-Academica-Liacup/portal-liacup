/*
 * O cartão ao lado dos campos (changes painel-de-noticias, D7, e publicar-noticias, D4 e D6): o que a tela
 * faz, o que acontece com a notícia ao salvar, o aviso de quando não salvou, os botões e "Cancelar".
 *
 * NO COMPUTADOR, ele fica no alto da direita, à vista ao abrir. No HTML, vem depois da foto, e a ordem do
 * teclado e a do celular são a mesma: campos, foto, salvar (Emenda 1 da imagem-das-noticias).
 *
 * "SALVAR" É O PRIMEIRO BOTÃO do formulário, e por isso é o que a tecla Enter usa: ninguém chega à
 * publicação sem escolher. "Revisar e publicar" só existe na notícia nova e no rascunho, e não publica: salva
 * e abre a confirmação.
 *
 * NO CONFLITO E SEM CONFIRMAÇÃO, o link abre a versão salva em outra aba, e o que foi digitado fica nesta.
 */
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Aviso } from '@/componentes/ui/Aviso'
import { Botao } from '@/componentes/ui/Botao'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { enderecoDaNoticia, enderecosDoPainel } from '@/lib/utils/painel-publicado'
import {
  AVISOS_DO_FORMULARIO,
  CONTEUDO_DAS_NOTICIAS,
  EXPLICACAO_DA_SITUACAO,
  TEXTOS_DA_FOTO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import { DESTINO_DO_FORMULARIO, type AvisoDoFormulario, type SituacaoDaNoticia } from '../tipos'
import estilos from './FormularioDaNoticia.module.css'

/** Os avisos em que a versão salva pode não ser a que está na tela. */
const COM_VERSAO_SALVA: readonly (AvisoDoFormulario | null)[] = ['conflito', 'indisponivel']

type PropsDoCartao = {
  aviso: AvisoDoFormulario | null
  /** O que não deu certo foi guardar a foto: o aviso diz isso. */
  fotoNaoGuardada: boolean
  salvando: boolean
  /** A notícia que se edita. Sem ela, é uma nova. Sem a situação lida, o cartão não diz nenhuma. */
  noticia: { readonly id: string; readonly situacao: SituacaoDaNoticia | null } | undefined
}

export function CartaoDeSalvar(props: PropsDoCartao) {
  const { aviso, fotoNaoGuardada, salvando, noticia } = props
  const lado = useLadoDoPainel()
  const { criando, editando, salvar, revisar, cancelar, abrirVersaoSalva } = TEXTOS_DO_FORMULARIO
  const textoDaEspera = TEXTOS_DO_FORMULARIO.salvando
  const emEspera = salvando ? true : undefined
  const situacao = noticia ? noticia.situacao : 'rascunho'

  return (
    <div className={`${estilos.lateral} ${estilos.salvar}`}>
      <h2 className={estilos.tituloDoCartao}>{noticia ? editando : criando}</h2>
      {situacao ? <p className={estilos.explicacao}>{EXPLICACAO_DA_SITUACAO[situacao]}</p> : null}
      {situacao === 'rascunho' ? (
        <p className={estilos.explicacao}>{TEXTOS_DO_FORMULARIO.explicacaoDeRevisar}</p>
      ) : null}
      {aviso ? (
        <Aviso>
          {/* Só na resposta que a trouxe: depois, a foto escolhida pode ser recusada aqui mesmo. */}
          {fotoNaoGuardada && aviso === 'recusada'
            ? TEXTOS_DA_FOTO.naoGuardada
            : AVISOS_DO_FORMULARIO[aviso]}
          {noticia && COM_VERSAO_SALVA.includes(aviso) ? (
            <a href={enderecoDaNoticia(lado, noticia.id)} target="_blank" rel="noopener noreferrer">
              {/* O espaço fica fora do trecho escondido, como no CartaoDaNoticia. */}
              {`${abrirVersaoSalva} `}
              <span className={estilos.soParaLeitorDeTela}>
                {CONTEUDO_DAS_NOTICIAS.abreEmNovaAba}
              </span>
            </a>
          ) : null}
        </Aviso>
      ) : null}
      <Botao type="submit" aria-disabled={emEspera}>
        {salvando ? textoDaEspera : salvar}
      </Botao>
      {situacao === 'rascunho' ? (
        <Botao
          type="submit"
          variante="secundario"
          name={DESTINO_DO_FORMULARIO.campo}
          value={DESTINO_DO_FORMULARIO.revisar}
          aria-disabled={emEspera}
        >
          {revisar}
        </Botao>
      ) : null}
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
