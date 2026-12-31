# Clientes do Supabase

Nenhum componente chama o Supabase direto: quem fala com o banco é `features/<dominio>/dados.ts`, e
só ele cria cliente (Princípio IX, zona Z1 do lint). As páginas e os componentes de servidor usam daqui
só o tipo do resultado e as constantes da leitura.

## Os arquivos

| Arquivo                  | O que é                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| `servidor.ts`            | Os quatro clientes de servidor, abaixo. É o único arquivo do projeto que pode ler a chave secreta |
| `navegador.ts`           | O cliente do navegador, com a chave publicável                                                    |
| `leitura.ts`             | A leitura pública: o `ResultadoDeLeitura`, o teto de 50 itens e a espera de quem chama            |
| `pedido-ao-banco.ts`     | As três regras do pedido, abaixo, e a linha que a falha deixa no registro                         |
| `resposta-guardada.ts`   | O que se guarda da resposta, por 5 minutos, e como se expira. É o único que usa o cache do Next   |
| `ciclo-de-vida.ts`       | Criar, alterar, arquivar e restaurar, a edição concorrente, e a situação de notícias e de eventos |
| `mudar-pelo-pedido.ts`   | Publicar, tirar do ar, arquivar e restaurar a partir do formulário, depois da guarda              |
| `armazenamento.ts`       | Abrir, guardar, apagar e limpar arquivos, igual na foto das notícias e no edital                  |
| `banco-da-sessao.ts`     | O cliente do painel, com a sessão de quem pede, abaixo                                            |
| `conteudo-do-painel.ts`  | Ler e abrir para gravar com a sessão da pessoa, igual em todas as seções do painel                |
| `contrato-de-escrita.ts` | Os campos que a diretoria grava em cada coleção, com tipo e tamanho                               |
| `guarda-do-painel.ts`    | As duas guardas do painel, abaixo                                                                 |
| `sessao.ts`              | A sessão do painel: perguntar quem pede, criar e encerrar                                         |
| `recuperar-senha.ts`     | Mandar o link de troca e trocar a senha com o código dele                                         |
| `cookie-da-sessao.ts`    | O cookie da sessão e o cliente do serviço de contas. É o único que usa o `@supabase/ssr`          |
| `renovar-sessao.ts`      | O que o `src/proxy.ts` faz com a sessão, só nos endereços do painel                               |
| `papel-da-diretoria.ts`  | A regra de quem abre o painel: papel, banimento e exclusão                                        |
| `tipos.ts`               | Os tipos gerados do esquema. Não se edita à mão: muda só com migração, e o CI confere             |

## Qual cliente usar

- **`criarClienteDeLeituraPublica`**: leitura do que o público vê, com a chave publicável. É o das
  notícias, dos eventos e do edital, sempre por `lerDoBanco`, que aplica as regras abaixo e guarda a resposta.
- **`criarClienteDeServidor`**: leitura ou escrita comum, com a chave publicável, respeitando as
  políticas de acesso.
- **`abrirBancoDaSessao`** (`banco-da-sessao.ts`): leitura e escrita de conteúdo pelo painel. O banco recebe a
  sessão da pessoa, e as políticas de acesso decidem o que ela lê e grava. Não renova o token nem guarda
  resposta, e não é guarda: a página ou a ação já conferiu quem pede. Para o armazenamento, passe um
  `AbortSignal` ao abrir: a biblioteca não aceita um por pedido ao enviar nem ao apagar arquivo.
- **`criarClienteSemSessao`**: só para pedir o link de troca da senha. Não lê nem grava cookie.
- **`criarClienteDeServico`**: ignora as políticas. Só para purga de dado pessoal e para preparar e
  limpar os testes de política. Nunca numa leitura do site.

## O painel

