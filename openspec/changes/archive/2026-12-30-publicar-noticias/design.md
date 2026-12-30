# Design · publicar-noticias

## Contexto

O motivo e as Qn estão na [proposta](proposal.md). O texto supõe as opções recomendadas. Como está no `7ab6ffd`:

- a `0018` já deixa a diretoria gravar `publicado` e `arquivado`. Arquivar passou no banco local em 30/12/2026; mudar `publicado` ainda não tem teste;
- `arquivar` e `restaurar` só mexem em `arquivado`. A publicada arquivada continua marcada como publicada;
- toda gravação muda `alterado_em`, que é a versão. Quem grava com a versão antiga recebe `conflito`;
- as páginas do site são montadas a cada visita. O que atrasa é só a resposta do banco, guardada por 5 minutos.

## Decisões

### D1. Mudar a situação (Q1 (a))

Uma função nova em `src/lib/supabase/ciclo-de-vida.ts`, para as notícias, com uma tabela fechada:

| Ação | Condição no banco, além do identificador e da versão | Grava |
| --- | --- | --- |
| publicar | `arquivado = false`, `publicado = false` | `publicado = true` |
| tirar do ar | `arquivado = false`, `publicado = true` | `publicado = false` |
| arquivar | `arquivado = false` | `arquivado = true`, `publicado = false` |
| restaurar | `arquivado = true` | `arquivado = false`, `publicado = false` |

- **A condição vai no mesmo comando que grava:** não há intervalo entre conferir e gravar. Linha que não bate é `conflito`. A tela não separa "outra
  pessoa mudou" de "a situação não era essa".
- **`arquivar` e `restaurar` de antes** continuam para as outras dez coleções e passam a recusar `noticias`: assim ninguém usa a versão com a armadilha.
  A `painel-de-eventos` decide a dos eventos.
- **Salvar também confere a situação de partida:** a condição `arquivado = false`. Fecha o limite "quem manda o pedido direto altera a arquivada".

### D2. As quatro ações

- Num arquivo próprio da feature, uma função exportada para cada ação. A ordem é a de hoje: a guarda, na primeira instrução; a origem; a forma do
  identificador e da versão; e só então o banco, com a sessão da pessoa. Do pedido saem só esses dois valores.
- **Todas terminam na lista**, com um nome de aviso de uma lista fechada, no sucesso e na falha. Não há texto digitado a perder, e a lista mostra a
  situação de agora. Funciona igual sem JavaScript.
- **O destino é fixo e sem filtro** (AS-05). Quem filtrou por "Rascunho" e publicou não acharia a notícia na mesma lista, e o endereço de volta não vem
  do pedido. Custo: refazer a busca.
- **Sem internet, com JavaScript:** um componente pequeno no navegador segura a falha do envio e mostra a frase da falta de confirmação. O "Sair" já
  faz parecido.

### D3. A confirmação (Q2 (a))

- **Endereços:** `/noticias/<identificador>/publicar`, `/tirar-do-ar` e `/arquivar`, e os mesmos com `/painel` na prévia, pelo lugar único dos
  endereços. Outro nome no fim é página não encontrada.
- **A tela**, dentro da moldura, nesta ordem: a pergunta no título; "Você vai publicar" e o título da notícia em negrito; o efeito em uma frase; o
  `CartaoDaNoticia`, o mesmo do site, montado com as regras da leitura pública; "Cancelar", que volta à lista; e o botão.
- **A versão do campo escondido é a que esta página leu.** Se a notícia mudar com a tela aberta, a ação dá `conflito`.
- **Até 480 px**, os botões ficam empilhados e na largura toda, com "Cancelar" em cima, na ordem do teclado (Q9 (a), gestor, 30/12/2026). No protótipo, o
  da ação está em cima.
- **Fora da situação de partida**, a tela diz a situação de agora e oferece só a volta à lista.
- **Restaurar** é um formulário na própria linha da lista, com a versão lida por ela. Por isso a lista passa a ler `alterado_em`.

### D4. Do formulário à confirmação (Q3 (a))

- Na notícia nova e no rascunho, "Salvar" vem primeiro, e "Revisar e publicar", depois. A tecla Enter usa o primeiro: ninguém chega à publicação sem
  escolher.
- O segundo botão envia o mesmo formulário, com um nome fechado para o destino. Outro valor é o destino de sempre. **Com JavaScript, o formulário
  precisa levar o botão usado:** o envio de hoje monta os campos sem ele.
- O destino usa o identificador que o banco devolveu, ao criar, ou o que já foi conferido, ao editar. Salvar não publica: publicar pede a outra tela.
- Na publicada, só "Salvar". O cartão ao lado já diz que a mudança vai ao site.

