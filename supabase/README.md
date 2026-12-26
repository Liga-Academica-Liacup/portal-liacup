# Banco de dados

Tudo o que define o banco mora **aqui, versionado** — esquema, políticas de acesso e dados de
exemplo. O painel do Supabase serve para **olhar**, nunca para alterar.

## Por que não pelo painel

Esquema criado clicando no painel existe apenas na conta de quem clicou: não tem histórico, não tem
revisão e não pode ser recriado. Um projeto que a diretoria herda precisa poder ser reconstruído do
zero a partir deste repositório (Princípio I).

**Alterar o banco pelo painel desalinha o repositório do que está no ar**, e quem fizer isso quebra
a próxima migração.

## Estrutura

| Pasta                  | O que é                                                                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `migrations/`          | Esquema e políticas, em arquivos numerados. Rodam em ordem, uma vez cada                                                                                                  |
| `dados-de-exemplo.sql` | Dados de exemplo. Texto real onde a liga aprovou; espaço reservado marcado onde não. Os eventos ficam 30 dias antes e 30 dias depois do dia da carga, no fuso de Brasília |
| `config.toml`          | O banco local dos testes. Não configura os projetos hospedados                                                                                                            |
| `modelos/`             | O e-mail da troca de senha. O banco local o usa, com a captura em http://127.0.0.1:54324; em produção, ele se cola no painel                                              |
| `verificacoes/`        | Consultas que só leem o catálogo, e a retirada dos exemplos antigos do teste                                                                                              |

Os comandos, sempre com o projeto por extenso, e o token da CLI estão no [README](../README.md#o-banco-de-dados).
O `dados-de-exemplo.sql` só apaga e recria as próprias linhas, pelos identificadores fixos, e nunca vai a produção.

## Regra que não se negocia

**Toda tabela nasce com controle de acesso por linha ativo, na mesma migração que a cria** (RP-11).
Acesso ativado sem política **recusa tudo** — é o padrão seguro. Ativa primeiro, abre depois.

A chave pública do Supabase vai para o navegador de propósito. Tabela sem controle de acesso mais
essa chave é tabela aberta para qualquer pessoa ler e escrever.

**Conta autenticada não é diretoria.** Política de escrita, e de leitura do que não é público, exige o papel, pela
função `privado.abre_o_banco()` (migração `0014`; desde a `0022`, também a sessão aberta). Tabela nova segue a mesma regra, concede só o que precisa e
entra na lista de `scripts/verificar-rls/lista-nominal.mjs`: sem isso, o CI fica vermelho.
