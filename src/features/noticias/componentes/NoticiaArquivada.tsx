/*
 * A notícia arquivada, só para ler (change painel-de-noticias, D7): os mesmos seis campos, em texto, e
 * nenhum formulário. Campo desabilitado não serviria: ele fica claro demais para ler.
 *
 * A foto e a descrição, se há, ficam num cartão ao lado, como no formulário (change imagem-das-noticias, D7).
 *
 * O link aparece escrito, e não se abre daqui: quem o digitou foi uma pessoa, e esta tela é de conferência.
 */
import Link from 'next/link'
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
import estilos from './FormularioDaNoticia.module.css'
import { FotoDaNoticia } from './FotoDaNoticia'
import { LugarDaFoto } from './LugarDaFoto'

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
    <div className={estilos.formulario}>
      <dl className={estilos.cartao}>
        {CAMPOS_DO_FORMULARIO.filter((campo) => naTela[campo] !== '').map((campo) => (
          <div key={campo}>
            <dt className={estilos.nome}>{TEXTOS_DO_FORMULARIO.campos[campo]}</dt>
            <dd className={estilos.valor}>{naTela[campo]}</dd>
          </div>
        ))}
      </dl>
      <div className={estilos.coluna}>
        {foto ? (
          <div className={estilos.lateral}>
            <h2 className={estilos.tituloDoCartao}>{TEXTOS_DA_FOTO.titulo}</h2>
            <LugarDaFoto>
              <FotoDaNoticia {...foto} carregar="ja" />
            </LugarDaFoto>
            {/* O leitor de tela já ouviu a descrição na foto. */}
            <p className={estilos.explicacao} aria-hidden="true">
              {foto.descricao}
            </p>
          </div>
        ) : null}
        <div className={estilos.lateral}>
          <h2 className={estilos.tituloDoCartao}>{ROTULO_DA_SITUACAO.arquivada}</h2>
          <p className={estilos.explicacao}>{EXPLICACAO_DA_SITUACAO.arquivada}</p>
          <Link href={enderecoDaLista} prefetch={false} className={aparenciaDeBotao('secundario')}>
            {TEXTOS_DO_FORMULARIO.voltarALista}
          </Link>
        </div>
      </div>
    </div>
  )
}
