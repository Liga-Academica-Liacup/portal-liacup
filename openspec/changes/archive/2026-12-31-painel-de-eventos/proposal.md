# Proposta · painel-de-eventos

15 tarefas, no limite e sem folga. O texto supõe as opções recomendadas nas Qn.

**Lugar no grupo:** abre o quarto grupo, na branch `feat/r3-eventos-e-edital`, a partir do `b6c9734`. O briefing inteiro não cabe em 15 tarefas, e por isso
ele se divide em duas changes (Q1). Esta entrega a lista, o rascunho e a edição dos eventos. Não fecha o grupo.

## Por quê

A diretoria já cuida das notícias pelo painel, mas a agenda só muda por dentro do banco. Esta change põe os eventos ao lado das notícias, com as mesmas
palavras e os mesmos botões, para quem aprendeu uma seção saber usar a outra.

## Regras desta change

- **A. Nada muda para quem visita.** O site continua em construção em produção, e o painel, desligado. Os três campos novos ainda não aparecem no site.
- **B. Nenhuma escrita, conta ou dado pessoal em produção por agente.** Contas e exemplos fictícios, só no projeto de teste e no banco local.
- **C. As telas de notícias não mudam,** fora três pontos: a ordem na arquivada, "Não usar esta foto" e o salvar com o serviço de contas fora. Prova: 0 pixels
  diferentes nas outras.
- **D. Valor esperado de teste** só muda pela lista do design (D10), sem tirar conferência nenhuma.

## O que muda

| Tela | Em `painel.liacup.com.br` | Na prévia |
| --- | --- | --- |
| Lista de eventos | `/eventos` | `/painel/eventos` |
| Evento novo | `/eventos/novo` | `/painel/eventos/novo` |
| Editar | `/eventos/<identificador>` | `/painel/eventos/<identificador>` |

1. **A lista**, com Evento, Quando, Data, Local e Situação, a busca pelo título e o filtro. "Próximos" ou "Anteriores" é calculado pela data.
2. **Escrever e corrigir**, com os campos à esquerda e "Salvar" no alto da direita. Salvar guarda rascunho.
3. **Três campos novos**, pela migração `0024`: tipo, hora de fim e observação. Ela só acrescenta.
4. **Data e hora de Brasília.** Sem hora vale, e 00h00 aparece como "sem hora informada".
5. **O salvar com o serviço de contas fora**, nas duas seções: a tela volta com o texto, sem gravar e sem encerrar a sessão (limite na Q8).
6. **Nas notícias:** "Não usar esta foto", e a arquivada na ordem do formulário.
7. **As peças comuns** saem de dentro das notícias e ficam num lugar só, sem cópia.
8. **Os registros** do grupo anterior: a 7.5, a 7.6, a quarta passagem e as quatro notas de redação.

**O que a tela ainda não oferece:** publicar, tirar do ar, arquivar e restaurar evento. Vem na change seguinte, do mesmo grupo e do mesmo PR.

| Change do grupo | O que entrega |
| --- | --- |
| 1. `painel-de-eventos` | esta |
| 2. `publicar-eventos` | as quatro ações com confirmação, e a prova de que restaurar nunca põe o evento no site; os três campos em `/eventos` e na inicial; o site mudando na visita seguinte e a passagem para "Anteriores"; e a coluna `imagem_url` (Q6) |
| 3. `edital-como-arquivo` | o PDF do edital; fecha o grupo, com o PR único |

## Critérios de aceite

1. Uma pessoa com conta cria um rascunho de evento e o corrige pelas telas, com e sem JavaScript, no computador e no celular.
2. O rascunho não aparece no site com a R2 ligada, e nenhuma página pública muda: 0 pixels.
3. O dia e as horas digitados são os que a edição mostra depois, em qualquer fuso do servidor.
4. Pedido sem sessão, sem origem, com campo a mais, com a marca de publicado ou fora do limite não grava nada.
5. Com o serviço de contas fora e JavaScript ligado, salvar mantém o texto e a sessão, nas duas seções. Quando ele volta, a segunda tentativa grava.
6. As telas com 0 violações do axe, 0 rolagem nas nove janelas, alvos de 44 px, e "Salvar" inteiro em 1280 por 720.
7. O site do `b6c9734` funciona com o banco já na `0024`.
8. A suíte inteira com código 0 e nenhum caso a menos que na base.

## Questões para o Portão 1

**Q1. A divisão.**

- (a) As três changes do quadro acima · custo: mais um Portão 1.
- (b) Tudo numa change só · custo: passa de 15 tarefas.
- Recomendo (a). São três, e o edital cabe no grupo. Se esta estourar, "Não usar esta foto" e a ordem da arquivada (3.2) passam para a segunda.

**Q2. O tipo do evento.**

- (a) Texto livre, opcional, até 60 caracteres, com exemplos na ajuda. Tipo novo: a pessoa escreve, e pronto · custo: o mesmo tipo pode sair escrito de dois
  jeitos, como "Roda de conversa" e "Rodas de conversa".
- (b) Lista fechada · custo: cada tipo novo pede uma change, e também uma migração se a lista estiver no banco. A liga precisaria dizer os tipos agora.
- Recomendo (a), porque é o que o protótipo mostra, e a diretoria não depende de ninguém.

**Q3. Evento que já passou.**

- (a) Dá para editar tudo e, na change seguinte, para publicar. A confirmação diz que ele vai para "Anteriores" · custo: um erro no ano publica direto no
  passado, e só essa frase avisa.
- (b) Só leitura depois da data · custo: não se corrige um erro nem se registra o que a liga já fez.
- Recomendo (a), porque "Anteriores" é o registro da liga.

