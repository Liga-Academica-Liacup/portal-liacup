/*
 * O banco não respondeu, no lugar da lista ou do formulário do painel (change painel-de-noticias, D7): a
 * frase e "Tentar de novo". Nunca diz que não há notícias.
 *
 * O link é um <a> comum: recarrega a página inteira, com ou sem JavaScript, e pede ao banco de novo.
 */
import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { CONTEUDO_DAS_NOTICIAS } from '../conteudo'
import estilos from './ListaDoPainel.module.css'

const { indisponivel, acoes } = CONTEUDO_DAS_NOTICIAS.estadosDaLista

export function NoticiaForaDoAr({ endereco }: { endereco: string }) {
  return (
    <div className={`${estilos.caixa} ${estilos.comEstado}`}>
      <EstadoDaLista
        variante="indisponivel"
        {...indisponivel}
        acoes={
          <a href={endereco} className={aparenciaDeBotao('primario')}>
            {acoes.tentarDeNovo}
          </a>
        }
      />
    </div>
  )
}
