import Link from 'next/link'
import { Cabecalho } from '@/componentes/layout/Cabecalho'
import { RodapePublico } from '@/componentes/layout/RodapePublico'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import {
  TITULO_DA_PAGINA_NAO_ENCONTRADA,
  montarMetadadosDaPaginaNaoEncontrada,
} from '@/lib/utils/metadados'
import estilos from './not-found.module.css'

/*
 * A página de não encontrada (404), com a moldura do site: o cabeçalho e o
 * rodapé das páginas públicas, um título e um link para a página inicial
 * (preparar-lancamento, design.md, D4; spec navegacao-publica).
 *
 * Mora na raiz de src/app/ porque só a raiz trata endereço sem página. Ela
 * renderiza dentro do layout raiz, que não tem a moldura (a página em
 * construção não a tem), e por isso compõe o cabeçalho e o rodapé ela mesma.
 *
 * Quando aparece:
 *   - site publicado: todo endereço sem página, e /em-construcao;
 *   - site não publicado: nunca pelo endereço, porque o interruptor
 *     (src/proxy.ts) manda todo endereço desconhecido para a raiz com 307.
 *
 * Os dois textos são rótulos de interface (REFERENCIA-VISUAL.md, seção 7; Q2
 * (a) do gestor). Não há tela do protótipo: a página usa o título e o botão já
 * aprovados. O Next põe sozinho o aviso de não indexar em toda resposta 404.
 */
export const metadata = montarMetadadosDaPaginaNaoEncontrada()

export default function PaginaNaoEncontrada() {
  return (
    <>
      <Cabecalho />
      <main>
        <section className={estilos.secao} aria-labelledby="titulo-da-pagina">
          <div className={estilos.conteudo}>
            <h1 id="titulo-da-pagina" className={estilos.titulo}>
              {TITULO_DA_PAGINA_NAO_ENCONTRADA}
            </h1>
            <Link href="/" className={aparenciaDeBotao('primario')}>
              Voltar para a página inicial
            </Link>
          </div>
        </section>
      </main>
      <RodapePublico />
    </>
  )
}
