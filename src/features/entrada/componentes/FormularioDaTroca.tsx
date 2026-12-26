'use client'

/*
 * A senha nova, com o código que veio no link (change recuperar-a-senha, D5). O código vai num
 * campo escondido e nunca aparece na tela. Só o envio gasta o link.
 *
 * Com o link vencido, o formulário dá lugar ao caminho para pedir outro, e o foco vai para ele.
 * Quando a falha pode ter gastado o link, o mesmo caminho aparece embaixo do formulário.
 */
import { useActionState, useEffect, useRef } from 'react'
import { Campo } from '@/componentes/ui/Campo'
import { trocarSenha } from '../acoes-da-recuperacao'
import {
  MENSAGENS_DA_ENTRADA,
  MENSAGENS_DA_RECUPERACAO as MENSAGENS,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO as TEXTOS,
} from '../conteudo'
import { TROCA_VAZIA } from '../regras'
import type { EstadoDaTroca } from '../tipos'
import { FormularioDoPainel } from './FormularioDoPainel'
import { LinkParaPedirOutro, LinkVencido } from './LinkVencido'

const TEXTOS_DO_ENVIO = { enviar: TEXTOS.trocar, enviando: TEXTOS.trocando }

const AVISOS: Record<Exclude<EstadoDaTroca['situacao'], 'vencido'>, string | null> = {
  inicio: null,
  'sem-acesso': MENSAGENS_DA_ENTRADA.semAcesso,
  limite: MENSAGENS.limiteDaTroca,
  indisponivel: MENSAGENS.trocaIndisponivel,
}

export function FormularioDaTroca({ codigo }: { codigo: string }) {
  const [estado, enviar, enviando] = useActionState(trocarSenha, TROCA_VAZIA)
  const pedirOutro = useRef<HTMLAnchorElement>(null)
  const { situacao } = estado

  useEffect(() => {
    if (situacao === 'vencido') pedirOutro.current?.focus()
  }, [situacao])

  if (situacao === 'vencido') return <LinkVencido ref={pedirOutro} />

  return (
    <>
      <FormularioDoPainel
        acao={enviar}
        enviando={enviando}
        resposta={estado}
        aviso={enviando ? null : AVISOS[situacao]}
        textos={TEXTOS_DO_ENVIO}
      >
        <input type="hidden" name="codigo" value={codigo} />
        <Campo
          rotulo={TEXTOS.senhaNova}
          tipo="senha"
          rotulosDaSenha={TEXTOS_DA_ENTRADA}
          nome="senha"
          preenchimento="new-password"
          ajuda={TEXTOS.ajudaDaSenha}
          erro={(enviando ? null : estado.erro) ?? undefined}
        />
      </FormularioDoPainel>
      {situacao === 'indisponivel' ? <LinkParaPedirOutro aparencia="fantasma" /> : null}
    </>
  )
}
