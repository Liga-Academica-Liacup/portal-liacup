/*
 * A FOTO QUE A PESSOA ACABOU DE ESCOLHER, no formulário (changes imagem-das-noticias, D7, e painel-de-eventos, D8): a
 * prévia, a recusa, "Não usar esta foto" e a caixa "Tirar a foto". Só existe com JavaScript.
 *
 * O arquivo fica no campo, com o nome dele, também quando o navegador não o abre ou o servidor o recusa. O que
 * a tela mostra é uma coisa só: escolher uma foto desmarca "Tirar a foto", e marcar a caixa solta a foto
 * escolhida.
 *
 * DESISTIR DA ESCOLHA NÃO É TIRAR A FOTO GUARDADA: `aoDesistir` só esvazia o campo, e a guardada fica. Assim, quem
 * mudou de ideia, ou escolheu uma que não abre, tem como salvar.
 */
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react'
import { prepararFoto, type FotoPreparada } from './copia-da-foto'
import type { EstadoDaFoto } from './tipos'

/** A cópia da foto escolhida, pronta ou a caminho. É daqui que o envio a pega. */
export type LugarDaCopia = RefObject<Promise<FotoPreparada> | null>

type Escolha =
  | { readonly situacao: 'nenhuma' | 'preparando' }
  | Extract<FotoPreparada, { ok: false }>
  | Extract<FotoPreparada, { ok: true }>

const NENHUMA = { situacao: 'nenhuma' } as const

/** `resposta` é a parte da foto no estado do formulário. */
export function useFotoEscolhida(copia: LugarDaCopia, resposta: EstadoDaFoto) {
  const arquivo = useRef<HTMLInputElement>(null)
  const tirar = useRef<HTMLInputElement>(null)
  const [escolha, setEscolha] = useState<Escolha>(NENHUMA)
  /** A resposta que já não vale, porque a pessoa mexeu na foto depois dela. */
  const [antiga, setAntiga] = useState<EstadoDaFoto | null>(null)

  async function aoEscolher(escolhido: File | null) {
    setAntiga(resposta)
    if (!escolhido) return soltar()
    if (tirar.current) tirar.current.checked = false
    const preparo = prepararFoto(escolhido)
    copia.current = preparo
    setEscolha({ situacao: 'preparando' })
    const preparada = await preparo
    /* Outra foto pode ter sido escolhida enquanto esta era feita. */
    if (copia.current === preparo) setEscolha(preparada)
  }

  function soltar() {
    copia.current = null
    setEscolha(NENHUMA)
  }

  function esvaziar() {
    setAntiga(resposta)
    if (arquivo.current) arquivo.current.value = ''
    soltar()
  }

  function aoTirar(marcada: boolean) {
    if (marcada) esvaziar()
  }

  function aoDesistir() {
    esvaziar()
    /* O botão usado some: sem isto, quem usa o teclado recomeçaria do alto da página. */
    arquivo.current?.focus()
  }

  /* Escolhida antes de o JavaScript chegar, ou devolvida pelo navegador ao voltar à página. */
  const pegarADoCampo = useEffectEvent(() => {
    const jaNoCampo = arquivo.current?.files?.[0]
    if (jaNoCampo) void aoEscolher(jaNoCampo)
  })
  useEffect(() => pegarADoCampo(), [])

  const escolhida = !('situacao' in escolha && escolha.situacao === 'nenhuma')
  return {
    arquivo,
    tirar,
    aoEscolher,
    aoTirar,
    aoDesistir,
    /** Há um arquivo no campo, aberto ou não. */
    escolhida,
    /** O desenho da prévia. */
    desenho: 'desenho' in escolha ? escolha.desenho : null,
    /** O motivo, se o navegador a recusou. */
    recusa: 'motivo' in escolha ? escolha.motivo : null,
    /** A resposta do servidor, se ainda vale. */
    resposta: antiga === resposta ? null : resposta,
  }
}
