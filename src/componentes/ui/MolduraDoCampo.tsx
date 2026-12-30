/*
 * O QUE É
 * O que todo campo de formulário tem em volta do controle: o rótulo em cima e, embaixo, a ajuda e o erro,
 * ligados a ele. Usam-na o Campo, a Selecao e o CampoDeArquivo.
 *
 * QUANDO USAR
 * Só para fazer outro tipo de campo em `ui/`. Quem monta uma tela usa o Campo ou a Selecao.
 *
 * COMO LIGAR
 * `ligarAoControle` dá os atributos que o controle precisa ter para o leitor de tela ler o rótulo, a ajuda
 * e o erro juntos. O `id` vem de `useId`, e não do texto do rótulo: dois campos com o mesmo rótulo na
 * mesma página colidiriam, e a associação apontaria em silêncio para o campo errado — defeito que passa
 * em toda verificação automática, porque o HTML continua válido.
 */
import type { ReactNode } from 'react'
import { aparenciaDeBotao } from './aparencia-de-botao'
import estilos from './Campo.module.css'

export type TextosDoCampo = {
  /** Obrigatório: não existe campo sem rótulo. */
  rotulo: string
  /** Texto de apoio, anunciado junto com o rótulo. */
  ajuda?: ReactNode
  /** A presença desta mensagem é o estado de erro. */
  erro?: string
  /** Mantém o rótulo para o leitor de tela, sem ocupar espaço na tela. */
  rotuloEscondido?: boolean
}

const idsDe = (id: string) => ({
  controle: `${id}-controle`,
  ajuda: `${id}-ajuda`,
  erro: `${id}-erro`,
})

export function ligarAoControle(
  id: string,
  { ajuda = undefined, erro = undefined }: TextosDoCampo
) {
  const ids = idsDe(id)
  const descritoPor = [ajuda ? ids.ajuda : null, erro ? ids.erro : null].filter(Boolean).join(' ')
  return {
    id: ids.controle,
    'aria-invalid': erro ? (true as const) : undefined,
    'aria-describedby': descritoPor || undefined,
  }
}

type PropsDaMoldura = TextosDoCampo & {
  /** O mesmo `id` dado a `ligarAoControle`. */
  id: string
  /** `botao` desenha o rótulo como um botão, que abre o controle: só no CampoDeArquivo. */
  formaDoRotulo?: 'texto' | 'botao'
  /** O controle. */
  children: ReactNode
}

export function MolduraDoCampo(props: PropsDaMoldura) {
  const { id, rotulo, children } = props
  const { ajuda = undefined, erro = undefined, rotuloEscondido = false } = props
  const { formaDoRotulo = 'texto' } = props
  const ids = idsDe(id)
  const classeDoRotulo =
    formaDoRotulo === 'botao' ? aparenciaDeBotao('secundario', 'total') : estilos.rotulo

  return (
    <div className={estilos.campo}>
      <label
        htmlFor={ids.controle}
        className={rotuloEscondido ? estilos.rotuloEscondido : classeDoRotulo}
      >
        {rotulo}
      </label>

      {children}

      {ajuda ? (
        <p id={ids.ajuda} className={estilos.ajuda}>
          {ajuda}
        </p>
      ) : null}

      {/*
        O erro é anunciado quando aparece, e não depende só de cor: traz ícone e
        texto. Continua visível quando o campo está desabilitado — esconder
        apagaria a única explicação de por que o formulário não envia.
      */}
      {erro ? (
        <p id={ids.erro} className={estilos.erro} role="alert" aria-live="polite">
          <span className={estilos.iconeErro} aria-hidden="true">
            !
          </span>
          {erro}
        </p>
      ) : null}
    </div>
  )
}
