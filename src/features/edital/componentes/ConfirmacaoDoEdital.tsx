/*
 * O que se lê antes de publicar, tirar do ar ou descartar o edital (change edital-como-arquivo, D8), no quadro comum do
 * painel. O passo que não vale para o estado de agora não tem botão, só a volta.
 *
 * AO PUBLICAR, a tela diz como estão as inscrições, que vêm da rota (change estado-das-inscricoes, D7). A amostra é o botão e a linha do site, com o que está à espera, e o arquivo vem pela porta do painel: a do
 * site só abre o que está lá. Com outro no site, ele é apagado, e o link junto da frase é a última chance de guardá-lo.
 *
 * A versão que o botão leva é a desta leitura: se alguém mudar o edital com a tela aberta, nada acontece, e a tela diz isso.
 */
import Link from 'next/link'
import { ForaDoAr } from '@/componentes/padroes/ForaDoAr'
import {
  Efeito,
  MolduraDaConfirmacao,
  PassoQueNaoVale,
} from '@/componentes/padroes/MolduraDaConfirmacao'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDoProcessoSeletivo } from '@/lib/utils/painel-publicado'
import {
  AVISOS_DO_EDITAL,
  FORA_DO_AR,
  nomeDoEdital,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_TELA,
} from '../conteudo'
import { enderecoDoEditalNoPainel } from '../enderecos'
import { editalDoPasso, type PassoDoEdital } from '../regras'
import type { Edital, InscricoesAgora, LeituraDoPainel } from '../tipos'
import { BotaoDoPasso } from './BotaoDoPasso'
import estilos from './ConfirmacaoDoEdital.module.css'
import { DownloadDoEdital } from './DownloadDoEdital'

type PropsDaConfirmacao = { leitura: LeituraDoPainel; lado: Lado } & (
  { passo: 'publicar'; inscricoes: InscricoesAgora } | { passo: Exclude<PassoDoEdital, 'publicar'> }
)

export function ConfirmacaoDoEdital(props: PropsDaConfirmacao) {
  const { passo, leitura, lado } = props
  const enderecos = enderecosDoProcessoSeletivo(lado)
  if (leitura.situacao === 'indisponivel')
    return <ForaDoAr endereco={enderecos[passo]} textos={FORA_DO_AR} />

  const edital = editalDoPasso(passo, leitura)
  const { voceVai, cancelar } = TEXTOS_DA_CONFIRMACAO[passo]
  const volta = (
    <Link href={enderecos.tela} prefetch={false} className={aparenciaDeBotao('secundario')}>
      {/* Sem o passo, não há o que cancelar: o nome da tela para onde se volta. */}
      {edital ? cancelar : TEXTOS_DA_TELA.titulo}
    </Link>
  )
  if (!edital)
    return <PassoQueNaoVale volta={volta}>{AVISOS_DO_EDITAL['nao-vale']}</PassoQueNaoVale>

  const baixar = enderecoDoEditalNoPainel(lado, edital.arquivo)
  return (
    <MolduraDaConfirmacao
      voceVai={voceVai}
      nome={nomeDoEdital(edital.numero)}
      semConfirmacao={AVISOS_DO_EDITAL['sem-confirmacao']}
      botoes={
        <>
          {passo === 'tirar-do-ar' ? (
            <a href={baixar} className={aparenciaDeBotao('secundario')}>
              {TEXTOS_DA_CONFIRMACAO[passo].baixar}
            </a>
          ) : null}
          {volta}
          <BotaoDoPasso passo={passo} versao={leitura.versao} />
        </>
      }
    >
      <Efeito>{TEXTOS_DA_CONFIRMACAO[passo].efeito}</Efeito>
      {props.passo === 'publicar' ? (
        <AoPublicar
          edital={edital}
          endereco={baixar}
          queSai={leitura.noSite}
          inscricoes={props.inscricoes}
          lado={lado}
        />
      ) : null}
      {passo === 'tirar-do-ar' ? <Efeito>{TEXTOS_DA_CONFIRMACAO[passo].limite}</Efeito> : null}
    </MolduraDaConfirmacao>
  )
}

type PropsDoPublicar = {
  edital: Edital
  /** O do download dele, pela porta do painel. */
  endereco: string
  /** O que está no site, ou `null`. */
  queSai: Edital | null
  inscricoes: InscricoesAgora
  lado: Lado
}

function AoPublicar({ edital, endereco, queSai, inscricoes, lado }: PropsDoPublicar) {
  const textos = TEXTOS_DA_CONFIRMACAO.publicar
  return (
    <>
      <div className={estilos.amostra}>
        <DownloadDoEdital
          edital={edital}
          endereco={endereco}
          momento={inscricoes.estado === 'aberto' ? 'inscricoes-abertas' : 'para-consulta'}
        />
      </div>
      {queSai ? (
        <div className={estilos.queSai}>
          <Efeito>{textos.noLugarDe(queSai.numero)}</Efeito>
          <a
            href={enderecoDoEditalNoPainel(lado, queSai.arquivo)}
            className={aparenciaDeBotao('secundario')}
          >
            {textos.baixarOQueSai(queSai.numero)}
          </a>
        </div>
      ) : null}
      <Efeito>{textos.inscricoes(inscricoes)}</Efeito>
    </>
  )
}
