# Design · publicar-eventos

## Contexto

O motivo e as Qn estão na [proposta](proposal.md). O texto supõe as opções recomendadas. Como está no `de029fa`:

- as quatro ações existem só para notícias. Nos eventos, `arquivar` e `restaurar` ainda são os antigos, que só mexem em `arquivado`: um evento publicado e arquivado
  voltaria ao site ao ser restaurado;
- a leitura pública dos eventos não pede tipo, fim nem observação, e nenhuma gravação de evento faz o site largar a resposta guardada;
- a resposta guardada já é separada por assunto e já aceita `eventos`;
- a lista de eventos do painel não lê a versão, e a leitura de um evento não traz o cartão do site.

## Decisões

### D1. O cartão de `/eventos` e a linha da inicial

| Parte | `/eventos`, "Próximos" | `/eventos`, "Anteriores" | Inicial |
| --- | --- | --- | --- |
| Tipo | etiqueta acima do título | igual | etiqueta à direita; em 390, embaixo |
| Hora | "19h00 – 21h00" ou "19h00" | igual | igual, depois do local |
| Observação | depois da hora | igual | não aparece (Q1 (a)) |
| "Inscrição prévia" | linha própria, abaixo da observação | nunca | etiqueta abaixo da do tipo; nunca nos últimos |

- **O fim só aparece quando é certo:** há hora de início, e o fim é um instante depois dela, no mesmo dia de Brasília. Senão, só o que é certo, a hora de início ou
  nenhuma. É a regra que o formulário já usa para dizer que um fim não cabe nele; fica num lugar só.
- **O intervalo não se parte (gestor, 31/12/2026):** "19h00 – 21h00" vai inteiro para a linha de baixo se não couber ao lado do local, em `/eventos` e na inicial. A
  medida das nove janelas confere. Se nem sozinho na linha ele couber, para e vai ao gestor.
- **Palavra comprida sem espaço (Q5 (a), gestor, 31/12/2026)** quebra dentro do lugar dela: na coluna "Local" da lista do painel e em todo lugar do site que mostra título, tipo, local ou
  observação. Rolagem 0 nas nove janelas.
- **Cada parte só existe com valor.** O texto só com espaços vale como vazio. São 16 combinações de tipo, fim, observação e link, vezes os três lugares, medidas uma a uma.
- **O leitor de tela** recebe a hora como "das 19h00 às 21h00", e não o travessão. O nome do link continua sendo só o título e o aviso de nova aba: tipo e observação são
  texto do cartão. A ordem de leitura é a da tela.
- **A largura das etiquetas na inicial (Q2 (a)):** um token novo, com a largura máxima. `--colunas-da-linha-da-agenda` não se altera.

### D2. A situação do evento

- A tabela fechada das notícias, em `ciclo-de-vida.ts`, passa a valer para as duas coleções, com a coleção como argumento fechado: `noticias` ou `eventos`.

| Ação | Partida, conferida no comando que grava, com o identificador e a versão | Grava |
| --- | --- | --- |
| publicar | não arquivado, não publicado | publicado |
| tirar do ar | não arquivado, publicado | não publicado |
| arquivar | não arquivado | arquivado e não publicado |
| restaurar | arquivado | não arquivado e não publicado |

- `arquivar` e `restaurar` antigos passam a recusar também `eventos`, e ficam para nove coleções.
- **Restaurar grava as duas marcas.** Por isso o evento arquivado antes desta regra, ainda marcado como publicado, também volta como rascunho.

### D3. As ações e "Revisar e publicar"

- **As quatro ações de situação** ficam num arquivo próprio da feature. Ordem: a guarda na primeira instrução, a das notícias, que leva à entrada; a origem; a forma do
  identificador e da versão; o banco, com a sessão da pessoa. Só esses dois valores são lidos, e um campo a mais não é usado. Todas terminam na lista de eventos, sem busca
  nem filtro, com um aviso de uma lista fechada.
- **Elas não usam a saída do serviço de contas fora** (`semConta`): não há texto digitado a perder. A barreira continua com as mesmas quatro ações nomeadas.
- **`criarEvento` e `salvarEvento`** aceitam um campo novo, `destino`. Hoje qualquer campo fora da lista recusa o pedido, e isso continua: `destino` só é conhecido com o
  valor exato do botão. Outro valor recusa tudo, como já faz o teste de hoje que manda um endereço de fora. Nas notícias, o destino inventado é ignorado; ali não muda.
