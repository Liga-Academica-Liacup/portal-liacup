# Proposta — tipos-do-banco-graphql-public

## Why

Correção imediata da `main` vermelha. O job "Tipos do banco" falhou na execução `50665107720`, do merge `53f69f6`: o
gerador passou a trazer o esquema `graphql_public`, nos dois projetos. São 28 linhas que só o banco tem, e nenhuma linha
do arquivo versionado mudou ou saiu.

## What Changes

- `src/lib/supabase/tipos.ts` ganha as 28 linhas do `graphql_public`. O arquivo vem do gerador no projeto de teste, e a
  linha da versão do PostgREST continua a de produção (`14.18`).
- O `relatorio.md` guarda a falha, a medida da causa, a resposta do Gabriel e a hipótese.

Nenhum requisito muda: a spec `camada-de-dados` já pede que os tipos versionados confiram com o banco.

## Fora de escopo

- Restringir o gerador ao esquema `public`: afrouxaria o CI, e isso é do Gabriel.
- Ligar ou desligar o GraphQL.
- Qualquer outra mudança.

## Impact

Só tipos: nenhuma tela muda. O job só roda no push à `main`, então a prova final vem depois do merge. Se ele continuar
vermelho, a change para e volta ao gestor, sem segunda tentativa.

**Portão 1:** aprovado pelo gestor no briefing, na ponte, 20/12/2026 16:35.
