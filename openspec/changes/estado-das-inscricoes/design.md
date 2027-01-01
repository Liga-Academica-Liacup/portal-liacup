# Design · estado-das-inscricoes

## Contexto

O edital já tem uma tabela de uma linha com dois lugares, publicar numa gravação só e leitura guardada por domínio (`0026`, `src/features/edital/`). As inscrições repetem
esse desenho. Hoje o estado é texto fixo em `src/features/processo-seletivo/conteudo.ts`, e as duas páginas leem dali.

As páginas são montadas a cada visita, pelo `connection()` de `src/app/layout.tsx:41`. O que se guarda é a linha do banco, e não a página.

## D1. Uma linha, dois lugares

Tabela `inscricoes`, com `id` 1, `alterado_em` e sete campos em cada lugar: o do site e o do rascunho (`rascunho_…`).

| Campo | Tipo |
| --- | --- |
| `inicio`, `fim`, `entrevistas_inicio`, `entrevistas_fim`, `resultado` | data |
| `fim_hora` | hora, sem segundos. O formulário traz 23h59, e não há padrão no banco: ele quebraria o "tudo ou nada" |
| `formulario` | texto, até 300 caracteres |

- **Os sete preenchidos ou os sete vazios,** em cada lugar. A divulgação do edital não se guarda (Q1).
- **A ordem, também no banco:** início ≤ fim ≤ entrevistas início ≤ entrevistas fim ≤ resultado. Anos de 2000 a 2100, para pegar o erro de digitação.
- **O link, também no banco,** pela regra do D5.
- **Não há coluna "aberta".** Ela poderia contradizer as datas.
- **Acesso, como na `0026`:** quem visita lê só os sete campos do site; a linha é sempre visível; a diretoria lê tudo e altera só os catorze campos; ninguém cria nem
  apaga pela API; a chave de serviço só lê. Não fica registrado quem publicou.
- As restrições vão em `alter table`, por causa do leitor das barreiras.

**O caminho de volta,** `voltar-a-0027.sql`, na pasta da change: apaga a tabela e tira a `0027` da lista de aplicadas. Antes dele, volta o código de antes. Ele vem antes do `voltar-a-0026.sql`.

## D2. O estado é uma conta

Uma função pura recebe o lugar do site e a hora do servidor, e devolve um destes:

| Estado | Quando |
| --- | --- |
| `fechado` | Nada publicado, ou o dia do resultado já passou |
| `marcado` | Antes de 00h00 do início |
| `aberto` | Do início até o minuto do fim, inclusive |
| `encerrado` | Depois do fim, até o dia do resultado, inclusive |
| `indisponivel` | Não há leitura, ou o que veio não passa na conferência do D5 |

A hora vira o texto `AAAA-MM-DDTHH:MM` no relógio de Brasília, e a comparação é de textos. Sem biblioteca nova. Fica ao lado de `hoje-em-brasilia.ts`, com a hora de 00 a 23:
sem pedir isso, a meia-noite pode sair como 24. "Até 23h59" vale até o fim desse minuto.

`marcado` e `encerrado` são fechados para quem visita, com as datas à vista nas etapas. São estados à parte porque o aviso do §5.1, "para saber quando abre o próximo", ficaria
errado ao lado da data.

A `FaixaDaInicial` acusa estado sem tratamento. A `FaixaDoTopo` não, porque lê o selo e o aviso direto: ganha a mesma trava.

## D3. A leitura e o que se guarda

- Uma função de leitura, com o domínio `inscricoes` e uma lista só. A inicial e `/processo-seletivo` a chamam e passam pela conta do D2.
- **Guarda-se a linha, e nunca o estado.** O que monta a resposta roda a cada leitura, fora do que se guarda (`leitura.ts:60-63`). A hora não entra na chave nem no que se guarda.
- Painel desligado: `fechado`, sem perguntar ao banco. Espera máxima de 1,5 s, junto das outras leituras da página.
- Lista vazia é `indisponivel`, porque a linha existe sempre.
- A página não recebe o link do formulário fora de `aberto`, nem nos dados que o servidor manda ao navegador.

