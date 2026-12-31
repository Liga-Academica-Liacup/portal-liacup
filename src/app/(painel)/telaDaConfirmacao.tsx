/*
 * O que as três páginas de confirmação têm em comum: publicar, tirar do ar e arquivar (change
 * publicar-noticias, D3). Abrir não muda nada.
 *
 * CADA PASSO É UMA PASTA, e outro nome no fim do endereço não é rota nenhuma: dá página não encontrada, com
 * ou sem sessão. O telas-com-sessao.test.tsx confere que as pastas são as de `PASSOS_COM_CONFIRMACAO`.
 *
 * NADA AQUI PROTEGE: as duas funções leem a notícia, e cada página as chama DEPOIS da própria guarda. A
 * notícia é lida uma vez só por pedido: ver o `lerNoticiaDoPainel`.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ConfirmacaoDoPasso } from '@/features/noticias/componentes/ConfirmacaoDoPasso'
import { NoticiaForaDoAr } from '@/features/noticias/componentes/NoticiaForaDoAr'
import { TEXTOS_DA_CONFIRMACAO } from '@/features/noticias/conteudo'
import { lerNoticiaDoPainel } from '@/features/noticias/dados'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import {
  enderecoDaConfirmacao,
  enderecosDoPainel,
  type PassoComConfirmacao,
} from '@/lib/utils/painel-publicado'
import { TelaDoPainel } from './TelaDoPainel'

export type PropsDaConfirmacao = { params: Promise<{ id: string }> }

/** O título da aba é o da tela. Na página de não encontrada, é o dela. */
export async function tituloDaConfirmacao(
  id: string,
  passo: PassoComConfirmacao
): Promise<Metadata> {
  if ((await lerNoticiaDoPainel(id)).situacao === 'nao-encontrada') return {}
  return { title: TEXTOS_DA_CONFIRMACAO[passo].pergunta + FIM_DO_TITULO }
}

/** A tela. `conta` é o e-mail que a guarda da página devolveu. */
export async function telaDaConfirmacao(conta: string, id: string, passo: PassoComConfirmacao) {
  const leitura = await lerNoticiaDoPainel(id)
  if (leitura.situacao === 'nao-encontrada') notFound()
  const lado = await ladoDestePedido()
  return (
    <TelaDoPainel
      conta={conta}
      lado={lado}
      atual="noticias"
      titulo={TEXTOS_DA_CONFIRMACAO[passo].pergunta}
    >
      {leitura.situacao === 'encontrada' ? (
        <ConfirmacaoDoPasso
          passo={passo}
          leitura={leitura}
          lado={lado}
          enderecoDaLista={enderecosDoPainel(lado).noticias}
        />
      ) : (
        <NoticiaForaDoAr endereco={enderecoDaConfirmacao(lado, id, passo)} />
      )}
    </TelaDoPainel>
  )
}
