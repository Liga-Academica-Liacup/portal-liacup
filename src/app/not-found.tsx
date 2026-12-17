import type { Metadata } from 'next'
import NaoEncontradaDoFramework from 'next/dist/client/components/builtin/not-found'
import Link from 'next/link'
import { connection } from 'next/server'
import { Cabecalho } from '@/componentes/layout/Cabecalho'
import { RodapePublico } from '@/componentes/layout/RodapePublico'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import {
  TITULO_DA_PAGINA_NAO_ENCONTRADA,
  montarMetadadosDaPaginaNaoEncontrada,
} from '@/lib/utils/metadados'
import { sitePublicado } from '@/lib/utils/site-publicado'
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
 *   - site não publicado: pelo endereço, só no que escapa do interruptor
 *     (src/proxy.ts, config.matcher), como /qualquer.png; o resto leva 307.
 *
 * A moldura só entra com o site publicado, lido na hora do pedido. O Next
 * manda a 404 raiz junto de TODA rota, nos dados da página, e não só quando
 * falta página (not-found.md, "Good to know"). Com a moldura sempre, a raiz
 * não publicada levaria no corpo o menu e o rodapé das páginas não lançadas,
 * e /qualquer.png os mostraria (guardião, A2; princípio 8). Não publicado,
 * ela é a 404 do próprio framework, a mesma que a produção mostra hoje.
 * Ela vem de um caminho interno do Next (next/dist/.../builtin/not-found), o
 * mesmo que ele usa quando o app não tem not-found; se mudar de lugar numa
 * atualização, o npm run build falha.
 * O connection() aqui não depende do layout raiz: se a 404 fosse montada na
 * compilação, o modo da máquina que compila ficaria gravado nela.
 *
 * Os dois textos são rótulos de interface (REFERENCIA-VISUAL.md, seção 7; Q2
 * (a) do gestor). Não há tela do protótipo: a página usa o título e o botão já
 * aprovados. O Next põe sozinho o aviso de não indexar em toda resposta 404.
 *
 * O envoltório em coluna ocupa pelo menos a altura da janela e o <main> cresce,
 * para o rodapé encostar no fim da janela quando a página é mais curta que ela
 * (defeito 10 do guardiao-visual). Fica só aqui: o layout raiz e o das páginas
 * públicas não mudam.
 */
export async function generateMetadata(): Promise<Metadata> {
  await connection()
  return sitePublicado(process.env.SITE_PUBLICADO) ? montarMetadadosDaPaginaNaoEncontrada() : {}
}

export default async function PaginaNaoEncontrada() {
  await connection()
  if (!sitePublicado(process.env.SITE_PUBLICADO)) return <NaoEncontradaDoFramework />
  return (
    <div className={estilos.pagina}>
      <Cabecalho />
      <main className={estilos.principal}>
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
    </div>
  )
}
