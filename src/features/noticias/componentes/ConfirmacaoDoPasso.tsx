/*
 * O que se lê antes de publicar, tirar do ar ou arquivar (change publicar-noticias, D3): o título da
 * notícia, o que vai acontecer, o cartão como quem visita o site o vê, "Cancelar" e o botão. A pergunta é o
 * título da tela.
 *
 * O CARTÃO É O DO SITE, o mesmo componente com os mesmos dados da leitura pública: o que se lê aqui é o que
 * vai ao ar. Só a foto vem pela porta do painel, porque a do site não abre a de um rascunho. A versão que o botão leva é a desta leitura: se alguém mudar a notícia com a tela aberta, nada
 * acontece, e a lista diz isso.
 *
 * Fora da situação de partida, só a situação de agora e a volta à lista.
 */
import Link from 'next/link'
import { EtiquetaDaSituacao } from '@/componentes/padroes/EtiquetaDaSituacao'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import type { PassoComConfirmacao } from '@/lib/utils/painel-publicado'
import {
  EFEITO_DO_PASSO,
  PASSO_QUE_NAO_VALE,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import { enderecoDaFoto } from '../endereco-da-foto'
import type { LeituraDaNoticia } from '../tipos'
import { AvisoDaFalha } from './AvisoDaFalha'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import estilos from './ConfirmacaoDoPasso.module.css'
import { FormularioDaAcao } from './FormularioDaAcao'

type PropsDaConfirmacao = {
  passo: PassoComConfirmacao
  leitura: Extract<LeituraDaNoticia, { situacao: 'encontrada' }>
  /** O endereço da lista. */
  enderecoDaLista: string
  /** O lado do pedido, para o endereço da foto. */
  lado: Lado
}

export function ConfirmacaoDoPasso(props: PropsDaConfirmacao) {
  const { passo, leitura, enderecoDaLista, lado } = props
  const { id, versao, situacao, valores } = leitura.noticia
  const { foto } = leitura.cartao
  const efeito = EFEITO_DO_PASSO[passo][situacao]
  const volta = (
    <Link href={enderecoDaLista} prefetch={false} className={aparenciaDeBotao('secundario')}>
      {efeito ? TEXTOS_DO_FORMULARIO.cancelar : TEXTOS_DO_FORMULARIO.voltarALista}
    </Link>
  )

  if (!efeito)
    return (
      <div className={estilos.quadro}>
        <p className={estilos.frase}>
          {PASSO_QUE_NAO_VALE}{' '}
          <EtiquetaDaSituacao situacao={situacao} rotulos={ROTULO_DA_SITUACAO} />
        </p>
        <div className={estilos.botoes}>{volta}</div>
      </div>
    )

  return (
    <div className={estilos.quadro}>
      <p className={estilos.frase}>
        {TEXTOS_DA_CONFIRMACAO[passo].voceVai} <strong>{valores.titulo}</strong>
      </p>
      <p className={estilos.efeito}>{efeito}</p>
      <CartaoDaNoticia
        noticia={leitura.cartao}
        enderecoDaFoto={foto && enderecoDaFoto(lado, foto.arquivo)}
        carregarFoto="ja"
      />
      <div>
        <AvisoDaFalha>
          <div className={estilos.botoes}>
            {volta}
            <FormularioDaAcao
              acao={passo}
              noticia={{ id, versao, titulo: valores.titulo }}
              forma="botao"
            />
          </div>
        </AvisoDaFalha>
      </div>
    </div>
  )
}
