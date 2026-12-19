/*
 * Os dados estruturados da página inicial (JSON-LD, tipo Organization): o que
 * a liga é, dito ao buscador numa forma que ele lê sem interpretar a página
 * (preparar-lancamento, design.md, D6; PADROES-DE-CODIGO.md, seção 11.2).
 *
 * Dois valores são escritos aqui, copiados do conteudo-institucional.md:
 * SIGLA, da seção 1, e UNIVERSIDADE, o nome por extenso que o documento usa (e
 * o rodapé do site). O resto vem de outro lugar: o nome da lista de páginas
 * públicas, o endereço do site da função de metadados, e o e-mail e o
 * Instagram dos dados de contato da liga, que vêm da seção 1. O vínculo é com
 * a Universidade de Brasília, com o uso do nome liberado pela liga em
 * 07/12/2026 (a mesma seção). O teste ao lado confere cada valor, inclusive os
 * dois escritos aqui, contra o documento.
 *
 * Mora na rota, e não em lib/, porque junta dados de dois lugares (lib e
 * componentes/padroes), e só a rota pode importar dos dois.
 */
import { CONTATO_DA_LIGA } from '@/componentes/padroes/contato-da-liga'
import { ENDERECO_DO_SITE } from '@/lib/utils/metadados'
import { NOME_DA_LIGA } from '@/lib/utils/paginas-publicas'

/** A sigla, do conteudo-institucional.md, seção 1 (Estatuto, Art. 1º § 1º). */
const SIGLA = 'LIACUP'

/** A universidade à qual a liga está vinculada, como no rodapé do site. */
const UNIVERSIDADE = 'Universidade de Brasília'

export type DadosDaOrganizacao = {
  '@context': 'https://schema.org'
  '@type': 'Organization'
  name: string
  alternateName: string
  url: string
  email: string
  sameAs: readonly string[]
  parentOrganization: { '@type': 'CollegeOrUniversity'; name: string }
}

export function montarDadosDaOrganizacao(): DadosDaOrganizacao {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: NOME_DA_LIGA,
    alternateName: SIGLA,
    url: ENDERECO_DO_SITE,
    email: CONTATO_DA_LIGA.email.valor,
    sameAs: [CONTATO_DA_LIGA.instagram.endereco],
    parentOrganization: { '@type': 'CollegeOrUniversity', name: UNIVERSIDADE },
  }
}

/**
 * O texto que vai dentro do <script type="application/ld+json">. Troca todo
 * "<" pelo texto \u003c (seis caracteres: barra invertida, u, 0, 0, 3, c), o
 * código do "<" no JSON, como manda a documentação do Next (json-ld.md): assim
 * nenhum valor consegue fechar a tag e abrir outra.
 */
export function serializarDados(dados: DadosDaOrganizacao): string {
  return JSON.stringify(dados).replace(/</g, '\\u003c')
}
