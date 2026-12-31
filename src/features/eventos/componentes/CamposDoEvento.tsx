/*
 * Os nove campos do evento, na ordem do protótipo (change painel-de-eventos, D4, D6 e D9). O `name` de cada um é o que a
 * ação lê. O cartão em volta é do FormularioDoPainel.
 *
 * O FIM QUE ESTA TELA NÃO SABE MOSTRAR: só nesse caso há a caixa "Apagar o fim gravado", junto do campo do fim, e o campo
 * escondido que diz ao servidor que ela estava na tela. O erro do campo já traz o dia e a hora gravados ao abrir.
 */
import { CaixaDeMarcacao } from '@/componentes/ui/CaixaDeMarcacao'
import { Campo } from '@/componentes/ui/Campo'
import { TEXTOS_DO_FORMULARIO } from '../conteudo'
import { CAMPOS_DO_FIM_GRAVADO, type CampoDoFormulario, type EstadoDoFormulario } from '../tipos'

const { campos, ajudas, opcional, exemploDoLink, apagarOFim } = TEXTOS_DO_FORMULARIO
const { ha, apagar, sim } = CAMPOS_DO_FIM_GRAVADO

export function CamposDoEvento({ estado }: { estado: EstadoDoFormulario }) {
  const { valores, erros, fimGravado } = estado
  const doCampo = (nome: CampoDoFormulario) => ({
    nome,
    rotulo: campos[nome],
    valorInicial: valores[nome],
    erro: erros[nome] ?? undefined,
  })
  const doOpcional = (nome: Exclude<CampoDoFormulario, 'titulo' | 'data'>) => ({
    ...doCampo(nome),
    rotulo: `${campos[nome]} ${opcional}`,
  })

  return (
    <>
      <Campo {...doCampo('titulo')} obrigatorio />
      <Campo {...doCampo('data')} tipo="data" obrigatorio />
      <Campo {...doOpcional('tipo')} ajuda={ajudas.tipo} />
      <Campo {...doOpcional('descricao')} tipo="textarea" ajuda={ajudas.descricao} />
      <Campo {...doOpcional('local')} />
      <Campo {...doOpcional('inicio')} tipo="hora" ajuda={ajudas.inicio} />
      <div>
        <Campo {...doOpcional('fim')} tipo="hora" ajuda={ajudas.fim} />
        {fimGravado ? (
          <>
            <input type="hidden" name={ha} value={sim} />
            <CaixaDeMarcacao
              nome={apagar}
              valor={sim}
              rotulo={apagarOFim}
              marcadaNoInicio={fimGravado.apagar}
            />
          </>
        ) : null}
      </div>
      <Campo {...doOpcional('observacao')} ajuda={ajudas.observacao} />
      <Campo
        {...doOpcional('inscricao_url')}
        tipo="link"
        ajuda={ajudas.inscricao_url}
        placeholder={exemploDoLink}
      />
    </>
  )
}
