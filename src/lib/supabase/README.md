# Clientes do Supabase

Nenhum componente chama o Supabase direto: quem fala com o banco é `features/<dominio>/dados.ts`, e
só ele cria cliente (Princípio IX, zona Z1 do lint). As páginas e os componentes de servidor usam daqui
só o tipo do resultado e as constantes da leitura.

## Os arquivos

| Arquivo            | O que é                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| `servidor.ts`      | Os três clientes de servidor, abaixo. É o único arquivo do projeto que pode ler a chave secreta                |
| `navegador.ts`     | O cliente do navegador, com a chave publicável                                                                 |
| `leitura.ts`       | A forma comum da leitura pública: o `ResultadoDeLeitura`, o limite (teto de 50) e o tempo limite de 5 segundos |
| `ciclo-de-vida.ts` | Arquivar, restaurar e a edição concorrente, comuns a todas as coleções                                         |
| `tipos.ts`         | Os tipos gerados do esquema. Não se edita à mão: muda só com migração, e o CI confere                          |

## Qual cliente usar

- **`criarClienteDeLeituraPublica`**: leitura do que o público vê, com a chave publicável e o cache de
  dados de 5 minutos. É o das notícias e dos eventos.
- **`criarClienteDeServidor`**: leitura ou escrita comum, com a chave publicável, respeitando as
  políticas de acesso.
- **`criarClienteDeServico`**: ignora as políticas. Só para purga de dado pessoal e para preparar e
  limpar os testes de política. Nunca numa leitura do site.

## O resultado da leitura

As leituras públicas devolvem `ResultadoDeLeitura`: `disponivel`, com os itens (lista vazia quer
dizer "nenhum item"), ou `indisponivel`, quando o banco não responde, responde com erro ou passa de 5
segundos. Cada leitura faz um pedido só, sem tentar de novo. Quem chama pode pedir uma `esperaMaxima`
menor, como a página inicial (1,5 segundo): ela recebe `indisponivel` nesse tempo, e o pedido termina
depois da resposta, para a visita seguinte já ter os dados. A leitura nunca lança erro e nunca leva a mensagem do banco, nem ao resultado nem ao
registro do servidor. O que a tela mostra em cada caso é da página que usar a leitura.
