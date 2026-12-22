/*
 * O filtro da página de Notícias: "Todas" e as duas categorias (change pagina-noticias, D5).
 *
 * Três LINKS, e não os botões que filtram na tela do protótipo: cada opção tem endereço
 * próprio (`/noticias`, `/noticias?categoria=liga`, `/noticias?categoria=paliativos`), que
 * funciona sem script e pode ser compartilhado. A aparência é a dos botões do protótipo, pelo
 * contrato único do botão (aparencia-de-botao.ts): a escolhida, primária; as outras,
 * secundárias. A escolhida é anunciada como a página atual (`aria-current="page"`) e, pelo
 * mesmo contrato, ganha o sublinhado, para não depender só da cor (ADR-0006).
 *
 * Enquanto a página nova não chega, a opção tocada mostra o sinal de espera (change
 * pagina-eventos, D6). Server Component: só o sinal roda no navegador.
 */
import Link from 'next/link'
import { SinalDeEspera } from '@/componentes/padroes/SinalDeEspera'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import { enderecoDaCategoria, ROTULO_DA_CATEGORIA } from '../regras'
import { CATEGORIAS_DA_NOTICIA, type CategoriaDaNoticia } from '../tipos'
import estilos from './FiltroDeCategorias.module.css'

type PropsDoFiltro = {
  /** A categoria do endereço, ou `undefined` para "Todas". */
  escolhida: CategoriaDaNoticia | undefined
}

/** As três opções, na ordem do protótipo. */
const OPCOES: ReadonlyArray<{ categoria: CategoriaDaNoticia | undefined; rotulo: string }> = [
  { categoria: undefined, rotulo: CONTEUDO_DAS_NOTICIAS.filtro.todas },
  ...CATEGORIAS_DA_NOTICIA.map((categoria) => ({
    categoria,
    rotulo: ROTULO_DA_CATEGORIA[categoria],
  })),
]

export function FiltroDeCategorias({ escolhida }: PropsDoFiltro) {
  return (
    <nav aria-label={CONTEUDO_DAS_NOTICIAS.filtro.rotulo} className={estilos.filtro}>
      {/* Papel de lista explícito: o Safari tira o papel de toda lista sem marcador
          (design.md da pagina-sobre-e-equipe, D7). */}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit, ver acima */}
      <ul role="list" className={estilos.opcoes}>
        {OPCOES.map(({ categoria, rotulo }) => {
          const atual = categoria === escolhida
          return (
            <li key={rotulo}>
              <Link
                href={enderecoDaCategoria(categoria)}
                className={aparenciaDeBotao(atual ? 'primario' : 'secundario')}
                aria-current={atual ? 'page' : undefined}
              >
                <SinalDeEspera>{rotulo}</SinalDeEspera>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
