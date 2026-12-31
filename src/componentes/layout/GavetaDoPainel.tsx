'use client'

/*
 * O QUE É
 * O trecho do menu do painel que o botão mostra no celular (change painel-de-noticias, D2). Quem abre e
 * fecha é o navegador, pelo atributo `popover`, com ou sem JavaScript.
 *
 * COM JAVASCRIPT, ele ganha o que o menu do site tem (REFERENCIA-VISUAL.md §4):
 *   - fecha ao escolher um destino, porque a tela nova pode ser a mesma;
 *   - o foco vai ao primeiro controle ao abrir, dá a volta com o Tab e, ao fechar de qualquer jeito, volta
 *     ao botão que abriu;
 *   - fecha quando a janela cresce e o botão some;
 *   - fecha ao tocar fora também no iPhone de antes do iOS 18.3, em que o navegador não faz isso sozinho.
 *
 * Num navegador sem `popover`, o evento `toggle` nunca vem, e nada daqui age: o menu fica à vista, pelo
 * CSS.
 */
import { useEffect, useRef, type ReactNode } from 'react'

const FOCAVEIS = 'a[href], button:not([disabled])'

/** Diz se o botão de abrir está na tela. O ponto de troca, 1024 px, mora só no CSS. */
function estaVisivel(botao: HTMLElement | null) {
  if (!botao) return false
  return botao.checkVisibility?.() ?? botao.offsetParent !== null
}

type PropsDaGaveta = {
  /** O nome que o botão de abrir usa em `popoverTarget`. */
  id: string
  className: string | undefined
  children: ReactNode
}

export function GavetaDoPainel({ id, className, children }: PropsDaGaveta) {
  const gaveta = useRef<HTMLElement>(null)

  useEffect(() => {
    const menu = gaveta.current
    if (!menu) return
    let aberta = false
    const botaoDeAbrir = () =>
      document.querySelector<HTMLElement>(`[popovertarget="${id}"]:not([popovertargetaction])`)
    const focaveis = () => [...menu.querySelectorAll<HTMLElement>(FOCAVEIS)]
    const fechar = () => {
      if (aberta) menu.hidePopover()
    }

    const aoTrocar = (evento: Event) => {
      aberta = (evento as ToggleEvent).newState === 'open'
      if (aberta) return focaveis()[0]?.focus()
      /* Quem já pôs o foco em outro lugar fica nele. */
      const comFoco = document.activeElement
      if (comFoco !== null && comFoco !== document.body && !menu.contains(comFoco)) return
      const botao = botaoDeAbrir()
      if (estaVisivel(botao)) botao?.focus()
    }
    const aoClicar = ({ target }: MouseEvent) => {
      /* Os botões do menu já dizem ao navegador o que fazer. */
      if (!(target instanceof Element) || target.closest('[popovertarget]')) return
      if (!menu.contains(target) || target.closest('a[href]')) fechar()
    }
    const aoTeclar = (evento: KeyboardEvent) => {
      if (!aberta || evento.key !== 'Tab') return
      const controles = focaveis()
      const [saida, entrada] = evento.shiftKey
        ? [controles.at(0), controles.at(-1)]
        : [controles.at(-1), controles.at(0)]
      if (document.activeElement !== saida) return
      evento.preventDefault()
      entrada?.focus()
    }
    const aoRedimensionar = () => {
      if (!estaVisivel(botaoDeAbrir())) fechar()
    }

    menu.addEventListener('toggle', aoTrocar)
    menu.addEventListener('keydown', aoTeclar)
    document.addEventListener('click', aoClicar)
    window.addEventListener('resize', aoRedimensionar)
    return () => {
      menu.removeEventListener('toggle', aoTrocar)
      menu.removeEventListener('keydown', aoTeclar)
      document.removeEventListener('click', aoClicar)
      window.removeEventListener('resize', aoRedimensionar)
    }
  }, [id])

  return (
    <header ref={gaveta} id={id} popover="auto" className={className}>
      {children}
    </header>
  )
}
