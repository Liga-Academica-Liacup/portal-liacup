/*
 * O ENVIO DOS FORMULÁRIOS DO PAINEL, separado do desenho (changes painel-de-noticias, D7, e painel-de-eventos, D6).
 *
 * TUDO O QUE APARECE VEM DO `estado`: os valores, a versão, os erros e o aviso. Nunca do item que a página acabou
 * de ler: sem JavaScript, a página roda de novo depois do envio e lê a versão NOVA, e com ela no campo escondido o
 * segundo "Salvar" apagaria, calado, o que a outra pessoa escreveu.
 *
 * SEM JAVASCRIPT, o navegador envia o formulário e o servidor responde a mesma tela com o erro, ou leva à
 * lista. COM ELE, o envio passa por aqui por dois motivos: o que foi digitado fica como está, e a falha
 * que não vem da ação (sem internet, pedido grande demais, site atualizado no meio) vira o aviso, em vez
 * de uma tela de erro que levaria o texto embora. O desvio para a lista também chega como erro, e segue
 * o caminho dele (`unstable_rethrow`).
 *
 * O FORMULÁRIO NÃO SAI DA TELA DEPOIS DE UM ENVIO. A página relê o item, e a leitura pode falhar, ou trazer um que
 * outra pessoa arquivou: isso só toma o lugar dele (`noLugar`) se não houve envio. A página não sabe se houve; quem
 * sabe é este código. Por isso ela desenha o formulário sempre, no mesmo lugar e com a mesma `key`: é assim que o
 * React entrega a resposta do envio sem JavaScript.
 *
 * Depois de um erro, o foco vai ao primeiro campo errado, com o erro à vista (levar-ao-erro.ts). O botão não é
 * desabilitado no envio, o que derrubaria o foco: ele só avisa, e o segundo envio é barrado aqui.
 */
import { unstable_rethrow } from 'next/navigation'
import { useEffect, useRef, useState, useTransition, type ReactNode, type SubmitEvent } from 'react'
import type { AvisoDeNaoSalvou } from './CartaoDeSalvar'
import { levarAoErro } from './levar-ao-erro'

type EstadoComAviso = { readonly aviso: AvisoDeNaoSalvou | null }

type OpcoesDoEnvio<Estado> = {
  /** O que o `useActionState` devolve: a resposta do envio sem JavaScript. Com ele, vale a de daqui. */
  doServidor: Estado
  /** A ação, ou o que quem usa faz antes dela. Recebe os campos, já com o botão usado. */
  enviar: (estado: Estado, digitado: FormData) => Promise<Estado>
  /** O estado sem os erros de antes, para a resposta que se dá aqui, sem o servidor. */
  semErros: (estado: Estado) => Estado
  /** `true` ao editar, `false` ao criar: a frase de quando a resposta não chega é outra. */
  editando: boolean
  /** O que se mostra em vez do formulário, enquanto não houve envio, ou `null`. */
  noLugar: ReactNode
}

export function useEnvioDoFormulario<Estado extends EstadoComAviso>(opcoes: OpcoesDoEnvio<Estado>) {
  const { doServidor, enviar, semErros, editando } = opcoes
  const [daqui, setDaqui] = useState<Estado | null>(null)
  /* Decidido uma vez, ao abrir: a página redesenhada durante o envio não tira o formulário aberto. */
  const [noLugar] = useState(doServidor.aviso === null ? opcoes.noLugar : null)
  const [salvando, comecar] = useTransition()
  const formulario = useRef<HTMLFormElement>(null)
  const estado = daqui ?? doServidor

  useEffect(() => {
    if (estado.aviso !== 'invalida') return
    const recusado = formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
    if (recusado) levarAoErro(recusado)
  }, [estado])

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (salvando) return
    const digitado = new FormData(evento.currentTarget)
    /* O navegador só junta aos campos o botão usado quando é ele que envia. Aqui, vai à mão: é o que diz qual
       deles a pessoa escolheu, quando há mais de um. */
    const usado = evento.nativeEvent.submitter
    if (usado instanceof HTMLButtonElement && usado.name) digitado.set(usado.name, usado.value)
    /* O aviso antigo some, para a mesma frase ser anunciada de novo se voltar. */
    setDaqui({ ...estado, aviso: null })
    comecar(async () => {
      try {
        const resposta = await enviar(estado, digitado)
        comecar(() => setDaqui(resposta))
      } catch (motivo) {
        unstable_rethrow(motivo)
        /* Ao criar, o pedido pode ter chegado: a frase manda olhar a lista. */
        const aviso = editando ? 'indisponivel' : 'sem-confirmacao'
        comecar(() => setDaqui({ ...semErros(estado), aviso }))
      }
    })
  }

  return { estado, salvando, noLugar, formulario, aoEnviar }
}