- Com o valor certo e tudo salvo, a pessoa vai à confirmação, com o identificador que o banco devolveu ou que já foi conferido. Num publicado, o botão não existe, e o
  destino não vale: vai à lista.
- **Com o serviço de contas fora**, o segundo botão devolve a tela com o texto, como "Salvar". Sem JavaScript, vale o limite já escrito na §3.
- **"Salvar" vem primeiro,** e a tecla Enter usa o primeiro.

### D4. A confirmação

- A tela é a das notícias, com a seção como argumento. Fora da situação de partida, diz a situação de agora e só oferece a volta.
- **O cartão é o do site,** montado com a leitura pública do evento e na aba certa. A fronteira é a do site, a meia-noite de Brasília, calculada ao abrir a tela.
- **No evento que já passou,** a de publicar ganha a frase de "Anteriores" e, se houver link gravado, a frase que diz que ele não aparece. Nas outras duas, só o cartão
  muda.
- **O evento cujo dia vira com a tela aberta** é publicado do mesmo jeito, e vai para "Anteriores". Limite declarado.

### D5. O site logo depois

- Igual às notícias, com o assunto `eventos`: gravação confirmada num evento que já existia expira a resposta na hora e de novo 6 segundos depois; sem confirmação, só o
  aviso por trás, que não derruba a última resposta boa. Criar não expira nada. Vale para as quatro ações e para `salvarEvento`.
- **Os quatro lugares saem da mesma lista guardada,** e por isso uma expiração basta. A prova é nos quatro mesmo assim (D8).
- **A lista guardada muda de nome,** porque passa a ter três campos a mais: o código novo não pode ler a guardada pelo antigo.

### D6. A `0025`

- **Num passo só:** conta as notícias com valor em `imagem_url`; se houver alguma, para com a contagem na mensagem, sem o valor; senão, apaga a coluna. Com ela saem a
  restrição de `https`, a leitura do público e o comentário.
- **A recusa é provada** com um valor plantado: a coluna, o valor e a lista de migrações ficam como estavam.
- **O caminho de volta**, `voltar-a-0025.sql` na pasta da change, recria a coluna, a restrição, a leitura do público e o comentário, e tira a `0025` da lista. Não devolve
  a escrita, que a `0023` já tinha tirado, nem valores, que a recusa garante que não havia. A coluna volta no fim da tabela. Roda antes do `voltar-a-0024.sql`.
- **O portal de antes:** as leituras públicas do `b6c9734` contra um banco local já sem a coluna, a partir de uma cópia fora do projeto.
- **A barreira das migrações** hoje não entende uma coluna que sai: precisa aprender, senão conta a concessão antiga como se valesse.

**Em produção, pelo Gabriel, antes do merge, nesta ordem:** contagem do banco; contagem de valores de `noticias.imagem_url`, e diferente de zero para; `0024`; `0025`;
contagem de novo.

| O que entra em produção | O que acontece |
| --- | --- |
| Só a `0024` | O site de hoje e o código novo funcionam: nenhum dos dois lê `imagem_url`. Depois do merge, o job "Tipos do banco" da `main` fica vermelho: ele compara com produção (`scripts/verificar-tipos-do-banco.mjs`), e os tipos já não têm a coluna. Correção: aplicar a `0025`. Por isso as duas entram antes do merge |
| Só a `0025` | Não se faz. O código novo pediria tipo, fim e observação, que não existiriam, e os eventos sairiam como indisponíveis |
| A `0025` se recusa | A `0024` fica, e vale a primeira linha. O merge espera o gestor |

### D7. As peças comuns

| Sai das notícias | Para | Fica em cada seção |
| --- | --- | --- |
| O formulário de uma ação, o aviso da falta de internet, o quadro da confirmação e os ícones da linha | `src/componentes/padroes` | as ações, as frases no gênero e o cartão |
| Os nomes das quatro ações, os avisos permitidos por passo, o destino do formulário e os endereços da confirmação | `src/lib/utils` | a gravação e a leitura |

