/*
 * A linha de erro da entrada, a que não é de um campo só (change entrar-no-painel, D8). Como no
 * erro do Campo, traz ícone e texto, para não depender só da cor (ADR-0003, 4.2).
 *
 * Ela está sempre na página, mesmo vazia: o leitor de tela anuncia o texto que entra numa região
 * que já existia, e os botões abaixo não mudam de lugar.
 */
import estilos from './AvisoDaEntrada.module.css'

type PropsDoAviso = {
  /** `escuro` no menu do painel, onde a cor de sempre some. Padrão: `claro`. */
  fundo?: 'claro' | 'escuro'
  /** O que dizer, ou `null` para a linha vazia. */
  aviso: string | null
}

export function AvisoDaEntrada({ aviso, fundo = 'claro' }: PropsDoAviso) {
  return (
    <p
      role="alert"
      className={fundo === 'escuro' ? `${estilos.aviso} ${estilos.noEscuro}` : estilos.aviso}
    >
      {aviso === null ? null : (
        <>
          <span className={estilos.icone} aria-hidden="true">
            !
          </span>
          {aviso}
        </>
      )}
    </p>
  )
}
