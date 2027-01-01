'use client'

/*
 * O formulário das inscrições (change estado-das-inscricoes, D7), com o que está ao lado dele e o aviso da ação de antes.
 *
 * O ENVIO, o foco no erro, o que foi digitado e o que toma o lugar da tela são do `useEnvioDoFormulario`, e o desenho, do
 * FormularioDoPainel, iguais em todas as seções do painel. A versão escondida é a do `estado`: o motivo está lá.
 *
 * A PÁGINA O DESENHA SEMPRE, no mesmo lugar: é assim que o React entrega a resposta do envio sem JavaScript.
 *
 * QUANDO UMA AÇÃO VOLTA A ESTA MESMA TELA, porque o cronograma mudou antes, a página pode não se montar de novo, e o
 * formulário ficaria com a versão velha para sempre. Com um aviso e outra versão, ele recomeça com o que está salvo agora.
 * Na primeira vez a `key` é sempre a mesma, e a resposta sem JavaScript continua a achar o lugar dela.
 */
import { useActionState, useState, type ReactNode } from 'react'
import { AnuncioDoEnvio } from '@/componentes/padroes/AnuncioDoEnvio'
import { FormularioDoPainel } from '@/componentes/padroes/FormularioDoPainel'
import { useEnvioDoFormulario } from '@/componentes/padroes/use-envio-do-formulario'
import { Aviso } from '@/componentes/ui/Aviso'
import { Botao } from '@/componentes/ui/Botao'
import { salvarInscricoes } from '../acoes'
import { AVISOS_AO_SALVAR, TEXTOS_DA_SECAO } from '../conteudo-do-painel'
import { paraCadaCampo } from '../regras-do-cronograma'
import { CAMPO_DA_VERSAO, type OQueOsCamposMostram } from '../regras-do-painel'
import type { EstadoDoCronograma } from '../tipos'
import { CamposDoCronograma } from './CamposDoCronograma'
import estilos from './SecaoDasInscricoes.module.css'

/* Outro objeto nos valores: é por ele que se sabe que já houve um envio. */
const semErros = (de: EstadoDoCronograma): EstadoDoCronograma => ({
  ...de,
  valores: { ...de.valores },
  erros: paraCadaCampo(() => null),
})

type PropsDoFormulario = {
  /** De `estadoInicialDoCronograma`, com a versão que a página leu. */
  estadoInicial: EstadoDoCronograma
  /** O que os campos trazem ao abrir, para a linha acima deles. */
  mostra: OQueOsCamposMostram
  /** O aviso da ação de antes, ou `null`. */
  avisoDeAntes: ReactNode
  /** O que se mostra em vez de tudo, enquanto não houve envio, ou `null`. */
  noLugar: ReactNode
  /** Os cartões ao lado dos campos. */
  children: ReactNode
}

export function FormularioDoCronograma(props: PropsDoFormulario) {
  const { versao } = props.estadoInicial
  const [primeira] = useState(versao)
  const recomeca = props.avisoDeAntes !== null && versao !== primeira
  return <Formulario key={recomeca ? versao : 'primeira'} {...props} />
}

function Formulario({
  estadoInicial,
  mostra,
  avisoDeAntes,
  children,
  ...resto
}: PropsDoFormulario) {
  const [doServidor, acao] = useActionState(salvarInscricoes, estadoInicial)
  const { estado, salvando, noLugar, formulario, aoEnviar } = useEnvioDoFormulario({
    doServidor,
    enviar: salvarInscricoes,
    semErros,
    editando: false,
    noLugar: resto.noLugar,
  })
  /* Depois de um envio, os campos trazem o que foi digitado, e a linha mentiria. */
  const semEnvio = doServidor.aviso === null && estado.valores === doServidor.valores

  return (
    <>
      {doServidor.aviso === null ? avisoDeAntes : null}
      {noLugar ?? (
        <FormularioDoPainel
          ref={formulario}
          action={acao}
          onSubmit={aoEnviar}
          item={null}
          colunas="tres-para-duas"
          campos={
            <>
              <input type="hidden" name={CAMPO_DA_VERSAO} value={estado.versao} />
              {semEnvio ? (
                <p className={estilos.mostra}>{TEXTOS_DA_SECAO.osCamposMostram[mostra]}</p>
              ) : null}
              <CamposDoCronograma estado={estado} />
              {estado.aviso ? <Aviso>{AVISOS_AO_SALVAR[estado.aviso]}</Aviso> : null}
              <div>
                <Botao type="submit" aria-disabled={salvando ? true : undefined}>
                  {salvando ? TEXTOS_DA_SECAO.salvando : TEXTOS_DA_SECAO.botao}
                </Botao>
              </div>
              <p className={estilos.dados}>{TEXTOS_DA_SECAO.nota}</p>
              <AnuncioDoEnvio>{salvando ? TEXTOS_DA_SECAO.salvando : null}</AnuncioDoEnvio>
            </>
          }
        >
          {children}
        </FormularioDoPainel>
      )}
    </>
  )
}
