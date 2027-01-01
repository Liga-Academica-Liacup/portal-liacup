'use client'

/*
 * O botão que publica ou tira do ar as inscrições (change estado-das-inscricoes, D7): um formulário com a versão que a
 * pessoa viu na tela, e mais nada. As datas quem sabe é a linha do banco, naquela versão.
 *
 * O envio, com e sem JavaScript, é do `useEnvioDaAcao`, e por isso fica dentro da MolduraDaConfirmacao.
 */
import { useEnvioDaAcao } from '@/componentes/padroes/use-envio-da-acao'
import { Botao } from '@/componentes/ui/Botao'
import { publicarInscricoes, tirarInscricoesDoAr } from '../acoes'
import { TEXTOS_DA_CONFIRMACAO } from '../conteudo-do-painel'
import { CAMPO_DA_VERSAO, type PassoDasInscricoes } from '../regras-do-painel'

const ACOES: Readonly<Record<PassoDasInscricoes, (formulario: FormData) => Promise<void>>> = {
  publicar: publicarInscricoes,
  'tirar-do-ar': tirarInscricoesDoAr,
}

export function BotaoDoPasso({ passo, versao }: { passo: PassoDasInscricoes; versao: string }) {
  const { emEspera, enviar } = useEnvioDaAcao(ACOES[passo])
  return (
    <form action={ACOES[passo]} onSubmit={enviar}>
      <input type="hidden" name={CAMPO_DA_VERSAO} value={versao} />
      <Botao type="submit" aria-disabled={emEspera}>
        {TEXTOS_DA_CONFIRMACAO[passo].botao}
      </Botao>
    </form>
  )
}
