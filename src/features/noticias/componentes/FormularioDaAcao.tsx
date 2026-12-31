'use client'

/*
 * O botão que publica, tira do ar, arquiva ou restaura uma notícia (change publicar-noticias, D2 e D3): o
 * FormularioDaSituacao com a ação de servidor e o rótulo de cada uma.
 */
import { FormularioDaSituacao } from '@/componentes/padroes/FormularioDaSituacao'
import {
  arquivarNoticia,
  publicarNoticia,
  restaurarNoticia,
  tirarNoticiaDoAr,
} from '../acoes-da-situacao'
import { ROTULO_DA_ACAO } from '../conteudo'
import type { AcaoSobreANoticia, NoticiaDaLista } from '../tipos'

const ACOES: Readonly<Record<AcaoSobreANoticia, (formulario: FormData) => Promise<void>>> = {
  publicar: publicarNoticia,
  'tirar-do-ar': tirarNoticiaDoAr,
  arquivar: arquivarNoticia,
  restaurar: restaurarNoticia,
}

type PropsDoFormulario = {
  acao: AcaoSobreANoticia
  noticia: Pick<NoticiaDaLista, 'id' | 'titulo' | 'versao'>
  /** `icone`, na lista; `botao`, na confirmação. */
  forma: 'icone' | 'botao'
}

export function FormularioDaAcao({ acao, noticia, forma }: PropsDoFormulario) {
  return (
    <FormularioDaSituacao
      acao={acao}
      rotulo={ROTULO_DA_ACAO[acao]}
      aoEnviar={ACOES[acao]}
      item={noticia}
      forma={forma}
    />
  )
}
