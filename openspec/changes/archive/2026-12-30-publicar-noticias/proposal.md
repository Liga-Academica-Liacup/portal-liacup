# Proposta · publicar-noticias

15 tarefas, mais o aval do Gabriel (7.1). O texto supõe as opções recomendadas nas Qn.

**Lugar no grupo:** a segunda do terceiro grupo, na branch `claude/project-thread-sfc6yb`, a partir do `7ab6ffd`. Não fecha o grupo: quem fecha, com o
PR único, é a `imagem-das-noticias`. **Está no limite de 15.** Se o Portão 1 acrescentar trabalho, sai daqui a busca com o filtro (2.4 e parte da 3.1),
para a primeira change do grupo seguinte. O terceiro grupo continua com três changes e fecha do mesmo jeito.

## Por quê

Hoje a diretoria escreve e corrige, mas nada vai ao ar pelo painel. Ao fim desta change, **uma pessoa da liga publica uma notícia sozinha** e desfaz o
que fez. É o teste de aceite da R3.

## Regras desta change

- **A. Nada muda para quem visita.** O site, o painel e a R2 continuam desligados em produção.
- **B. Nenhuma escrita, conta ou dado pessoal em produção por agente.**
- **C. Nada é apagado.** Não existe ação de excluir.
- **D. Valor esperado de teste** só muda pela lista do design (D11), sem tirar conferência.

## As situações

| Ação | Parte de | Leva a | No site | Confirma |
| --- | --- | --- | --- | --- |
| Publicar | Rascunho | Publicada | Passa a aparecer | Sim |
| Tirar do ar | Publicada | Rascunho | Sai | Sim |
| Arquivar | Rascunho ou publicada | Arquivada | Sai, se estava | Sim |
| Restaurar | Arquivada | Rascunho, sempre | Nada muda | Não |

Restaurar não confirma porque nada aparece no site e nada se perde: o pior engano é um rascunho a mais na lista, e arquivar de novo o desfaz.

## O que muda

1. **As quatro ações**, na lista, em ícones com nome ("Publicar: título da notícia") e dica.
2. **Uma tela de confirmação**, com o título, o efeito em uma frase e o cartão como o visitante vai ver, com e sem JavaScript.
3. **O caminho do formulário ao ar:** no rascunho, "Revisar e publicar" salva e abre essa tela.
4. **A busca pelo título e o filtro por situação**, no banco inteiro, e não só nas 100 mostradas.
5. **A mudança no site logo**, sem esperar os 5 minutos.
6. **O conflito e a falta de resposta**, com frases verdadeiras nos dois casos.
7. **O que ela herda** da `painel-de-noticias`: a lista está no design, D10.

## Critérios de aceite

1. Uma pessoa com conta escreve, publica, tira do ar, arquiva e restaura pelas telas, com e sem JavaScript, no computador e no celular.
2. Publicada aparece no site com a R2 ligada; tirada do ar ou arquivada, some na visita seguinte. Restaurada nunca volta sozinha ao site.
3. Duas pessoas na mesma notícia: a segunda ação não vale, e a tela diz isso.
4. Pedido sem sessão, sem origem, com a versão antiga ou fora da situação de partida não muda nada.
5. A busca acha uma notícia que está fora das 100 mostradas, com e sem acento.
6. 0 violações do axe, 0 rolagem nas nove janelas, alvos de 44 px; páginas públicas com 0 pixels diferentes.
7. A suíte da máquina com código 0 e nenhum caso a menos que na base.

## Questões para o Portão 1

**Q1. Restaurar volta como?**

- (a) Sempre rascunho. Arquivar também tira a marca de publicada · custo: quem arquivou por engano publica de novo, com a confirmação.
- (b) Como estava · custo: uma publicada voltaria ao site com um toque, sem ninguém reler.
- Recomendo (a), porque hoje a arquivada continua marcada como publicada, e restaurar a poria no ar calada. Vale também para as linhas antigas.

**Q2. A forma da confirmação.**

- (a) Uma tela própria, no endereço da notícia, com a aparência do cartão do protótipo e o cartão da notícia dentro · custo: uma página a mais para abrir,
  e uma diferença do protótipo para o Gabriel ver.
- (b) Janela sobre a lista com JavaScript, e tela sem ele · custo: dois caminhos para escrever, testar e manter.
- Recomendo (a), porque é um caminho só, e a versão que a pessoa leu nela é a que a ação exige: o que foi lido é o que vai ao ar.

**Q3. Do formulário ao ar.**

- (a) No rascunho, um segundo botão, "Revisar e publicar", que salva e abre a confirmação de publicar · custo: dois botões no cartão, com uma frase que os
  explica.
- (b) Só o aviso "Rascunho salvo.", com um link para publicar · custo: a pessoa volta à lista antes de entender que falta um passo.
- Recomendo (a), porque o próximo passo fica onde a pessoa está. O link no aviso não entra junto: ele levaria o identificador no endereço da lista, e o ícone
  de publicar já está na linha da notícia.

**Q4. A demora do site.**

