'use client'

/*
 * O aviso que chega pelo endereço (`?aviso=…`), UMA VEZ SÓ (change painel-em-subdominio, D8). Ao
 * mostrá-lo, tira o `aviso` do endereço, sem novo pedido ao servidor: o texto continua na tela, e
 * recarregar não o traz de volta. O resto do endereço fica.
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
import { useEffect, useState } from 'react'
import type { Chegada } from '../tipos'
import { AvisoDaEntrada } from './AvisoDaEntrada'

const CAMPO = 'aviso'

/** As chaves já mostradas nesta aba, até ela recarregar. No servidor, fica sempre vazia. */
const vistas = new Set<string>()

function tirarDoEndereco() {
  const endereco = new URL(window.location.href)
  if (!endereco.searchParams.has(CAMPO)) return
  endereco.searchParams.delete(CAMPO)
  window.history.replaceState(null, '', endereco.pathname + endereco.search + endereco.hash)
}

export function AvisoDaChegada({ aviso, chave }: Chegada) {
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

  return mostrar ? <AvisoDaEntrada aviso={aviso} /> : null
}
