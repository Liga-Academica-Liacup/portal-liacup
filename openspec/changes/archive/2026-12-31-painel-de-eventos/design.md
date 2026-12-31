# Design · painel-de-eventos

## Contexto

O motivo e as Qn estão na [proposta](proposal.md). Como está no `b6c9734`, por leitura do código:

- `eventos` tem título, descrição, data, local, link de inscrição e ordem. A diretoria já pode gravar, inclusive `publicado`, e nenhuma tela o faz;
- as funções da data de Brasília já existem em `src/features/eventos/regras.ts`: `dataDoEventoParaGravar` e `quandoDoEvento`;
- a moldura, a lista, a busca, o formulário e os avisos do painel moram dentro da feature `noticias`, e uma feature não importa de outra;
- com o serviço de contas sem resposta, a guarda apaga o cookie e leva à entrada, também no salvar.

## Decisões

### D1. O banco (migração `0024`)

| Coluna em `eventos` | Tipo | Regra no banco |
| --- | --- | --- |
| `tipo` | `text`, opcional | de 1 a 60 caracteres, sem contar só espaços |
| `data_fim` | `timestamptz`, opcional | depois de `data_evento` |
| `observacao` | `text`, opcional | de 1 a 120 caracteres, sem contar só espaços |

- **Concessão coluna a coluna:** o público lê as três; a diretoria grava as três. A lista nominal e os tipos mudam no mesmo diff.
- **Só acrescenta.** O código no ar pede as colunas pelo nome e não conhece as novas: funciona antes e depois da migração.
- **O banco não confere** "mesmo dia" nem "fim sem início": são regras do servidor (D4). Quem é da diretoria e fala direto com o banco pode gravar um fim no dia
  seguinte. Vai aos limites declarados.
- **O caminho de volta**, `voltar-a-0024.sql`, fica nesta pasta, fora das migrações, escrito e ensaiado na 2.1. O que estiver nas três colunas se perde.

### D2. O que serve às duas seções, num lugar só

| O quê | Para onde |
| --- | --- |
| Busca, filtro, padrão da busca, contagem, versão, dia de hoje em Brasília, situação | `src/lib/utils/` |
| Ler e gravar com a sessão da pessoa | `src/lib/supabase/` |
| Endereços da lista, do novo, da edição e do aviso | `src/lib/utils/painel-publicado.ts`, por seção |
| Tabela que vira cartões, busca, avisos, cartão de "Salvar", etiqueta da situação, "fora do ar" | `src/componentes/padroes/`, com textos e endereços recebidos de quem usa |
| Textos da moldura | junto de `TelaDoPainel`, em `src/app/(painel)/` |

- Cada seção guarda só o que é dela: textos, campos, colunas e regras. Os rótulos seguem o gênero: "Publicada" na notícia, "Publicado" no evento.
- **O que só as notícias usam não se generaliza:** a foto, as quatro ações e a confirmação ficam onde estão. A `publicar-eventos` move o que precisar.
- As funções da data de Brasília ficam na feature `eventos`.

### D3. O contrato de escrita dos eventos

- Entram `tipo`, `data_fim` e `observacao`, com os limites do banco. **Sai `publicado`:** criar e alterar o recusam, sem pedido ao banco, e o evento nasce
  rascunho pelo valor padrão.
- Alterar um evento passa a exigir, no mesmo comando, que ele não esteja arquivado, como nas notícias. Senão, `conflito`.
- `arquivar` e `restaurar` dos eventos continuam os antigos. Nenhuma tela os chama até a `publicar-eventos`, que os troca.

### D4. A data, o início e o fim

O formulário pede o dia, a hora de início e a hora de fim. As duas horas são opcionais. O servidor monta os instantes no fuso de Brasília.

| A pessoa informa | O que acontece |
| --- | --- |
| Só o dia | grava às 00h00, "sem hora informada" |
| 00h00 no início | o mesmo, e a ajuda do campo avisa antes |
| Início e fim depois dele | grava os dois |
| Fim igual ou antes do início, também 00h00 | recusa, no campo do fim |
| Fim sem início, ou com início 00h00 | recusa, no campo do início |
| Dia ou hora que não existe | recusa, no campo errado |

Ao editar um evento sem hora, o campo vem vazio, e não com 00h00.

**O fim que este formulário não sabe mostrar** (ajuste 2 do gestor, 31/12/2026): em outro dia, ou sem hora de início, gravado por fora do painel.

