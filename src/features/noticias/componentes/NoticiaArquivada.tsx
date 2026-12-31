/*
 * A notícia arquivada, só para ler (change painel-de-noticias, D7): os mesmos seis campos, em texto, no
 * desenho do LeituraDoArquivado.
 *
 * A foto e a descrição, se há, ficam num cartão ao lado, embaixo do da situação (changes
 * imagem-das-noticias, D7, e painel-de-eventos, D8).
 *
 * O link aparece escrito, e não se abre daqui: quem o digitou foi uma pessoa, e esta tela é de conferência.
 */
import Link from 'next/link'
import { CartaoLateral } from '@/componentes/padroes/CartaoLateral'
import { LeituraDoArquivado } from '@/componentes/padroes/LeituraDoArquivado'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import {
  EXPLICACAO_DA_SITUACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_FOTO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import { ehCategoriaDaNoticia, formatarDataDaNoticia, ROTULO_DA_CATEGORIA } from '../regras'
import { CAMPOS_DO_FORMULARIO, type ValoresDoFormulario } from '../tipos'
import type { FotoGuardadaNaTela } from './CartaoDaImagem'
import { FotoDaNoticia } from './FotoDaNoticia'
import { LugarDaFoto } from './LugarDaFoto'
import estilos from './NoticiaArquivada.module.css'

type PropsDaArquivada = {
  valores: ValoresDoFormulario
  foto: FotoGuardadaNaTela | null
  /** O endereço da lista. */
  enderecoDaLista: string
}

export function NoticiaArquivada({ valores, foto, enderecoDaLista }: PropsDaArquivada) {
  const { categoria, data_noticia } = valores
  const naTela: ValoresDoFormulario = {
    ...valores,
    categoria: ehCategoriaDaNoticia(categoria) ? ROTULO_DA_CATEGORIA[categoria] : '',
    data_noticia: formatarDataDaNoticia(data_noticia),
  }

  return (
    <LeituraDoArquivado
      campos={CAMPOS_DO_FORMULARIO.map((campo) => ({
        nome: TEXTOS_DO_FORMULARIO.campos[campo],
        valor: naTela[campo],
      }))}
    >
      <CartaoLateral
        titulo={ROTULO_DA_SITUACAO.arquivada}
        explicacoes={[EXPLICACAO_DA_SITUACAO.arquivada]}
      >
        <Link href={enderecoDaLista} prefetch={false} className={aparenciaDeBotao('secundario')}>
          {TEXTOS_DO_FORMULARIO.voltarALista}
        </Link>
      </CartaoLateral>
      {foto ? (
        <CartaoLateral titulo={TEXTOS_DA_FOTO.titulo}>
          <LugarDaFoto>
            <FotoDaNoticia {...foto} carregar="ja" />
          </LugarDaFoto>
          {/* O leitor de tela já ouviu a descrição na foto. */}
          <p className={estilos.descricao} aria-hidden="true">
            {foto.descricao}
          </p>
        </CartaoLateral>
      ) : null}
    </LeituraDoArquivado>
  )
}
