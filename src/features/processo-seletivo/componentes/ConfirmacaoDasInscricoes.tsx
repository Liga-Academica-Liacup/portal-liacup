/*
 * O que se lê antes de publicar ou tirar do ar as inscrições (change estado-das-inscricoes, D7), no quadro comum do painel.
 * O passo que não vale agora não tem botão, só a volta. Publicar com o resultado já passado também não: a ação o recusaria.
 *
 * A versão que o botão leva é a desta leitura: se alguém mudar o cronograma com a tela aberta, nada acontece, e a tela diz.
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
import { enderecosDasInscricoes } from '@/lib/utils/painel-publicado'
import { CONTEUDO_DO_PROCESSO_SELETIVO } from '../conteudo'
import { AVISOS_DAS_INSCRICOES, FORA_DO_AR, TEXTOS_DA_CONFIRMACAO } from '../conteudo-do-painel'
import { resultadoJaPassou } from '../regras-das-inscricoes'
import { cronogramaDoPasso, type PassoDasInscricoes } from '../regras-do-painel'
import type { EditalNoSite, LeituraDasInscricoes } from '../tipos'
import { AoPublicar } from './AoPublicar'
import { BotaoDoPasso } from './BotaoDoPasso'

type PropsDaConfirmacao = { leitura: LeituraDasInscricoes; lado: Lado } & (
  | {
      passo: 'publicar'
      edital: EditalNoSite
      /** A hora do pedido, no servidor. */
      agora: Date
    }
  | { passo: Exclude<PassoDasInscricoes, 'publicar'> }
)

export function ConfirmacaoDasInscricoes(props: PropsDaConfirmacao) {
  const { passo, leitura, lado } = props
  const enderecos = enderecosDasInscricoes(lado)
  if (leitura.situacao === 'indisponivel')
    return <ForaDoAr endereco={enderecos[passo]} textos={FORA_DO_AR} />

  const voltar = (texto: string) => (
    <Link href={enderecos.tela} prefetch={false} className={aparenciaDeBotao('secundario')}>
      {texto}
    </Link>
  )
  const naoVale = (aviso: 'inscricoes-nao-vale' | 'inscricoes-resultado-passado') => (
    <PassoQueNaoVale volta={voltar(CONTEUDO_DO_PROCESSO_SELETIVO.titulo)}>
      {AVISOS_DAS_INSCRICOES[aviso]}
    </PassoQueNaoVale>
  )
  const cronograma = cronogramaDoPasso(passo, leitura)
  if (!cronograma) return naoVale('inscricoes-nao-vale')
  if (props.passo === 'publicar' && resultadoJaPassou(cronograma, props.agora))
    return naoVale('inscricoes-resultado-passado')

  const { voceVai, cancelar } = TEXTOS_DA_CONFIRMACAO[passo]
  return (
    <MolduraDaConfirmacao
      voceVai={voceVai}
      nome={TEXTOS_DA_CONFIRMACAO.nome}
      semConfirmacao={AVISOS_DAS_INSCRICOES['inscricoes-sem-confirmacao']}
      botoes={
        <>
          {voltar(cancelar)}
          <BotaoDoPasso passo={passo} versao={leitura.versao} />
        </>
      }
    >
      {props.passo === 'publicar' ? (
        <AoPublicar cronograma={cronograma} edital={props.edital} agora={props.agora} />
      ) : (
        <>
          <Efeito>{TEXTOS_DA_CONFIRMACAO['tirar-do-ar'].efeito}</Efeito>
          <Efeito>{TEXTOS_DA_CONFIRMACAO['tirar-do-ar'].outraSaida}</Efeito>
        </>
      )}
    </MolduraDaConfirmacao>
  )
}
