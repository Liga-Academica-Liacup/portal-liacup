# Relatório — recuperar-a-senha

## Registro, antes da primeira linha de código (tarefa 1.1)

Tudo abaixo veio pela ponte e está transcrito literal.

**Portão 2 local da `entrar-no-painel`** (gestor, 26/12/2026 02:40): "**Aprovado pelo gestor no sha
`7122eece15f5ecef78aba96b07cd00a5bb9ab511`**, com a Q10 e o aval dos prints à espera do Gabriel (abaixo)."

**Q9 a Q13 da `entrar-no-painel`** (gestor, 26/12/2026 02:40):

- "**Q9 (a).** `/painel` com o painel desligado fica com o mesmo 404, fixado em teste, e a spec `publicacao-do-site` ganha a exceção."
- "**Q10: vai ao Gabriel**, porque muda o que a liga aprovou no protótipo."
- "**Q11 (a).** As três fraquezas do login são corrigidas na `recuperar-a-senha`, com teste de cada uma e a `0020`, no mesmo passo do
  Gabriel em produção."
- "**Q12 (a).** Uma change curta de atualização de dependências, `atualizar-dependencias`, como a primeira do próximo grupo, depois do merge
  deste; os críticos primeiro. Não segura o grupo atual."
- "**Q13 (a).** As ressalvas das passagens finais vão para a primeira tarefa da `recuperar-a-senha`, com o prazo do
  `navegadores.spec.ts:203` e o texto do README e do `dev-dados.md` alinhado ao PLANO (migração em produção depois do Portão 2 do grupo e
  antes do merge)."

**A resposta do Gabriel à Q10 e aos prints.** Pergunta do gestor, 26/12/2026 02:24: "Você aprova os prints da tela de entrada, mantendo as
três diferenças?" Resposta do Gabriel, 26/12/2026 02:25: "Só quero um ajuste. ao invez do botao mostrar, quero o input inteiro igual o do
email e o mostrar ser um icone de um olho de olho aberto e olho fechado"

Leitura do gestor: "as três diferenças da Q10 ficam (a), e os prints estão aprovados com um ajuste, que entra na `recuperar-a-senha` junto
com o "Esqueci minha senha"". Os seis pontos do ajuste estão no design D7; o `aria-pressed` caiu pela Q3 (a), abaixo.

**Portão 1 desta change** (gestor, 26/12/2026 02:55): "**Portão 1 aprovado pelo gestor**, com a proposta de 15 tarefas na branch
`claude/project-thread-phawzu`, a partir do `7122eec`, com o `.env.example` no índice pelo Gabriel."

- "**Q1 (a).** A função de tentativas só atende quem prova ser o site, com um valor derivado do sal, e o banco guarda só o resumo. O registro
  da prova nas prévias entra na mensagem do Gabriel de antes do PR; o de produção, no passo das migrações, depois do Portão 2 do grupo. Sem
  registro, ninguém entra: o roteiro diz isso em letra clara, e a regra A continua valendo (o painel desligado em produção)."
- "**Q2 (a).** Quem for trancado por erros de outra pessoa entra pela recuperação: trocou a senha pelo link, entra naquele aparelho. O limite
  de 30 por e-mail fica."
- "**Q3 (a).** O nome que muda ("Mostrar senha" e "Ocultar senha"), sem `aria-pressed`. Você tem razão: os dois juntos se leem ao contrário.
  Corrijo o que eu tinha escrito."
- "**Q4 (a).** Um terceiro tipo na `0020`: 10 envios de senha nova por endereço em 1 hora."
- "**Desvios aceitos:** a mensagem do Gabriel em duas vezes (antes do PR e depois do Portão 2 do grupo), com os avisos da LB-27 à parte; o foco
  no botão do olho quando usado pelo teclado e no campo com mouse ou toque; o envio provado no banco local e a troca provada no projeto de
  teste com o link gerado pelo teste."
- "**Os limites que sobram** (quem fala direto com o Supabase não passa pelo nosso tempo nem pelos nossos limites; o código do link no
  registro da hospedagem, de uso único e 1 hora) entram no relatório e na lista da `aceite-da-r3`."

A Q1 (a) mudou um ponto da proposta: a prova de produção se registra no passo das migrações, e não só antes da `aceite-da-r3`. O design D2 e
a tarefa 7.2 acompanham.

**Q5 e Q6, antes da terceira rodada** (gestor, 26/12/2026 16:20, pela ponte, literal):

- "**Q5 (a).** Fecha nesta change: a `0022` faz a `privado.abre_o_banco()` conferir também se a sessão existe, com teste visto vermelho antes
  (token guardado depois de sair em todos os aparelhos e depois de trocar a senha, lendo `mensagens` e gravando em `noticias`) e verde depois. O
  acréscimo no design, na spec e nas tarefas está aprovado por mim como parte desta change, sem passar de 15 tarefas: junte na tarefa das
  migrações. Em produção, o passo do Gabriel depois do Portão 2 do grupo leva da `0018` à `0022`."
- "**Q6 (a).** Está autorizada a 3ª rodada do `revisor` e a 3ª passagem do `guardiao-appsec`, uma vez cada, em invocações novas, sobre o código
  final, com a `0022`. Se um deles pedir correção que não seja só de texto, pare e traga. Achado só de texto vira desvio, sem 4ª rodada."
- "**A `0021` criada durante o trabalho** está aceita, como já está no design e nas tarefas."
- "**O tamanho do código do link (10 dígitos)** nos dois projetos é passo do Gabriel nos roteiros: o de teste está com 8, o de produção não foi lido.
  Para a prévia do grupo, o de teste precisa estar em 10 antes do P23; vai na mensagem de antes do PR."
- "**O risco da cota de e-mails e do link cancelado** (com a chave pública e um e-mail conhecido) e **o "quem tem conta" visto por quem fala
  direto com o Supabase** ficam na §3 e na lista da `aceite-da-r3`, como você escreveu; eu os levo ao Gabriel antes da primeira conta em
  produção."

## As ressalvas da Q13, uma a uma (tarefa 1.1)

| Ressalva | Onde se resolveu, ou a tarefa que resolve |
| --- | --- |
| `revisor` A1 · a ordem das migrações | `README.md`, "Duas portas, não uma", e `.claude/agents/dev-dados.md`. A citação do ADR-0005 saiu: ele não fala de migração |
| `revisor` A2 e guardião A9 · a LB-22 na prévia | PLANO, item 2 das obrigações do grupo, e a tarefa 7.1 |
| `revisor` A3 · a `0019` já no projeto de teste, e o pedido que também tranca | design, "Contexto" e D3 |
| `revisor` A4 · o segundo cabeçalho | `SEGURANCA.md` §3, limites do login; a exceção da Q9 (a), na spec `publicacao-do-site` desta change |
| `revisor` A5 e guardião A11 · a rota da imagem | `SEGURANCA.md` §3, "a guarda única" |
| `revisor` A6 · quando os resumos saem | `SEGURANCA.md` §3, "o limite de tentativas" |
| `revisor` A7 · a execução única das suítes | nada a corrigir; aqui, é da 6.1 |
| `revisor` A8 e guardião A10 · a LB-27 e a LB-16 | `SEGURANCA.md` §6, LB-27, contada de novo hoje; o `vite` da LB-16 entra na mesma `atualizar-dependencias` |
| guardião A1 e A15 · o tempo da recusa e o limiar | tarefas 2.2 e 4.2 |
| guardião A2 e A14 · a contagem que se apaga, e a forma conferida antes | tarefas 2.1 e 4.2 |
| guardião A3 · o endereço forjado | PLANO, item 2, e a tarefa 7.1 |
| guardião A4 · o trancamento de propósito | tarefas 2.3 e 4.2 |
| guardião A5 e A8 · a cota comum e o cookie apagado na entrada | `SEGURANCA.md` §3, limites do login |
| guardião A6 · a validade da sessão | já dita na §3; conferida na `aceite-da-r3`, no PLANO |
| guardião A7 · "Sair" com o serviço fora | tarefas 2.2 e 3.2 |
| guardião A12 e A13 · a AS-09 e o job `Conferencias` | `SEGURANCA.md` §3 e §6, LB-10 |
| guardião A16 · os prints | `SEGURANCA.md` §7 e `REFERENCIA-VISUAL.md` §7 |
| o prazo do `navegadores.spec.ts:203` | tarefa 4.3 |

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e `specs/` (`entrada-no-painel`, `publicacao-do-site`, `camada-de-dados`,
  `fundacao-e-ci`) · 15 requisitos (8 novos, 7 modificados) · 15 tarefas, contando o fechamento
- **Questões em aberto, do gestor:** Q1 (a contagem que a chave pública não apaga), Q2 (o trancamento de propósito), Q3 (o olho e o
  `aria-pressed`) e Q4 (o limite ao trocar a senha). Recomendo (a) nas quatro
- **Diferente do que o líder técnico propôs:**
  - o piso de 1 segundo não vale para o erro de campo, que não consulta ninguém;
  - a tabela da prova aceita mais de um registro: o projeto de teste atende as prévias e a suíte, e cada uma tem o próprio sal;
  - nas prévias, a prova também precisa de registro, e é passo do Gabriel antes do PR;
  - a `0020` apaga a função antiga, porque com um parâmetro a mais as duas conviveriam;
  - o proxy deixa de cuidar da sessão nas duas páginas novas, para não disputar o cookie com a ação;
  - a Q4 é acréscimo meu: links inventados podem esgotar a cota do serviço de contas e fechar a saída da Q2
