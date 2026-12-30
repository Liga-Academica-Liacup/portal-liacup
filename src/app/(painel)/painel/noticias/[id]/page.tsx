import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FormularioDaNoticia } from '@/features/noticias/componentes/FormularioDaNoticia'
import { NoticiaArquivada } from '@/features/noticias/componentes/NoticiaArquivada'
import { NoticiaForaDoAr } from '@/features/noticias/componentes/NoticiaForaDoAr'
import { TEXTOS_DO_FORMULARIO } from '@/features/noticias/conteudo'
import { lerNoticiaDoPainel } from '@/features/noticias/dados'
import { OPCOES_DE_CATEGORIA } from '@/features/noticias/opcoes-de-categoria'
import { estadoDaEdicao, estadoDaNoticiaNova } from '@/features/noticias/regras'
import type { LeituraDaNoticia } from '@/features/noticias/tipos'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido, type Lado } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { enderecoDaNoticia, enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { TelaDoPainel } from '../../../TelaDoPainel'

/*
 * A edição de uma notícia (change painel-de-noticias, D7). A arquivada abre só para leitura. O
 * identificador vem do endereço: o que não existe e o malformado dão a mesma página de não encontrada.
 */
export const metadata: Metadata = { title: TEXTOS_DO_FORMULARIO.tituloDaEdicao + FIM_DO_TITULO }

type PropsDaPagina = { params: Promise<{ id: string }> }

export default async function PaginaDaEdicao({ params }: PropsDaPagina) {
  const { email } = await exigirPapelDaDiretoria()
  const { id } = await params
  const leitura = await lerNoticiaDoPainel(id)
  if (leitura.situacao === 'nao-encontrada') notFound()
  const lado = await ladoDestePedido()
  const lida = leitura.situacao === 'encontrada' ? leitura.noticia.situacao : null
  const { tituloDaArquivada, tituloDaEdicao, subtitulo } = TEXTOS_DO_FORMULARIO
  return (
    <TelaDoPainel
      conta={email}
      lado={lado}
      atual="noticias"
      titulo={lida === 'arquivada' ? tituloDaArquivada : tituloDaEdicao}
      subtitulo={lida && lida !== 'arquivada' ? subtitulo : undefined}
    >
      <Conteudo id={id} leitura={leitura} lado={lado} />
    </TelaDoPainel>
  )
}

type PropsDoConteudo = {
  /** O do endereço, e não o que se leu: ele não muda de uma leitura para a outra. */
  id: string
  leitura: Exclude<LeituraDaNoticia, { situacao: 'nao-encontrada' }>
  lado: Lado
}

/* Sempre o formulário, no mesmo lugar: depois de um envio, é ele que tem o que a pessoa digitou. O que não
   se edita vai em `noLugar`, e só aparece a quem ainda não enviou nada. */
function Conteudo({ id, leitura, lado }: PropsDoConteudo) {
  const noticia = leitura.situacao === 'encontrada' ? leitura.noticia : null
  const situacao = noticia && noticia.situacao !== 'arquivada' ? noticia.situacao : null
  const noLugar = !noticia ? (
    <NoticiaForaDoAr endereco={enderecoDaNoticia(lado, id)} />
  ) : situacao === null ? (
    <NoticiaArquivada
      valores={noticia.valores}
      enderecoDaLista={enderecosDoPainel(lado).noticias}
    />
  ) : null
  return (
    <FormularioDaNoticia
      key={id}
      noticia={{ id, situacao }}
      estadoInicial={noticia ? estadoDaEdicao(noticia) : estadoDaNoticiaNova('')}
      categorias={OPCOES_DE_CATEGORIA}
      noLugar={noLugar}
    />
  )
}
