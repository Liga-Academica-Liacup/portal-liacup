/*
 * O botão que baixa o edital, com a linha do número e do tamanho ao lado (change edital-como-arquivo, D7). É o da página do
 * site e o da amostra na confirmação de publicar: o que se lê lá é o que vai ao ar. Muda só a porta por onde o arquivo vem.
 *
 * SÓ PARA FUNDO ROXO ESCURO (--color-accent-800): as cores são as da faixa da página.
 *
 * O link é um <a> comum, porque leva a um arquivo, e não a uma tela.
 */
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { TEXTOS_NO_SITE } from '../conteudo'
import { pesoParaMostrar } from '../regras'
import type { Edital, MomentoDoEdital } from '../tipos'
import estilos from './DownloadDoEdital.module.css'

type PropsDoDownload = {
  edital: Edital
  /** O da porta pública, no site, ou o da porta do painel, na amostra. */
  endereco: string
  /** Padrão: `para-consulta`. */
  momento?: MomentoDoEdital
}

export function DownloadDoEdital(props: PropsDoDownload) {
  const { edital, endereco, momento = 'para-consulta' } = props
  const { numero, tamanho } = edital
  const peso = pesoParaMostrar(tamanho)
  return (
    <div className={estilos.download}>
      <a
        href={endereco}
        className={aparenciaDeBotao('contorno')}
        aria-label={TEXTOS_NO_SITE.nomeAcessivel(numero, peso)}
      >
        {TEXTOS_NO_SITE.botao}
      </a>
      <p className={estilos.linha}>{TEXTOS_NO_SITE.linha(numero, peso, momento)}</p>
    </div>
  )
}
