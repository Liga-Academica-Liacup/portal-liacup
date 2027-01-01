# Proposta · estado-das-inscricoes

14 tarefas, de um limite de 15. **Portão 1 aprovado pelo gestor em 31/12/2026,** com a Q1 (b), as outras em (a) e dois ajustes, já neste texto. Cabe numa sessão; se estourar, a ordem do que sai está adiante.

**Lugar no grupo:** quinta de seis changes do quarto grupo, na branch `feat/r3-eventos-e-edital`, a partir do `decd8e7`. **Não fecha o grupo.**

## Por quê

Hoje, publicar o edital de um processo novo deixa a página dizendo "Inscrições fechadas". Esta change deixa a diretoria pôr as datas e o link do formulário e abrir as
inscrições sozinha, pelo painel. E a página fecha sozinha no prazo, porque ninguém vai lembrar às 23h59.

## Regras desta change

- **A. Em produção nada muda agora.** O site continua em construção, e o painel, desligado. O estado de partida é fechado, sem data.
- **B. Com o painel desligado, ou sem nada publicado, as páginas são as de hoje,** com 0 pixels diferentes. Com o painel desligado, nenhuma pergunta vai ao banco.
- **C. A página nunca diz "abertas" sem certeza.** Ninguém liga nem desliga "aberta": o estado é uma conta, feita com as datas publicadas e a hora de Brasília.
- **D. Nenhum texto inventado como final.** O que não é do protótipo nem do documento de conteúdo é provisório e está no design, D9, à espera do Gabriel.

## O que quem visita vê

| Quando, no horário de Brasília | `/processo-seletivo` | Faixa da inicial |
| --- | --- | --- |
| Nada publicado | Igual a hoje | Igual a hoje |
| Antes do início | "Inscrições fechadas", a data em que abrem e as datas nas etapas | "Inscrições fechadas" e a data em que abrem |
| Do início até o fim do último minuto | "Inscrições abertas até 28/08", "Fazer inscrição" ao lado de "Baixar o edital (PDF)", e as datas nas etapas. O aviso de fechadas sai | "Inscrições abertas" e "Aberto a estudantes de graduação da UnB. Inscrições até 28 de agosto." |
| Do fim até o dia do resultado, inclusive | "Inscrições fechadas", que terminaram, e as datas nas etapas | "Inscrições fechadas", que terminaram |
| Depois do resultado | Igual a hoje | Igual a hoje |
| Banco fora, sem resposta guardada | Nem abertas nem fechadas: não foi possível conferir agora, com o Instagram | Sem selo: o título, "Acompanhe a Liga no Instagram @liacup.unb." e o botão de hoje |

**As datas ficam nas cinco etapas de "Como funciona", como no protótipo,** antes do nome: "14/08 a 21/08, até 23h59 · Inscrição por formulário", "24/08 a 28/08 · Entrevista online via
Meet" e "31/08 · Resultado". Análise do produto e Integração ficam sem data. O sobretítulo é "Cronograma" com datas à vista e "Etapas" sem elas. A divulgação do edital, do
§5.6, não aparece: está no próprio PDF.

Nas duas páginas, cada selo é o do protótipo dela: por isso o da inicial não traz o dia, que está na frase. O botão da inicial continua "Quero participar" e leva à página. O formulário abre em nova aba.

## Em quantos minutos a página fecha

**Em 0 minutos: a primeira visita depois do prazo já a encontra fechada.** O fim está dentro da resposta guardada, e a conta é refeita a cada visita. Por isso vale também
com a resposta guardada velha e com o banco fora. Os limites:

- **A aba que já estava aberta** continua com o botão até recarregar. A página a que se volta pelo botão do navegador também pode continuar. Por isso a confirmação lembra de fechar também o formulário no Google.
- **Mudar as datas ou tirar do ar** aparece na visita seguinte. Uma leitura que já estava em curso ainda pode mostrar a versão de antes por até cerca de 6 segundos.
- **Se o banco não confirmar a gravação,** a visita seguinte ainda pode ver as datas de antes, e a outra já vê as novas. Se o banco gravar mais de 6 segundos depois de o
  portal desistir, as de antes podem ficar 5 minutos ou mais. É o limite que as notícias já têm. Nesse caso, a tela manda conferir.

## O que a diretoria faz

Na tela "Processo seletivo", abaixo do edital:

1. **Preenche** os períodos de inscrições, com a hora do fim, e de entrevistas, o dia do resultado e o link: sete campos. Acima deles, a tela diz se mostra o rascunho, o
   que está no site ou nada ainda. "Salvar e revisar" guarda um rascunho, e o site não muda.
