/*
 * As ações de uma notícia na lista do painel, em ícones (change publicar-noticias, D8): o AcoesDaSituacao com os
 * rótulos e o "Restaurar" das notícias.
 */
import { AcoesDaSituacao } from '@/componentes/padroes/AcoesDaSituacao'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { ROTULO_DA_ACAO, TEXTOS_DA_LISTA } from '../conteudo'
import type { NoticiaDaLista } from '../tipos'
import { FormularioDaAcao } from './FormularioDaAcao'

const ROTULOS = {
  ...ROTULO_DA_ACAO,
  editar: TEXTOS_DA_LISTA.editar,
  abrir: TEXTOS_DA_LISTA.abrir,
}

type PropsDasAcoes = {
  noticia: Pick<NoticiaDaLista, 'id' | 'titulo' | 'situacao' | 'versao'>
  lado: Lado
}

export function AcoesDaNoticia({ noticia, lado }: PropsDasAcoes) {
  return (
    <AcoesDaSituacao
      secao="noticias"
      lado={lado}
      item={noticia}
      rotulos={ROTULOS}
      restaurar={<FormularioDaAcao acao="restaurar" noticia={noticia} forma="icone" />}
    />
  )
}
