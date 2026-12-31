/*
 * O cartão de salvar da notícia (changes painel-de-noticias, D7, e publicar-noticias, D4 e D6): os textos e
 * "Revisar e publicar", que só existe na notícia nova e no rascunho, e não publica: salva e abre a confirmação. O
 * resto é do CartaoDeSalvar.
 */
import { CartaoDeSalvar } from '@/componentes/padroes/CartaoDeSalvar'
import { Botao } from '@/componentes/ui/Botao'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import {
  DESTINO_DO_FORMULARIO,
  enderecoDaNoticia,
  enderecosDoPainel,
} from '@/lib/utils/painel-publicado'
import {
  AVISOS_DO_FORMULARIO,
  CONTEUDO_DAS_NOTICIAS,
  EXPLICACAO_DA_SITUACAO,
  TEXTOS_DA_FOTO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import type { AvisoDoFormulario, SituacaoDaNoticia } from '../tipos'

const { criando, editando, revisar, explicacaoDeRevisar } = TEXTOS_DO_FORMULARIO

const TEXTOS = {
  salvar: TEXTOS_DO_FORMULARIO.salvar,
  salvando: TEXTOS_DO_FORMULARIO.salvando,
  cancelar: TEXTOS_DO_FORMULARIO.cancelar,
  abrirVersaoSalva: TEXTOS_DO_FORMULARIO.abrirVersaoSalva,
  abreEmNovaAba: CONTEUDO_DAS_NOTICIAS.abreEmNovaAba,
  avisos: AVISOS_DO_FORMULARIO,
}
const TEXTOS_SEM_GUARDAR_A_FOTO = {
  ...TEXTOS,
  avisos: { ...AVISOS_DO_FORMULARIO, recusada: TEXTOS_DA_FOTO.naoGuardada },
}

type PropsDoSalvar = {
  aviso: AvisoDoFormulario | null
  /** O que não deu certo foi guardar a foto: o aviso `recusada` diz isso, e os outros não mudam. */
  fotoNaoGuardada: boolean
  salvando: boolean
  /** A notícia que se edita. Sem ela, é uma nova. Sem a situação lida, o cartão não diz nenhuma. */
  noticia: { readonly id: string; readonly situacao: SituacaoDaNoticia | null } | undefined
}

export function SalvarANoticia({ aviso, fotoNaoGuardada, salvando, noticia }: PropsDoSalvar) {
  const lado = useLadoDoPainel()
  const situacao = noticia ? noticia.situacao : 'rascunho'
  const ehRascunho = situacao === 'rascunho'

  return (
    <CartaoDeSalvar
      titulo={noticia ? editando : criando}
      explicacoes={[
        ...(situacao ? [EXPLICACAO_DA_SITUACAO[situacao]] : []),
        ...(ehRascunho ? [explicacaoDeRevisar] : []),
      ]}
      aviso={aviso}
      salvando={salvando}
      enderecos={{
        lista: enderecosDoPainel(lado).noticias,
        edicao: noticia ? enderecoDaNoticia(lado, noticia.id) : null,
      }}
      textos={fotoNaoGuardada ? TEXTOS_SEM_GUARDAR_A_FOTO : TEXTOS}
    >
      {ehRascunho ? (
        <Botao
          type="submit"
          variante="secundario"
          name={DESTINO_DO_FORMULARIO.campo}
          value={DESTINO_DO_FORMULARIO.revisar}
          aria-disabled={salvando ? true : undefined}
        >
          {revisar}
        </Botao>
      ) : null}
    </CartaoDeSalvar>
  )
}