- A tela abre com o campo do fim vazio, o erro junto dele, com o dia e a hora gravados, e a caixa "Apagar o fim gravado". Um evento comum não tem a caixa.
- Salvar só passa com uma hora de fim válida, que substitui a gravada, ou com a caixa marcada. Senão, recusa no campo do fim, e nada é gravado.
- **Quem confere é o servidor,** que lê o fim guardado pela versão aberta, e não o que o formulário diz. Sem resposta dessa leitura, nada é gravado. Vale com e
  sem JavaScript.

### D5. A lista

- Ordem: pela data do evento, do futuro para o passado. Até 100, com o aviso quando há mais.
- Colunas do protótipo: Evento, Quando, Data e Local. **Situação entra a mais**, como nas notícias. A data segue a regra que o site já usa: dia e mês, com o ano só
  se não for o corrente.
- "Quando" usa a mesma fronteira do site, a meia-noite de Brasília.
- Uma ação por linha: "Editar" ou, no arquivado, "Abrir", com o ícone, a dica e os 44 px de hoje.

### D6. O formulário

- A composição aprovada em 30/12/2026: campos à esquerda, "Salvar" no alto da direita. Os campos, na ordem do protótipo: Título, Data, Tipo, Descrição, Local,
  Hora de início, Hora de fim, Observação e, por último, o link de inscrição.
- **A data do evento novo vem vazia** (Q14 (a)): a de hoje, já escrita, seria gravada por engano. **No arquivado, ela aparece por extenso** (Q13 (a)).
- Só "Salvar" e "Cancelar". "Revisar e publicar" vem com a publicação.
- Os erros, o conflito, a falta de confirmação, o foco e o texto mantido são os das notícias, pelas mesmas peças.
- Um evento já publicado só existe hoje se alguém o gravou por fora do painel. Ele abre para edição, continua publicado, e a tela avisa que a mudança vai ao site,
  sem prometer prazo: a resposta guardada vale 5 minutos, e a primeira visita depois disso ainda recebe a antiga (ajuste 3 do gestor). A `publicar-eventos` troca a frase.

### D7. O serviço de contas fora na hora de salvar (Q8 (a))

- A guarda ganha um destino com nome próprio. Com ele, e **só** quando o serviço de contas não respondeu, ela devolve "sem conta" em vez de interromper, e não toca
  no cookie. Sem sessão, sem papel ou pelo endereço errado, interrompe como antes.
- **Sem conta, a instrução seguinte da ação devolve o formulário com o aviso.** Nada é lido, gravado nem enviado, e a foto não é aberta.
- **A barreira da AS-11** aceita esse destino só nas quatro ações, pelo arquivo e pelo nome: criar e salvar, em notícias e em eventos. Ela exige que a segunda
  instrução seja a devolução. Em qualquer outro lugar, reprova. As 8 exceções não mudam.
- **A primeira prova, na 2.3:** com JavaScript, a resposta da ação não faz o Next montar a página de novo. Se fizer, a guarda da página levaria à entrada: para e
  vai ao gestor.
- Sem JavaScript, a página é sempre montada de novo, e o limite é o da Q8.

### D8. Nas notícias

- **"Não usar esta foto"** aparece com um arquivo escolhido ou recusado, e só com JavaScript, porque sem ele quem desiste é o campo do navegador. Solta o arquivo,
  apaga o erro dele, volta à foto guardada, se houver, e leva o foco ao botão de escolher. A descrição digitada fica.
- **"Tirar a foto"** passa a aparecer só quando há foto guardada.
- **A arquivada:** a situação em cima e a foto embaixo.
- **No celular, a imagem vem antes de "Salvar"** (Gabriel, 31/12/2026 03:01: "noticia no celular, a imagem tem que vir antes de da parte de salvar"). Com uma coluna, até 1024 px, a
  ordem é campos, imagem e "Salvar". No HTML ela é essa em toda largura, e com duas colunas o cartão de "Salvar" sobe só no desenho: a tela do computador não muda. **Custo**
  (Q16): no computador, o Tab passa pela imagem antes de chegar a "Salvar", que está acima dela.

### D9. Os textos

Todos **provisórios**, para o aval do Gabriel no fim do grupo. O que não está aqui é o das notícias, sem mudança ou só com "evento" no lugar de "notícia".

