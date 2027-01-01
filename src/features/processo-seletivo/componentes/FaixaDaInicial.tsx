/*
 * A faixa do processo seletivo da página inicial, como o cartão lilás do
 * protótipo: o selo, o título de seção, o aviso e o botão que leva a
 * /processo-seletivo (design.md da change inicio-completo, D1 e D4).
 *
 * O estado é o da mesma leitura da página /processo-seletivo: a faixa e a
 * página nunca se contradizem. Nada do texto de exemplo do protótipo
 * ("2026.2", "Ver o edital").
 *
 * Mora nesta feature, e não na rota, porque trata o estado das inscrições. O
 * selo e o aviso de cada estado vêm de textos-das-inscricoes.ts, onde estado
 * sem tratamento não compila (change estado-das-inscricoes, D2 e D6). Com o
 * banco fora, não há selo, e a faixa não afirma nada.
 *
 * O botão só aparece se /processo-seletivo estiver na lista única de páginas
 * públicas, como os do hero. Ele é um link com a aparência "claro" do contrato
 * do botão (Q9 (a)), e não a primária, que tem a cor do cartão (Q7 (a)).
 *
 * Carregando não tem desenho: a página espera a leitura, por no máximo 1,5
 * segundo, e chega inteira. Erro é o banco fora, e vazio é fechado.
 */
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { estaNaLista } from '@/lib/utils/paginas-publicas'
import { textosDaInicial } from '../textos-das-inscricoes'
import type { SituacaoDasInscricoes } from '../tipos'
import { AvisoComLink } from './AvisoComLink'
import estilos from './FaixaDaInicial.module.css'

const ENDERECO_DA_PAGINA = '/processo-seletivo'
const ID_DO_TITULO = 'titulo-da-faixa-do-processo-seletivo'

type PropsDaFaixaDaInicial = {
  titulo: string
  inscricoes: SituacaoDasInscricoes
  rotuloDoBotao: string
}

export function FaixaDaInicial({ titulo, inscricoes, rotuloDoBotao }: PropsDaFaixaDaInicial) {
  const { selo, aviso } = textosDaInicial(inscricoes)
  return (
    <section className={estilos.secao} aria-labelledby={ID_DO_TITULO}>
      <div className={estilos.cartao}>
        <div className={estilos.circulo} aria-hidden="true" />
        <div className={estilos.texto}>
          {selo === null ? null : <p className={estilos.selo}>{selo}</p>}
          <h2 id={ID_DO_TITULO} className={estilos.titulo}>
            {titulo}
          </h2>
          {typeof aviso === 'string' ? (
            <p className={estilos.aviso}>{aviso}</p>
          ) : (
            <AvisoComLink
              aviso={aviso}
              classes={{ paragrafo: estilos.aviso, link: estilos.link }}
            />
          )}
        </div>
        {estaNaLista(ENDERECO_DA_PAGINA) ? (
          <Link
            href={ENDERECO_DA_PAGINA}
            className={`${aparenciaDeBotao('claro')} ${estilos.botao}`}
          >
            {rotuloDoBotao}
          </Link>
        ) : null}
      </div>
    </section>
  )
}
