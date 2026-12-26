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

- **Arquivos:** `<caminhos>` · **tokens novos:** <nome e origem, ou "nenhum">
- **Comandos:** `verificar` <código> · `npm test` <n/n> · `playwright` <n/n>
- **Melhorias de UI ou UX propostas:** <o que e por quê, ou "nenhuma">
- **Incompleto:** <o que, ou "nada">

## dev-dados

- **Migrações:** `<números>` · **tabelas:** `<nomes>`
- **Acesso por linha:** `banco:rls` <código> · políticas: <n permissões, n recusas>
- **Tipos:** `banco:tipos:check` <código>
- **Incompleto:** <o que, ou "nada">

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
