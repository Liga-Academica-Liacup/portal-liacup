'use client'

/*
 * O formulário da notícia nova e da edição, um só (change painel-de-noticias, D7).
 *
 * TUDO O QUE APARECE VEM DO `estado`: os valores, a versão, os erros e o aviso. Nunca da notícia que a
 * página acabou de ler: sem JavaScript, a página roda de novo depois do envio e lê a versão NOVA, e com
 * ela no campo escondido o segundo "Salvar" apagaria, calado, o que a outra pessoa escreveu.
 *
 * SEM JAVASCRIPT, o navegador envia o formulário e o servidor responde a mesma tela com o erro, ou leva à
 * lista. COM ELE, o envio passa por aqui por dois motivos: o que foi digitado fica como está, e a falha
 * que não vem da ação (sem internet, pedido grande demais, site atualizado no meio) vira o aviso, em vez
 * de uma tela de erro que levaria o texto embora. O desvio para a lista também chega como erro, e segue
 * o caminho dele (`unstable_rethrow`).
 *
 * O FORMULÁRIO NÃO SAI DA TELA DEPOIS DE UM ENVIO. A página relê a notícia, e a leitura pode falhar, ou
 * trazer uma que outra pessoa arquivou: isso só toma o lugar dele (`noLugar`) se não houve envio. A página
 * não sabe se houve; quem sabe é este componente. Por isso ela o desenha sempre, no mesmo lugar e com a
 * mesma `key`: é assim que o React entrega a resposta do envio sem JavaScript.
 *
 * QUEM CONFERE é a ação. `noValidate` desliga os balões do navegador. Depois de um erro, o foco vai ao
 * primeiro campo errado; o botão não é desabilitado no envio, o que derrubaria o foco: ele só avisa, e o
 * segundo envio é barrado aqui.
 */
import { unstable_rethrow } from 'next/navigation'
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
  type SubmitEvent,
} from 'react'
import type { OpcaoDaSelecao } from '@/componentes/ui/Selecao'
import { criarNoticia, salvarNoticia } from '../acoes'
import type { EstadoDoFormulario, SituacaoDaNoticia } from '../tipos'
import { CamposDaNoticia } from './CamposDaNoticia'
import { CartaoDeSalvar } from './CartaoDeSalvar'
import estilos from './FormularioDaNoticia.module.css'

type PropsDoFormulario = {
  /** De `estadoDaNoticiaNova` ou `estadoDaEdicao`, no servidor. */
  estadoInicial: EstadoDoFormulario
  categorias: readonly OpcaoDaSelecao[]
  /** A notícia que se edita, com a situação, se foi lida. Sem ela, o formulário cria uma. */
  noticia?: {
    readonly id: string
    readonly situacao: Exclude<SituacaoDaNoticia, 'arquivada'> | null
  }
  /** O que se mostra em vez do formulário, enquanto não houve envio. */
  noLugar?: ReactNode
}

export function FormularioDaNoticia(props: PropsDoFormulario) {
  const { estadoInicial, categorias, noticia = undefined, noLugar: semEnvio = null } = props
  const acao = noticia ? salvarNoticia : criarNoticia
  /* A resposta do envio sem JavaScript; com ele, a de baixo. */
  const [doServidor, acaoDoFormulario] = useActionState(acao, estadoInicial)
  const [daqui, setDaqui] = useState<EstadoDoFormulario | null>(null)
  /* Decidido uma vez, ao abrir: a página redesenhada durante o envio não tira o formulário aberto. */
  const [noLugar] = useState(doServidor.aviso === null ? semEnvio : null)
  const [salvando, comecar] = useTransition()
  const formulario = useRef<HTMLFormElement>(null)
  const estado = daqui ?? doServidor

  useEffect(() => {
    if (estado.aviso !== 'invalida') return
    formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [estado])

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (salvando) return
    const digitado = new FormData(evento.currentTarget)
    /* O navegador só junta aos campos o botão usado quando é ele que envia. Aqui, vai à mão: é o que diz se
       a pessoa quer revisar e publicar. */
    const usado = evento.nativeEvent.submitter
    if (usado instanceof HTMLButtonElement && usado.name) digitado.set(usado.name, usado.value)
    /* O aviso antigo some, para a mesma frase ser anunciada de novo se voltar. */
    setDaqui({ ...estado, aviso: null })
    comecar(async () => {
      try {
        const resposta = await acao(estado, digitado)
        comecar(() => setDaqui(resposta))
      } catch (motivo) {
        unstable_rethrow(motivo)
        /* Ao criar, o pedido pode ter chegado: a frase manda olhar a lista. */
        const aviso = noticia ? 'indisponivel' : 'sem-confirmacao'
        comecar(() => setDaqui({ ...estado, erros: estadoInicial.erros, aviso }))
      }
    })
  }

  if (noLugar) return noLugar
  return (
    <form
      ref={formulario}
      action={acaoDoFormulario}
      onSubmit={enviar}
      noValidate
      className={estilos.formulario}
    >
      {noticia ? (
        <>
          <input type="hidden" name="id" value={noticia.id} />
          <input type="hidden" name="versao" value={estado.versao} />
        </>
      ) : null}
      <CamposDaNoticia estado={estado} categorias={categorias} />
      <CartaoDeSalvar aviso={estado.aviso} salvando={salvando} noticia={noticia} />
    </form>
  )
}
