import { ContatoDaInicial } from '@/features/contato/componentes/ContatoDaInicial'
import { CONTEUDO_DO_CONTATO } from '@/features/contato/conteudo'
import { AgendaDaInicial } from '@/features/eventos/componentes/AgendaDaInicial'
import { listarEventosDaInicial } from '@/features/eventos/dados'
import { NoticiasDaInicial } from '@/features/noticias/componentes/NoticiasDaInicial'
import { listarNoticiasPublicadas } from '@/features/noticias/dados'
import { NumerosDaLiga } from '@/features/numeros-da-liga/componentes/NumerosDaLiga'
import { NUMEROS_DA_LIGA } from '@/features/numeros-da-liga/conteudo'
import { FaixaDaInicial } from '@/features/processo-seletivo/componentes/FaixaDaInicial'
import { CONTEUDO_DO_PROCESSO_SELETIVO } from '@/features/processo-seletivo/conteudo'
import { lerInscricoesDoSite } from '@/features/processo-seletivo/dados'
import { ESPERA_MAXIMA_DA_INICIAL } from '@/lib/supabase/leitura'
import { montarMetadados } from '@/lib/utils/metadados'
import { estaNaLista } from '@/lib/utils/paginas-publicas'
import { DadosEstruturadosDaLiga } from './_inicio/DadosEstruturadosDaLiga'
import { HeroDaInicial } from './_inicio/HeroDaInicial'

/*
 * A página inicial, endereço /.
 *
 * Com o site NAO publicado, o interruptor (src/proxy.ts) nem chega aqui: ele
 * serve /em-construcao no lugar, sem mudar o endereço. Por isso esta página só
 * aparece com o site publicado: nas prévias da Vercel e, depois da
 * lancamento-r1, em produção.
 *
 * A rota só compõe, na ordem de leitura do protótipo: o hero, os números, a
 * agenda e as notícias (só com a R2 ligada), a faixa do processo seletivo e o
 * contato. O conteúdo educativo fica fora até a R5 (design.md da change
 * inicio-completo, D1 e D6). Cada bloco mora na feature do seu domínio, e a
 * rota lê os dados e os passa por props: uma feature não importa de outra.
 *
 * Os dois blocos da R2 (change inicio-com-agenda-e-noticias, D1): cada um
 * pergunta à lista única pela página dele ANTES de ler. Com a R2 desligada,
 * nenhuma consulta e nenhuma marca no HTML. As duas leituras correm juntas, por
 * no máximo ESPERA_MAXIMA_DA_INICIAL, e nunca lançam: a que falha só muda o
 * bloco dela. Sem <Suspense> e sem loading.tsx: a página chega pronta, com
 * JavaScript ou sem. Sem evento futuro, a agenda mostra os últimos (D3b), que
 * vêm da mesma leitura (change banco-sempre-acordado, D4).
 *
 * As inscrições (change estado-das-inscricoes, D3) são lidas junto, com a mesma
 * espera, pela mesma função da página /processo-seletivo: as duas nunca se
 * contradizem. Com o painel desligado, ninguém pergunta por elas ao banco.
 *
 * Antes do hero, os dados estruturados da liga (JSON-LD), só desta página
 * (preparar-lancamento, design.md, D6).
 */
/* Título, descrição, canônico e Open Graph saem da entrada da página na lista
   única, por uma função só (PADROES-DE-CODIGO.md, seção 11). */
export const metadata = montarMetadados('/')

/* O que se mostra de cada lista: os três primeiros, sem segurar a página. */
const PEDIDO_DA_INICIAL = { limite: 3, esperaMaxima: ESPERA_MAXIMA_DA_INICIAL }

export default async function PaginaInicial() {
  const [eventos, noticias, inscricoes] = await Promise.all([
    estaNaLista('/eventos') ? listarEventosDaInicial(PEDIDO_DA_INICIAL) : null,
    estaNaLista('/noticias') ? listarNoticiasPublicadas(PEDIDO_DA_INICIAL) : null,
    lerInscricoesDoSite(),
  ])

  return (
    <>
      <DadosEstruturadosDaLiga />
      <HeroDaInicial />
      <NumerosDaLiga numeros={NUMEROS_DA_LIGA} />
      {eventos ? <AgendaDaInicial resultado={eventos} /> : null}
      {noticias ? <NoticiasDaInicial resultado={noticias} /> : null}
      <FaixaDaInicial
        titulo={CONTEUDO_DO_PROCESSO_SELETIVO.titulo}
        inscricoes={inscricoes}
        rotuloDoBotao={CONTEUDO_DO_PROCESSO_SELETIVO.chamadaDaInicial.rotuloDoBotao}
      />
      <ContatoDaInicial titulo={CONTEUDO_DO_CONTATO.blocoDaInicial} />
    </>
  )
}