**Por que a guardada velha não atrasa o fechamento.** Ela vale 300 s; vencida, sai uma vez, e a busca corre por trás. Mas o prazo está dentro dela. A velha só erra se as datas
mudaram depois, e cada mudança pelo painel avisa o site:

| A gravação | A visita seguinte |
| --- | --- |
| Confirmada | Espera a versão nova. Por até cerca de 6 s, uma leitura em curso ainda pode guardar a antiga. Com o banco fora logo depois, `indisponivel` |
| Sem confirmação | Ainda vê a de antes; a outra já vê a nova. Se o banco gravar mais de 6 s depois da desistência, a de antes pode ficar 5 minutos ou mais |
| Mudança direto no banco, fora do portal | Até 5 minutos, e mais uma visita |

O segundo caso pesa quando se **encurta** o prazo ou se tira do ar. A tela diz que não recebeu a confirmação e manda conferir.

## D4. As três ações

`salvar`, `publicar` e `tirar do ar`. A ordem é a do edital: a guarda, a origem e a versão, os campos, o banco.

| Ação | Grava | Recusa, além da versão |
| --- | --- | --- |
| Salvar | Só o rascunho, os sete campos | Campo vazio, data que não existe, ordem, hora, link |
| Publicar | O rascunho no lugar do site, e esvazia o rascunho, numa gravação só | Sem rascunho; resultado já passado, pela hora do servidor |
| Tirar do ar | Esvazia o lugar do site; o rascunho fica | Nada no site |

- Publicar confere outra vez o que leu do banco, e não confia no formulário: o pedido só traz a versão.
- "Resultado já passado" só o servidor recusa. O banco não guarda essa regra, porque uma linha publicada envelhece. Por ali só passa quem é da diretoria.
- Depois de publicar e de tirar do ar, o aviso ao site (D3). Salvar também avisa: custa uma leitura e mantém a regra igual à das outras seções.
- Depois de cada ação, `refresh()` e o desvio, como no edital.

## D5. O link

- **Aceitos:** `https://docs.google.com/forms/d/e/<código>/viewform` e `https://forms.gle/<código>`, com o código só de letras, números, `_` e `-`.
- **Ao salvar,** saem os espaços das pontas e tudo depois do `?` ou do `#`. O resto tem de bater inteiro.
- **Recusa com frase própria:** `/forms/d/<código>/edit`, que é o de editar. Os outros levam a frase geral, com o jeito de copiar o certo.
- **Três conferências com a mesma regra:** no servidor, no banco e ao ler, antes de virar `href`. Uma prova compara a do código com a do banco.
- **Na página:** nova aba, sem dar acesso à página de origem nem o endereço dela, e o nome acessível diz as duas coisas.
- **Não se confere:** se o formulário existe, é da liga ou aceita respostas. O link curto esconde o destino. Quem confere é a pessoa, pelo teste na confirmação.

## D6. As duas páginas do site

- **`/processo-seletivo`, aberto:** o selo verde do protótipo; o título e a apresentação de hoje; "Fazer inscrição" em creme, ao lado de "Baixar o edital (PDF)", só com contorno; e a linha do edital **sem** "para consulta".
- **As datas nas etapas (Q1 (b)),** em `marcado`, `aberto` e `encerrado`: "Inscrição por formulário", "Entrevista online via Meet" e "Resultado" levam a data antes do nome,
  na mesma linha, com " · ", como no protótipo. As outras duas ficam sem data. Nomes e textos não mudam. Nenhum bloco novo.
  - O sobretítulo de "Como funciona" é "Cronograma" com datas à vista e "Etapas" sem elas.
  - Período de um dia só mostra um dia. A hora do fim aparece sempre.
  - Se do início ao resultado houver dois anos, todas as datas das etapas levam o ano. O selo e a frase da inicial não mudam.
- **A inicial, aberta:** o selo "Inscrições abertas" e a frase, os do protótipo **dela**; o dia sai da mesma conta. O botão não muda.
- **Hora diferente de 23h59:** o selo e a frase a dizem, porque só o dia enganaria.
- **Banco fora, em `/processo-seletivo`:** sem selo, com a frase do D9 no lugar do aviso, e as etapas sem datas. A mensagem do edital, que é outra leitura, continua como está.
- **Banco fora, na inicial:** sem selo, só o título, o convite ao Instagram e o botão de hoje. Ela não afirma nada; quem toca no botão lê a explicação na página.
- O edital não depende das inscrições, nem elas dele.

