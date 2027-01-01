/*
 * O que muda na faixa do topo com o estado das inscrições (change estado-das-inscricoes, D6): o selo, em cima do título, e,
 * embaixo da apresentação, o aviso com o Instagram ou o botão "Fazer inscrição".
 *
 * Usam-nas a FaixaDoTopo, no site, e a amostra da confirmação de publicar, no painel: o que se lê lá é o que vai ao ar.
 * SÓ PARA FUNDO ROXO ESCURO (--color-accent-800).
 *
 * O botão abre o formulário em nova aba, sem dar a ele acesso a esta página (noopener) nem o endereço dela (noreferrer).
 */
import type { ReactNode } from 'react'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { TEXTOS_DAS_INSCRICOES } from '../conteudo'
import { textosDaPagina } from '../textos-das-inscricoes'
import type { SituacaoDasInscricoes } from '../tipos'
import { AvisoComLink } from './AvisoComLink'
import estilos from './FaixaDoTopo.module.css'

const { botao, nomeAcessivelDoBotao } = TEXTOS_DAS_INSCRICOES.naPagina

export function SeloDaFaixa({ inscricoes }: { inscricoes: SituacaoDasInscricoes }) {
  const { selo } = textosDaPagina(inscricoes)
  return selo === null ? null : <p className={estilos.selo}>{selo}</p>
}

type PropsDoCorpo = {
  inscricoes: SituacaoDasInscricoes
  /** Depois do aviso ou, com as inscrições abertas, ao lado do botão. Padrão: nada. */
  children?: ReactNode
}

export function AvisoOuInscricao({ inscricoes, children = null }: PropsDoCorpo) {
  const textos = textosDaPagina(inscricoes)
  if ('formulario' in textos)
    return (
      <div className={estilos.acoes}>
        <a
          className={`${aparenciaDeBotao('claro')} ${estilos.inscricao}`}
          href={textos.formulario}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={nomeAcessivelDoBotao}
        >
          {botao}
        </a>
        {children}
      </div>
    )
  return (
    <>
      <AvisoComLink
        aviso={textos.aviso}
        classes={{ paragrafo: estilos.aviso, link: estilos.link }}
      />
      {children}
    </>
  )
}
