/*
 * O bloco de dados estruturados da inicial. É dado, e não script: o navegador
 * não o executa (o tipo application/ld+json não é JavaScript), e por isso a
 * política de conteúdo não o barra nem precisa de nonce para ele.
 *
 * Só a inicial publicada o tem. Com o site não publicado, a raiz mostra a
 * página em construção, que não passa por aqui.
 */
import { montarDadosDaOrganizacao, serializarDados } from './dados-da-organizacao'

export function DadosEstruturadosDaLiga() {
  return (
    <script
      type="application/ld+json"
      // O texto sai de serializarDados, que escapa "<" (json-ld.md do Next).
      dangerouslySetInnerHTML={{ __html: serializarDados(montarDadosDaOrganizacao()) }}
    />
  )
}