- **Apontado:** o README cita o ADR-0005 para a ordem das migrações, e o ADR não fala de migração
- **Escolhido por mim, a conferir:** o limiar de 50 ms entre as medianas; os 10 envios por hora da Q4; o aviso que viaja por um valor fixo
  no endereço; a frase da conta sem papel na troca; e os textos provisórios do design D8
- **Incompleto:** `openspec validate --strict` e `formatar:check` não foram rodados, porque este agente não roda comando. A cota de
  conferência de links e o intervalo entre e-mails do Supabase são de memória, sem fonte conferida. Os fatos do D9 da `entrar-no-painel`
  sobre a hospedagem não foram reconferidos. O tempo da resposta do pedido na hospedagem não tem tarefa que o meça. No protótipo, só
  procurei textos de recuperação de senha, e não achei nenhum

## dev-frontend

**Tarefa 3.1, o campo de senha com o olho.**

- **Arquivos:** em `src/componentes/ui/`, `ControleDeSenha.tsx` e `.module.css`, `Campo.tsx`, `Icone.tsx` (`olho` e `olho-riscado`) e os testes
  do `Campo` e do `Icone`; `src/features/entrada/conteudo.ts` ("Mostrar senha" e "Ocultar senha", agora entre os provisórios); na vitrine,
  `CampoDemo.tsx` e `IconeDemo.tsx` · **tokens novos:** nenhum, e nenhum alterado
- **Medidas**, em `next dev`, no Chromium, no WebKit e no Edge, iguais nos três: a caixa de senha tem a largura da de e-mail (232 px em 320,
  302 px em 390, 350,8 px em 1280); olho de 44 × 44 px; o texto para 5 px antes dele, fora do anel de foco; anel de 2 px, sem nada que o
  corte; rolagem 0. axe 0 na vitrine e na entrada, em 320, 390 e 1280, com a senha escondida e visível (só no Chromium)
- **Contraste do olho, medido no pixel:** repouso, riscado e com erro 6,15:1; hover 5,55:1; pressionado 5,12:1. **Desabilitado, 2,07:1:** é a
  opacidade do `Campo` e do `Botao`, e a WCAG 1.4.11 dispensa controle inativo; os 3:1 pedidos não valem nesse estado
- **Cursor:** o Chromium 151 o zerava depois da troca, e o jsdom não mostra isso. Corrigido, e conferido nos três navegadores com o mouse e,
  em 320 e 390, com o toque
- **RP-12, vistos vermelhos e desfeitos**, com o sha256 do `ControleDeSenha.tsx` igual antes e depois (`9f216df5…2e5592b`): o digitado perdido
  (3 falhas); o foco tirado pelo mouse (1); o nome que não muda (2); o botão sem JavaScript (1); e, a mais, o cursor reposto cedo demais (1)
- **Comandos:** `verificar` 0 · `npm test` 1, 4123 de 4124: a falha é `tests/barreiras/producao-sem-exemplo.test.mjs:225`,
  que espera 19 migrações e acha 20, por causa da `0020` do `dev-dados` · `playwright` não rodado: não foi pedido nesta tarefa, e a pasta `.next` é comum
  com o `dev-dados`
- **Para o `qa-acessibilidade`:** `tests/painel/telas.painel.ts:126` e `:130` esperam "Mostrar Senha", montado com o rótulo; agora o nome é só
  `mostrar` ou `ocultar`. O comentário de `tests/painel/apoio.ts:262` cita o nome antigo. Achados por leitura: a suíte do painel não foi rodada
- **Melhorias de UI ou UX propostas:** nenhuma
- **Incompleto:** o olho nativo do Edge está escondido por CSS, e não apareceu nas capturas, mas não vi antes se ele apareceria sem a regra; na
  vitrine, a senha visível se vê clicando no olho, porque o `Campo` não tem como nascer com ela à mostra; nenhum leitor de tela nem aparelho
  de verdade foi usado

**Tarefa 3.2, as telas da recuperação, os avisos e o "Sair".**

- **Arquivos:** em `src/app/(painel)/`, as páginas e os `error.tsx` de `painel/recuperar-senha/` e `painel/nova-senha/`, `painel/entrar/`,
  `painel/page.tsx` e `.module.css`, o README e `paginas-do-painel.test.tsx`; em `src/features/entrada/`, `conteudo.ts` e, em `componentes/`,
  `FormularioDoPainel`, `FormularioDoPedido`, `FormularioDaTroca`, `FormularioDeSair`, `LinkVencido`, `FalhaDoEnvio` e `Texto` (novos),
  `FormularioDeEntrada`, que passa a usar o primeiro, e dois arquivos de teste · **tokens:** nenhum novo, nenhum alterado
- **Defeito da 3.1 corrigido:** o realce de toque quadrado, só no botão do olho (`ControleDeSenha.module.css`)
- **Decisões:** a resposta do pedido recebe o foco, e o link vencido leva o foco a "Pedir outro link"; esse link também aparece quando a troca
  fica indisponível, porque a frase manda pedir outro; o "Sair" só trata o `TypeError`, que é como o `fetch` avisa que não houve rede; todos
  os links entre estas telas levam `prefetch={false}`; os avisos usam a linha de erro que já existia
- **Medidas**, em `next dev`, com as ações de verdade e o sal vazio, para nada chegar ao banco: 18 estados em 320, 390 e 1280, no Chromium e no
  WebKit. Rolagem 0; 275 alvos, nenhum abaixo de 44 px; axe 0 (só no Chromium). O código não aparece no texto da tela. Sem JavaScript, pedir,
  trocar e sair respondem na mesma página ou levam à entrada, nos dois navegadores
- **Textos:** as 24 frases do D8 que são da tela, iguais letra por letra, conferidas por programa. As do e-mail são do `dev-dados`
- **Defeitos plantados, vistos vermelhos e desfeitos:** "Sair" que trata qualquer erro (2 falhas); resposta do pedido sem o foco (1); aviso
  com qualquer valor no endereço (2)
- **Comandos:** `npm run build` 0 · `verificar` 0 · `npm test` 0, 4232 de 4232, em 99 arquivos. Antes dessa, duas rodadas deram 1, com uma falha cada, em
  arquivos do `dev-dados`: um estouro de 5 s em `chave-de-producao.test.mjs` e o caso "serviço fora" do `sair`, em `acoes.test.ts`
- **Melhorias de UI ou UX propostas:** depois de "sem acesso", o link já se gastou e o formulário continua na tela; poderia sair, como no link
  vencido
- **Incompleto:** as situações `pedido`, `limite`, `sem-acesso` e `vencido` foram vistas trocando a resposta do servidor no navegador, e não com
  conta de verdade; `/painel` foi visto numa página temporária com os mesmos componentes, já apagada, porque a guarda pede sessão. O caminho
  inteiro é da 4.1. Nenhum leitor de tela nem aparelho de verdade; a suíte do Playwright não foi rodada

**Correção do A8** (26/12/2026). O aviso da chegada sai com a primeira resposta da tela de entrada, com e sem JavaScript.

- **Arquivos:** `FormularioDeEntrada.tsx`, que passa a mostrar o aviso, no mesmo lugar, enquanto o estado for o inicial; `FormularioDeEntrada.test.tsx`;
  `painel/entrar/page.tsx`, que só lhe entrega a frase; e `painel/entrar/page.test.tsx`, novo. Nenhum texto, token ou estilo novo; `/painel` não mudou
- **Vermelho e verde (RP-12):** com o código do `ab1dda2`, 4 falhas em 4: no navegador e pelo estado do servidor (`formState`), cada um com outro
  aviso e com erro de campo. Com a correção, 4 de 4
- **No navegador** (Chromium, 390, `next dev`, sem banco): com JavaScript, sem ele e com o envio feito antes de a página ficar pronta, o aviso
  aparece na chegada, some com o erro de campo e com o aviso geral, e volta só ao abrir o endereço de novo. Nenhum erro no console
- **Comandos:** `vitest` de `src/features/entrada` e `src/app/(painel)` 0, 154 de 154 · `verificar:tipos` 0 · `lint` 0 · `formatar:check` 0
- **Incompleto:** WebKit, leitor de tela e `test:painel` não foram rodados. Quando o aviso sai, o formulário sobe na tela, até 53 px em 390

## dev-dados

**Tarefa 2.1, a contagem que só atende o site.** A 2.2 e a 2.3 estão abaixo.

- **Migrações:** `0020` e **`0021`, que a proposta não previa** · **tabelas:** `prova_da_contagem`, nova (rótulo, sha256 da prova, momento);
  `controle_de_origem`, sem mudança de esquema. As duas migrações estão no banco local e no projeto de teste; em produção, nada, nem leitura
- **Por que a `0021`:** com 30.000 linhas, a limpeza que vinha da `0019` podia passar dos 3 s que a chave pública tem, e a contagem falhava
  (`57014`, 3 testes vermelhos nos dois bancos). O plano guardado relia a tabela para cada linha. A `0020` já estava no projeto de teste, e
  por isso a correção é outra migração. Só o corpo da função muda
- **Decisões:** `contar_tentativa(prova, tipo, endereco_resumido, email_resumido default null)`: o e-mail é obrigatório em `entrar` e
  `recuperar` e recusado em `trocar`, que grava 1 linha por envio. Forma errada, `22023`; prova errada, `42501`; sem o parâmetro, a API nem
  acha a função (`PGRST202`). A chave de serviço só lê, cria e apaga na tabela nova. O script só aceita o sal do terminal, também no
  projeto de teste, com 32 caracteres ou mais, e recusa rótulo que comece por `suite-`
