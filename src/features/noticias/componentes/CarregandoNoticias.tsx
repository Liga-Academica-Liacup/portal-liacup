/*
 * O estado carregando da página de Notícias (change pagina-noticias, D7): aparece enquanto
 * a leitura não volta, no máximo os 5 s do tempo limite da camada. Anunciado ao leitor de
 * tela pela região de status do EstadoVazio. O texto é o provisório da Q4 (a).
 */
import { EstadoVazio } from '@/componentes/padroes/EstadoVazio'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import { SecaoDasNoticias } from './SecaoDasNoticias'

export function CarregandoNoticias() {
  return (
    <SecaoDasNoticias>
      <EstadoVazio titulo={CONTEUDO_DAS_NOTICIAS.estados.carregando} />
    </SecaoDasNoticias>
  )
}