**Diferenças do protótipo, à espera do Gabriel:** as datas em número, "14/08 a 21/08", e não "01–28 ago"; "Análise do produto" e "Integração" sem data; sem "2026.2"; sem prova; "Quero participar" no lugar de "Ver o edital"; e as frases de `marcado`, `encerrado` e banco fora.

## D7. O painel

- **A tela:** abaixo do edital, a seção das inscrições, montada na rota. Uma feature não importa da outra. São duas leituras: a falha de uma não esconde a outra.
- **O que traz:** o formulário; "No site", com o estado de agora e as datas; e, com rascunho, "Revisar e publicar".
- **O formulário vem preenchido** com o rascunho ou, sem ele, com o que foi publicado por último. Assim, prorrogar é mudar um campo.
- **Acima dos campos, uma linha diz o que a pessoa está vendo:** o rascunho, o que está no site, as datas do processo que terminou ou nada ainda (D9). Depois de um envio com erro, ela sai, porque os campos já trazem o que foi digitado.
- **A confirmação de publicar:** a amostra com a faixa e as três etapas com data, o teste do link, que com as inscrições abertas é o próprio "Fazer inscrição" da amostra (gestor, 01/01/2027), o efeito pela conta do D2, o edital que está no site ou a falta dele (Q3), e o lembrete do Google. O estado do edital chega por props, da rota.
- **A de tirar do ar** diz que as datas e o link saem do portal, e como encerrar antes mantendo o cronograma.
- **Os avisos** vão no endereço, com nomes começados por `inscricoes-`, para nenhuma das duas partes ler o da outra. A frase nunca vem do endereço.
- **A confirmação do edital:** a frase sobre as inscrições passa a depender do estado, por prop.
- Peças comuns: `MolduraDaConfirmacao`, `CartaoLateral`, `Campo`, `FormularioDoPainel`, `AvisoDaLista`, `ForaDoAr`. Com e sem JavaScript.

## D8. As sobras da change anterior

- **O segundo aviso:** em `mudar-pelo-pedido.ts:50`, falta o `refresh()` antes do desvio. Com o mesmo endereço e o mesmo aviso, o navegador reaproveita a tela velha. É o conserto que o edital já tem (`src/features/edital/acoes.ts:45-49`).
- **Os textos:** o limite do `--arquivo` no README (Q4 (a)); o cabeçalho de `scripts/testar-painel/partes.mjs`; a linha 42 do `EQUIPE-DE-AGENTES.md`; e as duas leituras de ambiente no inventário da §5.

## D9. Os textos

Origem: **P**, do protótipo; **C**, do documento de conteúdo; **U**, já em uso no painel. O resto é **provisório, à espera do Gabriel**. As datas são exemplo.

