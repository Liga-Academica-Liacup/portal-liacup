'use client'

/*
 * O QUE É
 * O botão que publica, tira do ar, arquiva ou restaura um conteúdo do painel (changes publicar-noticias, D2 e D3,
 * e publicar-eventos, D7): um formulário com o identificador e a versão que a pessoa viu na tela, e mais nada.
 *
 * QUANDO USAR
 * Dentro de um AvisoDoEnvio. Cada seção tem um componente de cliente que escolhe a ação de servidor e o rótulo.
 *
 * O envio, com e sem JavaScript, é do `useEnvioDaAcao`.
 */
import { Botao } from '@/componentes/ui/Botao'
import { Dica } from '@/componentes/ui/Dica'
import { Icone } from '@/componentes/ui/Icone'
import type { AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'
import { useEnvioDaAcao } from './use-envio-da-acao'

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
  const { emEspera, enviar } = useEnvioDaAcao(aoEnviar)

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