- **Arquivos fora de `src/` e `supabase/`, pelo design D11 e pela tarefa:** `package.json` (`banco:prova`); em `scripts/`,
  `registrar-prova-da-contagem*`, `testar-painel*`, `nomes-no-banco*` e `verificar-rls/lista-nominal.mjs`; os testes em `tests/politicas/` e
  `tests/barreiras/`
- **Acesso por linha:** `banco:rls` 0, 469 fatos, 14 tabelas, 0 sobram, 0 faltam · políticas: 903 células, 266 de permissão e **637 de
  recusa**, em cada um dos dois bancos · linhas gravadas pelas chamadas recusadas: 0
- **Tipos:** escritos à mão, como na `0019`, e comparados com os gerados do banco local com a `0020`: a tabela e a função iguais, fora o
  `ComputedFields` que só a hospedagem gera. `banco:tipos:check` **não rodado**: ele lê produção, e fica vermelho até as migrações chegarem lá
- **RP-12, vistos vermelhos e desfeitos**, com o sha256 do arquivo igual antes e depois: 30.000 linhas recentes no código da `0019` (a vítima
  ficou com 0 linhas, e a sexta tentativa passou; teste temporário, apagado); chamada sem prova aceita (1 falha); prova errada aceita (3);
  função antiga aberta (3, mais 2 na barreira e o verificador em FALHA); prova em claro aceita pelo banco (1) e gravada pelo script (1);
  tabela lida pelo público (1, e o verificador) e pela diretoria (1, e o verificador); script com a chave de produção do `.env` (2). A mais:
  site sem mandar a prova (2) e suíte que não apaga a própria (6)
- **Comandos:** `test:banco:local` 0 e `test:banco` 0, 634 testes cada · `banco:rls` 0 · `verificar` 0 · `npm test` 0, 4127 testes ·
  **`test:painel:local` 1**, 47 de 48: a falha é `tests/painel/telas.painel.ts:126`, que espera o nome antigo do botão da senha, trocado na
  3.1. As de entrar, sair e do limite passaram; provas e contas, 0 antes e 0 depois
- **Barreira do Git:** recusou uma vez um comando meu, porque um comentário no texto trazia o nome do terminal seguido de dois-pontos. Não
  era operação de Git. Os arquivos foram gravados pela ferramenta de escrita
- **Incompleto:** `test:painel` no projeto de teste não foi rodado, porque não foi pedido; o e2e também não. O `test:painel:local` só fica
  verde depois do ajuste do `qa-acessibilidade`. A contagem de produção, rodada antes da `0020` chegar lá, termina com código 2, porque a
  tabela nova ainda não existe. Suíte do painel e suíte de políticas não podem rodar juntas no projeto de teste: a conta das provas muda

**Tarefa 2.2, o piso do tempo, o pedido do link e o "Sair".**

- **Arquivos novos:** `src/features/entrada/piso.ts` e `acoes-da-recuperacao.ts` (`pedirLink`); `src/lib/supabase/recuperar-senha.ts`
  (`mandarLinkDeTroca`) · **mudados:** `acoes.ts`, `regras.ts`, `tipos.ts`, `sessao.ts`, `guarda-do-painel.ts`, `servidor.ts` (cliente sem
  sessão) e `painel-publicado.ts` · **testes:** `acoes*.test.ts`, `regras.test.ts`, `tests/relogio-falso.ts`, `tests/servico-de-contas-falso.ts`
- **O "Sair" calado tinha três caminhos**, e não um: o serviço cai no encerramento; cai antes, e a guarda já levava à entrada sem aviso; ou o
  token venceu e o proxy não conseguiu renovar. A guarda ganhou um parâmetro, um endereço fixo do código, que só `sair` usa
- **Medido:** as quatro respostas do pedido iguais, a no máximo 50 ms uma da outra no relógio falso; 0 envios com campo inválido, limite,
  contagem fora ou painel desligado. No banco local, pela tela: 1090 ms com conta e 1083 ms sem conta, um pedido de cada
- **RP-12, vistos vermelhos e desfeitos:** recusa da entrada antes do piso (12 falhas) e do pedido (2); envio antes da resposta (1); resposta
  diferente com o limite (1) e com o envio falhando (5); e-mail no registro (7); cookie gravado pelo pedido (4); "Sair" calado, nos três
  caminhos (1, 2 e 1); aviso fora da lista aceito (1)

**Tarefa 2.3, a troca, o proxy e o e-mail.** Sem migração nem tabela nova.

- **Arquivos:** `trocarSenha`, `trocarSenhaPeloLink`, `renovar-sessao.ts`, `src/proxy.ts` (só o comentário), `supabase/config.toml` e
  `supabase/modelos/troca-de-senha.html`; em `scripts/`, quem chama a CLI com o `config.toml` passa a copiar o modelo, inclusive o
  `banco:migrar`; `tests/banco/recuperar-senha.test.ts` e `tests/barreiras/email-da-troca.test.mjs`, novos; a AS-11 com 7 exceções
- **Decisões:** cada passo da troca tem o próprio prazo de 5 s, para a demora em encerrar os outros aparelhos não dizer que a senha não
  mudou; o cookie antigo é trocado inteiro, inclusive os pedaços; no banco local, 60 s entre dois links da mesma conta, como na hospedagem
- **Testes existentes mudados:** o `banco-local.test.mjs` exigia a captura de e-mail desligada, e agora a exige ligada (D9). O
  `sessao-do-painel.test.ts` passou a usar o mesmo navegador imitado do teste novo, porque a suíte do banco não isola os arquivos: na
  primeira execução inteira, 2 testes novos falharam por isso
- **Vista uma vez no banco local**, por script temporário fora do repositório, 18 conferências e 0 falhas: pedido, e-mail capturado, link
  aberto 4 vezes, senha curta, troca, outro aparelho fora, link de novo recusado, senha antiga fora, link de 61 minutos vencido e de 59
  aceito (sem JavaScript), conta sem papel, "Sair" com o serviço pausado, e o registro do site sem e-mail, senha, código nem sal
- **RP-12, vistos vermelhos e desfeitos:** senha curta que gasta o código (3); conta sem papel com a senha trocada (3) e com sessão (3);
  frase da banida diferente (1); outros aparelhos abertos (4); código no registro (3). A mais: cookie antes da troca (4); sessão aberta quando
  a troca falha (3); proxy cuidando da sessão nas duas telas (2); ação sem a guarda (1). O sha256 dos 7 arquivos, igual antes e depois. A
  falha passageira de `acoes.test.ts` que o `dev-frontend` registrou é, provavelmente, um destes, plantado enquanto a suíte dele rodava
- **Comandos:** `test:banco:local` 0, 639 testes, 903 células (266 de permissão e **637 de recusa**), 469 fatos · `verificar` 0 ·
  `npm test -- --maxWorkers=6` 0, 4232 testes · dependência nova: nenhuma
- **Barreira do Git:** recusou dois comandos meus, nenhum de escrita: um texto longo com aspas sem par, que trazia também uma consulta fora
  da lista de leitura, retirada; e este relatório, que cita a palavra. Os textos foram gravados pelas ferramentas de escrita
- **Incompleto:** `test:painel`, `test:painel:local`, o e2e e o `test:banco` no projeto de teste não foram rodados. O `testar-painel.mjs`
  mudou e não foi rodado depois disso. O serviço que cai no meio da troca só foi visto no serviço falso. O limiar de 50 ms com muitos
  pedidos, no serviço de verdade, é da 4.2

**Correção do G1 e medida do G5** (26/12/2026).

- **Arquivos:** `supabase/config.toml` (`otp_length = 10`), `tests/barreiras/email-da-troca.test.mjs` e `tests/banco/recuperar-senha.test.ts`.
  Nenhuma migração nem tabela
- **G1, confirmado nos dois bancos:** o `hashed_token` é o sha224 do e-mail e do código. Dígitos: **10 no banco local**; **8 no projeto de
  teste**, onde faltam os 10. Ali o teste passa e a saída diz `8 números; FALTAM OS 10, escolhidos no painel do projeto`: é passo do Gabriel.
  Produção não foi lida
- **G5, medido no banco local**, com a chave pública, dois pedidos em menos de 60 s: **com conta**, 200 e depois **429
  `over_email_send_rate_limit`** ("you can only request this after 59 seconds"); **sem conta**, 200 e 200. Outra conta, logo depois, 200: o 429
  é da conta, e não da cota geral. Quem fala direto com o serviço descobre se um e-mail tem conta. Só medido, nada corrigido
- **RP-12, vistos vermelhos:** na barreira, 6 e ausente, 1 falha em 7 cada, com o `config.toml` desfeito e o sha256 igual (`14dbc635…`); no
  banco, 6 e ausente, 1 falha em 6 cada (`expected 6 to be 10`), plantados só na cópia temporária que a CLI lê, sem tocar no arquivo
- **Comandos:** `test:banco:local` 0 e `test:banco` 0, 640 testes cada, 903 células (266 de permissão e **637 de recusa**); verificador local,
  469 fatos · barreira 0, 7 de 7 · `lint` 0 · `formatar:check` 0
- **Colisão no banco local:** uma subida minha e uma do `qa-acessibilidade` se cruzaram, apesar da espera. As duas terminaram com 2, "NAO
  EXECUTADO"; a minha foi repetida, e a dele (o vermelho "A") precisa ser