| Onde | Texto | Origem |
| --- | --- | --- |
| Página, selo aberto | Inscrições abertas até 28/08 | P |
| Página, selo com outra hora | Inscrições abertas até 28/08, 18h00 | |
| Página, botão | Fazer inscrição | P, C |
| Página, nome acessível do botão | Fazer inscrição: formulário do Google (abre em nova aba) | |
| Página, linha do edital com inscrições abertas | Edital 02/2026 · 1,2 MB | |
| Inicial, selo aberto | Inscrições abertas | P |
| Inicial, frase | Aberto a estudantes de graduação da UnB. Inscrições até 28 de agosto. | P |
| Inicial, frase com outra hora | Aberto a estudantes de graduação da UnB. Inscrições até 28 de agosto, às 18h00. | |
| As duas, selo de `marcado` e `encerrado` | Inscrições fechadas | em uso |
| As duas, aviso de `marcado` | As inscrições abrem em 14/08/2026. Acompanhe a Liga no Instagram @liacup.unb. | |
| As duas, aviso de `encerrado` | As inscrições terminaram em 21/08/2026. Acompanhe a Liga no Instagram @liacup.unb. | |
| Página, banco fora | Não foi possível conferir agora se as inscrições estão abertas. Acompanhe a Liga no Instagram @liacup.unb. | |
| Inicial, banco fora | Acompanhe a Liga no Instagram @liacup.unb. | C, parte do aviso |
| Etapas, sobretítulo com datas; sem datas | Cronograma; Etapas | P; em uso |
| Etapas, com data | 14/08 a 21/08, até 23h59 · Inscrição por formulário; 24/08 a 28/08 · Entrevista online via Meet; 31/08 · Resultado | nomes: C; lugar da data: P |
| Etapas, período de um dia | 21/08, até 23h59 · Inscrição por formulário; 24/08 · Entrevista online via Meet | |
| Etapas, com dois anos | 14/12/2026 a 08/01/2027, até 23h59 · Inscrição por formulário; 11/01/2027 a 15/01/2027 · Entrevista online via Meet; 18/01/2027 · Resultado | |
| Painel, subtítulo | O edital, o cronograma e as inscrições que o site mostra. | |
| Painel, título da seção | Cronograma e inscrições | |
| Painel, acima dos campos | Rascunho: Você está vendo o rascunho salvo. Ele ainda não está no site. · No site: Você está vendo o que já está no site. Nada novo foi salvo. · Processo terminado: Você está vendo as datas do processo que terminou. O site não as mostra mais. · Nada: Ainda não há nada salvo nem no site. | |
| Painel, campos | Início das inscrições · Fim das inscrições · Hora do fim · Início das entrevistas · Fim das entrevistas · Resultado definitivo · Link do formulário | |
| Painel, ajuda da hora | No horário de Brasília. Até 23h59 vale até o fim desse minuto. | |
| Painel, ajuda do link | No Google Formulários, toque em Enviar, escolha o link e copie. Ele começa com https://docs.google.com/forms/d/e/ ou https://forms.gle/. | |
| Painel, botão e nota | Salvar e revisar · Nada vai ao site agora: a próxima tela mostra como fica. | nota: U |
| Painel, com rascunho | Revisar e publicar | U |
| No site, estado | Nenhum cronograma no site. · Inscrições marcadas: abrem em 14/08/2026. · Inscrições abertas até 21/08/2026, 23h59. · Inscrições encerradas em 21/08/2026. O cronograma fica até 31/08/2026. · Processo terminado: o site não mostra mais o cronograma. | |
| Painel, banco fora | Não foi possível conferir agora como estão as inscrições. · Tente de novo em alguns minutos. · Tentar de novo | U, as duas últimas |
| Publicar, pergunta | Publicar este cronograma? | |
| Publicar, efeito | As inscrições ficam abertas e fecham sozinhas em 21/08/2026, às 23h59. · As inscrições abrem sozinhas em 14/08/2026 e fecham em 21/08/2026, às 23h59. · O prazo já passou: a página mostra só o cronograma, com as inscrições fechadas. | |
| Publicar, amostra | As datas aparecem assim: | |
| Publicar e tirar do ar, o nome em destaque | Você vai publicar o cronograma e as inscrições · Você vai tirar do ar o cronograma e as inscrições | |
| Publicar, teste do link, com as inscrições abertas | Toque em "Fazer inscrição" para conferir se é o formulário certo e se ele aceita respostas. | |
| Publicar, teste do link, antes do início e depois do fim | Testar o formulário (abre em nova aba) · Abra e confira se é o formulário certo e se ele aceita respostas. | |
| Publicar, edital | O edital que está no site é o 02/2026. Confira se é o deste processo. · Não há edital no site. Você pode publicar assim, mas quem visita não terá o que ler antes de se inscrever. · Não foi possível conferir agora se há um edital no site. | |
| Publicar, lembrete | No fim do prazo, feche também o formulário no Google: quem já estava com a página ou o formulário aberto ainda pode enviar. | |
| Publicar, botões | Cancelar · Publicar | U |
| Tirar do ar, pergunta | Tirar o cronograma do ar? | |
| Tirar do ar, efeito | As inscrições ficam fechadas, e as datas e o link saem do portal. Para usá-los de novo, será preciso preencher outra vez. | |
| Tirar do ar, outra saída | Para encerrar antes e manter o cronograma, cancele e mude o fim das inscrições. | |
| Tirar do ar, botões | Cancelar · Tirar do ar | U |
| Avisos depois de agir | Cronograma publicado. · Cronograma fora do ar. As inscrições estão fechadas. | |
| Não aconteceu | Não foi possível fazer isso agora. Tente de novo em alguns minutos. | U |
| Sem confirmação | Não recebemos a confirmação. Confira como está o cronograma antes de tentar de novo. | |
| Versão antiga | O cronograma mudou depois que você abriu a tela, e este pedido não fez nada. Confira como está agora. | |
| Não vale agora | Este passo não vale agora. Confira como está o cronograma. | |
| Erros gerais | Confira os campos destacados antes de salvar. · Campo obrigatório. · Informe uma data que existe. | U |
| Erro: hora | Informe a hora assim: 23:59. | |
| Erro: ordem | Esta data não pode ser antes de: Início das inscrições. (com o nome do campo anterior) | |
| Erro: resultado passado | O dia do resultado já passou. Confira as datas antes de publicar. | |
| Erro: link | Use o link de um formulário do Google, que começa com https://docs.google.com/forms/d/e/ ou https://forms.gle/. | |
| Erro: link de editar | Este é o endereço de editar o formulário. No Google Formulários, toque em Enviar e copie o link dali. | |
| Confirmação do edital, por estado | Fechado: a frase de hoje. · Marcado: As inscrições abrem sozinhas em 14/08/2026. Este passo não muda isso. · Aberto: A página está com as inscrições abertas até 21/08/2026. Este passo não muda isso. · Encerrado: As inscrições terminaram em 21/08/2026. Este passo não abre inscrição. · Banco fora: Não foi possível conferir agora como estão as inscrições. Este passo não muda isso. | |