- (a) Toda gravação numa notícia que já existe faz o site buscar a versão nova na visita seguinte, e de novo 6 segundos depois · custo: se o banco cair logo
  em seguida, o site diz "Não conseguimos carregar as notícias agora", em vez de mostrar a versão antiga.
- (b) Só o aviso de que demora · custo: um nome ou um erro fica no ar por 5 minutos ou mais, até a segunda visita depois disso.
- Recomendo (a), porque tirar do ar é o caso que pesa. Medido na máquina: a primeira visita já viu a nova em 50 de 50. **A segunda busca** fecha uma corrida:
  uma leitura começada antes da gravação podia guardar a versão antiga por 5 minutos. Nesses segundos, uma visita ainda pode ver a antiga. Se a segunda busca
  falhar, sobra o prazo de hoje. A tela não promete prazo.

**Q5. Quando o banco não responde, e na segunda tentativa.** Hoje a tela diz "Não foi possível salvar agora", com o texto talvez já gravado, e depois "Outra
pessoa salvou", quando pode ter sido ela mesma.

- (a) Frases novas ao editar:
  - sem resposta: "Não recebemos a confirmação. A mudança pode ter sido salva: abra a versão salva antes de tentar de novo.";
  - na segunda tentativa: "Esta notícia mudou depois que você a abriu, e este envio não foi gravado. Se você já tinha tentado salvar, a mudança pode ser a
    sua.";
  - nas duas, "Abrir a versão salva" abre em outra aba, para o texto digitado não se perder. Hoje abre na mesma · custo: duas abas abertas.
- (b) Manter as de hoje e declarar o limite · custo: a tela continua a dizer algo que pode ser falso.
- Recomendo (a), porque as duas são verdadeiras em todos os casos. **Na Q10 (a) da change anterior**, muda a metade da edição; a da criação fica igual.

**Q6. A busca e os acentos.**

- (a) Sem migração: a busca vai só no título, e "noticia" acha "Notícia" · custo: não acha palavra que só está no resumo, e o texto vai até 60 caracteres.
- (b) Com uma extensão do banco · custo: uma migração a mais em produção, para o mesmo resultado na tela.
- Recomendo (a), porque o título é o que a lista mostra, e uma coluna só não deixa o texto digitado virar outro filtro.

**Q7. O texto da busca no endereço.** Ele fica no histórico do navegador e no registro da hospedagem.

- (a) No endereço, com o aviso, junto do campo, de não escrever nome de pessoa · custo: o aviso não impede ninguém, e o limite se declara.
- (b) Fora do endereço · custo: recarregar ou voltar perde a busca, e a lista passa a ter dois caminhos de leitura.
- Recomendo (a), porque funciona sem JavaScript, e só a diretoria a usa.

## O que fica para o Gabriel, no fim (7.1)

Tudo provisório e reversível: os textos novos (design, D9), os quatro desenhos de ícone, e os prints lado a lado com o protótipo. As diferenças a mostrar:
a confirmação em tela, e não em janela; o botão sem vermelho, porque nada se apaga; e o filtro por situação ao lado da busca.

## Para o gestor saber

- **Não tem migração.** Falta uma prova: mudar para publicada com a conta da diretoria, no banco local. É a primeira da 2.1. Se faltar permissão, para e vai a
  você.
- **Editar uma arquivada por pedido direto deixa de funcionar.** Era um limite declarado, e a conferência da situação de partida o fecha.
- **O link sem domínio** passa a ser recusado ao salvar e some também na leitura do site, nas notícias e nos eventos.
- **O site mostra 50 notícias.** Publicar uma com data antiga, com 50 mais novas no ar, não a faz aparecer. É de antes, e vai à §3.
- **`npm run test:painel` não roda** no projeto de teste até o Gabriel ler o aviso de senha trocada. **O `npm run test:banco` também troca senhas ali**, e
  a proposta o trata igual. A entrega diz "não rodado" nos dois, e as versões `:local` rodam.
- **Não medido:** a demora na Vercel, com mais de um servidor. Vai às obrigações do PR do grupo.

## Fora de escopo

Imagem; eventos; excluir; agendar publicação; histórico de quem publicou; prévia por link; mudar a ordem; buscar no resumo ou na fonte; mudar várias de uma
vez; ligar o painel, a R2 ou o site; qualquer conta em produção.

## Capacidades

- **`painel-de-noticias`:** 4 novos e 5 modificados.
- **`escrita-de-conteudo`:** 1 novo e 1 modificado. **`leitura-de-noticias-e-eventos`:** 1 novo e 2 modificados.
- **`entrada-no-painel`** e **`publicacao-do-site`:** 1 modificado cada.

## Impacto

- **Código:** `src/features/noticias/`, `src/app/(painel)/painel/noticias/`, `src/componentes/`, `src/lib/` e `tests/`.
- **Nenhuma dependência nova, nenhuma migração, nenhuma variável nova, nenhuma mudança no CI.**
- **Documentos:** `SEGURANCA.md`, PLANO, `PADROES-DE-CODIGO.md`, `DADOS-PESSOAIS.md`, `REFERENCIA-VISUAL.md` e os README.
- **Guardião:** checklist inteiro, porque o diff toca `src/lib/supabase/`.
