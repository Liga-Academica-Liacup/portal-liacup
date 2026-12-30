/*
 * O QUE É
 * A escolha de um arquivo do aparelho, com o <input type="file"> do navegador: rótulo, ajuda e erro ligados
 * a ele, como no Campo (change imagem-das-noticias, D7).
 *
 * QUANDO USAR
 * Num formulário que envia um arquivo, como a foto de uma notícia.
 *
 * O RÓTULO TEM A APARÊNCIA DE UM BOTÃO, e o campo embaixo mostra o nome do arquivo escolhido. O botão que o
 * navegador desenha dentro do campo some, porque o texto dele não se escolhe. Os dois abrem a lista de
 * arquivos; no teclado, o foco é um só, o do campo. "Nenhum arquivo escolhido" é do navegador, no idioma do
 * aparelho.
 *
 * ARMADILHA
 * O nome do arquivo não volta: depois de um envio sem JavaScript, o navegador esvazia o campo. Quem usa diz
 * isso na `ajuda`.
 *
 * `tipos` só filtra o que a lista mostra. Quem confere o arquivo é o servidor.
 */
import { useId, type Ref } from 'react'
import estilos from './Campo.module.css'
import doArquivo from './CampoDeArquivo.module.css'
import { ligarAoControle, MolduraDoCampo, type TextosDoCampo } from './MolduraDoCampo'

type PropsDoArquivo = TextosDoCampo & {
  nome: string
  /** O `accept` do navegador, como "image/png,image/jpeg". */
  tipos: string
  /** O arquivo escolhido, ou nulo se a pessoa desistiu. */
  aoEscolher?: (arquivo: File | null) => void
  ref?: Ref<HTMLInputElement>
}

export function CampoDeArquivo(props: PropsDoArquivo) {
  const { nome, tipos, aoEscolher = undefined, ref = undefined } = props
  const { rotulo, ajuda = undefined, erro = undefined, rotuloEscondido = false } = props
  const textos = { rotulo, ajuda, erro, rotuloEscondido }
  const id = useId()
  const classes = [estilos.controle, doArquivo.arquivo, erro ? estilos.comErro : '']

  return (
    <MolduraDoCampo id={id} {...textos} formaDoRotulo="botao">
      <input
        {...ligarAoControle(id, textos)}
        ref={ref}
        type="file"
        name={nome}
        accept={tipos}
        onChange={aoEscolher && ((evento) => aoEscolher(evento.target.files?.[0] ?? null))}
        className={classes.filter(Boolean).join(' ')}
      />
    </MolduraDoCampo>
  )
}