**Q4. Evento que passa da meia-noite ou dura mais de um dia.**

- (a) Não entra agora. O formulário pede só a hora do fim, no mesmo dia, e recusa com uma frase que diz o que fazer. Uma jornada vira um evento por dia · custo:
  a jornada aparece repetida na agenda.
- (b) Entra agora · custo: muda o quadro da data, a separação por dia, a inicial e o formulário; passa de 15 tarefas.
- Recomendo (a). O banco já guarda o fim com data e hora, e mudar depois não pede outra coluna.

**Q5. Hora de fim sem hora de início.**

- (a) Recusada, com a frase no campo do início · custo: não se registra "até as 21h".
- (b) Aceita · custo: o início seria gravado às 00h00, que quer dizer "sem hora", e o site teria de adivinhar.
- Recomendo (a).

**Q6. Quando apagar `noticias.imagem_url`.**

- (a) Na `publicar-eventos`, pela `0025`, no mesmo passo do Gabriel. Ela se recusa a apagar se houver algum valor · custo: o caminho de volta recria a
  coluna, mas não os valores.
- (b) Depois do merge · custo: mais um passo do Gabriel em produção, fora do grupo.
- Recomendo (a). O código do `b6c9734` já não lê a coluna. Antes, a prova: as leituras públicas dele funcionando num banco local sem ela.

**Q7. O tempo dos testes do painel.** Estimativa, e não medida (a conta está no design, D11):

| Parte | Hoje | Depois desta change |
| --- | --- | --- |
| Os que rodam juntos | 4,7 min | perto de 6,1 |
| Os em série | 3,7 min | perto de 4,2 |

- (a) Seguir, e parar e levar ao gestor se uma parte passar de 8 min no CI ou de 8,5 na máquina · custo: pode haver uma parada no meio.
- (b) Dividir em mais partes agora · custo: mexe no CI, e pede a palavra escrita do Gabriel.
- Recomendo (a). A `publicar-eventos` também soma, e refaz a conta com o número medido aqui.

**Q8. O salvar com o serviço de contas fora, sem JavaScript.** Achado na leitura do código, não medido: depois do envio sem JavaScript, o servidor monta a
página de novo, e a conferência da própria página leva à entrada, que encerra a sessão. Mudar só as ações, como foi pedido, não salva o texto ali.

- (a) A saída nova vale só nas quatro ações de salvar. Com JavaScript, o texto e a sessão ficam. Sem ele, continua como hoje, escrito na §3 do `SEGURANCA.md` ·
  custo: quem usa sem JavaScript ainda perde o texto nesse caso.
- (b) Também nas quatro páginas de formulário · custo: páginas que abrem sem confirmar quem pede, mais exceções na barreira e mais testes; não cabe nas 15.
- Recomendo (a). **Ela atende ao briefing só em parte.**

**Q9. O texto da busca no endereço, também nos eventos.** O Gabriel aceitou esse risco em 30/12/2026, até a `aceite-da-r3`, falando da busca das notícias.

- (a) A busca dos eventos funciona igual, e o gestor confirma com ele, no fim do grupo, que o aceite vale para as duas · custo: uma pergunta a mais.
- (b) Os eventos sem busca até a `aceite-da-r3` · custo: as duas seções deixam de ser iguais.
- Recomendo (a). O painel está desligado, e nada chega a produção antes da resposta. Se ele não confirmar, a busca sai antes do PR.

## O que fica para o fim do grupo, com o Gabriel

O aval das telas e dos textos novos; a confirmação da Q9; e a `0024` e a `0025` em produção, antes do merge. Nada disso segura o Portão 2 local. Os prints vão
ao gestor antes da revisão do diff.

## Para o gestor saber

- **O limite da observação, 120 caracteres, é proposta minha,** igual ao da fonte das notícias. O briefing não traz número.
- **O link de inscrição não está no formulário do protótipo.** O campo já existe no banco e no site, e o briefing o cita. Entra por último, e vai à lista de
  diferenças.
- **Para o Portão 1 da `publicar-eventos`, sem decidir agora:** o site já mostra "Inscrição prévia" no lugar em que o protótipo põe a observação, no cartão, e o
  tipo, na inicial. É preciso dizer o que aparece quando o evento tem o link e também o tipo ou a observação.

## Fora de escopo

- Publicar, tirar do ar, arquivar e restaurar eventos, "Revisar e publicar" e a confirmação: `publicar-eventos`.
- Tipo, fim e observação no site, e o site mudando na visita seguinte: `publicar-eventos`.
- Apagar `noticias.imagem_url`: `publicar-eventos`.
- Evento de mais de um dia, foto em evento e "Excluir".
- Mexer no CI. O download do navegador que parou por 19 minutos só fica registrado no PLANO.

## Capacidades

- **Nova:** `painel-de-eventos`.
- **Mudam:** `painel-de-noticias`, `entrada-no-painel`, `escrita-de-conteudo`, `publicacao-do-site`, `camada-de-dados` e `fundacao-e-ci`.
- **Não mudam:** `pagina-eventos`, `pagina-inicial` e `leitura-de-noticias-e-eventos`.

## Impacto

- **Banco:** migração `0024`, só acréscimos. Em produção, pelo Gabriel, no fim do grupo.
- **Código:** as telas dos eventos, as peças comuns fora das notícias e a guarda, com um destino novo.
- **Dependências e CI:** nenhuma mudança.
- **Documentos:** `SEGURANCA.md`, `DADOS-PESSOAIS.md`, `REFERENCIA-VISUAL.md` §7, PLANO e os README.
