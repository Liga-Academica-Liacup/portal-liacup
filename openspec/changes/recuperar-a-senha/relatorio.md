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

## guardiao-visual

- **Comparado:** <n> páginas × <larguras> · lado a lado em `openspec/changes/<change>/prints/`
- **Diferenças:** <n> — <n> adaptação aprovada · <n> correção obrigatória · <n> melhoria a
  aprovar · <n> defeito
- **Cada diferença, uma linha:** <onde · o que mudou · caso>
- **Não comparado:** <qual página e por quê, ou "nada">

## qa-acessibilidade

- **Cobertura:** <páginas> × <larguras>
- **Medições:** axe <n> violações · rolagem horizontal <n> larguras com defeito · alvos <n>
  medidos / <n> abaixo de 44 px · foco <n> / <n> sem foco visível
- **Verificação nova demonstrada falhando:** <qual, ou "nenhuma verificação nova">
- **Defeitos:** <arquivo · largura · o que> · **sem cobertura:** <o que, ou "nada">

## revisor

- **Veredito:** <aprovado | aprovado com ressalva | reprovado>
- **Conferiu:** <n> arquivos · <n> critérios de aceite · <n> regras
- **Achados:** <arquivo · o que está errado · regra violada, ou "nenhum">
- **Não conseguiu conferir:** <o que, ou "nada">

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

- **Veredito:** <BLOQUEADO | APROVADO COM RESSALVAS | APROVADO> · bloqueante <n> · alta <n> ·
  média <n> · baixa <n> · informativa <n> · conferência <completa | curta (AS-01 e AS-09)>
- **Achados:** <código · severidade · confiança · arquivo:linha · cenário · critério, ou "nenhum">
- **Pedidos de comando:** <Pn · AS-xx · comando · saída literal, mascarada · código de saída; ou
  Pn · AS-xx · recusado · motivo; ou "nenhum">
- **Riscos aceitos pelo Gabriel:** <código · achado · aceite literal do Gabriel · motivo · prazo ·
  change que resolve · data, ou "nenhum">

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** `especificador` · nenhum

**Portão 1, 26/12/2026.** Conferido pelo líder técnico depois do `especificador`: os incompletos dele foram resolvidos. A validação e a
formatação rodaram. As cotas do serviço de contas, o intervalo entre e-mails, o envio padrão e a edição do modelo foram lidos na
documentação do Supabase, e o design traz os links. Dois textos mudaram por isso: o motivo da Q4 e "por que há um link", no D3.
