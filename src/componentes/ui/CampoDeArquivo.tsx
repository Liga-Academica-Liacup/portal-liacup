'use client'

/*
 * O QUE É
 * A escolha de um arquivo do aparelho, com o <input type="file"> do navegador: rótulo, ajuda e erro ligados
 * a ele, como no Campo (change imagem-das-noticias, D7).
 *
 * QUANDO USAR
 * Num formulário que envia um arquivo, como a foto de uma notícia.
 *
 * UM CONTROLE SÓ NA TELA (Gabriel, 30/12/2026, Emenda 1). COM JAVASCRIPT, o rótulo com a aparência de botão e,
 * depois da escolha, o nome do arquivo em texto. O campo fica transparente, do tamanho do botão e no lugar dele:
 * recebe o foco do teclado e é o que o leitor de tela lê. SEM JAVASCRIPT, só o campo do navegador, que é quem
 * mostra o que foi escolhido, e o rótulo fica para o leitor de tela. Quem decide é o CSS, antes de a página ser
 * desenhada. O navegador que não conhece a regra mostra só o campo dele.
 *
 * O NOME VEM DO CAMPO, lido a cada desenho, e não de uma cópia: some quando a pessoa desiste, quando quem usa
 * esvazia o campo e quando o formulário é limpo, e aparece no arquivo escolhido antes de o JavaScript chegar.
 *
 * ARMADILHA
 * O nome do arquivo não volta: depois de um envio sem JavaScript, o navegador esvazia o campo. Quem usa diz
 * isso na `ajuda`.
 *
 * `tipos` só filtra o que a lista mostra. Quem confere o arquivo é o servidor.
 */
import { useCallback, useId, useSyncExternalStore, type Ref } from 'react'
import { aparenciaDeBotao, type LarguraDoBotao } from './aparencia-de-botao'
import estilos from './Campo.module.css'
import doArquivo from './CampoDeArquivo.module.css'
import { ligarAoControle, MolduraDoCampo, type TextosDoCampo } from './MolduraDoCampo'

type PropsDoArquivo = Omit<TextosDoCampo, 'rotuloEscondido'> & {
  nome: string
  /** O `accept` do navegador, como "image/png,image/jpeg". */
  tipos: string
  /** O arquivo escolhido, ou nulo se a pessoa desistiu. */
  aoEscolher?: (arquivo: File | null) => void
  /** A do botão desenhado. Sem JavaScript, o campo do navegador ocupa sempre a largura toda. Padrão: `total`. */
  largura?: LarguraDoBotao
  ref?: Ref<HTMLInputElement>
}

export function CampoDeArquivo(props: PropsDoArquivo) {
  const { nome, tipos, aoEscolher = undefined, ref = undefined, largura = 'total' } = props
  const { rotulo, ajuda = undefined, erro = undefined } = props
  const textos = { rotulo, ajuda, erro }
  const id = useId()
  const ligacao = ligarAoControle(id, textos)
  const escolhido = useNomeDoArquivo(ligacao.id)
  const classes = [estilos.controle, doArquivo.arquivo, erro ? estilos.comErro : '']

  return (
    <MolduraDoCampo id={id} {...textos} lugarDoRotulo="no-controle">
      <div
        className={`${doArquivo.controle}${largura === 'natural' ? ` ${doArquivo.natural}` : ''}`}
      >
        <div className={doArquivo.botao}>
          <label htmlFor={ligacao.id} className={aparenciaDeBotao('secundario', largura)}>
            {rotulo}
          </label>
        </div>
        <input
          {...ligacao}
          ref={ref}
          type="file"
          name={nome}
          accept={tipos}
          onChange={aoEscolher && ((evento) => aoEscolher(evento.target.files?.[0] ?? null))}
          className={classes.filter(Boolean).join(' ')}
        />
      </div>
      {escolhido ? <p className={doArquivo.escolhido}>{escolhido}</p> : null}
    </MolduraDoCampo>
  )
}

/** O nome do arquivo que está no campo agora, ou nulo. No servidor, nulo. */
function useNomeDoArquivo(id: string): string | null {
  const ouvir = useCallback(
    (avisar: () => void) => {
      const campo = campoCom(id)
      const formulario = campo?.form
      /* O formulário avisa antes de se limpar: a leitura espera ele acabar. */
      const depoisDeLimpar = () => void setTimeout(avisar)
      campo?.addEventListener('change', avisar)
      formulario?.addEventListener('reset', depoisDeLimpar)
      return () => {
        campo?.removeEventListener('change', avisar)
        formulario?.removeEventListener('reset', depoisDeLimpar)
      }
    },
    [id]
  )
  return useSyncExternalStore(
    ouvir,
    () => campoCom(id)?.files?.[0]?.name ?? null,
    () => null
  )
}

const campoCom = (id: string) => document.getElementById(id) as HTMLInputElement | null