- **Incompleto:** no projeto de teste, o teste continua verde com menos de 10 dígitos, mesmo depois da mudança no painel: só a saída diz

**A `0022`, Q5 (a)** (26/12/2026).

- **Migração:** `0022_sessao_encerrada.sql`, só o corpo da `privado.abre_o_banco()` e o comentário dela. Nenhuma tabela, política nem concessão
  muda. Está no banco local e **no projeto de teste**; em produção, nada, nem leitura
- **O dono da função** (`postgres`) lê `auth.sessions` nos dois bancos, medido no catálogo antes de escrever: tem a leitura e passa pelo controle
  por linha daquela tabela. A busca usa a chave das sessões, visto no plano da consulta
- **Outros arquivos:** `scripts/verificar-rls/lista-nominal.mjs` (o md5 que o teste da barreira calculou, `6b48e7bf…faae975`); em
  `tests/barreiras/`, `migracoes-de-acesso.test.mjs` e `producao-sem-exemplo.test.mjs` (de 21 para 22 migrações); em `tests/politicas/`,
  `papel-recusa.test.ts` e `clientes.ts`; `tests/banco/sessao-encerrada.test.ts`, novo
- **O pedido foi com o token:** o cliente dos testes manda sempre o token guardado, e um pedido sem ele nem sai. Trocado, numa cópia do teste, pelo
  cliente que saiu e virou anônimo, as 35 células ficam vermelhas
- **RP-12, vistos vermelhos, sem a `0022`:** no banco local, 42: ler, criar e alterar depois de sair e depois de trocar a senha (6), a matriz da
  sessão encerrada (35) e as declarações montadas (1). No projeto de teste, os 6 de sair e trocar; a matriz não foi rodada lá sem a `0022`
- **RP-12, plantados:** sem conferir de quem é a sessão, a de outra conta abre (1 falha no banco local, 2 na barreira); aceitando o token que não
  diz a sessão, ele abre (1 e 2). No banco local e numa cópia, já apagada, com o controle verde. O sha256 dos 6 arquivos, igual antes e depois
- **Comandos:** `test:banco:local` 0, 684 testes · `test:banco` 0, 683 e 1 pulado · em cada um, 958 células (280 de permissão e **678 de recusa**);
  antes, 903 (266 e 637) · `banco:rls` 0, 469 fatos, como antes · `npm test -- --maxWorkers=6` 0, 4238 · `verificar:tipos` 0 · `lint` 0 ·
  `formatar:check` 0
- **Tipos:** o `tipos.ts` não mudou, e os gerados do banco local antes e depois da `0022` são iguais. `banco:tipos:check` **não rodado**: ele lê
  produção. A mesma comparação, contra o projeto de teste, dá divergente só pela versão da API e pelo bloco `graphql_public`, que não são da `0022`
- **Incompleto:** o teste pulado no projeto de teste é o das declarações montadas (sessão de outra conta, e token sem sessão): o serviço de contas não
  assina um token assim, e ele só roda no banco local. Lá, o que se prova é o corpo da função, igual. `test:painel` e `test:painel:local` não
  foram rodados. **Limite:** a função confere se a sessão existe, e não se ela passou do prazo; se "Sair" falha porque o serviço caiu, a sessão
  continua, e o token também, até vencer

## guardiao-visual

- **Comparado:** `/painel/entrar` com o protótipo e com o `7122eec`; `/painel/recuperar-senha` e `/painel/nova-senha`, quatro estados cada, com
  a entrada; os dois avisos de `/painel` · 390 × 844 e 1280 × 800 · **12 arquivos** em `openspec/changes/recuperar-a-senha/prints/`
- **Método:** duas cópias do site compiladas em `out/`, sem `.env`, e apagadas no fim: a de hoje e a do `7122eec`, com os arquivos lidos por
  `git show`. `next start` nas portas 3021 a 3023, `tests/servico-de-contas-falso.ts` na 3029, valores de mentira. Chromium, escala 1, movimento
  reduzido; só o campo de perto foi capturado em escala 3. Folhas com legenda; script temporário, fora do repositório
- **Como cada estado saiu:** pelas ações de verdade. "Indisponível" é o servidor sem o sal; "link vencido", um código inventado e recusado; o
  aviso da troca, o serviço falso recusando encerrar os outros aparelhos; "Sair", o navegador sem rede
- **Conferência:** os 12 prints finais abertos: sem credencial (caixa escondida antes da captura), sem código e sem dado real. Do que foi
  digitado, só aparecem `ana@example.com`, `ana.example.com` e `senha-de-exemplo`. A primeira captura saiu com o cursor sobre botões e foi refeita
- **Entrada contra o protótipo:** 13 diferenças: 1 correção obrigatória (caixa da credencial fora) · 6 adaptações de acessibilidade (controles
  de 44 px, letra de 16 px nos campos, botão `#82558f`, links `#683f74`, borda `#82796a`, rótulos `#645c50`) · 1 regra do degrau · 5 já
  decididas na §7 da `REFERENCIA-VISUAL.md` (as três da Q10 (a), o campo inteiro com o olho e "Esqueci minha senha") · **0 não explicadas**.
  As medidas do protótipo são as da `entrar-no-painel`; aqui medi o site
- **Entrada, antes e depois:** a caixa de senha passa de 202,8 para 302 px em 390, e de 251,6 para 350,8 em 1280, igual à de e-mail; olho de
  44 × 44 px; o quadro cresce 61,6 px por causa de "Esqueci minha senha" (432,9 para 494,5 e 463,7 para 525,3). O resto, igual
- **Recuperação contra a entrada:** quadro, letra, cores, botões, campos e vãos (17,6 px) iguais, medidos nos 8 estados; **0 não explicadas**.
  O que é novo, do D5 e do D8: título de 16 px, `#4e3260`; texto de 15 px, `#201e1d`; ajuda de 12 px, `#645c50`; "Pedir outro link", primário no
  link vencido e sem fundo no indisponível. Rolagem lateral 0 em todos os estados medidos
- **Não explicada, em `/painel`, 390 e 1280: 1.** O aviso da troca fica acima de "Você entrou como", e o do "Sair", abaixo. Não achei o motivo no
  design, na seção do `dev-frontend` nem nos comentários que li
- **Para quem aprova ver:** "A senha foi trocada" sai com o "!" e a cor dos erros (o `dev-frontend` diz que reusou a linha de erro) · "Criar uma
  senha nova" não tem "Voltar para a entrada" (o D8 só o lista no pedido)
- **Não comparado ou sem print:** limite, sem acesso, senha longa, "Enviando" e "Trocando"; o aviso "Você saiu neste aparelho" na entrada; as
  telas de falha do envio (`error.tsx`). Nos estados de erro de campo, tirei o foco antes da captura: na tela real ele vai para o campo
- **Barreira:** recusou uma consulta fora da lista de leitura, que conferiria a cópia do `7122eec` (ela se apoia na lista do `git diff 7122eec`),
  e duas gravações desta seção pelo terminal, por causa do texto dela. Quem a gravou, com o texto dele, foi o líder técnico
- **Pendente:** a aprovação dos prints: do gestor e, no campo de senha, do Gabriel

**Resposta do líder técnico à não explicada:** cada aviso fica junto do que o causou. O da troca chega com a página, e abre o quadro; o do
"Sair" responde ao botão, e fica logo acima dele, como os outros avisos de envio. O gestor confere no print `painel-avisos`.

## qa-acessibilidade

**4.1 e 4.2, a recuperação com contas de verdade e as três da Q11.**

- **Casos:** a suíte do painel passou de 48 para 89 testes. Banco local: 89 passaram. Projeto de teste: 88 passaram e 1 foi pulado, com nome
  na saída ("SÓ NO BANCO LOCAL": o link de 61 e de 59 minutos). O e-mail capturado também só existe no local, e a saída do outro o diz
- **Medidas**, iguais nos dois bancos, em 360, 390, 430, 480, 768, 1024 e 1280, em 320 e em 640 × 450 (zoom de 200%), e no WebKit em 390:
  4 telas, 196 estados medidos · axe 0 violações, em 4598 regras conferidas · rolagem 0 · 644 alvos, 0 abaixo de 44 px · 187 campos, 0
  abaixo de 16 px · 261 focos, 0 sem contorno. Só pelo teclado: entrar, pedir, trocar e sair
- **Q11, tempo** (mediana com conta / sem conta · menor resposta, em ms):

| | Entrada | Pedido do link |
| --- | --- | --- |
| Banco local, 20 de cada | 1026,5 / 1026,9 · 1010,8 | 1027,5 / 1027,7 · 1009,9 |
| Projeto de teste, 10 de cada | 1047,0 / 1048,5 · 1028,3 | 1034,0 / 1032,5 · 1018,0 |
| Código do `7122eec`, local | 128,2 / 52,4 · 37,8 (**vermelho**) | não existia |
| Piso tirado, local | 176,4 / 72,8 · 54,3 (**vermelho**) | 88,0 / 88,0 · 63,3 (**vermelho**) |

- **Q11, contagem com 30.000 linhas recentes:** 20 chamadas com a chave pública, 0 aceitas, a vítima com 5 linhas antes e depois. No
  `7122eec`, com a função da `0019` de volta só no banco local: 10 aceitas, a vítima de 5 para 0, e a sexta tentativa dela entrou
