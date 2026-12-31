'use client'

/*
 * O QUE É
 * O aviso que chega pelo endereço (`?aviso=…`), UMA VEZ SÓ (changes painel-em-subdominio, D8, e
 * painel-de-noticias, D6). Ao mostrá-lo, tira o `aviso` do endereço, sem novo pedido ao servidor: o
 * conteúdo continua na tela, e recarregar não o traz de volta. O resto do endereço fica.
 *
 * QUANDO USAR
 * Depois de uma ação que leva a outra tela do painel e precisa dizer o que aconteceu. A frase é de quem
 * usa, e nunca vem do endereço.
 *
 * QUEM VOLTA pelo botão do navegador recebe do Next a página guardada, ainda com o aviso. Por isso
 * cada resposta do servidor dá uma `chave` ao aviso dela, e chave já vista não se mostra de novo.
 * De outro documento, o navegador pode devolver a página congelada, do jeito que estava, sem montar
 * nada: quem avisa disso é o `pageshow` com `persisted`, e aí o aviso sai.
 *
 * A troca do endereço espera a vez seguinte porque o Next só passa a acompanhá-la depois de montar
 * a página inteira. Antes disso, ele escreveria o endereço antigo de volta no próximo envio.
 *
 * Por que não o `useSearchParams`, que diria se o aviso ainda está no endereço: usá-lo aqui faz o
 * Next partir os scripts comuns a todo o portal, e cada página do site pediria um arquivo a mais.
 *
 * SEM JAVASCRIPT, o aviso se repete ao recarregar: limite declarado.
 */
import { useEffect, useState, type ReactNode } from 'react'

const CAMPO = 'aviso'

/** As chaves já mostradas nesta aba, até ela recarregar. No servidor, fica sempre vazia. */
const vistas = new Set<string>()

function tirarDoEndereco() {
  const endereco = new URL(window.location.href)
  if (!endereco.searchParams.has(CAMPO)) return
  endereco.searchParams.delete(CAMPO)
  window.history.replaceState(null, '', endereco.pathname + endereco.search + endereco.hash)
}

type PropsDoAvisar = {
  /** Uma por resposta do servidor: `crypto.randomUUID()`, na página. */
  chave: string
  /** O aviso. */
  children: ReactNode
}

export function AvisarUmaVez({ chave, children }: PropsDoAvisar) {
  const [mostrar, setMostrar] = useState(() => !vistas.has(chave))

  useEffect(() => {
    vistas.add(chave)
    const espera = setTimeout(tirarDoEndereco)
    return () => clearTimeout(espera)
  }, [chave])

  useEffect(() => {
    const aoMostrarAPagina = (evento: PageTransitionEvent) => {
      if (evento.persisted) setMostrar(false)
    }
    window.addEventListener('pageshow', aoMostrarAPagina)
    return () => window.removeEventListener('pageshow', aoMostrarAPagina)
  }, [])

  return mostrar ? children : null
}
