/*
 * Os estados do CampoDeArquivo e da CaixaDeMarcacao. Ficam fora do CampoDemo para cada arquivo caber no
 * limite de linhas.
 */
import { CaixaDeMarcacao } from '@/componentes/ui/CaixaDeMarcacao'
import { CampoDeArquivo } from '@/componentes/ui/CampoDeArquivo'
import { Amostra, Secao } from './Secao'

const TIPOS = 'image/png,image/jpeg'

export function ArquivoECaixaDemo() {
  return (
    <Secao
      titulo="Arquivo e caixa de marcar"
      descricao="O rótulo do arquivo tem a aparência de um botão, e o nome do que foi escolhido aparece embaixo. Sem JavaScript, no lugar dos dois fica o campo do navegador."
    >
      <Amostra rotulo="Arquivo">
        <CampoDeArquivo rotulo="Escolher um arquivo" nome="arquivo" tipos={TIPOS} />
      </Amostra>

      <Amostra rotulo="Arquivo com ajuda e com erro">
        <CampoDeArquivo
          rotulo="Escolher outro arquivo"
          nome="outro-arquivo"
          tipos={TIPOS}
          ajuda="JPG ou PNG."
          erro="Este arquivo não serve."
        />
      </Amostra>

      <Amostra rotulo="Caixa — desmarcada, marcada e com ajuda">
        <CaixaDeMarcacao rotulo="Quero receber" nome="receber" valor="sim" />
        <CaixaDeMarcacao rotulo="Já li" nome="li" valor="sim" marcadaNoInicio />
        <CaixaDeMarcacao
          rotulo="Tirar o arquivo"
          nome="tirar"
          valor="sim"
          ajuda="Só vale ao salvar."
        />
      </Amostra>
    </Secao>
  )
}
