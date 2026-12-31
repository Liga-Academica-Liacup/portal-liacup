# Design · painel-de-noticias

## Contexto

O motivo e as Qn estão na [proposta](proposal.md). O texto supõe as opções recomendadas. Como está no `7626cee`:

- o painel só tem a entrada, a recuperação e o início, sobre um fundo roxo que o `layout.tsx` desenha;
- o contrato de escrita sabe alterar com versão, arquivar e restaurar. **Não sabe criar**, e para no primeiro campo errado;
- a leitura das notícias só vê o publicado e guarda a resposta por 5 minutos. A do painel não existe;
- a `0018` já deixa a diretoria inserir e alterar os campos desta change, e ninguém apagar. Por isso não há migração.

## Decisões

### D1. As portas do banco de teste

`54320`, `54321`, `54322` e `54324` passam a `24320`, `24321`, `24322` e `24324`. As antigas estão na faixa de saída do Linux, de 32768 a 60999: outro
programa do CI pode tomá-las, e foi o que deixou a `main` vermelha. A barreira nova lê toda porta escrita no `config.toml`, inclusive a
`shadow_port`, e reprova a de 32768 para cima. O endereço do `npm run dev`, no `site_url`, não é porta do banco e fica como está.

### D2. A moldura

- **É um componente de `componentes/layout`**, que recebe por props a conta, o item atual, os endereços e o "Sair", que é da feature `entrada`. Cada
  página o usa **depois** da guarda. O `layout.tsx` não protege página, e por isso não mostra a conta.
- **O `layout.tsx` deixa de desenhar o fundo roxo e o `<main>`**, que passam ao quadro da entrada. As três telas de antes da sessão, a não encontrada e
  as telas de erro ficam com 0 pixels diferentes, e cada página continua com um `<main>` só.
- **O início** guarda "Você entrou como" e o aviso da troca. "Sair" vai para a moldura: no celular, dentro do menu.
- **O menu no celular** funciona sem JavaScript pelo recurso do próprio HTML, como mostrar e esconder um trecho. O `MenuLateral` do site depende de
  JavaScript e não serve. Com JavaScript, vale a regra da `REFERENCIA-VISUAL.md` §4: fecha ao escolher, no Esc e ao tocar fora, e devolve o foco.
- **Sem `loading.tsx`** (README da pasta): com ele, a resposta começaria antes de a guarda terminar. O "carregando" é o `SinalDeEspera`, que já existe,
  nos links do menu e da lista, e "Salvando" no botão.

### D3. Criar e alterar

- **Criar** entra em `src/lib/supabase/ciclo-de-vida.ts`, ao lado de alterar, com o mesmo contrato, o mesmo tempo limite e os mesmos motivos de falha.
  Devolve o identificador que o banco deu.
- **O contrato passa a dizer todos os campos recusados de uma vez**, e, ao criar, os obrigatórios que faltam (`obrigatorioAoCriar`, que já existe).
- **A regra da tela** mora em `features/noticias/regras.ts`: tira os espaços das pontas, transforma opcional vazio em nulo e exige também o resumo e a
  data, que o banco deixa faltar. Ela monta o conteúdo só com os seis campos do formulário. `publicado`, `arquivado` e `ordem` nunca saem do pedido.
- **O banco continua a escolher** o identificador, a autoria e a situação: rascunho e não arquivada.
- **A data** é calculada no servidor, em `America/Sao_Paulo`, só para preencher o campo. O padrão do banco é o dia em UTC e não é usado: a data é
  obrigatória na tela.
- **`corpo` e `imagem_url`** continuam fora do contrato (Q2, Q3). O comentário dele, que espera esta change, passa a dizer o que se decidiu.
- **Sem Zod** (Q4 (a)): `src/lib/validacao/exemplo.ts` sai, porque nada o importa.

### D4. A leitura do painel

Fica em `features/noticias/dados.ts`, com o cliente da sessão da pessoa, e nunca com a chave secreta. **Não passa pela leitura pública nem pela
resposta guardada:** um rascunho guardado ali apareceria no site. Pede só as colunas da tela, até 100, com a contagem exata, por data, da mais nova
para a mais antiga, e no empate pela criação. O identificador malformado vira não encontrada sem pergunta ao banco. Falha é "indisponível", nunca "vazio".

### D5. O pedido sem `Origin` (Q5 (a))

O Next já recusa a origem diferente e a `null`. Falta a **ausência**, em que ele só avisa no registro. Uma função em `src/lib/` lê o cabeçalho, e as duas
ações que gravam a chamam logo depois da guarda, que continua a ser a primeira instrução (AS-11). Sem origem, a ação devolve o formulário com o
aviso, e nada vai ao banco. Uma barreira de código não entra: o teste percorre as ações do build e conta as que gravam.

### D6. Os endereços (Q6 (a))