- **Q11, pessoa trancada:** 30 erros e 3 pedidos gastos, entrou pelo link, e a entrada continuou fechada. No `7122eec`: a tela do pedido dá 404
- **RP-12, vistos vermelhos e desfeitos**, um por vez, em cópias do site em `out/`, com o sha256 igual antes, depois e no repositório: link
  aceito na segunda vez (2 falhas); abrir gastando o código (1); outro aparelho ainda dentro (1); código a outro site pelo `Referer` (1);
  código no registro do servidor (1). O vencido aceito (1) foi plantado na validade do link, na cópia do `config.toml`. "Sair" calado, no
  código do `7122eec`: sem internet (2) e com o serviço fora (2)
- **O que se descobriu:** ao mudar a senha, o próprio serviço de contas encerra os outros aparelhos. Sem o encerramento do site, o teste do
  caminho inteiro continua verde; quem fica vermelho é o da senha nova igual à antiga, acrescentado por isso
- **Defeitos no código:** nenhum
- **Comandos:** `test:painel:local` 0, 89 testes, contas e provas 0 e 0 · `test:painel` 0, 88 e 1 pulado, contas e provas 0 e 0 ·
  `verificar:tipos`, `lint` e `formatar:check` 0 · rastros e prints gravados 0
- **Tempo:** só os testes, no local, de 54,5 s para 1,3 min; o comando inteiro, de 2min11s para 2min12s. No projeto de teste, 3min43s, contra
  2min38s no relatório da `entrar-no-painel`. No CI, com 4 testes ao mesmo tempo, não medido
- **Arquivos:** `tests/painel/`, `playwright.painel.config.ts` (um servidor a mais, `que-cai`, e o grupo `painel-sozinho`, que roda por último) e
  `scripts/testar-painel.mjs` (oculta o que vier depois de `codigo=`). O `tempos.painel.ts` virou `tempos-e-contagem.sozinho.painel.ts`
- **Incompleto:** a máscara do código na saída não foi vista agindo, porque nenhuma falha o trouxe. Uma medida do tempo da entrada deu
  vermelho, 123,6 ms entre as medianas de 10 pedidos, com a máquina a 96% por outro trabalho; não se repetiu com 20
  pedidos e a máquina mais livre, e não se separou qual dos dois resolveu. No projeto de teste, o envio do link é recusado (2 vezes 400, 10 vezes 429, no registro), e a cota de e-mails da hora fica gasta depois da suíte

**4.3.** A regra A, a AS-11, o campo de senha e o prazo do WebKit.

- **Regra A**, painel desligado, 4 servidores: 35 endereços (20 novos: as duas páginas, com e sem `codigo`, codificadas, `.html`, `.rsc`,
  `.segments` e abaixo delas) em 2 formas, HTML e RSC · 280 respostas iguais às de um endereço que não existe, 56 com o status fixado (404 ou
  307 para `/`), 0 diferentes · 4 ações, contadas no build, em 6 endereços e 2 formas, com e sem JavaScript: 192 chamadas, 0 com efeito, 0
  pedidos ao serviço de contas · mapa do site, `robots.txt` e as páginas públicas, com menu e rodapé: 64 respostas, 0 citam `/painel`
- **Q9 (a):** 280 respostas comparadas, 124 com o caminho reservado, e só os dois cabeçalhos diferem: `x-middleware-rewrite` e, na RSC,
  `x-nextjs-rewritten-path`. O destino é sempre `/_sem-pagina`, o mesmo de `/noticias` desligada
- **AS-11:** 188 arquivos, 4 ações, 1 rota, 4 páginas do painel, 7 exceções, 0 problemas. O `dev-dados` já a tinha com 7: não mudei o arquivo
- **Campo de senha**, na vitrine, no Chromium, em 360, 390, 430, 480, 768, 1024 e 1280, em 320 e em 640 × 450 (zoom de 200%):
  - 36 caixas: a mesma largura da de e-mail na mesma coluna, um botão só, olho de 44 × 44 px dentro, texto a 5 px dele, fonte de 16 px ou mais;
    72 capturas, com o olho igual, ponto a ponto, com a caixa vazia e com 80 letras
  - 144 trocas com mouse, toque, Space e Enter: digitado, cursor e seleção ficam; foco na caixa com mouse e toque, e no botão com teclado; o
    nome muda; 0 com `aria-pressed`. Em 72, a letra digitada depois entrou no lugar certo. Sem JavaScript: 4 caixas, 0 olhos
  - vitrine inteira, senha escondida e à mostra, 18 estados: axe 0, em 432 regras conferidas · rolagem 0 · 828 alvos, 0 abaixo de 44 px · 36 focos, 0
    sem contorno
- **Prazo:** `navegadores.spec.ts:203` com 60 s, uma linha a mais, nenhuma conferência mudada. Levou 21,3 s em 390 e 13,4 s em 1280
- **RP-12, vistos vermelhos e desfeitos**, numa cópia fora do repositório, sem `.env`, com o sha256 igual antes e depois e `src/` igual ao do
  repositório: `pedirLink` e `trocarSenha` postas em página pública, com a guarda tirada (12 com efeito, 24 pedidos; com a guarda, 0 e 0);
  ação que o teste não conhece (1 falha); as duas ações e as duas páginas novas sem `exigirPainelNoAr` (a AS-11 nomeia as 4); texto 29 px por
  baixo do olho (7 falhas); cursor que vai a 0 (7); foco tirado pelo mouse (7)
- **O que se descobriu:**
  - tirar só a guarda deixa a regra A **verde**, como na `entrar-no-painel`: o Next só acha a ação na página que a usa, e o proxy barra essa
    página. Quem cobra a guarda em cada ação é a AS-11. Está escrito no teste
  - no Chromium, quem salva o cursor é a medida da caixa (`getBoundingClientRect`). Tirar só o `setSelectionRange` não muda nada e fica verde
  - na vitrine como ela é, a caixa de senha tem 236 px e a de e-mail, 202: a amostra se ajusta ao conteúdo, e o espaço do olho conta. O teste
    põe as duas na mesma coluna. Não é defeito das telas do painel
- **Defeitos no código:** nenhum
- **Comandos:** `npx playwright test --trace off --workers=6` 0, 961 passaram e 28 pulados · `npm test -- --maxWorkers=6` 0, 4232 passaram ·
  `npm run verificar` 0 · `retrato-da-r1` sem diferença contra o `7122eec`. São 28 casos novos, 4 por largura; os pulados e as
  partes do CI não mudam. A primeira execução do Playwright deu 1, sem rodar teste: a compilação leu a cópia antiga do site em `out/qa-antes`
- **Arquivos:** `tests/e2e/campo-de-senha.spec.ts`, novo; `painel-desligado.spec.ts` e `navegadores.spec.ts`
- **Sem cobertura:** o campo de senha no WebKit, neste arquivo; o contraste do contorno de foco, que aqui só se viu desenhado; o tempo no CI;
  leitor de tela e aparelho de verdade

**Correções depois da rodada 1 do revisor** (26/12/2026; só `tests/painel/`)

- **A1:** no projeto de teste, nenhum link se pede para e-mail com conta que passe da contagem. Eram dois testes, o do tempo e o da resposta
  única. O que não manda e-mail (sem conta, no limite, campo errado) continua nos dois bancos. Ao terminar, cada teste conta os pedidos feitos
  para as contas dele e, na hospedagem, fica vermelho com 1. `ultima-conferencia.sozinho.painel.ts` soma tudo no fim
  - o sinal é a linha que a contagem guarda, sem as que o teste plantou. A data do serviço de contas (`recovery_sent_at`) não serve: o link
    gerado pela administração também a escreve
- **A3:** o Docker roda por `rodar-docker.mjs`, com o ambiente da lista. Medido com valores de mentira: herdado, 109 nomes, 2 da chave ou do sal;
  pela lista, 19 e 0
- **A9:** a falha diz "O ENVIO DO E-MAIL NÃO FOI PROVADO", também com a captura fora ou com o e-mail sem link. Só o primeiro caso foi visto
- **A11:** dez letras sorteadas de `a` a `z`. Em 200.000 sorteios, a forma antiga falhou em 66, e a nova, em 0
- **Casos:** 92, eram 89. Banco local: 92 passaram. Projeto de teste: 89 passaram e 3 pulados, todos com "SÓ NO BANCO LOCAL" no nome: o link de 61 e
  de 59 minutos; o pedido com conta, que responde como os outros dois; o tempo do pedido com o e-mail mandado
- **Pedidos de link para e-mail com conta:** projeto de teste, 0, em 59 contas conferidas de 59 criadas · banco local, 24, em 82 de 82. No registro do
  projeto de teste, nenhum 400 nem 429; antes, 2 e 10. Isto substitui a última frase do "Incompleto" da 4.1 e 4.2
- **Tempo do pedido** (medianas, em ms): local, no limite 1026,2 e sem conta 1027,3; com conta 1027,4 e sem conta 1027,5 · projeto de teste, no limite
  1022,5 e sem conta 1022,0. Limiares iguais
- **RP-12**, no banco local, numa cópia fora do repositório e sem `.env`, um por vez, com o sha256 igual antes e depois:
  - regra da hospedagem ligada em cada teste: 3 falhas, os três que pedem com conta
  - a mesma regra ligada só na conferência do fim: 1 falha, 24 pedidos em vez de 0
  - e-mail mandado a outro endereço: 3 falhas, com a frase do A9
- **Comandos:** `test:painel:local` 0 · `test:painel` 0 · `verificar:tipos`, `lint` e `formatar:check` 0. Contas e provas nos dois bancos: 0 antes e
  0 depois. Rastros e prints: 0
