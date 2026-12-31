/*
 * O ENVIO DO BOTÃO DE UM PASSO DO PAINEL, separado do desenho (changes publicar-noticias, D2, e edital-como-arquivo, D8).
 * Use dentro de um AvisoDoEnvio, num formulário com a ação de servidor no `action` e o `enviar` daqui no `onSubmit`.
 *
 * SEM JAVASCRIPT, o navegador envia o formulário direto à ação. Com ele, o envio passa por aqui por dois
 * motivos: o segundo toque não envia outra vez, e a falha que não vem da ação (sem internet, por exemplo)
 * vira o aviso do AvisoDoEnvio, em vez de uma tela de erro. A ação sempre termina levando a outra tela, e esse
 * desvio também chega como erro: segue o caminho dele (`unstable_rethrow`).
 *
 * O botão não é desabilitado no envio, o que derrubaria o foco: ele só avisa, com `aria-disabled={emEspera}`.
 */
import { unstable_rethrow } from 'next/navigation'
import { useTransition, type SubmitEvent } from 'react'
import { useAvisarFalha } from './AvisoDoEnvio'

export function useEnvioDaAcao(acao: (formulario: FormData) => Promise<void>) {
  const [enviando, comecar] = useTransition()
  const avisarFalha = useAvisarFalha()

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return
    const campos = new FormData(evento.currentTarget)
    /* O aviso antigo some, para a mesma frase ser anunciada de novo se voltar. */
    avisarFalha(false)
    comecar(async () => {
      try {
        await acao(campos)
      } catch (motivo) {
        unstable_rethrow(motivo)
        avisarFalha(true)
      }
    })
  }

  return { emEspera: enviando ? (true as const) : undefined, enviar }
}