## D10. Valores esperados que mudam em teste existente

O que está **a conferir** é dedução minha; o número vale depois de medido na tarefa. Fora da tabela, para e vai ao gestor.

| Onde | De | Para |
| --- | --- | --- |
| `migracoes-de-acesso`: tabelas; com escrita por coluna | 15; coleções, `mensagens` e `edital` | 16; + `inscricoes` |
| `producao-sem-exemplo`: migrações | 26 | 27 |
| `nomes-no-banco`: tabelas; as que não se apagam | 15; 13 | 16; 14 |
| `nomes-no-banco`: contagens por projeto; nos dois | 18; 36 | 19; 38, a conferir |
| `verificar-rls` e `-esquemas`: tabelas; políticas | 15; 50 | 16; 53 |
| Lista nominal: fatos | 506 | 533, a conferir: 1 da tabela, 3 políticas, 7 de quem visita, 1 + 14 da diretoria e 1 da chave de serviço |
| Ações conhecidas com o painel desligado; ações que gravam | 20; 16 | 23; 19, a conferir |
| `telas-com-sessao` e `telas-do-edital`: telas da pasta | as 4 do edital | + as 2 das inscrições |
| `dois-enderecos`: endereços do painel | os de hoje | + os 2 novos |
| `caminho-inteiro`: links escritos nas telas | 25 | a conferir: só muda se a tela visitada ganhar link |
| Testes da `FaixaDoTopo`, da `FaixaDaInicial` e das duas rotas | um estado, sem leitura | cinco estados, com a leitura |
| Testes das etapas, com o painel ligado e um cronograma publicado | sem data, com "Etapas" | três datas, com "Cronograma"; sem cronograma, não mudam |
| `/processo-seletivo` com o painel ligado e o banco fora | "Inscrições fechadas" | a frase do banco fora |
| A inicial com o painel ligado e o banco fora | "Inscrições fechadas" e o aviso | sem selo, com o convite ao Instagram |
| Textos do edital: subtítulo; frase sobre as inscrições | fixos | os do D9 |

**Não mudam:** o retrato da R1 e os casos que proíbem "Inscrições abertas", "Fazer inscrição" e as datas, que rodam com o painel desligado; os armazenamentos, as 11 coleções e as 9 exceções da guarda.

