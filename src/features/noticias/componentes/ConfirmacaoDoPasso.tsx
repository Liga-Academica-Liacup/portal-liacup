/*
 * O que se lê antes de publicar, tirar do ar ou arquivar uma notícia (change publicar-noticias, D3): o
 * QuadroDaConfirmacao com as frases, o cartão e o botão das notícias.
 *
 * O CARTÃO É O DO SITE, o mesmo componente com os mesmos dados da leitura pública: o que se lê aqui é o que
 * vai ao ar. Só a foto vem pela porta do painel, porque a do site não abre a de um rascunho. A versão que o
 * botão leva é a desta leitura: se alguém mudar a notícia com a tela aberta, nada acontece, e a lista diz isso.
 */
import { QuadroDaConfirmacao } from '@/componentes/padroes/QuadroDaConfirmacao'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import type { PassoComConfirmacao } from '@/lib/utils/painel-publicado'
import {
  AVISOS_DA_LISTA,
  EFEITO_DO_PASSO,
  PASSO_QUE_NAO_VALE,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import { enderecoDaFoto } from '../endereco-da-foto'
import type { LeituraDaNoticia } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import { FormularioDaAcao } from './FormularioDaAcao'

const TEXTOS = {
  naoVale: PASSO_QUE_NAO_VALE,
  situacoes: ROTULO_DA_SITUACAO,
  cancelar: TEXTOS_DO_FORMULARIO.cancelar,
  voltarALista: TEXTOS_DO_FORMULARIO.voltarALista,
  semConfirmacao: AVISOS_DA_LISTA['sem-confirmacao'],
}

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
  const { titulo } = valores
  const { foto } = leitura.cartao
  const efeito = EFEITO_DO_PASSO[passo][situacao]

  return (
    <QuadroDaConfirmacao
      titulo={titulo}
      situacao={situacao}
      efeitos={efeito ? [efeito] : []}
      textos={{ ...TEXTOS, voceVai: TEXTOS_DA_CONFIRMACAO[passo].voceVai }}
      enderecoDaLista={enderecoDaLista}
      cartao={
        <CartaoDaNoticia
          noticia={leitura.cartao}
          enderecoDaFoto={foto && enderecoDaFoto(lado, foto.arquivo)}
          carregarFoto="ja"
        />
      }
      botao={<FormularioDaAcao acao={passo} noticia={{ id, versao, titulo }} forma="botao" />}
    />
  )
}
