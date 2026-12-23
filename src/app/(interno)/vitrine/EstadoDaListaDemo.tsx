import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { LinkDoInstagram } from '@/componentes/padroes/LinkDoInstagram'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Fantasma } from '@/componentes/ui/Fantasma'
import { Amostra, Secao } from './Secao'
import estilos from './page.module.css'

/*
 * O padrão dos estados de uma lista (change pagina-noticias, rodada 5), nas quatro
 * variantes, e a apresentação em painel dos blocos da inicial. Os textos daqui são de demonstração, e não vão ao ar: cada página passa os
 * seus. Título de nível 3, porque cada seção da vitrine já tem o seu de nível 2.
 */
export function EstadoDaListaDemo() {
  return (
    <Secao
      titulo="Estado da lista"
      descricao="Carregando, vazio, sem resultado e indisponível: um padrão só, com a borboleta da liga."
    >
      <Amostra rotulo="Carregando — fantasmas escondidos do leitor de tela">
        <EstadoDaLista variante="carregando" aviso="Carregando os itens.">
          <Fantasma forma="pilula" className={estilos.fantasmaDaVitrine} />
        </EstadoDaLista>
      </Amostra>
      <Amostra rotulo="Vazio">
        <EstadoDaLista
          variante="vazio"
          nivelDoTitulo={3}
          titulo="Nada publicado ainda."
          texto="Quando houver conteúdo, ele aparece aqui."
          acoes={<LinkDoInstagram variante="primario">Instagram</LinkDoInstagram>}
        />
      </Amostra>
      <Amostra rotulo="Sem resultado">
        <EstadoDaLista
          variante="sem-resultado"
          nivelDoTitulo={3}
          titulo="Nada neste filtro."
          texto="Escolha outro filtro."
          acoes={
            <a href="/vitrine" className={aparenciaDeBotao('secundario')}>
              Ver tudo
            </a>
          }
        />
      </Amostra>
      <Amostra rotulo="Indisponível">
        <EstadoDaLista
          variante="indisponivel"
          nivelDoTitulo={3}
          titulo="Não foi possível carregar."
          texto="Tente de novo em alguns minutos."
        />
      </Amostra>
      <Amostra rotulo="Em painel, dentro de um bloco — vazio, no fundo claro">
        <EstadoDaLista
          variante="vazio"
          apresentacao="painel"
          nivelDoTitulo={3}
          titulo="Nada publicado ainda."
          texto="Quando houver conteúdo, ele aparece aqui."
          acoes={<LinkDoInstagram variante="secundario">Instagram</LinkDoInstagram>}
        />
      </Amostra>
      <Amostra rotulo="Em painel, no fundo escuro — indisponível">
        <div className={estilos.fundoEscuro}>
          <EstadoDaLista
            variante="indisponivel"
            apresentacao="painel-no-escuro"
            nivelDoTitulo={3}
            titulo="Não foi possível carregar."
            texto="Tente de novo em alguns minutos."
            acoes={
              <a href="/vitrine" className={aparenciaDeBotao('contorno')}>
                Tentar de novo
              </a>
            }
          />
        </div>
      </Amostra>
    </Secao>
  )
}