| Onde | Textos |
| --- | --- |
| Protótipo, sem mudança | "Eventos" · "Novo evento" · "Evento" · "Quando" · "Data" · "Local" · "Próximos" · "Anteriores" · "Título" · "Tipo" · "Descrição" · "Observação" |
| Títulos | "Novo item · Eventos" · "Editar Eventos" · "Evento arquivado" |
| Campos novos | "Hora de início" · "Hora de fim" · "Link de inscrição (URL)" |
| Ajuda do tipo | "Por exemplo, Roda de conversa ou Cine Paliativo." |
| Ajuda do início | "Sem hora, o site mostra só o dia. 00h00 vale como sem hora informada." |
| Ajuda do fim | "No mesmo dia do início. Se o evento dura mais de um dia, crie um evento para cada dia." |
| Ajuda da descrição | "Pode ter o nome de quem vai falar no evento. Nunca telefone nem dado de paciente." |
| Ajuda da observação | "Uma linha curta, como Aberto ao público." |
| Ajuda do link | "Se preenchido, o site mostra o link de inscrição enquanto o evento não passa." |
| No arquivado | sem hora, "Sem hora informada"; com um fim que não é uma data, "Há um fim gravado que esta tela não consegue mostrar." |
| Erros da hora | "Informe uma hora que existe." · "O fim precisa ser depois do início, no mesmo dia. Mude a hora ou deixe o fim em branco." · "Informe a hora de início ou apague a de fim." |
| O fim que a tela não mostra | "O fim gravado é 23 de agosto de 2027, às 12h00, e este formulário só guarda o fim no mesmo dia do início. Informe outra hora de fim ou marque a caixa para apagar." · "Há um fim gravado, 22 de agosto de 2027, às 21h00, e nenhuma hora de início. Informe as duas horas ou marque a caixa para apagar o fim." · "Há um fim gravado que esta tela não consegue mostrar. Informe a hora de fim ou marque a caixa para apagar." · "Apagar o fim gravado" |
| Situações | "Rascunho" · "Publicado" · "Arquivado" |
| Junto de "Salvar" | "Ao salvar, o evento fica como rascunho. Quem visita o site não vê." · "Este evento está no site. Ao salvar, a mudança vale para lá também, mas pode demorar a aparecer." · "Este evento está arquivado. Aqui, ele só pode ser lido." |
| Lista | "Nenhum evento ainda." · "Nenhum evento encontrado." · "Mude o texto ou a situação, ou veja todos." · "Ver todos os eventos" · "Mostrando os 100 de data mais distante no futuro." · "Escreva mais do título para achar os outros." (Q15 (a)) · no filtro, "Todas" (Q15 (a)) |
| Nome falado do ícone | "Editar: Roda de conversa, 20 de setembro de 2027, 19h00", com a data e a hora, porque a liga repete títulos (Q15 (a)) |
| Conflito e confirmação | "Este evento mudou depois que você o abriu, e este envio não foi gravado. Se você já tinha tentado salvar, a mudança pode ser a sua." · "Não recebemos a confirmação. Olhe a lista antes de tentar de novo: o evento pode ter sido salvo." |
| Serviço de contas fora, nas duas seções | "Não foi possível conferir a sua conta agora, e nada foi salvo. O que você escreveu continua aqui: tente de novo em alguns minutos." |
| Foto da notícia | "Não usar esta foto" |

### D10. As provas

**Os valores esperados que mudam, e só eles:**

| Teste | De | Para | Spec |
| --- | --- | --- | --- |
| `a-servico-fora.painel.ts`, o serviço de contas fora ao salvar | a entrada, com o texto perdido | com JavaScript, o formulário com o texto e a sessão; sem ele, a entrada | `entrada-no-painel` |
| `dois-enderecos.painel.ts`, `/eventos` no endereço do painel | 404 | `307 /entrar` sem sessão | `publicacao-do-site` |
| `contrato-de-escrita.test.ts` e `ciclo-de-vida.test.ts`, `publicado` em eventos | aceito | recusado, sem pedido | `escrita-de-conteudo` |
| `ciclo-de-vida.test.ts`, alterar evento sem olhar o arquivado | grava | `conflito` | `escrita-de-conteudo` |
| `contrato-de-escrita.test.ts`, limites de tamanho dos eventos | 3 | 5 | `escrita-de-conteudo` |
| A lista nominal e os fatos do verificador | 478 | o número novo, com as três colunas | `camada-de-dados` |
| `producao-sem-exemplo.test.mjs`, migrações | 23 | 24 | `camada-de-dados` |
| `migracoes-de-acesso.test.mjs`, colunas de `eventos` | sem as três | com elas | `camada-de-dados` |
| `acoes-e-rotas-com-guarda.test.mjs` | três destinos | quatro, com as quatro ações nomeadas | `fundacao-e-ci` |
| `renovacao-que-falha.ts`, as ações de salvar com o token vencido e a renovação em 429 ou 401 (Q10 (a), 31/12/2026) | a entrada | com JavaScript, só o formulário com o aviso, sem `set-cookie`; sem ele, só a entrada | `entrada-no-painel` |
| O menu do painel | dois itens | três | `painel-de-noticias` |
| A arquivada | foto, situação | situação, foto | `painel-de-noticias` |
| "Tirar a foto" com arquivo escolhido e sem foto guardada | aparece | não aparece; aparece "Não usar esta foto" | `painel-de-noticias` |
| A ordem no formulário da notícia, em `salvar-e-o-controle-da-foto.ts`, `foto-no-formulario`, `navegadores`, `noticias.painel.ts` e `FotoNoFormulario.test.tsx` (Gabriel, 31/12/2026 03:01) | campos, "Salvar", foto | campos, foto, "Salvar"; em duas colunas, "Salvar" em cima | `painel-de-noticias` |
| `textos-do-painel.test.ts` | os textos em `noticias` | no lugar novo, com os do D9 a mais | `painel-de-eventos` |

