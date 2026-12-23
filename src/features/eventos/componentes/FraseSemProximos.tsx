/*
 * A frase da agenda acima dos últimos eventos, na inicial (change
 * inicio-com-agenda-e-noticias, D3b e D5b): a de /eventos, do conteudo.ts, com título e apoio
 * juntos, sem cópia, na largura dos cartões. É texto corrido, sem papel de estado, porque ali
 * há lista. O @ é o link do Instagram.
 */
import { FraseComInstagram } from '@/componentes/padroes/FraseComInstagram'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import estilos from './FraseSemProximos.module.css'

const { titulo, texto } = CONTEUDO_DOS_EVENTOS.estadosDaLista.semProximos

export function FraseSemProximos() {
  return (
    <p className={estilos.frase}>
      <FraseComInstagram texto={`${titulo} ${texto}`} fundo="escuro" />
    </p>
  )
}