- **Achado novo, não corrigido:** `navegadores.painel.ts:36`, WebKit em 390, `/painel`: o axe acusou página sem título (`document-title`) em 1 de 6
  execuções. Suspeita, não provada: a medida chega antes do título
- **Colisão com outro agente:** às 05:20 os dois subiram o banco local juntos, e nenhuma das duas execuções valeu. A dele, `seis`, foi refeita por ele às
  05:30. Sete tentativas minhas na cópia também não rodaram, por arquivo que faltava nela, planta que não compilava ou script meu em dobro, e não contam como vermelho
- **Incompleto:** se um teste de antes falha, a conferência do fim não roda, e fica só a de cada teste. A regra ligada na hospedagem não foi vista
  vermelha lá, de propósito. Tempo no CI, não medido

## revisor

**Rodada 1, 26/12/2026, sobre o `ab1dda2`: APROVADO COM RESSALVA.** Nenhum defeito no código do site nem nas migrações; A1 e A2 impediam o Portão 2
local. Leu os quatro diffs (143 arquivos), as 4 specs (15 requisitos), as decisões e 4 dos 12 prints. Não executou nada.

| Achado | O que era | O que foi feito |
| --- | --- | --- |
| A1 · média | A spec diz que, no projeto de teste, nenhum e-mail é pedido para fora, e a suíte pedia | `qa-acessibilidade`: ali, nenhum pedido para e-mail com conta, com conferência no fim |
| A2 · média | O roteiro esperava `teste` e `producao`; o comando mostra `TESTE` e `PRODUCAO` | Roteiro corrigido |
| A3 · baixa | O Docker chamado pela suíte herdava o ambiente, com a chave do banco local | Ambiente por lista; inventário da §5 atualizado |
| A4 · baixa | Os limites que sobram não estavam na `aceite-da-r3` | PLANO, linha da `aceite-da-r3` |
| A5 · baixa | A troca do sal não dizia que precisa da chave, nem o que fazer com "Já existe um registro" | Roteiro corrigido |
| A6 · baixa | README: e-mail do projeto de teste, e uma concordância | Corrigidos |
| A7 · baixa | `SEGURANCA.md` §3: o piso vale só para a recusa | Corrigido |
| A8 · baixa | O aviso da chegada ficava ao lado do erro novo | `dev-frontend`: sai com a primeira resposta. Em `/painel`, recarregar ainda repete o aviso, de propósito |
| A9 · baixa | A falha não dizia que o envio não foi provado | Agora diz |
| A10 · baixa | `REFERENCIA-VISUAL.md` §7 sem as telas novas | Linha acrescentada |
| A11 · informativa | Um teste falhava por acaso, cerca de 1 em 2.000 | Corrigido |

**Rodada 2, 26/12/2026, sobre o `7bcaf5e`: APROVADO, nenhum achado.** Leu os 148 arquivos do diff, os critérios, as specs e os dois roteiros, comando a
comando. Não abriu os prints e não executou nada; as 6.1, 6.2, 7.1 e 7.2 estavam abertas.

**Rodada 3, 26/12/2026, sobre o `47af9d9` (Q6 (a)): APROVADO COM RESSALVA.** Nenhum achado impede o Portão 2 local, e nenhum muda código, teste ou
migração. Leu os 152 arquivos do diff, os critérios, as specs e os dois roteiros, comando a comando. Abriu 4 dos 12 prints. Não executou nada.

| Achado | O que era | O que foi feito |
| --- | --- | --- |
| R1 · baixa · texto | A spec vigente diz "13 tabelas" em dois requisitos, e a `0020` cria a 14ª | Os dois entram no delta como MODIFIED, só com a conta trocada; `proposal.md`, de 2 para 4 modificados |
| R2 · baixa · texto | "Três comandos" que falam com produção, e são quatro | `SEGURANCA.md`, nos dois lugares. A frase do Gabriel não foi tocada |
| R3 · baixa · texto | O roteiro não dizia a frase do primeiro comando nem o que fazer se falhar | Corrigido |
| R4 · baixa · texto | "Código 0" não aparece na tela de quem roda | A frase que aparece |
| R5 · baixa · texto | Os 10 dígitos do projeto de teste e a prévia nova faltavam na 7.1 | `tasks.md` e PLANO |

## guardiao-appsec

**Passagem 1, 26/12/2026, sobre o `ab1dda2`, checklist inteiro: APROVADO COM RESSALVAS** · bloqueante 0 · alta 1 (provável) · média 0 · baixa 2 ·
informativa 3. Escreveu que, confirmado o G1, o veredito passaria a BLOQUEADO. **O G1 foi confirmado** no código-fonte do serviço de contas e por
teste, e corrigido antes de qualquer envio à `main`. Nada disso é explorável hoje: o painel está desligado.

| Achado | O que era | O que foi feito |
| --- | --- | --- |
| G1 · AS-12 · alta | O link é calculado do e-mail e de um código de números, que de fábrica tem 6 dígitos | 10 dígitos no `config.toml`, cobrados pela barreira e pelo teste do banco; nos dois roteiros para a hospedagem. O projeto de teste está com 8 até o Gabriel mudar |
| G2 · AS-12 · baixa | Dois e-mails conhecidos esgotam os 100 e-mails do dia | **Aberto.** Limite declarado na §3; resolver, ou o Gabriel aceitar por escrito, antes da primeira conta (`aceite-da-r3`) |
| G3 · AS-01 · baixa | O histórico da área de transferência guarda o sal e a chave do Resend | Os dois roteiros mandam desligar antes de copiar |
| G4 · AS-01 · informativa | A chave de produção ficava no ambiente de um comando que não a usa | O roteiro a põe só nos comandos que a usam |
| G5 · AS-12 · informativa | Falar direto com o serviço de contas revela quem tem conta | Medido e **confirmado** (429 só para quem tem conta); limite declarado na §3 |
| G6 · AS-12 · informativa | A senha pode mudar e a tela dizer que não | Limite declarado na §3 |

**Os quatro da `entrar-no-painel`:** A1 resolvido; A2 resolvido no código, e em produção vale depois das migrações e do registro da prova; A4 mitigado (Q2
(a)), não eliminado; A7 resolvido.

**Pedidos de comando:** P1, P2 e P3 (busca de chave, de link e do link da Vercel neste relatório): saída vazia. P4, `npm audit --audit-level=high`:
41 avisos, 23 altos e 3 críticos, os mesmos da LB-27. P5, `npm audit --omit=dev`: só `source-map-js`, 1 alto, como na LB-27.

**Riscos aceitos pelo Gabriel:** nenhum.

**Passagem 2, 26/12/2026, sobre o `7bcaf5e`, checklist inteiro: APROVADO COM RESSALVAS** · bloqueante 0 · alta 0 · média 1 · baixa 4 · informativa 2.
As sete exceções da AS-11 foram conferidas uma a uma, sem achado.

| Achado | O que era | O que foi feito |
| --- | --- | --- |
| A1 · AS-13 · média | A cota de e-mails estava subestimada na §3: direto no serviço, basta um e-mail conhecido | §3 e PLANO corrigidos. **O risco segue aberto**, do Gabriel, antes da primeira conta |
| A2 · AS-12 · baixa | Faltava dizer que o pedido de outra pessoa cancela o link | Medido e confirmado; §3 e README. **Aberto**, junto com o A1 |
| A3 · AS-12 · baixa | Sair ou trocar a senha não corta, por até 1 hora, quem fala direto com o banco | Medido e confirmado: leu e gravou depois do encerramento. **Resolvido** pela migração `0022` (Q5 (a)) |
| A4 · AS-12 · baixa | Pode haver forma mais direta de descobrir quem tem conta | Medido: o `/otp` responde 200 e 422 já na primeira chamada; §3 |
| A5 · AS-01 · baixa | O roteiro mandava copiar um token antes de conferir a área de transferência | A conferência vem antes de tudo, nas duas mensagens |
| A6 · AS-06 · informativa | O código do link também fica no histórico e no `Referer` interno | §3 |
| A7 · AS-12 · informativa | Citação da AS-05 no lugar da AS-12 | Corrigida em `piso.ts` e na §3 |

**Pedidos de comando:** P1, `git log --all --oneline -S 'sb_secret_'`: 38 commits na lista, sem abrir um por um; a busca de segredo de antes do commit leu os
commits desta branch, com 0 achados. P2 e P3 (o relatório e os 12 prints, numa busca só): código 1, saída vazia. P4 e P5: valem os da passagem
1, porque nem o `package.json` nem o lockfile mudaram.

**Riscos aceitos pelo Gabriel:** nenhum. **As correções da passagem 2 ainda não passaram por revisão:** é a terceira rodada, que o gestor precisa autorizar.

**Passagem 3, 26/12/2026, sobre o `47af9d9`, checklist inteiro (Q6 (a)): APROVADO COM RESSALVAS** · bloqueante 0 · alta 0 · média 0 · baixa 4 ·
informativa 7. Os 11 se resolvem com texto, e nenhum pede migração. As sete exceções da AS-11 foram conferidas uma a uma, sem achado. Abriu os 12
prints. Declarou ter lido, sem querer, um trecho deste relatório que não é o das passagens anteriores.

