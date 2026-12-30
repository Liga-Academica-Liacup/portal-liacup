'use client'

/*
 * O botão que publica, tira do ar, arquiva ou restaura (change publicar-noticias, D2 e D3): um formulário
 * com o identificador e a versão que a pessoa viu na tela, e mais nada.
 *
 * SEM JAVASCRIPT, o navegador envia o formulário direto à ação. Com ele, o envio passa por aqui por dois
 * motivos: o segundo toque não envia outra vez, e a falha que não vem da ação (sem internet, por exemplo)
 * vira o aviso do AvisoDaFalha, em vez de uma tela de erro. A ação sempre termina levando à lista, e esse
 * desvio também chega como erro: segue o caminho dele (`unstable_rethrow`).
 *
 * O botão não é desabilitado no envio, o que derrubaria o foco: ele só avisa.
 */
import { unstable_rethrow } from 'next/navigation'
import { useTransition, type SubmitEvent } from 'react'
import { Botao } from '@/componentes/ui/Botao'
import { Dica } from '@/componentes/ui/Dica'
import { Icone } from '@/componentes/ui/Icone'
import type { AcaoSobreANoticia } from '@/lib/supabase/ciclo-de-vida'
import {
  arquivarNoticia,
  publicarNoticia,
  restaurarNoticia,
  tirarNoticiaDoAr,
} from '../acoes-da-situacao'
import { ROTULO_DA_ACAO } from '../conteudo'
import type { NoticiaDaLista } from '../tipos'
import { useAvisarFalha } from './AvisoDaFalha'

const ACOES: Readonly<Record<AcaoSobreANoticia, (formulario: FormData) => Promise<void>>> = {
  publicar: publicarNoticia,
  'tirar-do-ar': tirarNoticiaDoAr,
  arquivar: arquivarNoticia,
  restaurar: restaurarNoticia,
}

type PropsDoFormulario = {
  acao: AcaoSobreANoticia
  noticia: Pick<NoticiaDaLista, 'id' | 'titulo' | 'versao'>
  /** `icone`, na lista, com o título no nome falado e a dica; `botao`, na confirmação. */
  forma: 'icone' | 'botao'
}

export function FormularioDaAcao({ acao, noticia, forma }: PropsDoFormulario) {
  const [enviando, comecar] = useTransition()
  const avisarFalha = useAvisarFalha()
  const rotulo = ROTULO_DA_ACAO[acao]
  const emEspera = enviando ? true : undefined

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return
    const campos = new FormData(evento.currentTarget)
    /* O aviso antigo some, para a mesma frase ser anunciada de novo se voltar. */
    avisarFalha(false)
    comecar(async () => {
      try {
        await ACOES[acao](campos)
      } catch (motivo) {
        unstable_rethrow(motivo)
        avisarFalha(true)
      }
    })
  }

  return (
    <form action={ACOES[acao]} onSubmit={enviar}>
      <input type="hidden" name="id" value={noticia.id} />
      <input type="hidden" name="versao" value={noticia.versao} />
      {forma === 'icone' ? (
        <Dica texto={rotulo}>
          <Botao
            type="submit"
            variante="icone"
            aria-label={`${rotulo}: ${noticia.titulo}`}
            aria-disabled={emEspera}
          >
            <Icone nome={acao} />
          </Botao>
        </Dica>
      ) : (
        <Botao type="submit" aria-disabled={emEspera}>
          {rotulo}
        </Botao>
      )}
    </form>
  )
}
