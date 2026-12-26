# Tarefas · entrar-no-painel

14 tarefas, com a opção recomendada da Q1 à Q8, como o Portão 1 decidiu. Comandos em sintaxe de bash. Depois de
**cada** passagem de subagente, o líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para o visitante; nenhuma conta, dado pessoal ou escrita em produção, e nenhum painel externo, por agente;
nenhum valor de chave, senha de teste nem a credencial do protótipo em arquivo, print, saída ou conversa; nada plantado entra em commit; o
CI não é afrouxado. No máximo 2 rodadas por agente; a 3ª vai ao gestor antes de rodar.

## 1. Registro e documento

- [x] 1.1 **Líder técnico:** no `relatorio.md`, antes da primeira linha de código, literais e com a fonte: a aprovação do Portão 2 local da
      `seguranca-do-painel` no sha `282fa75`, com a Q15 (a), e as decisões da Q1 à Q8. Verificar: as duas partes no relatório, com a data;
      `git diff 282fa75 --stat -- src tests scripts supabase .github` sem saída nessa hora.
- [x] 1.2 **Líder técnico:** o documento do item 1 do briefing.
      - **Um PR por grupo** no `CLAUDE.md` (o ciclo e as regras de Git 2, 6 e 8), no `EQUIPE-DE-AGENTES.md` e no PLANO, que ganha a linha da
        `recuperar-a-senha` com as obrigações do fim deste arquivo.
      - **Q15 (a) na §6:** as duas condições antigas da chave de produção estão suspensas, e não retiradas; conta, dado pessoal ou página
        que lê o banco só entram em produção depois da resposta literal do Gabriel a uma pergunta que nomeie o fato; sem ela, volta a bloquear.
      - **As ressalvas** (`relatorio.md` da `seguranca-do-painel`): a prova do dono do código entre as condições da primeira conta; a saída
        do risco do token atribuída ao gestor; os passos de lançar a R1 e a R2 com os três fatos da pergunta, a separação dos guardados e a
        lista de dispensa; a LB-32 e a LB-33 voltando se o grupo não for incorporado; a agenda da Vercel no PLANO; os cuidados da `0018`;
        a data no lugar de "hoje" na LB-12; o que substitui a chave na entrega final; e a nota da Q13, corrigida no relatório daqui.

      Verificar: no relatório, uma tabela com cada ressalva (A1 a A6 do `revisor`; A1 a A4 e I1 a I3 do guardião) e o arquivo e a linha em
      que foi resolvida; `npm run formatar:check` com código 0; o sha256 novo do `CLAUDE.md` no `ambiente-decidido.txt`.

## 2. Servidor

- [x] 2.1 **`dev-dados`:** o interruptor do painel no `src/proxy.ts` e a guarda `exigirPainelNoAr` (D1, D3). **RP-12:** vistos vermelhos: o
      texto `TRUE` ligando; `/painel.rsc` e a forma codificada passando; a guarda aceitando com o site não publicado. Verificar: `npm test`
      com código 0, com o número de valores e de endereços conferidos.
- [x] 2.2 **`dev-dados`:** a dependência (Q6), a sessão em cookie e a guarda `exigirPapelDaDiretoria` (D2, D3). **RP-12:** vistos vermelhos:
      cookie sem `httpOnly` ou fora do caminho `/painel`; guarda que confia no cookie sem perguntar; conta sem papel aceita. Verificar:
      `npm test`, `npm run test:banco` e `npm run verificar` com código 0; `npm ls --depth=0` com uma dependência direta a mais;
      `npm audit --omit=dev` sem aviso novo; nenhum componente de navegador importa a sessão.
- [x] 2.3 **`dev-dados`:** a migração `0019`, a exceção nomeada no verificador e as células dela, no banco local e no projeto de teste (D5).
      **RP-12:** vistos vermelhos: o verificador sem a exceção; a sexta tentativa aceita; dez pedidos ao mesmo tempo passando do limite; a
      linha com mais de 24 h sobrando; a tabela lida pelo público. Verificar: `npm run test:banco:local`, `npm run test:banco` e
      `npm run banco:rls` com código 0, com o número de células e de fatos; o diff do `tipos.ts` só com a função nova.
- [x] 2.4 **`dev-dados`:** as ações de entrar e de sair (D4). **RP-12:** vistos vermelhos: a mensagem do Supabase na resposta; a frase da
      conta banida diferente; o e-mail no registro; conta sem papel ficando com sessão; entrada aceita sem o sal. Verificar: `npm test` com
      código 0; as quatro recusas com a mesma resposta, comparadas por teste; 0 pedidos ao serviço de contas com campo inválido ou limite
      atingido.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** o campo de senha, `/painel/entrar` e a página mínima `/painel` (D8). Verificar: `npm run verificar` e `npm test`
      com código 0; nenhum componente com mais de 150 linhas; 0 tokens existentes alterados; `git diff 282fa75 --stat` sem arquivo de
      `src/app/(site)/` nem de `src/componentes/layout/`; os textos iguais aos do quadro do D8, lidos um a um.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** a suíte do painel contra contas de verdade (D6): entrar, sair, as recusas, a sessão vencida, a conta banida
      com a sessão aberta, a LB-22, a LB-34 e o valor de prova. **RP-12:** cada recusa vista vermelha com a guarda desligada só na máquina; a
      LB-22, com um protótipo falso, fora do repositório, que traz a credencial inventada de uma conta do teste (a de verdade não pode ser
      usada em conta nenhuma, pela `fundacao-e-ci`); a LB-34, com o cabeçalho ligado.
      Verificar: `npm run test:painel:local` e `npm run test:painel` com código 0 e o mesmo número de testes; o projeto de teste com o mesmo
      número de contas antes e depois; o endereço de produção recusado com 0 pedidos; nenhum rastro nem print gravado.
