/*
 * O que as páginas de confirmação têm em comum, nas duas seções: publicar, tirar do ar e arquivar (changes
 * publicar-noticias, D3, e publicar-eventos, D4). Abrir não muda nada.
 *
 * CADA PASSO É UMA PASTA, e outro nome no fim do endereço não é rota nenhuma: dá página não encontrada, com
 * ou sem sessão. O telas-com-sessao.test.tsx e o telas-dos-eventos.test.tsx conferem que as pastas são as de
 * `PASSOS_COM_CONFIRMACAO`.
 *
 * NADA AQUI PROTEGE: as duas funções leem o conteúdo, e cada página as chama DEPOIS da própria guarda. Ele é
 * lido uma vez só por pedido: o `lerNoticiaDoPainel` e o `lerEventoDoPainel` guardam a resposta pelo que
 * recebem, e por isso as duas os chamam só com o identificador.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { ForaDoAr, type TextosDoForaDoAr } from '@/componentes/padroes/ForaDoAr'
import { ConfirmacaoDoPasso as DoEvento } from '@/features/eventos/componentes/ConfirmacaoDoPasso'
import * as dosEventos from '@/features/eventos/conteudo'
import { lerEventoDoPainel } from '@/features/eventos/dados-do-painel'
import { ConfirmacaoDoPasso as DaNoticia } from '@/features/noticias/componentes/ConfirmacaoDoPasso'
import * as dasNoticias from '@/features/noticias/conteudo'
import { lerNoticiaDoPainel } from '@/features/noticias/dados'
import { ladoDestePedido, type Lado } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import {
  enderecoDoPasso,
  enderecosDaSecao,
  type PassoComConfirmacao,
  type SecaoDoPainel,
} from '@/lib/utils/painel-publicado'
import { TelaDoPainel } from './TelaDoPainel'

export type PropsDaConfirmacao = { params: Promise<{ id: string }> }

type Leitura =
  | { readonly situacao: 'nao-encontrado' | 'indisponivel' }
  | {
      readonly situacao: 'encontrado'
      readonly desenhar: (lado: Lado, enderecoDaLista: string) => ReactNode
    }

type DaSecao = {
  readonly textos: Readonly<Record<PassoComConfirmacao, { readonly pergunta: string }>>
  readonly foraDoAr: TextosDoForaDoAr
  readonly ler: (id: string, passo: PassoComConfirmacao) => Promise<Leitura>
}

const SECOES: Readonly<Record<SecaoDoPainel, DaSecao>> = {
  noticias: {
    textos: dasNoticias.TEXTOS_DA_CONFIRMACAO,
    foraDoAr: dasNoticias.FORA_DO_AR,
    ler: async (id, passo) => {
      const leitura = await lerNoticiaDoPainel(id)
      if (leitura.situacao === 'nao-encontrada') return { situacao: 'nao-encontrado' }
      if (leitura.situacao === 'indisponivel') return { situacao: 'indisponivel' }
      return {
        situacao: 'encontrado',
        desenhar: (lado, enderecoDaLista) => (
          <DaNoticia {...{ passo, leitura, lado, enderecoDaLista }} />
        ),
      }
    },
  },
  eventos: {
    textos: dosEventos.TEXTOS_DA_CONFIRMACAO,
    foraDoAr: dosEventos.FORA_DO_AR,
    ler: async (id, passo) => {
      const leitura = await lerEventoDoPainel(id)
      if (leitura.situacao !== 'encontrado') return leitura
      return {
        situacao: 'encontrado',
        desenhar: (_lado, enderecoDaLista) => <DoEvento {...{ passo, leitura, enderecoDaLista }} />,
      }
    },
  },
}

/** O título da aba é o da tela. Na página de não encontrada, é o dela. */
export async function tituloDaConfirmacao(
  secao: SecaoDoPainel,
  id: string,
  passo: PassoComConfirmacao
): Promise<Metadata> {
  const { ler, textos } = SECOES[secao]
  if ((await ler(id, passo)).situacao === 'nao-encontrado') return {}
  return { title: textos[passo].pergunta + FIM_DO_TITULO }
}

/** A tela. `conta` é o e-mail que a guarda da página devolveu. */
export async function telaDaConfirmacao(
  secao: SecaoDoPainel,
  conta: string,
  id: string,
  passo: PassoComConfirmacao
) {
  const { ler, textos, foraDoAr } = SECOES[secao]
  const leitura = await ler(id, passo)
  if (leitura.situacao === 'nao-encontrado') notFound()
  const lado = await ladoDestePedido()
  return (
    <TelaDoPainel conta={conta} lado={lado} atual={secao} titulo={textos[passo].pergunta}>
      {leitura.situacao === 'encontrado' ? (
        leitura.desenhar(lado, enderecosDaSecao(lado, secao).lista)
      ) : (
        <ForaDoAr endereco={enderecoDoPasso(lado, secao, id, passo)} textos={foraDoAr} />
      )}
    </TelaDoPainel>
  )
}
