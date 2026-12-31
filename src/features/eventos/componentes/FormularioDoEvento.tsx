'use client'

/*
 * O formulário do evento novo e da edição, um só (change painel-de-eventos, D6).
 *
 * O ENVIO, o foco no erro, o texto que fica e o que toma o lugar do formulário são do `useEnvioDoFormulario`, igual em
 * todas as seções do painel. O desenho é do FormularioDoPainel. Aqui ficam só os campos do evento.
 *
 * A PÁGINA O DESENHA SEMPRE, no mesmo lugar e com a mesma `key`, também quando o que se vê é o `noLugar`: o motivo está no
 * use-envio-do-formulario.ts.
 */
import { useActionState, useRef, type ReactNode } from 'react'
import { FormularioDoPainel } from '@/componentes/padroes/FormularioDoPainel'
import { useEnvioDoFormulario } from '@/componentes/padroes/use-envio-do-formulario'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import { criarEvento, salvarEvento } from '../acoes'
import { CAMPOS_DO_FIM_GRAVADO, type EstadoDoFormulario } from '../tipos'
import { CamposDoEvento } from './CamposDoEvento'
import { SalvarOEvento } from './SalvarOEvento'

type PropsDoFormulario = {
  /** De `estadoDoEventoNovo` ou `estadoDaEdicao`, no servidor. */
  estadoInicial: EstadoDoFormulario
  /** O evento que se edita, com a situação, se foi lida. Sem ele, o formulário cria um. */
  evento?: {
    readonly id: string
    readonly situacao: Exclude<SituacaoDoConteudo, 'arquivada'> | null
  }
  /** O que se mostra em vez do formulário, enquanto não houve envio. */
  noLugar?: ReactNode
}

export function FormularioDoEvento(props: PropsDoFormulario) {
  const { estadoInicial, evento = undefined, noLugar: semEnvio = null } = props
  const acao = evento ? salvarEvento : criarEvento
  const [doServidor, acaoDoFormulario] = useActionState(acao, estadoInicial)
  /* A pessoa já disse, neste envio, o que fazer com o fim que a tela não mostra. */
  const resolveuOFim = useRef(false)

  const { estado, salvando, noLugar, formulario, aoEnviar } = useEnvioDoFormulario({
    doServidor,
    enviar: (de: EstadoDoFormulario, digitado: FormData) => {
      resolveuOFim.current =
        digitado.get('fim') !== '' || digitado.has(CAMPOS_DO_FIM_GRAVADO.apagar)
      return acao(de, digitado)
    },
    /* Os de quando a tela abriu: só o do fim gravado, enquanto ninguém respondeu a ele. */
    semErros: (de) => ({
      ...de,
      erros: resolveuOFim.current ? { ...estadoInicial.erros, fim: null } : estadoInicial.erros,
    }),
    editando: evento !== undefined,
    noLugar: semEnvio,
  })

  if (noLugar) return noLugar
  return (
    <FormularioDoPainel
      ref={formulario}
      action={acaoDoFormulario}
      onSubmit={aoEnviar}
      item={evento ? { id: evento.id, versao: estado.versao } : null}
      campos={<CamposDoEvento estado={estado} />}
    >
      <SalvarOEvento aviso={estado.aviso} estaSalvando={salvando} evento={evento} />
    </FormularioDoPainel>
  )
}
