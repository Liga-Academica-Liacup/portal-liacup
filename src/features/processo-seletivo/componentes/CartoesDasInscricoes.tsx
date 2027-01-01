/*
 * Ao lado do formulário das inscrições: "No site", com o estado de agora e as datas, e, só quando há um, "Rascunho", com o
 * caminho para publicar (change estado-das-inscricoes, D7).
 *
 * O TÍTULO DE CADA UM é o nome de um grupo, e não um título da página: a tela já tem um "No site", o do edital, e dois
 * títulos iguais não diriam qual é qual a quem navega por eles com leitor de tela.
 */
import Link from 'next/link'
import { CartaoLateral } from '@/componentes/padroes/CartaoLateral'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { formatarDataBrasileira } from '@/lib/utils/formatar-data'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDasInscricoes } from '@/lib/utils/painel-publicado'
import { FORA_DO_AR, TEXTOS_DA_SECAO } from '../conteudo-do-painel'
import { horaParaMostrar } from '../regras-das-inscricoes'
import { situacaoNoSite } from '../regras-do-painel'
import { etapasDoCronograma } from '../textos-das-inscricoes'
import type { DatasDoCronograma, LeituraDasInscricoes, SituacaoDasInscricoes } from '../tipos'
import estilos from './SecaoDasInscricoes.module.css'

const { noSite: NO_SITE, rascunho: RASCUNHO } = TEXTOS_DA_SECAO

/** Como o site está agora, numa frase. */
function comoEsta(situacao: SituacaoDasInscricoes, haCronograma: boolean): string {
  switch (situacao.estado) {
    case 'indisponivel':
      return FORA_DO_AR.titulo
    case 'fechado':
      return haCronograma ? NO_SITE.terminado : NO_SITE.vazio
    case 'marcado':
      return NO_SITE.marcado(formatarDataBrasileira(situacao.datas.inicio))
    case 'aberto':
      return NO_SITE.aberto(
        formatarDataBrasileira(situacao.datas.fim),
        horaParaMostrar(situacao.datas.fim_hora)
      )
    case 'encerrado':
      return NO_SITE.encerrado(
        formatarDataBrasileira(situacao.datas.fim),
        formatarDataBrasileira(situacao.datas.resultado)
      )
  }
}

type PropsDosCartoes = { leitura: LeituraDasInscricoes; lado: Lado; agora: Date }

export function CartoesDasInscricoes({ leitura, lado, agora }: PropsDosCartoes) {
  const { noSite, rascunho } =
    leitura.situacao === 'disponivel' ? leitura : { noSite: null, rascunho: null }
  const situacao = situacaoNoSite(leitura, agora)
  const enderecos = enderecosDasInscricoes(lado)
  return (
    <>
      <CartaoLateral titulo={NO_SITE.titulo} forma="grupo">
        <p className={estilos.dados}>{comoEsta(situacao, noSite !== null)}</p>
        {'datas' in situacao ? <Datas datas={situacao.datas} /> : null}
        {noSite ? (
          <Link
            href={enderecos['tirar-do-ar']}
            prefetch={false}
            className={aparenciaDeBotao('secundario')}
          >
            {NO_SITE.tirarDoAr}
          </Link>
        ) : null}
      </CartaoLateral>
      {rascunho ? (
        <CartaoLateral titulo={RASCUNHO.titulo} forma="grupo">
          <Datas datas={rascunho} />
          <Link href={enderecos.publicar} prefetch={false} className={aparenciaDeBotao('primario')}>
            {RASCUNHO.revisar}
          </Link>
        </CartaoLateral>
      ) : null}
    </>
  )
}

/** As três datas, cada uma embaixo do nome da etapa. */
function Datas({ datas }: { datas: DatasDoCronograma }) {
  return (
    <dl className={estilos.datas}>
      {etapasDoCronograma(datas).etapas.map(({ nome, data }) => (
        <div key={nome}>
          <dt>{nome}</dt>
          <dd>{data}</dd>
        </div>
      ))}
    </dl>
  )
}
