'use client'

/*
 * A lista de cartões de /noticias, 12 por vez (change imagem-das-noticias, Emenda 1). Os cartões chegam prontos do
 * servidor, em `children`, e todos estão no HTML: "Mostrar mais" só revela. Nenhum pedido novo ao banco, nada no
 * endereço, e a foto escondida só é pedida quando aparece e a pessoa chega perto.
 *
 * QUEM ESCONDE É O CSS, desde o primeiro desenho, e só com JavaScript ligado: por isso nada salta quando ele chega.
 * Sem JavaScript, ou num navegador que não conhece a regra, aparecem todas, sem botão.
 *
 * SE O JAVASCRIPT NÃO CARREGA, ninguém fica preso em 12: passados 10 segundos, o CSS mostra todas e tira o botão. A
 * `prontidao` é o que desliga essa espera. Se ele chega depois dela, a lista fica inteira, porque esconder de novo
 * tiraria da tela o que a pessoa está lendo. Com 12 ou menos nada está escondido, e a espera nem começa.
 *
 * Quem usa dá uma `key` por categoria: trocar de categoria volta a 12.
 */
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Botao } from '@/componentes/ui/Botao'
import estilos from './ListaDasNoticias.module.css'

/** Quantas aparecem ao abrir, e quantas a mais a cada vez. */
const POR_VEZ = 12

type PropsDaLista = {
  /** Um cartão por notícia. */
  children: readonly ReactNode[]
  /** Do conteudo.ts, que não vem para o navegador. `{quantas}` no aviso é o número de notícias na tela. */
  textos: { readonly rotulo: string; readonly aviso: string }
}

export function ListaDasNoticias({ children: cartoes, textos }: PropsDaLista) {
  const [quantas, setQuantas] = useState(POR_VEZ)
  const [prontidao, setProntidao] = useState<'esperando' | 'pronta'>('esperando')
  const lista = useRef<HTMLUListElement | null>(null)
  const haMais = quantas < cartoes.length
  const passaDeUmaVez = cartoes.length > POR_VEZ

  const assumir = useCallback((elemento: HTMLUListElement | null) => {
    lista.current = elemento
    const ultima = elemento?.lastElementChild
    if (ultima && getComputedStyle(ultima).display === 'none') setProntidao('pronta')
  }, [])

  function mostrarMais() {
    /* Na hora, para a primeira nova já estar na tela quando o foco for a ela. */
    flushSync(() => setQuantas(quantas + POR_VEZ))
    const primeiraNova = lista.current?.children[quantas]
    const titulo = primeiraNova?.querySelector<HTMLElement>('h2')
    if (!primeiraNova || !titulo) return
    /* O cartão inteiro à vista, com a foto, rolando só o que falta. */
    primeiraNova.scrollIntoView({ block: 'nearest' })
    /* Em janela baixa o cartão não cabe: o que não pode faltar é o título, inteiro e fora do cabeçalho fixo. */
    const { top, bottom } = titulo.getBoundingClientRect()
    const cabecalho = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
    if (top < cabecalho || bottom > innerHeight) titulo.scrollIntoView({ block: 'center' })
    titulo.tabIndex = -1
    titulo.focus({ preventScroll: true })
  }

  return (
    <div className={passaDeUmaVez ? `${estilos.lista} ${estilos[prontidao]}` : estilos.lista}>
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit tira o papel da lista sem marcador */}
      <ul role="list" ref={assumir} className={estilos.grade}>
        {cartoes.map((cartao, posicao) => (
          <li
            key={posicao}
            className={posicao < quantas ? estilos.item : `${estilos.item} ${estilos.escondida}`}
          >
            {cartao}
          </li>
        ))}
      </ul>
      {haMais ? (
        <div className={estilos.mais}>
          <Botao variante="secundario" onClick={mostrarMais}>
            {textos.rotulo}
          </Botao>
        </div>
      ) : null}
      {/* Vazio até o primeiro toque, e continua depois que o botão some, para o último aviso ser ouvido. */}
      {passaDeUmaVez ? (
        <p role="status" className={estilos.soParaLeitorDeTela}>
          {quantas > POR_VEZ
            ? textos.aviso.replace('{quantas}', String(Math.min(quantas, cartoes.length)))
            : null}
        </p>
      ) : null}
    </div>
  )
}
