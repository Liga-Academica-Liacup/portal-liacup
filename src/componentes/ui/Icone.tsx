/*
 * O QUE É
 * Ícone decorativo da camada base. Um componente com prop de variante, e não um
 * arquivo por ícone: o tipo fechado em união de strings faz o TypeScript
 * recusar um nome que não existe, e o conjunto fica visível num lugar só.
 *
 * QUANDO USAR
 * Ao lado de um texto que já diz o que a coisa é — um link de contato, um botão
 * com rótulo.
 *
 * QUANDO NÃO USAR
 * Sozinho, carregando significado. Todo ícone aqui é decorativo: `aria-hidden` e
 * `focusable="false"` são fixos, não props. Um ícone que precisa ser anunciado
 * exige rótulo, e isso é outro componente. Dentro de um botão sem texto, quem
 * carrega o nome acessível é o botão — a variante `icone` do Botao exige
 * `aria-label` pelo tipo, justamente por isso.
 *
 * FIDELIDADE
 * Não vem do liacup.css: nasceu na F00, junto dos links de contato. Não tem
 * classe de origem para comparar e por isso não aparece no FIDELIDADE.md.
 */
import estilos from './Icone.module.css'

export type NomeDoIcone =
  | 'instagram'
  | 'email'
  | 'seta'
  | 'externo'
  | 'olho'
  | 'olho-riscado'
  | 'lapis'
  | 'publicar'
  | 'tirar-do-ar'
  | 'arquivar'
  | 'restaurar'

type PropsDoIcone = {
  /** Qual desenho mostrar. Nome fora da uniao nao compila. */
  nome: NomeDoIcone
}

/* O olho do campo de senha, o ajuste do Gabriel na tela de entrada (change recuperar-a-senha, D7):
   aberto com a senha escondida, riscado com ela à mostra. O contorno é um só. */
const OLHO = (
  <>
    <path
      d="M2 12c2-4.3 5.6-6.5 10-6.5s8 2.2 10 6.5c-2 4.3-5.6 6.5-10 6.5S4 16.3 2 12Z"
      stroke="currentColor"
    />
    <circle cx="12" cy="12" r="3" stroke="currentColor" />
  </>
)

const DESENHOS: Record<NomeDoIcone, React.ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" />
    </>
  ),
  /* A seta para a frente do botão da 404 (Emenda 1 da preparar-lancamento,
     decisão do Gabriel, 16/12/2026). */
  seta: <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" />,
  /* O ícone de link que abre fora do site: o símbolo #externo do protótipo, ao lado do
     título do cartão de notícia com link (change pagina-noticias, D6). */
  externo: (
    <path
      d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
      stroke="currentColor"
    />
  ),
  olho: OLHO,
  'olho-riscado': (
    <>
      {OLHO}
      <path d="m4 4 16 16" stroke="currentColor" />
    </>
  ),
  /* O lápis de "Editar", na lista do painel: pedido do Gabriel, 29/12/2026 (change
     painel-de-noticias, D7). Desenho novo, no traço dos outros. */
  lapis: (
    <>
      <path d="M16.5 4.2a2.33 2.33 0 0 1 3.3 3.3L8.2 19.1 4 20l.9-4.2Z" stroke="currentColor" />
      <path d="m14 6.7 3.3 3.3" stroke="currentColor" />
    </>
  ),
  /* As quatro ações da lista do painel (change publicar-noticias, D8). Desenhos novos, no traço dos
     outros, PROVISÓRIOS até o aval do Gabriel. Publicar: o globo, "aparece para o mundo". Era uma seta
     que sobe, o desenho comum de enviar arquivo, e a tela agora envia foto (imagem-das-noticias, D13). */
  publicar: (
    <>
      <circle cx="12" cy="12" r="9" stroke="currentColor" />
      <ellipse cx="12" cy="12" rx="4" ry="9" stroke="currentColor" />
      <path d="M3 12h18" stroke="currentColor" />
    </>
  ),
  /* O MESMO globo, riscado como o olho. As linhas dele se abrem em volta do risco (os `strokeDash`):
     inteiras, elas o escondem no tamanho da lista. Mudou um globo, muda o outro. */
  'tirar-do-ar': (
    <>
      <g stroke="currentColor">
        <circle cx="12" cy="12" r="9" strokeDasharray="22.52 5.76" strokeDashoffset="18.33" />
        <ellipse cx="12" cy="12" rx="4" ry="9" strokeDasharray="10.6" strokeDashoffset="10.6" />
        <path d="M3 12h18" strokeDasharray="5 8" />
      </g>
      <path d="m4 4 16 16" stroke="currentColor" />
    </>
  ),
  /* A caixa de arquivo, com a tampa e o puxador. */
  arquivar: (
    <path
      d="M4 4h16a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"
      stroke="currentColor"
    />
  ),
  /* A seta que dá a volta, para trás. */
  restaurar: <path d="M4 4v5.5h5.5M4.4 9.5A8 8 0 1 1 4 13" stroke="currentColor" />,
}

export function Icone({ nome }: PropsDoIcone) {
  return (
    <svg
      className={estilos.icone}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-icone={nome}
    >
      {DESENHOS[nome]}
    </svg>
  )
}