### D5. O site logo depois (Q4 (a))

- **As etiquetas:** a resposta guardada ganha duas por domínio, `noticias` ou `eventos`: uma só para expirar, e outra só para o caso sem confirmação
  (com uma só, o perfil `max` apagava a marca da expiração, e a notícia tirada do ar reaparecia em uma visita). Ficam em `resposta-guardada.ts`, que continua o único a usar o cache do
  Next.
- **Depois de toda gravação confirmada numa notícia que já existia**, na ordem:
  1. `updateTag`: a visita seguinte espera a versão nova;
  2. `after`, 6 segundos depois, `revalidateTag` com expiração imediata. São os 5 do tempo máximo da leitura mais 1. Fecha a corrida da leitura que
     começou antes da gravação e guardou a versão antiga.
- **Uma regra só, sem perguntar se a notícia estava no site.** Salvar um rascunho custa uma busca a mais ao banco. Criar não entra.
- **Sem confirmação do banco** (tempo esgotado), a gravação pode ter acontecido. Aí entra só `revalidateTag` com o perfil `max`: a visita seguinte ainda
  vê a guardada, a outra vê a nova, e, com o banco fora, a guardada continua. Usar `updateTag` ali derrubaria a lista do site a cada tentativa com o
  banco fora. O `max` também se repete 6 segundos depois.
- **Medido na máquina, no Next 16.5.3, em 30/12/2026:** com `updateTag`, 50 de 50 na primeira visita; a corrida, vista e fechada com 3 s de espera; a
  ação responde sem esperar o `after`. **Não medido:** o perfil `max` com o banco fora, que a 2.3 mede, e a Vercel com mais de um servidor.

### D6. As frases quando não se sabe (Q5 (a))

- `indisponivel`, ao editar, passa a dizer que não houve confirmação, com frase própria. Ao criar, fica a de hoje. "Não foi possível salvar agora" sobra
  para quando nada foi gravado com certeza: sem origem, recusada, ou sem banco para gravar.
- O link "Abrir a versão salva" aparece nos dois casos e abre em outra aba, com o aviso para o leitor de tela. A aba do formulário fica como está.
- **O teste:** o intermediário da suíte entrega a gravação ao banco e segura a resposta. A segunda tentativa, com a mesma versão, dá `conflito`. Nas
  quatro ações também.

### D7. A busca e o filtro (Q6 (a), Q7 (a))

- Um formulário comum, por `GET`: `?busca=` e `?situacao=`. A situação é uma lista fechada; valor desconhecido ou repetido é "Todas". Sem JavaScript,
  igual.
