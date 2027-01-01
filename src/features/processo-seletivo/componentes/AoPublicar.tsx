/*
 * O meio da confirmação de publicar as inscrições (change estado-das-inscricoes, D7): o que vai acontecer, pela mesma conta
 * da página; a amostra, com as peças dela; o teste do formulário; o edital que está no site; e o lembrete do Google.
 *
 * UM LINK SÓ PARA O FORMULÁRIO: com as inscrições abertas, o da amostra; nos outros estados, em que ela não o tem, o de testar.
 */
import { Efeito } from '@/componentes/padroes/MolduraDaConfirmacao'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { formatarDataBrasileira } from '@/lib/utils/formatar-data'
import { TEXTOS_DA_CONFIRMACAO } from '../conteudo-do-painel'
import { horaParaMostrar, situacaoDasInscricoes } from '../regras-das-inscricoes'
import { etapasDoCronograma } from '../textos-das-inscricoes'
import type { Cronograma, EditalNoSite } from '../tipos'
import estilos from './AoPublicar.module.css'
import { Etapas } from './Etapas'
import { AvisoOuInscricao, SeloDaFaixa } from './PartesDaFaixa'

const TEXTOS = TEXTOS_DA_CONFIRMACAO.publicar

type PropsDoPublicar = { cronograma: Cronograma; edital: EditalNoSite; agora: Date }

export function AoPublicar({ cronograma, edital, agora }: PropsDoPublicar) {
  const situacao = situacaoDasInscricoes(cronograma, agora)
  /* Com o resultado passado, a confirmação nem chega aqui. */
  if (situacao.estado === 'fechado') return null
  const { inicio, fim, fim_hora } = situacao.datas
  const abertas = situacao.estado === 'aberto'
  return (
    <>
      <Efeito>
        {TEXTOS.efeito[situacao.estado](
          formatarDataBrasileira(inicio),
          formatarDataBrasileira(fim),
          horaParaMostrar(fim_hora)
        )}
      </Efeito>
      <div className={estilos.faixa}>
        <SeloDaFaixa inscricoes={situacao} />
        <AvisoOuInscricao inscricoes={situacao} />
      </div>
      {abertas ? <Efeito>{TEXTOS.comoTestarNaAmostra}</Efeito> : null}
      <Efeito>{TEXTOS.amostra}</Efeito>
      <div className={estilos.etapas}>
        <Etapas {...etapasDoCronograma(situacao.datas)} />
      </div>
      {abertas ? null : (
        <div className={estilos.teste}>
          <a
            href={cronograma.formulario}
            target="_blank"
            rel="noopener noreferrer"
            className={aparenciaDeBotao('secundario')}
          >
            {TEXTOS.testar}
          </a>
          <Efeito>{TEXTOS.comoTestar}</Efeito>
        </div>
      )}
      <Efeito>
        {edital.situacao === 'com-edital'
          ? TEXTOS.edital['com-edital'](edital.numero)
          : TEXTOS.edital[edital.situacao]}
      </Efeito>
      <Efeito>{TEXTOS.lembrete}</Efeito>
    </>
  )
}