2. **Confere e publica.** A confirmação mostra como a página fica, deixa testar o formulário em nova aba, e diz o que acontece: abre agora, abre sozinha no dia tal, ou
   mostra só o cronograma. Diz também qual edital está no site, ou que não há nenhum.
3. **Muda as datas** pelo mesmo caminho: assim se prorroga, e assim se encerra antes, mantendo o cronograma.
4. **Tira do ar:** fecha e tira as datas e o link do site.

| Tela | Em `painel.liacup.com.br` |
| --- | --- |
| A que já existe | `/processo-seletivo` |
| Confirmar a publicação | `/processo-seletivo/inscricoes/publicar` |
| Confirmar a retirada | `/processo-seletivo/inscricoes/tirar-do-ar` |

Na prévia, com `/painel` antes. A frase da confirmação do edital passa a dizer o estado verdadeiro das inscrições.

## Critérios de aceite

1. Os seis casos da primeira tabela, com as bordas: 00h00 do início, 23h59 do fim, 00h00 do dia seguinte, a virada do dia em UTC, 31/12 e 29/02.
2. A inicial e a página nunca se contradizem: a mesma leitura e a mesma conta. Com o banco fora, a inicial não afirma nada.
3. Painel desligado: 0 perguntas ao banco e 0 pixels diferentes. Nada publicado: 0 pixels diferentes.
4. Passado o prazo, com a mesma resposta guardada, a visita seguinte não tem "Fazer inscrição".
5. Só endereço de formulário do Google vira botão, conferido ao gravar, no banco e ao ler.
6. Quem visita não lê o rascunho, nem direto no banco. Só a diretoria grava, e ninguém cria nem apaga a linha.
7. Datas fora de ordem, data que não existe, versão antiga e resultado já passado são recusados, cada um com a própria frase.
8. Axe 0, rolagem 0, alvos de 44 px e foco visível nas telas novas e nos estados novos.
9. Em notícias e eventos, o segundo aviso igual aparece sem recarregar.

## Questões para o Portão 1

**Q1. Onde fica o cronograma?** A imagem com o protótipo ao lado está na ponte, em `imagens/estado-das-inscricoes-cronograma.png`.

- (a) Num bloco próprio, com as quatro linhas do §5.6, entre a faixa do topo e as duas colunas · custo: muda a estrutura do protótipo, e precisa do aval do Gabriel no fim do grupo.
- (b) Nas cinco etapas de "Como funciona", como no protótipo · custo: "Análise do produto" e "Integração" ficam sem data, e a divulgação do edital, sem lugar.
- Recomendo (a), porque o §5.1 já lista Cronograma e Etapas como blocos separados, e as quatro datas não cabem nas cinco etapas.
- **Resposta: (b),** gestor, 31/12/2026. É o que o protótipo aprovado faz, e mudar a estrutura das páginas dele é decisão do Gabriel; o §5.1 continua cumprido; e, no celular, a página fica menor, com cada data ao lado do que significa. A divulgação do edital sai.

**Q2. Depois do fim, o cronograma fica?**

- (a) Fica até o dia do resultado, inclusive · custo: um estado a mais, com uma frase própria.
- (b) Sai com o fim das inscrições · custo: quem se inscreveu perde as datas da entrevista e do resultado.
- Recomendo (a), porque é quando quem se inscreveu mais precisa das datas.
- **Resposta: (a),** gestor, 31/12/2026: são as datas nas etapas que ficam até o dia do resultado.

**Q3. Abrir sem edital no site?**

- (a) Avisar na confirmação e deixar · custo: a página pode ficar aberta sem edital.
- (b) Impedir · custo: se o PDF for recusado no dia, as inscrições não abrem.
- Recomendo (a), porque quem decide é a liga, e o aviso basta para não ser por esquecimento.
- **Resposta: (a),** gestor, 31/12/2026.

**Q4. Publicar antes da data de início?**

- (a) Deixar marcado, e a página abre sozinha · custo: o link publicado pode ser lido por quem consultar o banco direto, antes da hora. A página não o mostra.
- (b) Recusar até o dia · custo: alguém precisa lembrar de abrir.
- Recomendo (a), porque a conta já faz isso, e quem de fato abre e fecha o formulário é o Google.
- **Resposta: (a),** gestor, 31/12/2026.

**Q5. Que link se aceita?**