- Os **nomes dos avisos no endereço** são os mesmos das notícias, para a regra ser uma só.
- As telas de notícias ficam com 0 pixels diferentes depois da mudança, e antes de qualquer tela nova.
- **O "!" do erro:** alinhado ao alto, na altura da primeira linha. É a única diferença permitida nas notícias, e só no erro de duas linhas ou mais.

### D8. A prova nos quatro lugares

- **O caminho inteiro** visita, a cada passo, `/eventos`, `/eventos` em "Anteriores" e a inicial, com um evento de amanhã e outro de ontem.
- **Os últimos da inicial só aparecem sem nenhum evento de hoje em diante,** e a suíte tem um fixo, de amanhã, no banco local. O caso, em série, muda a data desse fixo para
  o passado, prova publicar e tirar do ar ali, e devolve a data no fim, também se falhar.
- **A trava do evento fixo (gestor, 31/12/2026):** o caso recusa rodar, antes de tocar em qualquer linha, se o banco não for o da própria máquina. Se ele for
  interrompido, a data não precisa voltar sozinha: `scripts/banco-local/funcoes.mjs` joga fora o banco que sobrou e refaz tudo antes de cada execução.
- **Mudar a data de um publicado,** de amanhã para ontem, leva o evento de um lado ao outro nas duas páginas. É um passo do caminho inteiro.
- **"Não aparece" só vale com uma testemunha à vista** no mesmo lugar, publicada pela própria ação.
- Nos testes que rodam juntos, um evento publicado tem data depois da do fixo, para não o empurrar para fora dos três da inicial.

### D9. Os textos

Todos **provisórios**, à espera do Gabriel. São os das notícias, no masculino. Só as linhas marcadas com **nova** não têm par lá.

| Onde | Textos |
| --- | --- |
| Iguais aos das notícias | "Publicar" · "Tirar do ar" · "Arquivar" · "Restaurar" · "Cancelar" · "Voltar à lista" · "Você vai publicar" · "Você vai tirar do ar" · "Você vai arquivar" · "Revisar e publicar" · "“Revisar e publicar” salva o rascunho e mostra como ele fica no site, antes de ir ao ar." · "Não foi possível fazer isso agora. Tente de novo em alguns minutos." |
| Confirmação, os títulos | "Publicar este evento?" · "Tirar este evento do ar?" · "Arquivar este evento?" |
| Efeito de publicar | "Ele passa a aparecer no site, para qualquer pessoa, como neste cartão. Depois, dá para tirar do ar." |
| **Nova**, publicar um evento que já passou | "O dia deste evento já passou. No site, ele aparece em “Anteriores”." |
| **Nova**, o mesmo, com link de inscrição | "O link de inscrição não aparece lá." |
| Efeito de tirar do ar | "Ele sai do site e volta a ser rascunho. Quem está com a página aberta ainda o vê até recarregar, e cópias já feitas, como as de buscadores, não mudam." |
| Efeito de arquivar o publicado | "Ele sai do site e fica guardado nos arquivados. Quem está com a página aberta ainda o vê até recarregar. Dá para restaurar, e ele volta como rascunho." |
| Efeito de arquivar o rascunho | "Ele fica guardado nos arquivados. Dá para restaurar, e ele volta como rascunho." |
| Fora da situação de partida | "Este passo não vale para ele agora. A situação deste evento é:" |
| Avisos, deu certo | "Evento publicado. Confira no site, recarregando a página." · "Evento fora do ar: ele voltou a ser rascunho. Confira no site, recarregando a página." · "Evento arquivado. Ele não aparece no site." · "Evento restaurado como rascunho." |
| Avisos, não deu | "Não recebemos a confirmação. Confira a situação do evento antes de tentar de novo." · "Este evento mudou depois que você o abriu, e este pedido não fez nada. Confira a situação dele antes de tentar de novo." |
| Formulário do publicado, no lugar de "pode demorar a aparecer" | "Este evento está no site. Ao salvar, a mudança vai para lá. Quem está com a página aberta só a vê depois de recarregar." |
| Busca com mais de 100, nos eventos | "Escreva mais do título para achar os outros." |
| **Nova**, no site, só para o leitor de tela | "das 19h00 às 21h00" |

### D10. Os valores esperados que mudam, e só eles

