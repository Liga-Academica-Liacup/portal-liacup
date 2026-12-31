'use client'

/*
 * O formulário da notícia nova e da edição, um só (change painel-de-noticias, D7).
 *
 * O ENVIO, o foco no erro, o texto que fica e o que toma o lugar do formulário são do `useEnvioDoFormulario`, igual
 * em todas as seções do painel. O desenho é do FormularioDoPainel. Aqui ficam os campos da notícia e a foto.
 *
 * A PÁGINA O DESENHA SEMPRE, no mesmo lugar e com a mesma `key`, também quando o que se vê é o `noLugar`: o motivo
 * está no use-envio-do-formulario.ts.
 *
 * A FOTO vai reduzida, no lugar do arquivo escolhido (change imagem-das-noticias, D7). Se a cópia ainda está
 * sendo feita, o envio espera por ela com "Salvando" na tela; se a foto não serve, nada é enviado.
 */
import { useActionState, useRef, useState, type ReactNode } from 'react'
import { FormularioDoPainel } from '@/componentes/padroes/FormularioDoPainel'
import { useEnvioDoFormulario } from '@/componentes/padroes/use-envio-do-formulario'
import type { OpcaoDaSelecao } from '@/componentes/ui/Selecao'
import { criarNoticia, salvarNoticia } from '../acoes'
import { porACopia, type FotoPreparada } from '../copia-da-foto'
import { FOTO_VAZIA } from '../regras-da-foto'
import type { EstadoDoFormulario, SituacaoDaNoticia } from '../tipos'
import { CamposDaNoticia } from './CamposDaNoticia'
import { CartaoDaImagem, type FotoGuardadaNaTela } from './CartaoDaImagem'
import { SalvarANoticia } from './SalvarANoticia'

type PropsDoFormulario = {
  /** De `estadoDaNoticiaNova` ou `estadoDaEdicao`, no servidor. */
  estadoInicial: EstadoDoFormulario
  categorias: readonly OpcaoDaSelecao[]
  /** A notícia que se edita, com a situação, se foi lida. Sem ela, o formulário cria uma. */
  noticia?: {
    readonly id: string
    readonly situacao: Exclude<SituacaoDaNoticia, 'arquivada'> | null
    readonly foto?: FotoGuardadaNaTela | null
  }
  /** O que se mostra em vez do formulário, enquanto não houve envio. */
  noLugar?: ReactNode
}

export function FormularioDaNoticia(props: PropsDoFormulario) {
  const { estadoInicial, categorias, noticia = undefined, noLugar: semEnvio = null } = props
  const editando = noticia !== undefined
  const acao = noticia ? salvarNoticia : criarNoticia
  const [doServidor, acaoDoFormulario] = useActionState(acao, estadoInicial)
  /* Decidida uma vez: a foto de quando a tela abriu, e não a que outra pessoa pôs durante o envio. */
  const [guardada] = useState(noticia?.foto ?? null)
  const copia = useRef<Promise<FotoPreparada> | null>(null)

  const semErros = (de: EstadoDoFormulario): EstadoDoFormulario => ({
    ...de,
    erros: estadoInicial.erros,
    foto: { ...(de.foto ?? FOTO_VAZIA), erros: FOTO_VAZIA.erros, naoGuardada: false },
  })
  async function enviar(de: EstadoDoFormulario, digitado: FormData): Promise<EstadoDoFormulario> {
    const naoServe = await porACopia(digitado, copia.current)
    return naoServe ? { ...semErros(de), aviso: 'invalida' } : acao(de, digitado)
  }
  const { estado, salvando, noLugar, formulario, aoEnviar } = useEnvioDoFormulario({
    doServidor,
    enviar,
    semErros,
    editando,
    noLugar: semEnvio,
  })
  const foto = estado.foto ?? FOTO_VAZIA

  if (noLugar) return noLugar
  return (
    <FormularioDoPainel
      ref={formulario}
      action={acaoDoFormulario}
      onSubmit={aoEnviar}
      item={noticia ? { id: noticia.id, versao: estado.versao } : null}
      campos={<CamposDaNoticia estado={estado} categorias={categorias} />}
    >
      <CartaoDaImagem foto={foto} guardada={guardada} editando={editando} copia={copia} />
      <SalvarANoticia
        aviso={estado.aviso}
        fotoNaoGuardada={foto.naoGuardada}
        salvando={salvando}
        noticia={noticia}
      />
    </FormularioDoPainel>
  )
}
