import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ForaDoAr } from '@/componentes/padroes/ForaDoAr'
import { EventoArquivado } from '@/features/eventos/componentes/EventoArquivado'
import { FormularioDoEvento } from '@/features/eventos/componentes/FormularioDoEvento'
import { FORA_DO_AR, TEXTOS_DO_FORMULARIO } from '@/features/eventos/conteudo'
import { lerEventoDoPainel } from '@/features/eventos/dados-do-painel'
import { estadoDaEdicao, estadoDoEventoNovo } from '@/features/eventos/regras-do-formulario'
import type { LeituraDoEvento } from '@/features/eventos/tipos'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido, type Lado } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { enderecoDaEdicao, enderecosDaSecao } from '@/lib/utils/painel-publicado'
import { TelaDoPainel } from '../../../TelaDoPainel'

/*
 * A edição de um evento, também do que já passou (change painel-de-eventos, D6). O arquivado abre só para leitura. O
 * identificador vem do endereço: o que não existe e o malformado dão a mesma página de não encontrada.
 */
type PropsDaPagina = { params: Promise<{ id: string }> }

const { tituloDoArquivado, tituloDaEdicao, subtitulo } = TEXTOS_DO_FORMULARIO

const situacaoLida = (leitura: LeituraDoEvento) =>
  leitura.situacao === 'encontrado' ? leitura.evento.situacao : null
const tituloDaTela = (leitura: LeituraDoEvento) =>
  situacaoLida(leitura) === 'arquivada' ? tituloDoArquivado : tituloDaEdicao

/**
 * O título da aba é o da tela, também no arquivado e no conflito: os dois saem da mesma leitura, que o
 * `lerEventoDoPainel` só faz uma vez por página. Só se lê depois da guarda.
 */
export async function generateMetadata({ params }: PropsDaPagina): Promise<Metadata> {
  await exigirPapelDaDiretoria()
  const leitura = await lerEventoDoPainel((await params).id)
  return leitura.situacao === 'nao-encontrado'
    ? {}
    : { title: tituloDaTela(leitura) + FIM_DO_TITULO }
}

export default async function PaginaDaEdicao({ params }: PropsDaPagina) {
  const { email } = await exigirPapelDaDiretoria()
  const { id } = await params
  const leitura = await lerEventoDoPainel(id)
  if (leitura.situacao === 'nao-encontrado') notFound()
  const lado = await ladoDestePedido()
  const lida = situacaoLida(leitura)
  return (
    <TelaDoPainel
      conta={email}
      lado={lado}
      atual="eventos"
      titulo={tituloDaTela(leitura)}
      subtitulo={lida && lida !== 'arquivada' ? subtitulo : undefined}
    >
      <Conteudo id={id} leitura={leitura} lado={lado} />
    </TelaDoPainel>
  )
}

type PropsDoConteudo = {
  /** O do endereço, e não o que se leu: ele não muda de uma leitura para a outra. */
  id: string
  leitura: Exclude<LeituraDoEvento, { situacao: 'nao-encontrado' }>
  lado: Lado
}

/* Sempre o formulário, no mesmo lugar: depois de um envio, é ele que tem o que a pessoa digitou. O que não
   se edita vai em `noLugar`, e só aparece a quem ainda não enviou nada. */
function Conteudo({ id, leitura, lado }: PropsDoConteudo) {
  const evento = leitura.situacao === 'encontrado' ? leitura.evento : null
  const situacao = evento && evento.situacao !== 'arquivada' ? evento.situacao : null
  const noLugar = !evento ? (
    <ForaDoAr endereco={enderecoDaEdicao(lado, 'eventos', id)} textos={FORA_DO_AR} />
  ) : situacao === null ? (
    <EventoArquivado evento={evento} enderecoDaLista={enderecosDaSecao(lado, 'eventos').lista} />
  ) : null
  return (
    <FormularioDoEvento
      key={id}
      evento={{ id, situacao }}
      estadoInicial={evento ? estadoDaEdicao(evento) : estadoDoEventoNovo()}
      noLugar={noLugar}
    />
  )
}
