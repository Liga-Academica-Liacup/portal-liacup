'use client'

/*
 * O QUE É
 * O botão que publica, tira do ar, arquiva ou restaura um conteúdo do painel (changes publicar-noticias, D2 e D3,
 * e publicar-eventos, D7): um formulário com o identificador e a versão que a pessoa viu na tela, e mais nada.
 *
 * QUANDO USAR
 * Dentro de um AvisoDoEnvio. Cada seção tem um componente de cliente que escolhe a ação de servidor e o rótulo.
 *
 * SEM JAVASCRIPT, o navegador envia o formulário direto à ação. Com ele, o envio passa por aqui por dois
 * motivos: o segundo toque não envia outra vez, e a falha que não vem da ação (sem internet, por exemplo)
 * vira o aviso do AvisoDoEnvio, em vez de uma tela de erro. A ação sempre termina levando à lista, e esse
 * desvio também chega como erro: segue o caminho dele (`unstable_rethrow`).
 *
 * O botão não é desabilitado no envio, o que derrubaria o foco: ele só avisa.
 */
import { unstable_rethrow } from 'next/navigation'
import { useTransition, type SubmitEvent } from 'react'
import { Botao } from '@/componentes/ui/Botao'
import { Dica } from '@/componentes/ui/Dica'
import { Icone } from '@/componentes/ui/Icone'
import type { AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'
import { useAvisarFalha } from './AvisoDoEnvio'

type PropsDoFormulario = {
  /** Escolhe o desenho do ícone. */
  acao: AcaoDaSituacao
  /** O nome da ação: o texto do botão, ou a dica e o começo do nome falado do ícone. */
  rotulo: string
  /** A ação de servidor da seção, que recebe só `id` e `versao`. */
  aoEnviar: (formulario: FormData) => Promise<void>
  item: { readonly id: string; readonly titulo: string; readonly versao: string }
  /** `icone`, na lista, com o título no nome falado e a dica; `botao`, na confirmação. */
  forma: 'icone' | 'botao'
}

export function FormularioDaSituacao(props: PropsDoFormulario) {
  const { acao, rotulo, aoEnviar, item, forma } = props
  const [enviando, comecar] = useTransition()
  const avisarFalha = useAvisarFalha()
  const emEspera = enviando ? true : undefined

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return
    const campos = new FormData(evento.currentTarget)
    /* O aviso antigo some, para a mesma frase ser anunciada de novo se voltar. */
    avisarFalha(false)
    comecar(async () => {
      try {
        await aoEnviar(campos)
      } catch (motivo) {
        unstable_rethrow(motivo)
        avisarFalha(true)
      }
    })
  }

  return (
    <form action={aoEnviar} onSubmit={enviar}>
      <input type="hidden" name="id" value={item.id} />
      <input type="hidden" name="versao" value={item.versao} />
      {forma === 'icone' ? (
        <Dica texto={rotulo}>
          <Botao
            type="submit"
            variante="icone"
            aria-label={`${rotulo}: ${item.titulo}`}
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
