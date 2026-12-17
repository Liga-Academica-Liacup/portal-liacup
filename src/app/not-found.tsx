import type { Metadata } from 'next'
import NaoEncontradaDoFramework from 'next/dist/client/components/builtin/not-found'
import Link from 'next/link'
import { connection } from 'next/server'
import { Cabecalho } from '@/componentes/layout/Cabecalho'
import { RodapePublico } from '@/componentes/layout/RodapePublico'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { BorboletaDaLiga } from '@/componentes/ui/BorboletaDaLiga'
import { Icone } from '@/componentes/ui/Icone'
import {
  TITULO_DA_PAGINA_NAO_ENCONTRADA,
  montarMetadadosDaPaginaNaoEncontrada,
} from '@/lib/utils/metadados'
import { sitePublicado } from '@/lib/utils/site-publicado'
import { ArteDaPaginaNaoEncontrada } from './ArteDaPaginaNaoEncontrada'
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
 * O título e o link são rótulos de interface (REFERENCIA-VISUAL.md, seção 7;
 * Q2 (a) do gestor). O Next põe sozinho o aviso de não indexar em toda
 * resposta 404.
 *
 * Emenda 1, decisão do Gabriel, 16/12/2026: a composição da referência dele,
 * texto à esquerda e arte à direita, com os tokens, as fontes e a borboleta
 * do site. O <h1> continua o único, "Página não encontrada", com aparência de
 * sobretítulo; o "404" grande é um parágrafo, e não título; o parágrafo é
 * literal da emenda; e a arte (ArteDaPaginaNaoEncontrada, ao lado) é
 * decorativa. A seta do link é o Icone, escondido do leitor de tela: o nome
 * do link continua "Voltar para a página inicial".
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
          <div className={estilos.grade}>
            <div className={estilos.conteudo}>
              <h1 id="titulo-da-pagina" className={estilos.titulo}>
                <BorboletaDaLiga className={estilos.borboleta} />
                {TITULO_DA_PAGINA_NAO_ENCONTRADA}
              </h1>
              <p className={estilos.numero}>
                4<span className={estilos.zero}>0</span>4
              </p>
              <p className={estilos.texto}>
                Não encontramos o que você procurava. O link pode estar errado ou desatualizado, ou
                a página foi removida.
              </p>
              <Link href="/" className={`${aparenciaDeBotao('primario')} ${estilos.botao}`}>
                Voltar para a página inicial
                <Icone nome="seta" />
              </Link>
            </div>
            <ArteDaPaginaNaoEncontrada />
          </div>
        </section>
      </main>
      <RodapePublico />
    </div>
  )
}
