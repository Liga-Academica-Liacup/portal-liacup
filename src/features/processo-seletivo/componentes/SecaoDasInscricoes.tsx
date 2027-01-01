/*
 * "Cronograma e inscrições", embaixo do edital na tela "Processo seletivo" do painel (change estado-das-inscricoes, D7): o
 * aviso de depois de uma ação, o formulário e, ao lado, "No site" e, só quando há um, "Rascunho".
 *
 * COM O BANCO FORA, a seção diz isso, e nunca que não há cronograma. Depois de um envio, o formulário fica, com o digitado,
 * e é o cartão "No site" que o diz. O edital é outra leitura, e continua como está.
 */
import { AvisoDaLista } from '@/componentes/padroes/AvisoDaLista'
import { ForaDoAr } from '@/componentes/padroes/ForaDoAr'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDasInscricoes } from '@/lib/utils/painel-publicado'
import { AVISOS_DAS_INSCRICOES, FORA_DO_AR, TEXTOS_DA_SECAO } from '../conteudo-do-painel'
import {
  estadoInicialDoCronograma,
  oQueOsCamposMostram,
  type AvisoDasInscricoes,
} from '../regras-do-painel'
import type { LeituraDasInscricoes } from '../tipos'
import { CartoesDasInscricoes } from './CartoesDasInscricoes'
import { FormularioDoCronograma } from './FormularioDoCronograma'
import estilos from './SecaoDasInscricoes.module.css'

const ID_DO_TITULO = 'titulo-das-inscricoes'
const SEM_NADA = { noSite: null, rascunho: null, versao: '' }

type PropsDaSecao = {
  leitura: LeituraDasInscricoes
  lado: Lado
  /** O que o endereço pede, ou `null`. A chave é uma por resposta do servidor. */
  aviso: { readonly nome: AvisoDasInscricoes; readonly chave: string } | null
  /** A hora do pedido, no servidor. */
  agora: Date
}

export function SecaoDasInscricoes({ leitura, lado, aviso, agora }: PropsDaSecao) {
  const lida = leitura.situacao === 'disponivel' ? leitura : SEM_NADA
  return (
    <section className={estilos.secao} aria-labelledby={ID_DO_TITULO}>
      <h2 id={ID_DO_TITULO} className={estilos.titulo}>
        {TEXTOS_DA_SECAO.titulo}
      </h2>
      <FormularioDoCronograma
        estadoInicial={estadoInicialDoCronograma(lida, lida.versao)}
        mostra={oQueOsCamposMostram(lida, agora)}
        avisoDeAntes={
          aviso ? (
            <AvisoDaLista chave={aviso.chave}>{AVISOS_DAS_INSCRICOES[aviso.nome]}</AvisoDaLista>
          ) : null
        }
        noLugar={
          leitura.situacao === 'disponivel' ? null : (
            <ForaDoAr endereco={enderecosDasInscricoes(lado).tela} textos={FORA_DO_AR} />
          )
        }
      >
        <CartoesDasInscricoes leitura={leitura} lado={lado} agora={agora} />
      </FormularioDoCronograma>
    </section>
  )
}
