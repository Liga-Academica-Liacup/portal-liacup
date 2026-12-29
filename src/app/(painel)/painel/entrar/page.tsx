import type { Metadata } from 'next'
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { FormularioDeEntrada } from '@/features/entrada/componentes/FormularioDeEntrada'
import { QuadroDoPainel } from '@/features/entrada/componentes/QuadroDoPainel'
import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import { temAvisoDosOutrosAparelhos } from '@/features/entrada/regras'
import { exigirPainelNoAr } from '@/lib/supabase/guarda-do-painel'
import { enderecoDaVoltaAoSite, ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'

/*
 * A tela de entrada do painel (change entrar-no-painel, D3 e D8). É a exceção com nome da AS-11:
 * quem entra ainda não tem sessão, então a guarda daqui só confere se o painel está no ar.
 *
 * Ela nunca leva sozinha ao painel, nem para quem já entrou. É ao abri-la que o src/proxy.ts apaga
 * o cookie de quem foi recusado; se ela mandasse de volta, os dois ficariam se chamando.
 *
 * O aviso é de quem saiu com o serviço de contas fora. O endereço só diz qual aviso é, de uma lista
 * fechada: nenhum texto vem dele (change recuperar-a-senha, D6). Quem o mostra é o formulário, que o
 * tira na primeira resposta.
 *
 * "Voltar ao site" leva a outro endereço, e por isso é <a>. Só na prévia, onde os dois lados são o
 * mesmo endereço, é <Link> (change painel-em-subdominio, D7).
 *
 * A caixa com a credencial de demonstração do protótipo não entra.
 */
export const metadata: Metadata = { title: TEXTOS_DA_ENTRADA.entrar + FIM_DO_TITULO }

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDeEntrada({ searchParams }: PropsDaPagina) {
  await exigirPainelNoAr()
  const { aviso } = await searchParams
  const lado = await ladoDestePedido()
  const VoltaAoSite = lado === 'junto' ? Link : 'a'
  const avisoDaChegada = temAvisoDosOutrosAparelhos(aviso)
    ? { aviso: MENSAGENS_DA_RECUPERACAO.saiuMasOutros, chave: crypto.randomUUID() }
    : null
  return (
    <QuadroDoPainel>
      <FormularioDeEntrada avisoDaChegada={avisoDaChegada} />
      <Link
        href={enderecosDoPainel(lado).pedido}
        prefetch={false}
        className={aparenciaDeBotao('fantasma')}
      >
        {TEXTOS_DA_ENTRADA.esqueci}
      </Link>
      <VoltaAoSite href={enderecoDaVoltaAoSite(lado)} className={aparenciaDeBotao('fantasma')}>
        {TEXTOS_DA_ENTRADA.voltar}
      </VoltaAoSite>
    </QuadroDoPainel>
  )
}