- O lugar único dos endereços, `enderecosDoPainel(lado)`, ganha a lista, a nova e a edição. O `src/proxy.ts` já acrescenta `/painel` a
  todo caminho, e a pasta nova é `src/app/(painel)/painel/noticias/`. **Ele muda num ponto** (Q12 (a), gestor, 29/12/2026): a lista de extensões que
  ficam fora do interruptor deixa de valer em `/painel` e abaixo. A edição é a primeira tela com endereço variável, e `/painel/noticias/x.png` chegava
  a ela sem passar por ele.
- **Depois de salvar, a ação desvia para a lista, e o Next a busca por dentro**, no `next start` pelo lado do site. É o defeito que já aconteceu com `/`:
  sem a marca `x-pedido-do-painel`, a pessoa veria a página pública de Notícias. A marca já existe e vale para todo caminho. **O teste precisa de um
  servidor com a R2 ligada:** com ela desligada, `/noticias` do site é 404, e ele ficaria verde sem provar nada.
- O aviso de sucesso viaja como nome, de uma lista fechada, como o dos outros aparelhos (AS-05), e não volta ao recarregar.
- O que "avisar uma vez" usa hoje é da feature `entrada`. Sobe para `componentes/padroes`, porque uma feature não importa de outra, sem mudar a tela.

### D7. As telas

- **Lista:** tabela a partir da largura em que cabe, e cartões no celular, como no protótipo. A ação é um **ícone** (Gabriel,
  29/12/2026 17:32), na variante `icone` que o site já tem: alvo de 44 px, foco visível, a dica "Editar" ao passar o mouse e o nome "Editar: título da
  notícia". Na arquivada, "Abrir", com o olho que já existe. O lápis entra em `ui/Icone`, no mesmo traço dos outros, sem dependência nova.
- **Formulário:** um componente só para a nova e a edição, com o cartão lateral "Criando um novo item". `Campo` ganha o tipo data, e nasce o componente
  de seleção em `ui/`, que o próprio `Campo` já previa para o painel.
- **Editar a publicada** é permitido e não muda a situação. O cartão lateral diz que ela está no site.
- **Conflito:** a versão que a pessoa abriu vai no formulário. O aviso traz um link para a mesma edição, que abre a versão salva. Sem JavaScript, igual.
- **"Sair" em toda tela** é a primeira ação que serve a mais de uma. Enviada a uma tela que não a conhece, o Next a repassa por dentro, e pelo código
  dele ela não acontece no endereço do painel (`SEGURANCA.md` §3, lido, não medido). A 4.1 mede. **Se acontecer outra coisa, para e vai ao gestor.**
- **Contraste:** pela conta da luminância, o lilás de "Editar" no protótipo dá perto de 3,1:1 sobre o cartão e 3,5:1 sobre o fundo, abaixo dos 4,5:1. Entram as
  adaptações já aprovadas da `REFERENCIA-VISUAL.md` §3: `--color-accent-700` nos links e no ícone, `--color-accent-600` atrás de texto creme e o sublinhado na
  página atual. A cor do erro é a da entrada, o roxo `#683f74`, já aprovado lá. A 4.2 mede e registra as duas cores e a superfície (RP-09).

### D8. Os textos

Nenhum está no `conteudo-institucional.md`: são de uma ferramenta interna. **Todos são provisórios**, num arquivo só da feature.

| Origem | Textos |
| --- | --- |
| Protótipo, sem mudança | "Notícias" · "Nova notícia" · "itens nesta seção" · "Título" · "Categoria" · "Link" · "Com link" · "Sem link · card não clicável" · "Editar" · "Novo item · Notícias" · "Editar Notícias" · "Um formulário por seção: os campos carregam o item selecionado." · "Criando um novo item" · "Editando um item existente" · "Resumo" · "Data" · "Link de redirecionamento (URL)" · "Se preenchido, o card leva direto para este endereço." · "Salvar" · "Cancelar" · "Campo obrigatório." · "Confira os campos destacados antes de salvar." · "Voltar ao site" · "LIACUP" e "Painel", no alto do menu · "https://…", dentro do campo do link |
| Do site | "Notícias da liga" · "Paliativos no geral" · "Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos." · "Tentar de novo" · "Sair" · "Você entrou como" |
| Novo, na moldura e na lista | "Início" · "Abrir menu" · "Fechar menu" · "Situação" · "Rascunho" · "Publicada" · "Arquivada" · "Abrir" · "Nenhuma notícia ainda." · "Mostrando as 100 mais novas." · "Rascunho salvo." · "Alterações salvas." |
| Novo, no formulário | "Fonte" · "Setor ou veículo, como Comunicação da UnB. Nunca o nome de uma pessoa." · "Ao salvar, a notícia fica como rascunho. Quem visita o site não vê." · "Esta notícia está no site. O que você salvar aparece lá em alguns minutos." · "Esta notícia está arquivada. Aqui, ela só pode ser lida." · "Salvando" |
| Novo, nos erros de campo | "Use até 200 caracteres.", com o limite de cada campo · "Informe um endereço completo, começando com https://." · "Escolha uma categoria." · "Informe uma data que existe." |
| Novo, quando não salva | "Não foi possível salvar agora. Tente de novo em alguns minutos." · "Não recebemos a confirmação. Olhe a lista antes de tentar de novo: a notícia pode ter sido salva." · "Outra pessoa salvou esta notícia antes de você. Nada do que você escreveu foi gravado." · "Abrir a versão salva" |
| Proposto com os prints, à espera do aval | "item nesta seção", quando há um só · "Escolha", na categoria ainda vazia · "(opcional)", ao lado de "Fonte" e do link · "Notícia arquivada", o título dela, no lugar de "Editar Notícias" · "Voltar à lista", na arquivada |

