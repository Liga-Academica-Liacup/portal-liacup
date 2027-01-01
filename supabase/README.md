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
| `modelos/`             | O e-mail da troca de senha. O banco local o usa, com a captura em http://127.0.0.1:24324; em produção, ele se cola no painel                                              |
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

## As fotos das notícias

Os arquivos ficam no balde `fotos-das-noticias`, privado, que a migração `0023` cria: até 1 MiB cada um, só WebP, com um
código sorteado no lugar do nome. O balde e as quatro regras dele estão na mesma lista nominal, e **criar, mudar ou apagar
uma regra no painel do Supabase deixa `npm run banco:rls` vermelho**.

- **Quem visita** abre só a foto de notícia publicada. **A diretoria** abre, lista, envia e apaga. **Conta sem papel**, nada.
- **O banco recusa apagar a foto que alguma notícia usa**, em rascunho, publicada, fora do ar ou arquivada. A recusa **não dá erro**: quando se apaga pela
  biblioteca, a resposta vem com a lista vazia. Quem apaga confere quantos saíram.
- **Ninguém assina endereço, nem de ler nem de enviar**: ele continuaria valendo depois de a notícia sair do ar ou de a sessão acabar. Regra nova diz a operação, e na
  leitura vão sempre os dois nomes, `object.get_authenticated` e `object.get_authenticated_info`.
- **Arquivo não se apaga por SQL**, nem o balde: só pela API ou no painel.

## O edital

A tabela `edital` tem uma linha só, que a migração `0026` cria: o edital do site e o que está à espera, cada um com o número, o arquivo e o tamanho. Os PDFs
ficam no balde `editais`, privado, até 3.670.016 bytes cada um. As regras seguem as das fotos: ninguém assina endereço, ninguém grava por cima, e a recusa de
apagar **não dá erro**.

- **Quem visita** lê e abre só o do site. O que está à espera não se lê nem com o nome certo. **Conta sem papel**, nada.
- **A diretoria** altera os seis campos, envia e lista. Ninguém cria nem apaga a linha, **nem a chave de serviço, que só lê**.
- **O banco recusa apagar um arquivo que está num dos dois lugares.** Primeiro se grava a linha, depois se apaga o arquivo.

## As inscrições

A tabela `inscricoes` tem uma linha só, que a migração `0027` cria vazia: o cronograma do site e o rascunho, com os mesmos sete campos. Cada lugar está inteiro
ou vazio. Quem visita lê só os campos do site, e a diretoria lê e altera tudo. O estado das inscrições não fica no banco: o portal faz a conta a cada visita, com a hora
de Brasília.
