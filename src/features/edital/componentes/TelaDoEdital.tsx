/*
 * A tela "Processo seletivo" do painel (change edital-como-arquivo, D8): o aviso de depois de uma ação, "Enviar um edital" e,
 * ao lado, "No site" e, só quando há um, "À espera".
 *
 * COM O BANCO FORA, a tela diz isso, e nunca que não há edital. Depois de um envio, o formulário fica, com o digitado, e é o
 * cartão "No site" que o diz.
 */
import Link from 'next/link'
import { AvisoDaLista } from '@/componentes/padroes/AvisoDaLista'
import { CartaoLateral } from '@/componentes/padroes/CartaoLateral'
import { ForaDoAr } from '@/componentes/padroes/ForaDoAr'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDoProcessoSeletivo } from '@/lib/utils/painel-publicado'
import { AVISOS_DO_EDITAL, FORA_DO_AR, nomeDoEdital, TEXTOS_DA_TELA } from '../conteudo'
import { enderecoDoEditalNoPainel } from '../enderecos'
import { estadoInicialDoEnvio, pesoParaMostrar, type AvisoDoEdital } from '../regras'
import type { Edital, LeituraDoPainel } from '../tipos'
import { EnvioDoEdital } from './EnvioDoEdital'
import estilos from './TelaDoEdital.module.css'

const { noSite: NO_SITE, aEspera: A_ESPERA, baixar } = TEXTOS_DA_TELA

type PropsDaTela = {
  leitura: LeituraDoPainel
  lado: Lado
  /** O que o endereço pede, ou `null`. A chave é uma por resposta do servidor. */
  aviso: { readonly nome: AvisoDoEdital; readonly chave: string } | null
}

export function TelaDoEdital({ leitura, lado, aviso }: PropsDaTela) {
  const lido = leitura.situacao === 'disponivel' ? leitura : null
  return (
    <EnvioDoEdital
      estadoInicial={estadoInicialDoEnvio(lido?.versao ?? '')}
      substitui={Boolean(lido?.aEspera)}
      avisoDeAntes={
        aviso ? (
          <AvisoDaLista chave={aviso.chave}>{AVISOS_DO_EDITAL[aviso.nome]}</AvisoDaLista>
        ) : null
      }
      noLugar={
        lido ? null : (
          <ForaDoAr endereco={enderecosDoProcessoSeletivo(lado).tela} textos={FORA_DO_AR} />
        )
      }
    >
      <CartaoNoSite edital={lido ? lido.noSite : 'nao-se-sabe'} lado={lado} />
      {lido?.aEspera ? <CartaoAEspera edital={lido.aEspera} lado={lado} /> : null}
    </EnvioDoEdital>
  )
}

function CartaoNoSite({ edital, lado }: { edital: Edital | null | 'nao-se-sabe'; lado: Lado }) {
  if (edital === null || edital === 'nao-se-sabe')
    return (
      <CartaoLateral titulo={NO_SITE.titulo}>
        <p className={estilos.dados}>{edital === null ? NO_SITE.vazio : FORA_DO_AR.titulo}</p>
      </CartaoLateral>
    )
  return (
    <CartaoLateral titulo={NO_SITE.titulo}>
      <strong>{nomeDoEdital(edital.numero)}</strong>
      <p className={estilos.dados}>{NO_SITE.dados(pesoParaMostrar(edital.tamanho))}</p>
      <div className={estilos.botoes}>
        {/* Um <a> comum, porque leva a um arquivo. */}
        <a
          href={enderecoDoEditalNoPainel(lado, edital.arquivo)}
          className={aparenciaDeBotao('secundario')}
        >
          {baixar}
        </a>
        <Link
          href={enderecosDoProcessoSeletivo(lado)['tirar-do-ar']}
          prefetch={false}
          className={aparenciaDeBotao('secundario')}
        >
          {NO_SITE.tirarDoAr}
        </Link>
      </div>
    </CartaoLateral>
  )
}

function CartaoAEspera({ edital, lado }: { edital: Edital; lado: Lado }) {
  const { publicar, descartar } = enderecosDoProcessoSeletivo(lado)
  return (
    <CartaoLateral titulo={A_ESPERA.titulo}>
      <strong>{nomeDoEdital(edital.numero)}</strong>
      <p className={estilos.dados}>{A_ESPERA.dados(pesoParaMostrar(edital.tamanho))}</p>
      <div className={estilos.botoes}>
        <Link href={publicar} prefetch={false} className={aparenciaDeBotao('primario')}>
          {A_ESPERA.revisar}
        </Link>
        <Link href={descartar} prefetch={false} className={aparenciaDeBotao('secundario')}>
          {A_ESPERA.descartar}
        </Link>
      </div>
    </CartaoLateral>
  )
}