| Achado | O que era | O que foi feito |
| --- | --- | --- |
| 1 · AS-12 · baixa | Direto no serviço, se manda à pessoa o e-mail "Magic Link", e _Redirect URLs_ não estava em lugar nenhum | Confirmado na documentação; §3, `roteiro-do-resend.md` e a lista de antes da primeira conta |
| 2 · AS-12 · baixa | Com o serviço fora na hora de sair, o prazo de 1 hora só vale para o token sozinho, e não para o cookie inteiro | §3 |
| 3 · AS-12 · baixa | Os limites por endereço valem para a rede inteira | §3 e a linha da `aceite-da-r3` no PLANO |
| 4 · AS-12 · baixa | "Sair" com a sessão já sem valor não avisa que os outros aparelhos continuam | §3 e README. **Avisar na tela mudaria código e spec: fica dito ao gestor** |
| 5 · informativa | A chance de adivinhar o link se acumula com o tempo | §3 |
| 6 · informativa | O tempo do pedido na Vercel não foi medido | §3 e tarefa 7.1, na prévia |
| 7 · informativa | O que um acesso copiado faz direto no serviço de contas | §3 e a lista de antes da primeira conta |
| 8 · informativa | São três os casos em que o cookie some e a sessão fica | §3 |
| 9 · informativa | README sem a ressalva do "Sair" | README |
| 10 · AS-01 · informativa | Prints com aprovação pendente na §7 | Nada a corrigir: a aprovação é do Gabriel |
| 11 · informativa | A biblioteca dá por encerrada a sessão que o serviço não reconhece | §3 |

**Pedidos de comando:** P1, `npm audit --audit-level=high`: código 1, 41 avisos, 23 altos e 3 críticos, os da LB-27. P2, `--omit=dev`: só
`source-map-js`, 1 alto. P3 (`sb_secret_` neste relatório): uma linha, só o prefixo. P4 (`eyJ`) e P6 (link da Vercel): código 1, saída vazia. P5
(`codigo=`): uma linha, só o nome do parâmetro. P7: 152 arquivos, os da lista.

**Riscos aceitos pelo Gabriel:** nenhum. **Sem 4ª rodada** (Q6 (a)): as correções de texto da rodada e da passagem 3 não foram revistas por eles.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** `especificador` · nenhum

**Portão 1, 26/12/2026.** Conferido pelo líder técnico depois do `especificador`: os incompletos dele foram resolvidos. A validação e a
formatação rodaram. As cotas do serviço de contas, o intervalo entre e-mails, o envio padrão e a edição do modelo foram lidos na
documentação do Supabase, e o design traz os links. Dois textos mudaram por isso: o motivo da Q4 e "por que há um link", no D3.

**Conferência depois de cada passagem, 26/12/2026** (status, índice, HEAD, commits alcançáveis, remoto, conjunto 21128245 e ambiente):

- `dev-dados` 2.1 e `dev-frontend` 3.1: HEAD e remoto `ae1293d`; índice vazio; ambiente 0. Fora da pasta do agente, só o que o D11 e a tarefa pedem
- `dev-dados` 2.2 e 2.3 e `dev-frontend` 3.2: HEAD e remoto `7c51644`, 231 commits; índice vazio; ambiente 0
- `qa-acessibilidade` 4.1, 4.2 e 4.3 e `guardiao-visual` 4.4: HEAD e remoto `fae83e4`, 232 commits; índice vazio; ambiente 0; `src/` e `supabase/` sem mudança
- Em todas: `main` remota `03a0b61`; sem PR; conjunto ativo, 0 dispensas, 4 regras, `updated_at` 2026-08-21, igual

**Melhoria do `dev-frontend` não feita:** depois de "sem acesso", o formulário continua na tela com o link já gasto. Quem tentar de novo lê que o link não
vale mais. Não é defeito, e fica dita ao gestor.

**Conferência depois da rodada 1 e das correções, 26/12/2026:** `revisor` e `guardiao-appsec` não mudaram nenhum arquivo. `dev-dados`, `dev-frontend` e
`qa-acessibilidade`, ao mesmo tempo, só nos arquivos pedidos a cada um. HEAD `ab1dda2`, 233 commits antes das correções, índice vazio.

**Teste que oscilou:** no WebKit, a conferência de acessibilidade acusou uma página sem título em 1 de 6 execuções. A medida agora espera o título
chegar; se ele não vier, continua vermelha.

**Conferência depois da rodada 2, 26/12/2026:** HEAD e remoto `7bcaf5e`, 234 commits, índice vazio e nenhum arquivo mudado pelos dois. `main` remota
`03a0b61`; sem PR; conjunto ativo, 0 dispensas, 4 regras, igual.

**Suítes no `7bcaf5e` (6.1), todas com código 0:** `verificar`; `npm test` 4236; `playwright` 961 passaram e 28 pulados; `test:painel:local` 92;
`test:painel` 89 e 3 pulados com nome; `test:banco:local` e `test:banco` 640; `banco:rls` 469 fatos; `openspec validate --all --strict` 21 de 21;
`test:desempenho` 100, 100 e 100 nas páginas publicadas. Depois dele só mudaram documentos e um comentário de `piso.ts`.

**Conferência depois da `0022`, 26/12/2026:** HEAD `313542b`, 235 commits, índice vazio, remoto igual, ambiente 0. O `dev-dados` mudou só os arquivos pedidos
e a contagem de migrações em `tests/barreiras/producao-sem-exemplo.test.mjs`, que está na pasta dele.

**Correção do líder técnico:** o teste novo chamava o Docker com o ambiente inteiro, com a chave do banco local, como no A3 da rodada 1. Agora usa o
`tests/painel/rodar-docker.mjs`, com ambiente por lista, e o inventário da §5 acompanha.

**Suítes com a `0022`, todas com código 0:** `test:banco:local` 684, de novo depois dessa correção; `test:banco` 683 e 1 pulado, que só roda no banco local;
`banco:rls` 469 fatos; `test:painel:local` 92; `test:painel` 89 e 3 pulados com nome.

**Conferência depois da rodada 3, 26/12/2026:** HEAD e remoto `47af9d9`, 236 commits, índice vazio, ambiente 0 e nenhum arquivo mudado pelos dois.
`main` remota `03a0b61`; sem PR; conjunto ativo, 0 dispensas, 4 regras, `updated_at` 2026-08-21, igual.

**Suítes no `47af9d9` (6.1):** `verificar` 0; `npm test` 4238; `playwright` 961 passaram e 28 pulados; `openspec validate --all --strict` 21 de 21;
`test:desempenho` 0, com 100 de desempenho, 100 de acessibilidade e 100 de SEO nas páginas publicadas. As de banco e de painel são as da `0022`, acima: o código não mudou depois delas, fora o Docker do teste.
**A primeira execução do `playwright` ficou vermelha:** 3 falhas no WebKit e 50 que não rodaram, porque o processo do teste caiu (código do
Windows `0xC0000409`) e fechou o navegador, com os dois agentes lendo ao mesmo tempo. Nenhuma conferência reprovou. Repetida inteira, passou.

**Archive, 26/12/2026:** 8 requisitos novos e 10 modificados nas quatro specs, e o propósito da `entrada-no-painel` atualizado. As tarefas 7.1 e 7.2 ficam
abertas: são o fechamento do grupo, depois do Portão 2 local.

**Depois do archive:** a validação da spec inteira recusou o requisito "O papel da diretoria só vem de administrador", que passou de 500 caracteres com a
frase da sessão encerrada. O texto foi encurtado na spec e no delta, sem tirar regra: o prazo do banimento e os outros casos já estão nos cenários.

## Fechamento do grupo

**Portão 2 local** (gestor, 26/12/2026 17:35, pela ponte, literal): "**Portão 2 local aprovado pelo gestor no sha
`f4dd16493a524038f1ae1671963452cc65c07ea6`.**"

- "**Q7 (a).** "Sair" sem aviso quando a sessão do aparelho já não vale fica como limite declarado, na §3, no README e na lista da `aceite-da-r3`."
- "**Desvios aceitos:** os textos da 3ª rodada sem nova revisão (Q6 (a)); as três mudanças de spec ("13 tabelas" para 14 e o requisito do papel
  encurtado); a 7.1 com os 10 dígitos e a medida do tempo do pedido na prévia; os dois passos novos do `roteiro-do-resend.md`, com o texto
  provisório do modelo "Magic Link"."
- "**Os três acabamentos não feitos** (o formulário da troca na tela depois de "sem acesso", o aviso que se repete ao recarregar `/painel`, e "Criar
  uma senha nova" sem "Voltar para a entrada") vão para a `painel-em-subdominio`, que mexe nessas telas."

**Os prints e a LB-27.** Pergunta do gestor, 26/12/2026 17:30: "Você aprova os 12 prints e aceita os avisos das dependências até a change de atualização?" Antes dela, o gestor disse: "A verificação de pacotes aponta 41 avisos, 3
deles críticos. Você tinha aceitado 34, sem nenhum crítico. Os três críticos estão em ferramentas que só rodam no desenvolvimento [...] Recomendo
aceitar até lá." Resposta do Gabriel, 26/12/2026 17:31, trazida pelo gestor na ponte, literal: "aprovo". Registrada nas §6 e §7 do `SEGURANCA.md`.

**O painel num subdomínio.** Pergunta do gestor, 26/12/2026 16:58: "Quer que eu coloque no plano uma change com o subdomínio `painel.liacup.com.br` e
a verificação em duas etapas, antes de o painel ir ao ar?" Resposta do Gabriel, 26/12/2026 17:05, literal: "Acho que o subdominio faz sentido, mas pela
separaçao de responsabilidades e por nao ser muito custoso de tempo e dificuldade, mas a verificaçao de 2 etapas nao precisa, só se a liga no futuro
pedir".

