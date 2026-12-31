/*
 * O QUE É
 * Campo de entrada de texto, de uma ou de várias linhas, de data e de hora, com rótulo,
 * ajuda, erro e estado desabilitado. É o componente com mais superfície de
 * acessibilidade do conjunto.
 *
 * QUANDO USAR
 * Qualquer entrada de texto — nome, e-mail, senha, mensagem —, um dia do
 * calendário ou uma hora do dia.
 *
 * QUANDO NÃO USAR
 * Escolha numa lista: é a Selecao. Opção única e caixa de marcação entram quando
 * houver tela que as peça.
 *
 * ARMADILHAS
 * Não existe prop `temErro`. A presença de `erro` **é** o estado de erro —
 * duas props separadas permitiriam `temErro` sem mensagem, que é um campo
 * marcado como inválido sem dizer o motivo.
 * A data entra e sai como "2026-12-31", e a hora, como "19:00". Como elas aparecem é do navegador, no
 * idioma do aparelho.
 *
 * FIDELIDADE
 * Converte `.field > label` e `.input`. Fonte de 16px e altura de 44px vêm da
 * ADR-0004 (2.2 e 2.1); a borda vem do adendo de contraste da ADR-0003. O
 * estado de erro **não existe no liacup.css** — é comportamento novo, sem
 * classe de origem para comparar.
 */
'use client'

import { useId, type HTMLInputAutoCompleteAttribute } from 'react'
import estilos from './Campo.module.css'
import { ControleDeSenha, type RotulosDaSenha } from './ControleDeSenha'
import { ligarAoControle, MolduraDoCampo, type TextosDoCampo } from './MolduraDoCampo'

type PropsComuns = TextosDoCampo & {
  /** Diz ao leitor de tela que o campo é obrigatório. Quem confere é o servidor. */
  obrigatorio?: boolean
  desabilitado?: boolean
  valor?: string
  /** O valor de partida, para o campo que o navegador guarda sozinho. Não se usa com `valor`. */
  valorInicial?: string
  aoMudar?: (valor: string) => void
  placeholder?: string
  nome?: string
  /** Quantos caracteres o navegador deixa digitar. Quem confere é o servidor. Padrão: sem limite. */
  tamanhoMaximo?: number
  /** O que o gerenciador de senhas do navegador preenche aqui, como `username`. */
  preenchimento?: HTMLInputAutoCompleteAttribute
}

/** O tipo de cada campo de uma linha para o navegador, que escolhe por ele o teclado do celular. */
const TIPO_NO_NAVEGADOR = {
  texto: 'text',
  email: 'email',
  link: 'url',
  data: 'date',
  hora: 'time',
} as const

/** `textarea` desenha várias linhas. `senha` traz o botão de mostrar, e exige os textos dele. */
type PropsDoCampo = PropsComuns &
  (
    | { tipo?: keyof typeof TIPO_NO_NAVEGADOR | 'textarea' }
    | { tipo: 'senha'; rotulosDaSenha: RotulosDaSenha }
  )

export function Campo(props: PropsDoCampo) {
  const { tipo = 'texto', valor, valorInicial, aoMudar, placeholder, nome, preenchimento } = props
  const { obrigatorio = false, desabilitado = false, rotulo, ajuda, erro, rotuloEscondido } = props
  const { tamanhoMaximo = undefined } = props
  const textos = { rotulo, ajuda, erro, rotuloEscondido }
  const id = useId()

  const classesDoControle = [
    estilos.controle,
    tipo === 'textarea' ? estilos.textarea : '',
    tipo === 'data' || tipo === 'hora' ? estilos.data : '',
    erro ? estilos.comErro : '',
  ]
    .filter(Boolean)
    .join(' ')

  const atributosComuns = {
    ...ligarAoControle(id, textos),
    name: nome,
    className: classesDoControle,
    disabled: desabilitado,
    placeholder,
    value: valor,
    defaultValue: valorInicial,
    autoComplete: preenchimento,
    maxLength: tamanhoMaximo,
    onChange: (evento: { target: { value: string } }) => aoMudar?.(evento.target.value),
    'aria-required': obrigatorio ? (true as const) : undefined,
  }

  return (
    <MolduraDoCampo id={id} {...textos}>
      {props.tipo === 'senha' ? (
        <ControleDeSenha {...atributosComuns} rotulos={props.rotulosDaSenha} />
      ) : props.tipo === 'textarea' ? (
        <textarea {...atributosComuns} />
      ) : (
        <input type={TIPO_NO_NAVEGADOR[props.tipo ?? 'texto']} {...atributosComuns} />
      )}
    </MolduraDoCampo>
  )
}
