'use client'

/*
 * O botão que publica, tira do ar ou descarta o edital (change edital-como-arquivo, D8): um formulário com a versão que a
 * pessoa viu na tela, e mais nada. Não diz qual edital: quem sabe é a linha do banco, naquela versão.
 *
 * O envio, com e sem JavaScript, é do `useEnvioDaAcao`, e por isso fica dentro da MolduraDaConfirmacao.
 */
import { useEnvioDaAcao } from '@/componentes/padroes/use-envio-da-acao'
import { Botao } from '@/componentes/ui/Botao'
import { descartarEdital, publicarEdital, tirarEditalDoAr } from '../acoes'
import { TEXTOS_DA_CONFIRMACAO } from '../conteudo'
import { CAMPOS_DO_ENVIO, type PassoDoEdital } from '../regras'

const ACOES: Readonly<Record<PassoDoEdital, (formulario: FormData) => Promise<void>>> = {
  publicar: publicarEdital,
  'tirar-do-ar': tirarEditalDoAr,
  descartar: descartarEdital,
}

export function BotaoDoPasso({ passo, versao }: { passo: PassoDoEdital; versao: string }) {
  const { emEspera, enviar } = useEnvioDaAcao(ACOES[passo])
  return (
    <form action={ACOES[passo]} onSubmit={enviar}>
      <input type="hidden" name={CAMPOS_DO_ENVIO.versao} value={versao} />
      <Botao type="submit" aria-disabled={emEspera}>
        {TEXTOS_DA_CONFIRMACAO[passo].botao}
      </Botao>
    </form>
  )
}