- [ ] 4.2 **`qa-acessibilidade`:** a regra A, a AS-11 estendida às páginas e a medição das telas (D3, D6). **RP-12:** vistos vermelhos: ação
      chamada em `/` com o painel desligado e a guarda tirada; página do painel sem a guarda, ou com ela só na moldura; exceção sem
      `exigirPainelNoAr`. Verificar: `npx playwright test` e `npm test` com código 0, com o número de endereços, de ações e de servidores;
      exceções: 3; axe 0 e rolagem 0 nas telas novas, com alvos e focos contados; os tempos do D4 registrados;
      `git diff 282fa75 --stat -- tests/e2e/retrato-da-r1` sem saída.
- [ ] 4.3 **`guardiao-visual`:** a tela de entrada ao lado do protótipo, e os estados vazio, erro e carregando e o `/painel`, em 390 e 1280.
      **Antes de todo print do protótipo, a caixa da credencial é escondida.** Verificar: a lista de diferenças, cada uma com o caso; 0 não
      explicadas; cada print aberto e conferido sem a credencial; as linhas da §7 do `SEGURANCA.md` pedidas ao líder técnico; a aprovação do
      Gabriel, literal, para a tela de entrada.

## 5. CI

- [ ] 5.1 **`dev-frontend`:** os jobs paralelos e o `Verificacoes` final (D7), com o teste que exige cada projeto do Playwright em exatamente um
      job. **RP-12:** vistos vermelhos: projeto sem job, projeto em dois jobs, job fora do que o final confere, o final sem rodar sempre, uma parte faltando na soma dos casos e um pulado a mais.
      Verificar: `npm test` e `npm run verificar:acoes` com código 0; a soma dos testes de cada job igual à da execução inteira na máquina;
      nenhum limiar, teste ou passo a menos no diff do `ci.yml`, lido passo a passo. O tempo real só se mede no PR do grupo.

## 6. Documentos

- [ ] 6.1 **Líder técnico:** `SEGURANCA.md` (§3 da R3, §5 com o inventário e a §7, com versão nova), `DADOS-PESSOAIS.md` (o resumo das
      tentativas), `REFERENCIA-VISUAL.md` §7 (a tela de entrada), README (o interruptor, o sal, a suíte do painel e os jobs do CI) e
      `.env.example`, este com o `git add .env.example` do **Gabriel**. A lista dos textos provisórios vai ao gestor na entrega. Verificar:
      `npm run formatar:check` e `npm test` com código 0; as linhas do inventário da §5 conferidas com `grep -n`; cada variável nova no README
      com o valor de produção, das prévias e da `release/1.0.0`.

## 7. Conferência

- [ ] 7.1 **Líder técnico:** a conferência final. Verificar: `npm run verificar`, `npm test`, `npx playwright test`,
      `npm run test:painel:local`, `npm run test:painel`, `npm run test:banco`, `npm run test:banco:local`, `npm run banco:rls`,
      `npm run test:desempenho` e `npx --no-install openspec validate --all --strict` com código 0 e os contadores; as notas das páginas
      públicas ao lado das de antes.
- [ ] 7.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. O `revisor` lê também o
      requisito da `equipe-de-agentes` que foi dividido depois da última rodada da `seguranca-do-painel`. Verificar: o veredito de cada um,
      com a contagem por severidade; nenhum BLOQUEADO aberto; a LB-22 e a LB-34 ditas saídas da §6.

## Workflow follow-up

**No fim desta change:** `npx --no-install openspec archive entrar-no-painel` na branch; o propósito da spec nova escrito;
`openspec validate --all --strict` com código 0; as três conferências de antes do commit; commit, com o `.env.example` que o Gabriel
adicionou; push. **Portão 2 local**, na ponte, com o sha e a suíte inteira na máquina; para.

**No fim do grupo, na `recuperar-a-senha`** (Q1 (c)). São as quatro obrigações do PLANO e o que esta change lhes acrescenta. A tarefa 1.2 as
leva ao PLANO, e a `recuperar-a-senha` as copia para o próprio `tasks.md`.

1. **Antes do PR, Gabriel:** as partes 2 e 3 do roteiro da `seguranca-do-painel` (a conta dos agentes, o token e a regra da `main`; a parte 3
   pode ser do gestor, no Chrome dele), e o líder técnico lê os seis valores do conjunto `21128245`. **Acréscimo:** na Vercel, o interruptor do
   painel e o sal, em prévias, com `false` na `release/1.0.0`; em produção, nada.
2. **No PR, pela conta nova, líder técnico:** o CI uma vez, com o tempo medido contra os 25min44s; o P23, com o
   `Access-Control-Allow-Origin`, nas rotas antigas e nas novas; a prova de que nenhuma aprovação da conta dos agentes basta (Q9 (a)); o
   endereço de quem visita, como a Vercel o informa.
3. **Depois do Portão 2 do grupo e antes do merge, Gabriel:** a `0018` **e a `0019`** em produção, num passo só, com contagem antes e depois e o
   verificador, pelo roteiro que diz como a contagem usa a chave no terminal. Assim o job "Tipos do banco" já encontra produção migrada no push
   do merge. Sem a migração não há merge.
4. **No primeiro PR depois do merge, líder técnico:** a prova de que o GitHub pede a revisão do dono do código; e, se ficou "não verificada", a
   execução da agenda da Vercel, registrada.

**Antes da primeira conta em produção:** a `0018` e a `0019` lá, a prova do item 4, a resposta literal do Gabriel sobre a chave e o Resend
pronto (Q8).