- **No banco**, com a contagem das que batem e o mesmo teto de 100, só na coluna `titulo`, pelo operador `imatch`. O texto vira um padrão assim:
  - junta a letra e o acento que chegam separados, como no texto colado de alguns aparelhos (`normalize('NFC')`), tira os espaços das pontas, corta em 60
    caracteres e recusa o caractere nulo. Um título gravado na forma separada também tem de ser achado; se isso pedir mais, o limite se declara (ajuste 3
    do gestor);
  - cada letra que tem acento em português vira o conjunto das formas dela, minúsculas e maiúsculas, com e sem acento;
  - todo sinal ASCII que não é letra nem número leva `\` na frente. Letra e número, nunca: `\d` teria sentido próprio.
- **Por que 60, e não 100:** cada vogal vira um conjunto de cerca de 70 letras no endereço do pedido ao banco. Com 100, ele passaria perto dos 8 KB que
  um servidor costuma aceitar. É conta, e não medida: a 2.4 mede com 60 vogais.
- **Os textos:** a contagem diz "encontrados" quando há busca ou filtro; acima de 100, manda escrever mais do título; sem nenhuma, "Nenhuma notícia
  encontrada.", com "Ver todas as notícias". "Nenhuma notícia ainda." fica só para o banco vazio, e a falha continua "indisponível".

### D8. Os ícones e a dica

- **Por situação:** rascunho, Editar, Publicar e Arquivar; publicada, Editar, Tirar do ar e Arquivar; arquivada, Abrir e Restaurar.
- **A dica passa para baixo do ícone.** Hoje ela fica à esquerda, e com três lado a lado cobriria o vizinho. O grupo reserva uma linha embaixo dos
  ícones: a dica não cobre nada, e o mouse desce do ícone até ela sem passar por outro (WCAG 1.4.13). Os alvos continuam de 44 px, encostados e sem se
  sobrepor (2.5.8). No celular, o grupo ocupa a última linha do cartão.
- **Quatro desenhos novos** em `ui/Icone`, no traço dos outros, provisórios até o aval. Eles não podem se confundir: publicar e restaurar têm setas
  diferentes, e tirar do ar não é uma lixeira.
- **O botão da confirmação é o primário do site**, e não o vermelho do protótipo: nada se apaga.

### D9. Os textos

Todos **provisórios**, no arquivo de conteúdo da feature.

| Onde | Textos |
| --- | --- |
| Protótipo, sem mudança | "Buscar…", dentro do campo · "Cancelar" |
| Do site ou da change anterior | "Situação" · "Todas" · "Ver todas as notícias" · "Voltar à lista" · "(abre em nova aba)" |
| Ações | "Publicar" · "Tirar do ar" · "Arquivar" · "Restaurar" |
| Busca | "Buscar pelo título" · "Buscar" · "Não escreva nome de pessoa: o que você busca fica no endereço da página." · "2 itens encontrados" e "1 item encontrado", com o número · "Escreva mais do título para achar as outras." · "Nenhuma notícia encontrada." · "Mude o texto ou a situação, ou veja todas." |
| Confirmação, os títulos | "Publicar esta notícia?" · "Tirar esta notícia do ar?" · "Arquivar esta notícia?" |
| Confirmação, antes do título da notícia | "Você vai publicar" · "Você vai tirar do ar" · "Você vai arquivar" |
| Efeito de publicar | "Ela passa a aparecer no site, para qualquer pessoa, como neste cartão. Depois, dá para tirar do ar." |
| Efeito de tirar do ar | "Ela sai do site e volta a ser rascunho. Quem está com a página aberta ainda a vê até recarregar, e cópias já feitas, como as de buscadores, não mudam." |
| Efeito de arquivar a publicada | "Ela sai do site e fica guardada nas arquivadas. Quem está com a página aberta ainda a vê até recarregar. Dá para restaurar, e ela volta como rascunho." |
| Efeito de arquivar o rascunho | "Ela fica guardada nas arquivadas. Dá para restaurar, e ela volta como rascunho." |
| Fora da situação de partida | "Este passo não vale para ela agora. A situação desta notícia é:", com a situação |
| Avisos na lista, deu certo | "Notícia publicada. Confira no site, recarregando a página." · "Notícia fora do ar: ela voltou a ser rascunho. Confira no site, recarregando a página." · "Notícia arquivada. Ela não aparece no site." · "Notícia restaurada como rascunho." |
| Avisos na lista, não deu | "Não recebemos a confirmação. Confira a situação da notícia antes de tentar de novo." · "Esta notícia mudou depois que você a abriu, e este pedido não fez nada. Confira a situação dela antes de tentar de novo." · "Não foi possível fazer isso agora. Tente de novo em alguns minutos." |
| Formulário | "Revisar e publicar" · "“Revisar e publicar” salva o rascunho e mostra como ele fica no site, antes de ir ao ar." · as duas frases da Q5 |
| Formulário, no lugar de "aparece lá em alguns minutos" | "Esta notícia está no site. Ao salvar, a mudança vai para lá. Quem está com a página aberta só a vê depois de recarregar." |

### D10. O que ela herda

| Item | O que se faz | Tarefa |
| --- | --- | --- |
| "Sair" sem `Origin` | A spec `entrada-no-painel` e a §3 dizem: com a sessão certa e sem vir de outra origem; quem grava conteúdo exige também a origem. A §3 nomeia as quatro ações sem essa conferência: entrar, sair, pedir o link e trocar a senha | 1.1 |
| Link `https://` sem domínio | `endereco-seguro.ts` pede, logo depois de `https://`, um nome com ponto, antes de `/`, `?` ou `#`. Vale ao gravar e na leitura pública. O erro do campo passa a ser o do endereço, e não o do tamanho | 1.2 |
| `for` de um caso só; o 404 e a resposta do pedido do link, no teste da imagem; o cabeçalho do `apoio.ts` | Nos testes. O cabeçalho diz que a trava dos e-mails cobre só o pedido do link; a §3 também | 1.3 e 1.1 |
| Teste das frases soltas | Lê a pasta dos componentes, e não uma lista de oito, antes de nascer componente novo | 3.1 |
| `EstadoDaLista` | Valor padrão escrito em `texto` e em `nivelDoTitulo` | 3.1 |
| Título da aba | Igual ao da tela, nos três casos: edição, arquivada e conflito. Só se lê depois da guarda, e a notícia é lida uma vez por pedido | 3.3 |
| `PADROES-DE-CODIGO.md` | Os dois lugares da conferência, o contrato e o `regras.ts` da feature; e as funções de `lib/utils` que leem o pedido | 5.1 |

### D11. As provas

**Os valores esperados que mudam, e só eles:**