Toda página, ação e rota do painel começa por `await exigirPapelDaDiretoria()`, que pergunta ao serviço
de contas a cada pedido e devolve a conta. Só as páginas e as ações de entrar, de pedir o link e de
trocar a senha começam por `await exigirPainelNoAr()`. As duas conferem os interruptores e o endereço do pedido (pelo do site,
nada do painel responde), e nunca ficam dentro de um `try`: quem recusa é um erro que elas lançam.

- **O cookie**, `__Host-liacup-painel`, vale 12 horas desde a última visita, e nenhum script o lê. Só vai
  ao endereço que o criou, `painel.liacup.com.br`; na prévia, acompanha também as páginas públicas dali.
- **Página não grava nem apaga cookie.** Quem renova a sessão é o `src/proxy.ts`; quem apaga a recusada
  é ele também, ao abrir a tela de entrada. Por isso, dentro do painel, um `<Link>` para a entrada
  precisa de `prefetch={false}`.
- **Falha do serviço de contas não é recusa.** O `src/proxy.ts` só apaga a sessão que o serviço recusou. A guarda
  a encerra também quando ele não responde, menos em dois lugares, em que a sessão fica, porque há um texto por
  salvar: na porta da foto (`'naoEncontrada'`), onde a resposta é 404; e nas ações de salvar (`'semConta'`), onde ela
  devolve `null` em vez de interromper, e a instrução seguinte da ação devolve o formulário com o aviso. Um teste
  diz quais ações podem usá-lo.
- **Na recuperação da senha, quem grava o cookie é só a ação da troca**, depois de a senha mudar. O
  `src/proxy.ts` não toca na sessão nas duas telas dela.
- **O código do link é segredo**, como a senha: nunca vai ao registro nem volta para a tela.
- **Nenhum componente de navegador** importa estes arquivos. Um teste confere, e a compilação recusa.

## O resultado da leitura

As leituras públicas devolvem `ResultadoDeLeitura`: `disponivel`, com os itens (lista vazia quer
dizer "nenhum item"), ou `indisponivel`, quando o banco falha e não há resposta guardada. A leitura
nunca lança erro e nunca leva a mensagem do banco, nem ao resultado nem ao registro do servidor. O que
a tela mostra em cada caso é da página que usar a leitura.

Quem chama pode pedir uma `esperaMaxima` menor que o tempo limite, como a página inicial (1,5 segundo),
contada da própria chegada. Ela recebe `indisponivel` nesse tempo, e o pedido termina depois da
resposta, para a visita seguinte já ter os dados.

## A escrita

`criar` e `alterarComVersao` só gravam os campos do contrato, hoje de notícias e de eventos. Campo fora dele,
valor fora do tipo ou do tamanho, alteração vazia e, ao criar, campo obrigatório que falta recusam tudo, sem
pedido ao banco. `criar` devolve o código que o banco deu, e a linha nasce rascunho. Os dois recusam
`publicado`: só `mudarSituacaoDoConteudo` o grava, nas notícias e nos eventos. O item
arquivado não se altera: `alterarComVersao` devolve `conflito`.

O endereço de um link precisa de domínio com ponto, e sem usuário nem senha antes dele: `https://a`, `https://...`
e `https://conhecido@outro.example` são recusados ao gravar e somem na leitura, embora o banco os aceite.
A regra é de `src/lib/utils/endereco-seguro.ts`.

A foto de uma notícia são dois campos, `foto_arquivo` e `foto_descricao`. O contrato confere a forma de cada um; que andem juntos, e que
a mesma foto não sirva a duas notícias, é o banco que recusa, com `invalida`. **`foto_arquivo` nunca se lê do pedido:** quem o sorteia é o servidor.

`arquivar` e `restaurar` valem em nove das onze coleções e só escrevem `arquivado`. **As notícias e os eventos têm função
própria**, `mudarSituacaoDoConteudo`: publicar, tirar do ar, arquivar e restaurar, cada uma só da situação de
onde pode sair e só na versão que a pessoa viu. O que se restaura volta como rascunho. O arquivado não se altera.