| Teste | De | Para | Por quê |
| --- | --- | --- | --- |
| `tests/barreiras/migracoes-de-acesso` | `imagem_url` entre as colunas retiradas da escrita; 10 endereços | a coluna não existe; 9 | D6 |
| `tests/politicas/enderecos` | 10 colunas, 42 recusas, 20 aceites | 9, 36 e 18 | D6 |
| `tests/barreiras/producao-sem-exemplo` | 24 migrações | 25 | D6 |
| Lista nominal | 487 fatos | 486, a medir na 2.1 | D6 |
| `tests/painel/pedidos-das-noticias` | a linha gravada tem `imagem_url: null`; duas ações dos eventos | sem o campo; seis ações | D6, D3 |
| Os dois `ciclo-de-vida` | dez coleções no arquivar antigo | nove; `eventos` passa às 12 combinações | D2 |
| `src/features/eventos/dados.test.ts` | as colunas pedidas, o item e o nome da lista guardada | com tipo, fim e observação; nome novo | D1, D5 |
| `conteudo.test.ts` e `FormularioDoEvento.test.tsx` dos eventos | "pode demorar a aparecer" | a frase do D9 | decisão 4 |
| `FormularioDoEvento.test.tsx`, os botões | só "Salvar" | "Salvar" e "Revisar e publicar"; no publicado, só "Salvar" | D3 |
| `ListaDoPainel.test.tsx` dos eventos, as ações | uma só por evento | as de cada situação | spec `painel-de-eventos` |
| `painel-publicado.test.ts` | 2 avisos nos eventos | 9 | D7 |
| `regras-do-formulario.test.ts`, `telas-dos-eventos.test.tsx` e `eventos.painel.ts` | um aviso das notícias não vale nos eventos | o mesmo caso, com um aviso que não existe em nenhuma das duas | D7 |
| Busca dos eventos com mais de 100 | "as outras" | "os outros" | nota da revisão |
| `eventos/dados-do-painel.test.ts`, a lista | não pede `alterado_em`, e o item não traz `versao` | pede, e traz a de cada item | D3, Q3 |
| O mesmo, "um evento" | sem `cartao` e `lado` | com os dois, o cartão pelo conteúdo inteiro | D4, Q3 |
| O mesmo, `lerQuandoDaVersao` | lê as duas datas | lê também `publicado` | D3, Q3 |
| `eventos/acoes.test.ts`, o campo recusado | `revisar-e-publicar` | destinos inventados; ele ganha o caso dele, aceito | D3, Q3 |
| O mesmo, o aviso ao site | nenhuma ação avisa | só a alteração que chegou ao banco; quem não avisa, um a um | decisão 4, Q3 |
| `tests/banco/leitura-publica.test.ts` | 6 campos públicos | 9, pelos nomes | D1, Q3 |
| `dois-enderecos.painel.ts` | `/eventos/<id>/publicar` sem conta: 404 | leva à entrada; o passo inventado e o endereço abaixo de `/publicar` continuam em 404 | D4, Q4 |
| O mesmo | `/eventos/<id>/arquivar` sem conta: 404 | leva à entrada, com `/tirar-do-ar` conferido ao lado | D4, Q7 |
| `eventos.painel.ts`, o teclado | "Salvar" e "Cancelar" | "Salvar", "Revisar e publicar" e "Cancelar", com a ordem inteira conferida; o Enter usa "Salvar" | D3, Q4 |

- **Só crescem:** a tabela dos textos em `eventos/conteudo.test.ts`, com as frases do D9; as 12 ações conhecidas com o painel desligado, que viram 16; os pedidos diretos, os do cartão e os da linha da inicial; os eventos de exemplo, que ganham
  os três campos em linhas novas. E, medidos na 4.1 e na 4.2: as ações que gravam, de 8 para 12; "Sair", de 3 para 4 telas; os envios com contas fora, de 3 e 2 para 5 e 4; as dicas dos ícones, de 3 para 8; e os
  estados da lista, de 2 para 3.
- **O mesmo valor, com menos contas:** em `pedidos-das-noticias.painel.ts`, o caso da edição terminada como imagem usa uma conta nova só para as ações da entrada, que leem o e-mail ou a senha. Com 16 ações, uma por
  chamada daria 256, e a leitura do banco passaria do tamanho máximo do endereço. As chamadas e o que se espera delas não mudam.