**Arquivos a mais, sem valor esperado mudado** (gestor, 31/12/2026): `vitest.config.mts`, com o `exclude` por tipo de teste em qualquer profundidade e `out/**` (Q11 (a)); e
`tests/banco/portas-da-foto.test.ts`, com o relógio falso arredondado (Q12 (a)).

**Só crescem:** as contagens de ações, páginas e endereços lidos do build, e a lista de endereços dos dois lados. Os testes que só mudam de pasta com o arquivo que
conferem guardam os mesmos casos. Fora da lista, vale a regra D da proposta: para e vai ao gestor.

**Notícias iguais:** prints da base e do fim, nas mesmas telas e janelas, comparados pixel a pixel. Esperado: 0, fora o item a mais no menu, a arquivada e o cartão
"Imagem" com arquivo escolhido. O menu é comparado à parte, e o resto da tela, sem ele.

### D11. O tempo (Q7)

Medido no CI: 251 casos juntos em 4,7 min, 1,1 s por caso; 32 em série em 3,7 min, 6,9 s por caso. **Estimado:** de 60 a 70 casos juntos a mais somam de 1,2 a
1,4 min; de 3 a 4 em série, de 0,4 a 0,5. O teto de cada parte é 10 min. O número medido entra na entrega, ao lado deste.

### D12. Quem escreve o quê

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `supabase/`, `src/lib/`, `scripts/verificar-rls/`, `scripts/nomes-no-banco/` e, nas features, dados, regras, tipos e ações, com os testes; `tests/banco/`, `tests/politicas/` e `tests/barreiras/`. Ao mover uma função, corrige também quem a importa, sem mudar mais nada ali |
| `dev-frontend` | `src/app/(painel)/`, `src/componentes/` e o resto das features, com os testes |
| `qa-acessibilidade` | o resto de `tests/` |
| `guardiao-visual` | os prints da change |
| Líder técnico | documentos, `ambiente-decidido.txt`, `relatorio.md`, o Git e a `0024` no projeto de teste |
| `revisor`, `guardiao-appsec` | nada |

## Riscos e contrapartidas

- **Mover as peças quebrar as notícias sem ninguém notar:** a mudança de lugar é uma tarefa própria (2.2 e 3.1), antes de qualquer tela nova, com os testes das
  notícias verdes e a comparação de imagens.
- **A guarda que devolve deixar passar alguém:** o destino só age com o serviço sem resposta, a barreira exige a devolução na instrução seguinte, e a gravação usa
  a sessão da pessoa, que o banco confere de novo.
- **A `0024` aplicada no projeto de teste não se edita mais:** por isso ela só vai para lá depois da revisão (6.1), com o ensaio local feito.
- **Limites declarados**, que vão à §3 do `SEGURANCA.md`:
  - sem JavaScript, salvar com o serviço de contas fora ainda leva à entrada e perde o texto;
  - quem fala direto com o banco pode gravar um fim no dia seguinte ou sem início;
  - descrição, local, observação, tipo e título são texto livre: a tela avisa, e nada impede um nome;
  - o texto da busca dos eventos fica no endereço, como o das notícias (Q9).

## Plano de implantação

1. Portão 2 local, sem PR. O grupo fecha na `edital-como-arquivo`.
2. A `0024` e a `0025` em produção, pelo Gabriel, antes do merge. O painel, a R2 e o site continuam desligados.
3. **Voltar atrás:** antes da migração, desfazer o commit. Depois, o código de antes volta primeiro ao ar, e então o SQL do D1.