- (a) Só formulário do Google: `https://docs.google.com/forms/d/e/<código>/viewform` e `https://forms.gle/<código>` · custo: trocar de ferramenta pede código e migração.
- (b) Qualquer `https` · custo: um engano ou uma conta tomada manda estudantes a uma página falsa que pede dados pessoais.
- Recomendo (a), porque é o que a liga usa. O endereço de **editar** o formulário é recusado com frase própria, e o que vem depois do `?` não se guarda.
- **Resposta: (a),** gestor, 31/12/2026.

**Q6. Onde rodam os testes de navegador novos?** As duas partes do painel estão perto do limite de 8 min do CI. A conta está na seção seguinte.

- (a) Num arquivo da parte em série, com poucos casos · custo: a conta mais dura, que já dá 7,9, vai a 8,4 a 8,8. A provável fica em 6,0 a 6,9.
- (b) As medidas na parte que roda junto, e o resto em série · custo: a de juntos vai a 7,8 a 8,2, e o arquivo ao lado pode ver a inicial mudar.
- Recomendo (a), porque a parte em série tem folga na conta provável, e a de juntos, não. O número real sai no PR, como já está no PLANO.
- **Resposta: (a),** gestor, 31/12/2026: aceita até 8,8 min na conta mais dura, porque o número que vale é o do CI. A 4.1 traz a conta nova, sem parar por ela.

## Tempo dos testes

Conta minha, sem medida nova, a partir dos relatórios da `edital-como-arquivo` e da `encurtar-os-testes`. Arquivos parecidos levam de 18 a 23 s por navegador.

| No CI | Hoje | Com esta change |
| --- | --- | --- |
| Painel, `juntos` (limite 8) | 7,4 a 7,8 min | 7,5 a 7,9 |
| Painel, `em-serie` (limite 8) | 5,5 a 6,0; 7,9 na conta mais dura | 6,0 a 6,9; **8,4 a 8,8 na mais dura** |
| Job "Painel, em serie" | 6,5 a 7,1 | 7,0 a 8,0 |
| Job "Banco e painel" | 9,9 a 10,3 | 10,0 a 10,5 |
| Job "Ponta a ponta, em serie", o mais longo | 10,7 | 10,7 |
| PR inteiro | perto de 11,3 | perto de 11,3 |

As regras de data e do link são provadas sem navegador. `.github` não muda, e nenhum limite sobe. Passar de 8 não deixa o CI vermelho, porque o teto é 10. A `juntos` acima de 8 para e vai ao gestor; a `em-serie`, não (Q6).

## Se estourar, o que sai primeiro

1. O caminho no WebKit, que passa a uma visita só, dito como limite.
2. O conserto do segundo aviso (1.2), que é independente, para a change seguinte.
3. Se ainda não couber, a change se divide: banco, painel e confirmação numa; site na outra. As duas antes do PR.

## Fora de escopo

- O semestre no título, o critério de desempate e as áreas (§5.7); o resultado e a lista de pessoas inscritas.
- Criar, abrir ou fechar o formulário no Google, e guardar resposta dele. O portal não recebe dado de quem se inscreve.
- Aviso por e-mail ou no Instagram quando abre ou fecha; histórico dos cronogramas; mais de um processo por vez.
- Descartar o rascunho: escreve-se por cima.
- **As perguntas frequentes pelo painel:** o §5.1 as chama de editáveis, e nenhuma change do PLANO as nomeava. Passam a ser nomeadas na R5, em "edição das demais seções
  no painel" (gestor, 31/12/2026; tarefa 1.1). A tabela já existe no banco; a página lê o texto do código.
- A linha "Divulgação do edital" do §5.6, no site e no painel (Q1).
- Mudar o CI.

## Capacidades

- **Nova:** `inscricoes-no-painel`.
- **Mudam:** `pagina-processo-seletivo`, `pagina-inicial`, `edital-em-pdf`, `camada-de-dados` e `escrita-de-conteudo`.
- **Não mudam:** `publicacao-do-site` e `entrada-no-painel`. Os endereços e a ação enviada à tela errada, das inscrições, ficam na capacidade nova.

## Impacto

- **Banco:** a `0027`, com uma tabela de uma linha. Em produção, pelo Gabriel, depois da `0026`, no roteiro do fim do grupo.
- **Código:** `src/features/processo-seletivo/`, as duas páginas do site e as do painel; a frase da confirmação do edital; e uma linha em `mudar-pelo-pedido.ts`.
- **Dependências:** nenhuma nova. **Dado pessoal:** nenhum novo no portal.
- **Segurança:** três ações novas que gravam, uma tabela que quem visita lê em parte e um link para fora. Como muda `supabase/`, o checklist é o inteiro (`SEGURANCA.md` §5).