A escrita que não acontece devolve um motivo, e nunca a mensagem do banco:

- **`conflito`**: o item mudou depois de aberto, ou não está na situação de onde a mudança sai. Volta também o que se tentou salvar. A conta sem papel recebe
  este motivo, porque o banco esconde a linha dela sem dar erro.
- **`recusada`**: o banco negou a permissão, ou a sessão não vale mais.
- **`invalida`**: fora do contrato, com o nome do campo (ao criar, de todos os recusados), ou uma restrição do banco.
- **`indisponivel`**: o resto, como rede, erro do serviço e mais de 5 segundos sem resposta. Nesse último
  caso o banco pode ter gravado, e a tela não diz que não gravou. Ao criar, não há versão que barre a repetição: a tela manda olhar a lista antes
  de tentar de novo.

Campo novo entra no contrato, na concessão por coluna (migração) e no tamanho do banco. Um teste compara
os três. O início e o fim de um evento saem de `quandoParaGravar` e, ao editar, de `quandoParaSalvar`, em
`features/eventos/regras.ts`.

## As três regras do pedido

Valem por **lista**, com nome fixo: os eventos, as notícias e as notícias de cada categoria.

1. **Um pedido de cada vez.** Quem chega enquanto ele corre espera o mesmo.
2. **No máximo 5 segundos**, com cancelamento, também quando a atualização acontece depois da resposta.
3. **30 segundos de pausa depois de uma falha.** Nesse intervalo ninguém pergunta ao banco: aparece a
   última resposta boa ou, sem ela, `indisponivel` na hora. "Tentar de novo" repete o aviso até a pausa
   acabar.

As regras ficam na memória do servidor. A Vercel pode ter mais de um, e cada um tem as suas.

## O que fica guardado

- Só a resposta 200 do banco, por 5 minutos. Outra resposta com itens serve à página e não é guardada.
- A falha nunca é guardada nem substitui a última resposta boa, que continua valendo enquanto a
  atualização falhar.
- Guardam-se as linhas do banco, só com as colunas públicas. O resultado é montado a cada visita. Por
  isso o limite pedido, e a divisão dos eventos em próximos e anteriores, ficam fora do que se guarda.
- Na atualização que falha depois da resposta, o próprio Next escreve no registro o nome da lista, o
  texto da função e a categoria da falha. É por isso que o erro da camada não leva mais nada.

**Quando a diretoria muda uma notícia ou um evento que já existe, o site não espera os 5 minutos.** Quem grava chama
`avisarOSite`, antes do `redirect`, e ela escolhe entre estas duas pelo que o banco respondeu. Cada uma tem a própria
etiqueta na resposta guardada, a do domínio (`noticias`) e a `noticias:sem-confirmacao`, porque com uma só a segunda desfaria a expiração da primeira:

- **`expirarRespostas`**, com a mudança confirmada: a visita seguinte espera a versão nova. Seis segundos
  depois ela expira de novo, para sair o que uma leitura já em curso guardou. Até lá, uma visita ainda pode
  ver a versão antiga. Com o banco fora logo depois, a página diz `indisponivel`.
- **`renovarRespostasPorTras`**, sem confirmação do banco: a última resposta boa continua, e a atualização
  corre depois da visita. Repete também depois de seis segundos, para o caso de o banco ter gravado tarde.

Se a repetição falhar, sai no registro `[noticias] resposta guardada nao expirada: segunda vez`.

Lista nova precisa de nome próprio: duas consultas diferentes com o mesmo nome receberiam a resposta
uma da outra.

**Mudou coluna, filtro, ordem ou limite de uma consulta, muda o nome da lista** (`eventos` vira
`eventos-2`, por exemplo). A resposta guardada continua valendo depois de uma implantação: com o nome
antigo, o código novo receberia as linhas no formato velho.