### D9. As provas

**Os valores esperados que mudam, e só eles:**

| Teste | De | Para | Spec |
| --- | --- | --- | --- |
| `tests/painel/dois-enderecos.painel.ts`, no painel | `/noticias` dá 404, pela lista do que é só do site | `307 /entrar` sem sessão; `/noticias/nova` e a edição entram na tabela | `publicacao-do-site` |
| `tests/barreiras/ambiente-dos-testes-de-politica.test.ts`, `banco-local.test.mjs` e `suite-do-painel.test.mjs` | portas 54321 e 54322 | 24321 e 24322 | `fundacao-e-ci` |
| `tests/painel/apoio-da-recuperacao.ts` | caixa de e-mail na 54324 | na 24324 | `fundacao-e-ci` |
| `tests/acoes-do-painel.ts` e quem o usa (Q12) | `/painel/x.png` entre os endereços sem interruptor | entre os do painel, com `/painel/noticias/x.png`; `/x.png` continua sem ele | `publicacao-do-site` |
| `paginas-do-painel.test.tsx` e `tests/painel/`, o início | "Sair" solto na página | na moldura; no celular, com o menu aberto | `entrada-no-painel` |

`ENDERECOS_SO_DO_SITE` **continua com `/noticias` no lado do site e com o painel desligado**: só a tabela do lado do painel o troca. **Só crescem:** a tabela
dos endereços por lado, o caminho inteiro, as contagens de ações e de páginas, e as listas de telas medidas. As exceções da AS-11 continuam 7.

Fora da lista, vale a regra D da proposta. Teste apagado, limite afrouxado, caso pulado ou verificação a menos param a change.

### D10. Quem escreve o quê

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `supabase/config.toml` e o README dele, `src/lib/` e, em `src/features/noticias/`, `dados.ts`, `acoes.ts` e `regras.ts`, com os testes, inclusive `tests/banco/`; e as portas nos testes, com a barreira |
| `dev-frontend` | `src/app/(painel)/`, `src/componentes/`, o resto de `src/features/noticias/` e `src/features/entrada/`, com os testes |
| `qa-acessibilidade` | `tests/`, fora os do `dev-dados`, e o `playwright.painel.config.ts`, que hoje só tem a R2 desligada e ganha o servidor com ela ligada (D6) |
| `guardiao-visual` | os prints da change |
| Líder técnico | documentos, `ambiente-decidido.txt`, `relatorio.md` e o Git |
| `revisor`, `guardiao-appsec` | nada |

## Riscos e contrapartidas

- [Rascunho no site] → a leitura do painel não toca a resposta guardada (D4), a política do banco nega o rascunho ao visitante, e o teste abre o site
  depois de criar.
- [A página pública de Notícias dentro do painel] → a marca (D6), provada com a R2 ligada. Na Vercel, a primeira prova é na `aceite-da-r3`.
- [Página pública ou tela da entrada muda por causa da moldura] → 0 pixels diferentes nas duas, e o retrato da R1 intacto.
- **Limites declarados**, que vão à §3 do `SEGURANCA.md`:
  - com a sessão vencida, ou o serviço de contas sem resposta, salvar leva à entrada, e o que foi digitado se perde. É o texto de um formulário, com
    o título e o resumo somando no máximo 700 caracteres;
  - se o tempo acaba ao criar, ou se a pessoa envia duas vezes sem JavaScript, podem ficar dois rascunhos. O identificador não pode vir de quem
    escreve. A mensagem manda olhar a lista;
  - a arquivada só para leitura é regra da tela: quem já é da diretoria e manda o pedido direto consegue alterá-la, sem a pôr no site;
  - o servidor não sabe se a `fonte` é nome de pessoa: quem barra é o aviso e quem escreve;
  - o que se muda numa notícia publicada leva até 5 minutos para aparecer. A `publicar-noticias` resolve ou avisa melhor.

## Plano de implantação

1. Portão 2 local, sem PR. A `publicar-noticias` parte desse sha, e o PR único é o da terceira change.
2. Nada muda em produção até o merge do grupo, e depois dele o painel continua desligado.
3. **Voltar atrás:** antes do merge, desfazer o commit. Não há migração nem dado em produção.
