/*
 * O lugar da foto no painel, sempre do mesmo tamanho: no formulário e na notícia arquivada (change
 * imagem-das-noticias, D7). Vazio, ele mostra a borboleta da liga, como o quadro sem foto do site, e escolher
 * uma foto não empurra o resto da tela.
 */
import type { ReactNode } from 'react'
import { BorboletaDaLiga } from '@/componentes/ui/BorboletaDaLiga'
import estilos from './LugarDaFoto.module.css'

/** `children` é a foto, ou nulo. */
export function LugarDaFoto({ children }: { children: ReactNode }) {
  return (
    <div className={estilos.lugar}>
      {children ?? <BorboletaDaLiga className={estilos.borboleta} />}
    </div>
  )
}