| Teste | De | Para | Spec |
| --- | --- | --- | --- |
| `tests/banco/ciclo-de-vida.test.ts` | arquivar e restaurar em onze coleções, sem mudar mais nada | em dez; nas notícias, as quatro ações da D1 | `escrita-de-conteudo` |
| `ciclo-de-vida.test.ts`, em `src/lib/supabase/` | o par aceita `noticias` | recusa | `escrita-de-conteudo` |
| `contrato-de-escrita.test.ts`, a regra de `https` | igual à do banco: aceita `https://a` e `https://` | mais estreita: recusa os dois e aceita um com domínio | `escrita-de-conteudo` |
| `regras.test.ts` e `ciclo-de-vida.test.ts`, o link no limite de 2.000 | `https://` completado com letras, sem domínio | com domínio, no mesmo tamanho | `escrita-de-conteudo` |
| `pedidos-das-noticias.painel.ts` | 2 ações que gravam; salvar a arquivada por pedido direto grava | 6, com as contagens que saem daí; dá `conflito` | `painel-de-noticias` |
| `painel-desligado.spec.ts` e as contagens de ações do build | 6 | 10, com os campos que as fariam agir | `escrita-de-conteudo` |
| `acoes.test.ts` e `servico-fora.painel.ts`, ao editar sem resposta | "Não foi possível salvar agora…" | a frase da Q5 | `painel-de-noticias` |
| Os do conflito e os da publicada | as frases de hoje; o link na mesma aba | as do D9 e da Q5; em outra aba | `painel-de-noticias` |
| Os da lista e os da `Dica` | um ícone por linha; a dica à esquerda | dois ou três; embaixo | `painel-de-noticias` |

**Só crescem:** a tabela dos endereços por lado, o caminho inteiro, as telas medidas e a tabela dos textos. As exceções da AS-11 continuam 7. Fora da
lista, vale a regra D da proposta: teste apagado, limite afrouxado ou caso pulado param a change.

**Cada ação nova** leva dois testes enviada a uma tela que não a conhece: no endereço do painel, nada acontece; na prévia, ela age só com a sessão e a
origem certas. Sucesso e falha das quatro terminam na mesma lista: o teste lê o nome do aviso, e não só o destino, e confere a linha no banco.

### D12. Quem escreve o quê

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `src/lib/` e, em `src/features/noticias/`, `dados.ts`, `regras.ts`, `tipos.ts` e as ações, com os testes, inclusive `tests/banco/` |
| `dev-frontend` | `src/app/(painel)/`, `src/componentes/` e o resto de `src/features/noticias/`, com os testes |
| `qa-acessibilidade` | `tests/`, fora `tests/banco/` |
| `guardiao-visual` | os prints da change |
| Líder técnico | documentos, `ambiente-decidido.txt`, `relatorio.md` e o Git |
| `revisor`, `guardiao-appsec` | nada |

## Riscos e contrapartidas

- [Publicar sem querer] → a confirmação, com o cartão; o Enter do formulário só salva; e tirar do ar está na mesma linha.
- [Publicar o que não se leu] → a versão da tela de confirmação é a exigida.
- [O texto da busca virar comando] → uma coluna só, padrão escapado, tamanho curto, e a prova no banco local com `.*`, `(`, `[`, `\`, `%`, `,` e aspas.
- **Limites declarados**, que vão à §3 do `SEGURANCA.md`:
  - por até 6 segundos depois da mudança, uma visita ainda pode ver a versão antiga; se a segunda expiração falhar, por 5 minutos ou mais, como hoje;
  - com o banco fora logo depois de uma mudança, o site diz "indisponível" em vez de mostrar a versão antiga, por até 30 segundos depois de ele voltar;
  - se o banco gravar mais de 6 segundos depois de o portal desistir de esperar, a versão antiga pode ficar por 5 minutos ou mais;
  - a busca só junta as letras acentuadas do português: "n" não acha "ñ";
  - quem está com a página aberta, os buscadores e quem copiou continuam com o que têm;
  - o texto da busca fica no histórico do navegador e no registro da hospedagem;
  - o site mostra as 50 mais novas: publicar uma mais antiga que elas não a faz aparecer. Vai também ao README que a diretoria lê (ajuste 2 do gestor);
  - `conflito` não diz quem mudou, nem o que;
  - o banco aceita `https://` sem domínio: quem recusa são a gravação pelo portal e a leitura.

## Plano de implantação

1. Portão 2 local, sem PR. A `imagem-das-noticias` parte desse sha e fecha o grupo.
2. Nada muda em produção até o merge do grupo, e depois dele o painel, a R2 e o site continuam desligados.
3. **Voltar atrás:** antes do merge, desfazer o commit. Não há migração nem dado em produção.