## D11. Os testes

- **Sem navegador:** a conta, com cada borda; as datas que não existem; a ordem; a data das etapas, com um dia só e com dois anos; o link; a mesma resposta guardada com a hora antes e depois do prazo; cada recusa das ações.
- **No banco local:** acesso, restrições, versão e a regra do link igual à do código.
- **No navegador, num arquivo da parte em série (Q6 (a)),** porque a inicial é lida por quase todos os outros: o caminho inteiro com JavaScript e um curto sem ele, no
  Chromium; um curto no WebKit; a página que fecha sozinha; as medidas.
- **A página que fecha sozinha** pede que o teste mude a **data** do servidor. O relógio de teste do painel só adianta a validade do que se guarda
  (`tests/painel/tempo-e-fila-no-servidor.mjs:10-11`). Ele ganha a data, como o do e2e já tem, só em `tests/`. O avanço vai de minutos a dezenas de anos, só na data que a conta das inscrições lê, e volta a 0 no fim, para as sessões valerem.
- **O segundo aviso:** um caso na parte de juntos, de poucos segundos.
- A conta dos tempos está na proposta.

## D12. Segurança

O diff toca `supabase/`: o checklist é o inteiro (`SEGURANCA.md` §5, passo 1). Onde a superfície nova pesa:

| Código | O que conferir |
| --- | --- |
| AS-02 | O rascunho, e o link antes da hora, fora da página e do que ela manda ao navegador |
| AS-03, AS-06 | Os campos conferidos no servidor; nenhuma mensagem do banco na tela |
| AS-04 | O link, nas três conferências do D5; nova aba sem acesso à de origem |
| AS-05 | Os avisos e os endereços de uma lista fechada |
| AS-07, AS-11 | As três ações com a guarda, a origem e a versão; a ação enviada à tela errada |
| AS-10 | A `0027`: acesso por linha e por coluna, e a lista nominal |
| AS-16 | Nenhum dado novo no portal; quem recebe o de quem se inscreve é o formulário da liga |

Na §3 entram a tabela, as ações, o link e os limites abaixo. Sai a linha 611, que diz que a página continua "Inscrições fechadas" com um edital novo.

## D13. Quem escreve o quê

- **`dev-dados`:** `supabase/`, as regras, a leitura, a escrita e as ações; por exceção declarada, a lista nominal, a contagem e o cabeçalho de `partes.mjs`, em `scripts/`, e as barreiras delas.
- **`dev-frontend`:** as páginas do site e as telas do painel. **`qa-acessibilidade`:** o resto de `tests/`. **Líder técnico:** `docs/`, README e `relatorio.md`.

## Riscos e limites declarados

- **A aba aberta** e a volta pelo botão do navegador: a proposta diz.
- **A gravação sem confirmação:** a proposta e o D3 dizem.
- **O formulário é do Google.** O portal não o abre nem o fecha: com a página fechada, quem tem o link ainda se inscreve, se a liga não fechar lá.
- **O link publicado antes do início** pode ser lido por quem consultar o banco direto. A página não o mostra.
- **O rascunho não tem descartar.** Ele fica até outro ser salvo por cima ou até publicar.
- **A divulgação do edital, do §5.6, não aparece** no site nem no painel. Está no próprio PDF. O gestor conta ao Gabriel.
- **Publicar não se desfaz:** as datas de antes não ficam guardadas.
- **Desligar o painel** fecha as inscrições no site, como já tira o edital.
- **Edital velho com cronograma novo:** a confirmação diz qual edital está no site, e quem confere é a pessoa.
- **Sem horário de verão hoje.** Se voltar, a conta acompanha o calendário do servidor, que precisa estar em dia.

## Plano de implantação

1. No projeto de teste, a `0027` só depois da revisão. Depois disso, ela não se edita.
2. Em produção, o Gabriel roda a `0024`, a `0025`, a `0026` e a `0027`, nesta ordem, entre o Portão 2 do grupo e o merge. A linha nasce vazia: fechado.
3. Para voltar: primeiro o código de antes; depois, o arquivo do D1.
