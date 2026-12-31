/*
 * O QUE É
 * O cartão ao lado dos campos, nos formulários do painel (changes painel-de-noticias, D7, publicar-noticias, D4 e
 * D6, e painel-de-eventos, D2 e D7): o que a tela faz, o que acontece ao salvar, o aviso de quando não salvou, os
 * botões e "Cancelar".
 *
 * É O ÚLTIMO CARTÃO DA COLUNA NO HTML: no celular, ele vem depois de tudo o que se preenche, na tela, no teclado e no
 * leitor de tela (pedido do Gabriel, 31/12/2026). Com duas colunas, sobe por CSS ao alto da direita, à vista ao abrir,
 * e ali o Tab chega a ele depois dos cartões de baixo: é o custo escolhido.
 *
 * "SALVAR" É O PRIMEIRO BOTÃO do formulário, e por isso é o que a tecla Enter usa. Outro botão, se a seção tem,
 * vai em `children`, com `aria-disabled` durante o envio, como este.
 *
 * NO CONFLITO E SEM CONFIRMAÇÃO AO EDITAR, o link abre a versão salva em outra aba, e o que foi digitado fica
 * nesta.
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Aviso } from '@/componentes/ui/Aviso'
import { Botao } from '@/componentes/ui/Botao'
import { AVISO_SEM_CONTA } from '@/lib/utils/aviso-sem-conta'
import { CartaoLateral } from './CartaoLateral'
import estilos from './FormularioDoPainel.module.css'

/** Por que não salvou. O que cada um quer dizer está em `AvisoDoFormulario`, no tipos.ts de cada seção. */
export type AvisoDeNaoSalvou =
  | 'invalida'
  | 'conflito'
  | 'sem-origem'
  | 'sem-conta'
  | 'indisponivel'
  | 'sem-confirmacao'
  | 'recusada'

/** Os avisos em que a versão salva pode não ser a que está na tela. */
const COM_VERSAO_SALVA: readonly AvisoDeNaoSalvou[] = ['conflito', 'indisponivel']

export type TextosDoCartaoDeSalvar = {
  readonly salvar: string
  readonly salvando: string
  readonly cancelar: string
  readonly abrirVersaoSalva: string
  /** O fim do nome acessível do link que abre em outra aba. */
  readonly abreEmNovaAba: string
  /** A frase de cada aviso, no gênero da seção. A de `sem-conta` é a mesma em todas, e não se passa. */
  readonly avisos: Readonly<Record<Exclude<AvisoDeNaoSalvou, 'sem-conta'>, string>>
}

type PropsDoCartao = {
  titulo: string
  /** O que acontece ao salvar, uma frase por parágrafo. */
  explicacoes: readonly string[]
  aviso: AvisoDeNaoSalvou | null
  salvando: boolean
  /** `edicao` é o endereço do item que se edita, ou `null` num novo. */
  enderecos: { readonly lista: string; readonly edicao: string | null }
  textos: TextosDoCartaoDeSalvar
  /** O outro botão, entre "Salvar" e "Cancelar". Padrão: nenhum. */
  children?: ReactNode
}

export function CartaoDeSalvar(props: PropsDoCartao) {
  const { titulo, explicacoes, aviso, salvando, enderecos, textos, children = null } = props

  return (
    <CartaoLateral titulo={titulo} forma="salvar" explicacoes={explicacoes}>
      {aviso ? (
        <Aviso>
          {aviso === 'sem-conta' ? AVISO_SEM_CONTA : textos.avisos[aviso]}
          {enderecos.edicao && COM_VERSAO_SALVA.includes(aviso) ? (
            <a href={enderecos.edicao} target="_blank" rel="noopener noreferrer">
              {/* O espaço fica fora do trecho escondido, como no CartaoDaNoticia. */}
              {`${textos.abrirVersaoSalva} `}
              <span className={estilos.soParaLeitorDeTela}>{textos.abreEmNovaAba}</span>
            </a>
          ) : null}
        </Aviso>
      ) : null}
      <Botao type="submit" aria-disabled={salvando ? true : undefined}>
        {salvando ? textos.salvando : textos.salvar}
      </Botao>
      {children}
      <Link href={enderecos.lista} prefetch={false} className={aparenciaDeBotao('secundario')}>
        {textos.cancelar}
      </Link>
      {/* Quem envia pela tecla Enter está no campo, e não ouviria o botão mudar. */}
      <span role="status" className={estilos.soParaLeitorDeTela}>
        {salvando ? textos.salvando : null}
      </span>
    </CartaoLateral>
  )
}