- **Ficam iguais:** as notícias inteiras; as quatro ações nomeadas e as oito exceções da barreira da guarda; a recusa de `destino` inventado; o retrato da R1.
- **Valor fora desta lista** que precise mudar: para e vai ao gestor.

### D11. O tempo dos testes do painel

| Conta | Juntos | Em série |
| --- | --- | --- |
| Medido na máquina, com banco e build | 6 min 17 s, 316 casos | 3 min 56 s, 36 casos |
| Estimado hoje no CI | de 5,9 a 6,1 min | de 4,1 a 4,2 min |
| O que as notícias somaram na mesma etapa | 26 casos | 9 casos |
| O que esta soma | perto de 34: os 26, mais 8 de medidas e de "Revisar e publicar" | perto de 9: 4 no Chromium, 4 no WebKit e 1 da arquivada antiga |
| Por caso novo | de 1,1 a 1,5 s | de 10 a 14 s na máquina; de 14 a 19 s no CI |
| A mais | de 0,6 a 0,9 min | de 1,5 a 2,1 min na máquina; de 2,1 a 2,9 no CI |
| **Depois, na máquina** (limite 8,5) | **de 6,9 a 7,2 min** | **de 5,4 a 6,0 min** |
| **Depois, no CI** (limite 8) | **de 6,5 a 7,0 min** | **de 6,2 a 7,1 min** |

O caso em série é caro porque visita três páginas do site a cada passo. **Se passar:** para e vai ao gestor. A saída mais barata é o WebKit fazer só o caminho sem
JavaScript e o com JavaScript no celular, dois casos a menos, mas isso é cobertura, e quem decide é ele. O tempo do CI só se mede no PR do grupo.

### D12. Quem escreve o quê

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `supabase/`, `src/lib/`, `scripts/verificar-rls/`, os dados, as regras, os tipos e as ações das features, com os testes deles; `tests/banco/`, `tests/politicas/`, `tests/barreiras/` e o `voltar-a-0025.sql` |
| `dev-frontend` | `src/app/(painel)/`, `src/componentes/`, `src/estilos/tokens.css` (só o token novo) e o resto das features, com os testes deles |
| `qa-acessibilidade` | o resto de `tests/` |
| `guardiao-visual` | os prints da change |
| Líder técnico | os documentos, o `ambiente-decidido.txt`, o `relatorio.md`, o Git e a `0025` no projeto de teste |
| `revisor` e `guardiao-appsec` | nada |

**A ordem:** a base medida, em testes e prints, antes de qualquer código; o banco e o servidor; as peças comuns, com as notícias iguais; só então as telas novas.

## Riscos e contrapartidas

- **Restaurar pôr um evento no site sem ninguém pedir.** A ação grava as duas marcas, e a prova inclui a arquivada antiga.
- **Mexer nas peças das notícias.** Elas saem numa tarefa própria, com 0 pixels e os mesmos casos, pelo nome.
- **A folga curta dos testes.** Medida na 4.1, com o limite de parada.

**Limites declarados,** que passam à §3 do `SEGURANCA.md` como os das notícias:

- a situação de partida, a versão e a confirmação valem para o que passa pelo portal; para quem é da diretoria e fala direto com o banco, a trava é só o papel;
- com o banco fora logo depois de uma mudança confirmada, `/eventos` e a inicial dizem que a agenda está indisponível;
- sem confirmação do banco, a mudança pode levar até a segunda visita;
- mudar a data de um evento publicado pode levá-lo a "Anteriores" sem aviso: a frase só existe na confirmação, e quem corrige não passa por ela. O README manda conferir
  no site depois de mudar a data;
- quem está com a página aberta, e as cópias já feitas por outros, não mudam;
- "Este evento mudou" não diz quem mudou, e pode ser a própria pessoa.

## Plano de implantação

Banco local, projeto de teste (líder técnico, depois da 5.2), produção (Gabriel, no fim do grupo, antes do merge). Voltar atrás: o commit, pela `main`, por um PR; o
banco, por decisão do gestor, com o `voltar-a-0025.sql` e, se for o caso, depois o `voltar-a-0024.sql`.
