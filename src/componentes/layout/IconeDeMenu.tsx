/*
 * Os traços dos botões que abrem e fecham um menu, os do protótipo: o do site abre com o mesmo desenho do
 * painel. Decorativo: o nome é o `aria-label` do botão.
 */
import estilos from './IconeDeMenu.module.css'

const DESENHO = { abrir: 'M3 6h18M3 12h18M3 18h18', fechar: 'm6 6 12 12M18 6 6 18' } as const

export function IconeDeMenu({ desenho }: { desenho: keyof typeof DESENHO }) {
  return (
    <svg className={estilos.icone} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={DESENHO[desenho]} />
    </svg>
  )
}