**Falha do líder técnico:** o gestor pôs essa decisão na ponte às 17:10, pedindo a linha no PLANO e o endereço "a definir" no roteiro do Resend ainda nesta
change. A ponte não foi relida antes da entrega das 17:20, e os dois ficaram de fora do `f4dd164`. Entram agora, antes do PR do grupo.

**Sem conta dos agentes** (gestor, acréscimo das 18:05 de 26/12/2026, pela ponte). Pergunta do gestor, 18:03: "Você prefere (a) criar a conta dos agentes ou (b) seguir com o seu token e aceitar o risco?" (na (b): "Eu desfaço a exigência de aprovação na `main`, porque com ela o merge travaria [...] Fica registrado que você aceita o risco de o Claude Code juntar código sem o seu clique.") Resposta do Gabriel, 26/12/2026
18:03, literal: "mantem assim, nao quero que seja de outra forma. mantem como se eu tivesse fazer o codigo".

- "**A Q9 (a) da `seguranca-do-painel` (e a Q3 (a) do Gabriel) fica desfeita por ele: não haverá conta dos agentes.**"
- "**A regra da `main` voltou às 18:05, pelo gestor:** 0 aprovações, sem dono do código, sem último envio." Lida pelo líder técnico depois: ativa, 0
  dispensas, 4 regras, 0 aprovações, `Verificacoes` estrito, `updated_at` 2026-12-26T18:05:31.
- "**Mínimo retrabalho, ainda neste grupo e antes do PR:** tire o `.github/CODEOWNERS`, para nada sugerir uma proteção que não existe." Feito, com os
  documentos e os dois roteiros, menos o passo 5 de "Como publicar", no README, que escapou e o `revisor` achou (abaixo). Fora da lista do gestor, também o `SEGURANCA.md` §5 e a spec `equipe-de-agentes`, que exigia essa aprovação.

**Primeira mensagem do roteiro, resposta do Gabriel** (26/12/2026 18:23, literal): "as variáveis das prévias estão na Vercel, o código do Supabase de teste
tem 10 dígitos, e em produção não mudei nada". Saída do registro: "registrado: previas. O banco guardou só o resumo da prova.", "ambientes registrados: 1",
"=== EXECUTADA — registrar, TESTE ===".

**O PR único: [PR 45](https://github.com/Liga-Academica-Liacup/portal-liacup/pull/45),** aberto em 26/12/2026 no sha `d0a78ca`, base `main`.

**O CI, primeira execução (52011540467), vermelha por um job:** "Desempenho" caiu no passo "Prints das paginas", com "Navegadores conferidos: 2. Falta
nesta maquina: WebKit." O job, criado na divisão do CI da `entrar-no-painel`, instala só o Chromium, e o `prints:site` começa pela conferência que
pede os dois. Só apareceu agora porque o CI só roda no PR. Corrigido com a instalação dos dois; nenhuma verificação mudou. O desempenho não chegou a
ser medido nessa execução. Os outros jobs passaram: Conferencias 2min36s, Banco e painel 6min46s, larguras A 6min39s, larguras B 6min38s, em série 7min27s.
A soma das partes de ponta a ponta é 961 passaram e 28 pulados, igual à suíte inteira na máquina.

**As provas na prévia do `d0a78ca`** (deployment 8869569910, status `success` de `vercel[bot]`, `portal-liacup-94eptb9lm-liacup1.vercel.app`):

- **P23** em `/`, `/noticias`, `/eventos`, `/processo-seletivo`, `/painel/entrar`, `/painel/recuperar-senha` e `/painel/nova-senha` (200) e em `/painel` sem
  sessão (307 para `/painel/entrar`): `Content-Security-Policy` com nonce e sem `unsafe-inline`, `Strict-Transport-Security: max-age=63072000`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex` e `Cache-Control: private, no-cache, no-store`.
  **Nenhuma traz `Access-Control-Allow-Origin`** (LB-34) nem `Set-Cookie`.
- **O projeto de teste:** uma conta de editor, criada só nele, entrou no painel da prévia. A prévia aponta para o projeto de teste.
- **LB-22:** recusada.
- **O endereço forjado:** seis tentativas com o mesmo e-mail inventado, cada uma com outro endereço em `x-vercel-forwarded-for`, `x-forwarded-for` e
  `x-real-ip`: cinco recusadas pela senha e a sexta pelo limite. Um segundo e-mail, logo depois, ainda foi conferido. **O que a prova não separa:** a
  hospedagem trocar o endereço forjado pelo de verdade, e ela não mandar nenhum. Nos dois casos, quem inventa o endereço não escapa do limite.
- **O tempo do pedido do link,** da resposta inteira: sem conta 1352, 1470, 1326, 1350, 3944 e 1330 ms (mediana 1351); com conta, já no limite,
  1329, 1330 e 1328 ms (mediana 1329). **Não medido:** o pedido com conta que manda o e-mail, porque a spec proíbe pedir e-mail para fora no projeto de teste.
- As duas contas criadas foram apagadas. As tentativas ficam na contagem até a limpeza de 24 horas: sem o sal das prévias, não dá para achar as linhas.
- **Forma fora da lista da §5:** as provas que preenchem formulário passaram pela proteção da prévia com o segredo da Vercel, lido pelo mesmo `sed` e
  entregue pela entrada padrão a um roteiro fora do repositório, que só o manda a esse host e não o imprime.

**A prova da Q9 (a) da `seguranca-do-painel`** ("nenhuma aprovação da conta dos agentes basta") perdeu o objeto: não há conta dos agentes.

**Q8 (a), gestor, 26/12/2026 18:58:** o `revisor` e o `guardiao-appsec` rodaram no diff do `f4dd164` ao `ad54074`, uma 4ª rodada autorizada como exceção. O Portão 2 do
grupo ficou aprovado no `ad54074`, com a condição de nenhum dos dois pedir mudança.

- **`revisor`, rodada 4: PEDE CORREÇÃO**, uma: o README ainda dizia que o Gabriel aprova no GitHub. O `ci.yml` está certo, e nenhum outro job tem o problema.
- **`guardiao-appsec`, passagem 4: APROVADO COM RESSALVAS** · bloqueante 0 · alta 0 · média 0 · baixa 3 · informativa 6, todas sem mudança antes do merge. As buscas que
  ele pediu, do valor do segredo da Vercel em `b32f5a3`, `d0a78ca`, `ad54074`, na árvore e no índice: vazias, código 1.

**Q9 (a), gestor, 26/12/2026 19:24:** "Corrija agora o trecho do README [...] e as ressalvas A1 a A9 da sua tabela, num commit só de documentos." "**A aprovação do Portão 2
do grupo passa para o sha novo, sem 5ª rodada**, se: o diff contra o `ad54074` só tiver texto, nos arquivos da sua tabela, no README e nos que a busca acima achar; as três
conferências do commit derem 0; o CI ficar verde; e o P23 der o mesmo que no `ad54074`."

- **Corrigidos:** `README.md`, `docs/SEGURANCA.md`, `docs/PLANO-DE-DESENVOLVIMENTO.md`, `roteiro-do-resend.md` e este relatório, que dizia feito o que não estava.
- **A busca no repositório inteiro** não achou outra promessa em vigor. As menções que sobram dizem que a aprovação foi desfeita, ou estão nas pastas arquivadas da
  `seguranca-do-painel` e da `entrar-no-painel`, que são o registro do que se decidiu na época, e ficaram como estavam.

**O merge e as saídas de produção**, registrados em 26/12/2026 pela `atualizar-dependencias`, a partir da entrega final do grupo (ponte, 26/12/2026 22:02).
Só números; nenhum valor de segredo.

- **PR 45** juntado por `g-andradd` em 26/12/2026 21:48. `headRefOid` `3d6b3f2e18bba690246f27a668d77ea8866fb8b5`, igual ao sha aprovado; merge
  `49378acbc2d54c9bdf9d0156fea6a8c20e5e1936`. CI da `main` (52033767408): 10 jobs verdes.
- **Migrações em produção (Gabriel):** cinco, da `0018` à `0022`. `banco:rls:producao`: 469 fatos, 0 sobram, 0 faltam, 0 regras quebradas. `banco:tipos:check`:
  753 linhas idênticas.
- **Contagem em produção:** antes, tudo 0, com `prova_da_contagem` `NAO MEDIDO` (404), o esperado. Depois da prova do sal, 34 de 34, tudo 0, e `prova_da_contagem` 1.
- **O site:** `www.liacup.com.br` com 200 em `/`, "em construção"; as quatro rotas do painel, 307 para `/`; CSP em todas; sem `Access-Control-Allow-Origin` e
  sem cookie.
- **Token e sal:** Gabriel, 26/12/2026 21:50, literal: "sim, token apagado e sal criado". O gestor conferiu nos painéis às 22:56: o token do dia não existe
  mais, o sal aparece em _Production_, e `PAINEL_PUBLICADO` não existe lá.
- **Desvio, aceito pelo gestor (26/12/2026 22:58):** o merge veio 2 minutos antes da confirmação do Gabriel. "Para as próximas, a frase combinada, ou a
  confirmação dele, vem antes do merge."
- **Em aberto:** se o sal da Vercel é o mesmo da prova registrada (primeira prova em produção da `aceite-da-r3`), e a execução da agenda da Vercel.
