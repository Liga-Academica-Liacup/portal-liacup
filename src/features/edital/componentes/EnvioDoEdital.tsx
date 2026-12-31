'use client'

/*
 * "Enviar um edital", o que está ao lado dele e o aviso da ação de antes (change edital-como-arquivo, D8).
 *
 * O ENVIO, o foco no erro, o que foi digitado e o que toma o lugar da tela são do `useEnvioDoFormulario`, igual em todas as
 * seções do painel. A versão escondida é a do `estado`, e não a que a página acabou de ler: o motivo está lá.
 *
 * A PÁGINA O DESENHA SEMPRE, no mesmo lugar, também quando o que se vê é o `noLugar`: é assim que o React entrega a
 * resposta do envio sem JavaScript. Por isso o aviso e os cartões passam por aqui: o aviso da ação de antes sai quando já
 * há resposta de um envio, porque sem JavaScript o endereço continua com ele.
 *
 * O ARQUIVO GRANDE DEMAIS não sai do aparelho: a frase aparece na escolha, e o envio para aqui. O resto quem confere é o
 * servidor.
 */
import { useActionState, useState, type ReactNode } from 'react'
import { AnuncioDoEnvio } from '@/componentes/padroes/AnuncioDoEnvio'
import { CartaoLateral } from '@/componentes/padroes/CartaoLateral'
import { useEnvioDoFormulario } from '@/componentes/padroes/use-envio-do-formulario'
import { Aviso } from '@/componentes/ui/Aviso'
import { Botao } from '@/componentes/ui/Botao'
import { Campo } from '@/componentes/ui/Campo'
import { CampoDeArquivo } from '@/componentes/ui/CampoDeArquivo'
import { arquivoEscolhido } from '@/lib/utils/arquivo-escolhido'
import { PESO_MAXIMO_DO_PDF } from '@/lib/utils/peso-do-pdf'
import { enviarEdital } from '../acoes'
import { ERRO_DO_NUMERO, ERROS_DO_ARQUIVO, TEXTOS_DA_TELA, TEXTOS_DO_ENVIO } from '../conteudo'
import { CAMPOS_DO_ENVIO, ehNumeroDeEdital, estadoInicialDoEnvio } from '../regras'
import type { EstadoDoEnvio } from '../tipos'
import estilos from './TelaDoEdital.module.css'

const TEXTOS = TEXTOS_DA_TELA.enviar
const EMAIL = 'e-mail'
const [antesDoEmail, depoisDoEmail] = TEXTOS.ajudaDoArquivo.split(EMAIL)
const semErros = (de: EstadoDoEnvio): EstadoDoEnvio => ({
  ...estadoInicialDoEnvio(de.versao),
  numero: de.numero,
})
const erroDoPeso = (arquivo: Blob | null) =>
  arquivo && arquivo.size > PESO_MAXIMO_DO_PDF ? ERROS_DO_ARQUIVO['grande-demais'] : null

/** Com o arquivo grande demais, a resposta se dá aqui, com o erro do número junto, como a do servidor. */
async function enviar(de: EstadoDoEnvio, digitado: FormData): Promise<EstadoDoEnvio> {
  const arquivo = erroDoPeso(arquivoEscolhido(digitado, CAMPOS_DO_ENVIO.arquivo))
  if (!arquivo) return enviarEdital(de, digitado)
  const numero = String(digitado.get(CAMPOS_DO_ENVIO.numero) ?? '').trim()
  const erros = { numero: ehNumeroDeEdital(numero) ? null : ERRO_DO_NUMERO, arquivo }
  return { ...de, numero, erros, aviso: 'invalida' }
}

type PropsDoEnvio = {
  /** De `estadoInicialDoEnvio`, com a versão que a página leu. */
  estadoInicial: EstadoDoEnvio
  /** Há um à espera: o arquivo novo entra no lugar dele. */
  substitui: boolean
  /** O aviso da ação de antes, ou `null`. */
  avisoDeAntes: ReactNode
  /** O que se mostra em vez de tudo, enquanto não houve envio, ou `null`. */
  noLugar: ReactNode
  /** Os cartões ao lado do formulário. */
  children: ReactNode
}

export function EnvioDoEdital(props: PropsDoEnvio) {
  const { estadoInicial, substitui, avisoDeAntes, children } = props
  const [doServidor, acao] = useActionState(enviarEdital, estadoInicial)
  const envio = useEnvioDoFormulario({
    doServidor,
    enviar,
    semErros,
    editando: false,
    noLugar: props.noLugar,
  })
  const { estado, salvando, noLugar, formulario, aoEnviar } = envio
  /* A escolha feita depois da última resposta: o erro do arquivo de antes já não é deste. */
  const [escolha, setEscolha] = useState<{ de: EstadoDoEnvio['erros']; erro: string | null }>()
  const erroDoArquivo = escolha?.de === estado.erros ? escolha.erro : estado.erros.arquivo
  /* Só a resposta sem JavaScript esvazia o campo. */
  const esvaziado = estado === doServidor && estado.aviso !== null && !erroDoArquivo && !escolha

  return (
    <>
      {doServidor.aviso === null ? avisoDeAntes : null}
      {noLugar ?? (
        <div className={estilos.tela}>
          <form ref={formulario} action={acao} onSubmit={aoEnviar} noValidate>
            <input type="hidden" name={CAMPOS_DO_ENVIO.versao} value={estado.versao} />
            <CartaoLateral titulo={TEXTOS.titulo}>
              <Campo
                nome={CAMPOS_DO_ENVIO.numero}
                rotulo={TEXTOS.numero}
                ajuda={TEXTOS.ajudaDoNumero}
                erro={estado.erros.numero ?? undefined}
                valorInicial={estado.numero}
                obrigatorio
              />
              <CampoDeArquivo
                nome={CAMPOS_DO_ENVIO.arquivo}
                tipos="application/pdf,.pdf"
                largura="natural"
                rotulo={TEXTOS.arquivo}
                erro={erroDoArquivo ?? undefined}
                aoEscolher={(um) => setEscolha({ de: estado.erros, erro: erroDoPeso(um) })}
                ajuda={
                  <>
                    {esvaziado ? (
                      <strong
                        className={estilos.deNovo}
                      >{`${TEXTOS_DO_ENVIO.escolherDeNovo} `}</strong>
                    ) : null}
                    {antesDoEmail}
                    <span className={estilos.semQuebra}>{EMAIL}</span>
                    {depoisDoEmail}
                  </>
                }
              />
              {substitui ? <p className={estilos.dados}>{TEXTOS.comUmAEspera}</p> : null}
              {estado.aviso ? <Aviso>{TEXTOS_DO_ENVIO.avisos[estado.aviso]}</Aviso> : null}
              <div className={estilos.botoes}>
                <Botao type="submit" aria-disabled={salvando ? true : undefined}>
                  {salvando ? TEXTOS_DO_ENVIO.enviando : TEXTOS.botao}
                </Botao>
              </div>
              <p className={estilos.dados}>{TEXTOS.nota}</p>
              <AnuncioDoEnvio>{salvando ? TEXTOS_DO_ENVIO.enviando : null}</AnuncioDoEnvio>
            </CartaoLateral>
          </form>
          <div className={estilos.coluna}>{children}</div>
        </div>
      )}
    </>
  )
}
