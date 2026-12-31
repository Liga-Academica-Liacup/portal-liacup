/*
 * Os seis campos da notícia (change painel-de-noticias, D7 e D8). O `name` de cada um é o que a ação lê.
 *
 * A FONTE É UM SETOR OU UM VEÍCULO, e nunca uma pessoa: o aviso é a ajuda do campo, e por isso o leitor de
 * tela o lê junto com o nome dele, antes de a pessoa digitar.
 */
import { Campo } from '@/componentes/ui/Campo'
import { Selecao, type OpcaoDaSelecao } from '@/componentes/ui/Selecao'
import { TEXTOS_DO_FORMULARIO } from '../conteudo'
import type { CampoDoFormulario, EstadoDoFormulario } from '../tipos'
import estilos from './FormularioDaNoticia.module.css'

const { campos, semCategoria, opcional, ajudaDaFonte, ajudaDoLink, exemploDoLink } =
  TEXTOS_DO_FORMULARIO

type PropsDosCampos = {
  estado: EstadoDoFormulario
  categorias: readonly OpcaoDaSelecao[]
}

export function CamposDaNoticia({ estado: { valores, erros }, categorias }: PropsDosCampos) {
  const doCampo = (nome: CampoDoFormulario) => ({
    nome,
    rotulo: campos[nome],
    valorInicial: valores[nome],
    erro: erros[nome] ?? undefined,
  })
  const doOpcional = (nome: 'fonte' | 'link_externo') => ({
    ...doCampo(nome),
    rotulo: `${campos[nome]} ${opcional}`,
  })

  return (
    <div className={estilos.cartao}>
      <Campo {...doCampo('titulo')} obrigatorio />
      <Selecao
        {...doCampo('categoria')}
        opcoes={categorias}
        textoSemEscolha={semCategoria}
        obrigatorio
      />
      <Campo {...doCampo('resumo')} tipo="textarea" obrigatorio />
      <Campo {...doOpcional('fonte')} ajuda={ajudaDaFonte} />
      <Campo {...doCampo('data_noticia')} tipo="data" obrigatorio />
      <Campo
        {...doOpcional('link_externo')}
        tipo="link"
        ajuda={ajudaDoLink}
        placeholder={exemploDoLink}
      />
    </div>
  )
}
