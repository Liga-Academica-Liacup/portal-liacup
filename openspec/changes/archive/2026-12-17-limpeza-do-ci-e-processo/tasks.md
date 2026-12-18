# Tarefas · limpeza-do-ci-e-processo

10 tarefas, dentro da dieta. Itens 1 a 5 do briefing; os itens 6 e 7 vão para a
`limpeza-do-ci-e-processo-2` (proposta, última seção). Comandos em sintaxe de bash (Git Bash), com
`MSYS_NO_PATHCONV=1`. Leituras do `gh` só pelo líder técnico, pelas formas da lista fechada da §5.
O gestor aprovou o Portão 1 em 17/12/2026 20:05 com Q1 (a), Q2 (a), Q3 (a), Q4 (a), Q5 (c) com
ajuste, Q6 (b), Q7 (a) e Q8 (a); a Q5 (c) mudou a tarefa 1.3.

## 1. Registros

- [x] 1.1 **Líder técnico:** o P16 literal no `relatorio.md` (D1) e o LB-07 da tabela da §6 para
      "Saíram da lista", com data, change e evidência; a linha de versão 3.11 no topo do
      `SEGURANCA.md`. Verificar: `grep -c -F 'Strict-Transport-Security: max-age=63072000'
      openspec/changes/limpeza-do-ci-e-processo/relatorio.md` dá pelo menos 1; na §6, `awk
      '/^## 6\./,/^### Saíram da lista/' docs/SEGURANCA.md | grep -c 'LB-07'` dá 0, e `awk '/^###
      Saíram da lista/,/^## 7\./' docs/SEGURANCA.md | grep -c 'LB-07'` dá 1; `git diff --numstat main
      -- docs/SEGURANCA.md` com só a linha do LB-07 e as do cabeçalho removidas.
- [x] 1.2 **Líder técnico:** os registros da ponte que faltam (D2), literais, com a fonte de cada um, e
      a linha "não registrado naquela entrega" para a base do PR 32, a `main` remota e o conjunto de
      regras antes do merge da `preparar-lancamento`. Verificar: `grep -c -F` no `relatorio.md` dá
      pelo menos 1 para `8614484250`, `50131549893`, `79da195bc0c654af1fcaa548a54842c1c7f26d87` e
      `não registrado naquela entrega`; cada bloco com a fonte (o arquivo do `historico/` da ponte).
- [x] 1.3 **Líder técnico:** os três itens do Gabriel (D3, Q5 (c) com o ajuste do gestor): só
      `gh run list --branch main --limit 50`, da lista fechada, com a saída literal no relatório; o
      botão do `Banco acordado` visto ou não visto pelo evento; o ambiente `chave-publica-da-main`,
      a regra só `main`, 1 segredo e a variável do endereço no repositório como **declarados pelo
      Gabriel ao gestor em 17/12, não vistos pelo `gh`**; o aviso de falha **não visto**. Nenhuma
      forma nova na §5. Verificar: a saída com código 0 no relatório; `grep -c -F "/environments'"
      docs/SEGURANCA.md` dá 0; `grep -c -F 'não vistos pelo' openspec/changes/limpeza-do-ci-e-processo/relatorio.md`
      e `grep -c -F 'não visto' ...` dão pelo menos 1; nenhuma linha do relatório com `/secrets`.

## 2. O host da prévia (item 3)

- [x] 2.1 **Líder técnico:** a §5 pelo D4: o "commit da prévia", a lacuna `<host>` e o `<sha>` (o
      "não conferido" vira o medido), a homologação pela mesma regra (Q8 (a)), e a medição do
      `git push -u origin` nos limites das regras, com a premissa das maiúsculas datada (Q1 (a)).
      Verificar: `grep -c -F 'não conferido** que a API recusa prefixo' docs/SEGURANCA.md` dá 0;
      `grep -n -F 'portal-liacup-git-' docs/SEGURANCA.md` antes e depois no relatório, e cada linha
      que fica diz que aquele é o endereço da branch, e não o do P23; `grep -c -F 'git push -u
      origin' docs/SEGURANCA.md` aumenta em 1 ou mais; `npx --no-install openspec validate
      limpeza-do-ci-e-processo --strict` com código 0.
- [x] 2.2 **Líder técnico, depois do push** (Q7 (a), D5): o P23 nas seis rotas, pelo host do
      deployment do sha desta change, e o RP-12 da regra. Verificar: `git rev-parse HEAD`, com 40
      caracteres, igual a `git ls-remote origin <branch>`; as duas formas do `gh api` com o status
      `success` de `vercel[bot]` e o host conferido pelo padrão do D4, literais; nas seis rotas,
      `200`, os cinco cabeçalhos e `X-Robots-Tag: noindex`, literais e mascarados; as três entradas
      do RP-12 recusadas, com o segredo não lido; as três buscas do segredo com código 1 e saída
      vazia. Se a resposta for o login da hospedagem: parada, sem o host da branch, ao gestor.

## 3. As regras da Q21 (item 4)

- [x] 3.1 **Líder técnico:** o `CLAUDE.md` pelo D6 (o merge preso ao `headRefOid` aprovado e à base
      `main`; a linha "Lado do GitHub" no modelo de entrega; a regra do texto lido pelo `gh`; as três
      leituras depois de cada passagem, Q6 (b); a frase da Q15 fora da regra 7, Q1 (a)); depois, o
      sha256 do `CLAUDE.md` no `ambiente-decidido.txt`, citando esta proposta. Verificar: `grep -c
      -F 'headRefOid' CLAUDE.md` e `grep -c -F 'nunca aprovação' CLAUDE.md` dão pelo menos 1;
      `node scripts/conferir-ambiente-local.mjs --change limpeza-do-ci-e-processo` com código 0 e
      `aceitos por decisão: 2`.
- [x] 3.2 **Líder técnico:** a §5 pelo D6 ("Limite conhecido": as três leituras, quando acontecem e
      o que fica sem cobertura; a frase do texto lido pelo `gh`). Verificar: `grep -c -F '21128245'
      docs/SEGURANCA.md` aumenta; `grep -c -F 'é dado' docs/SEGURANCA.md` dá pelo menos 1; `git diff
      --numstat main -- docs/SEGURANCA.md` sem linha removida fora da §5, da §6 e do cabeçalho.

## 4. Quem aprova os prints (item 5)

- [x] 4.1 **Líder técnico:** RP-14, a emenda do ADR-0006, o I6 e o item 3 do §10 do PLANO pelo D7
      (Q3 (a), Q4 (a)); e a linha `15-2` (`limpeza-do-ci-e-processo-2`) na tabela da R1 do PLANO §7.
      Verificar: `grep -c -F 'Emenda de' docs/ADR-0006-fonte-visual-e-validacao-humana.md` dá 1;
      `grep -c -F 'aprovação nominal de Gabriel' docs/checklist-validacao.md` dá 0; `grep -c -F
      'limpeza-do-ci-e-processo-2' docs/PLANO-DE-DESENVOLVIMENTO.md` dá pelo menos 1; `git diff
      --numstat main -- docs/ADR-0006-fonte-visual-e-validacao-humana.md` com 0 linha removida; o
      princípio 4 da constitution sem mudança (`git diff --exit-code main -- docs/constitution.md`
      com código 0).

## 5. Suíte e revisão

- [x] 5.1 **Líder técnico:** a suíte e nenhuma tela mudada. Verificar: `npm run verificar`, `npm
      test` e `npx playwright test` com código 0; `npx --no-install openspec validate --all --strict`
      com código 0; `git diff --exit-code main -- src public` com código 0; `git diff --name-only
      main` só com os arquivos do D8, desta pasta e o `docs/EQUIPE-DE-AGENTES.md` (achado 7 do
      `revisor`, rodada 1, declarado na entrega).
- [x] 5.2 `revisor` sobre o diff e `guardiao-appsec` pelo **checklist inteiro**, passo 1 da
      conferência proporcional (`CLAUDE.md`, `SEGURANCA.md`, `PADROES`, `ADR-*`, `PLANO`, o
      `ambiente-decidido.txt` e a spec delta de `equipe-de-agentes` no gatilho); o guardião confere a
      saída do LB-07 pela evidência da 1.1. Verificar: o veredito de cada um no relatório; nenhum
      BLOQUEADO aberto; depois de toda correção, os dois de novo, cada um numa invocação nova; `git
      status` igual antes e depois de cada passagem dos dois, e, pela Q6 (b), as três leituras do lado
      do GitHub iguais.

## Workflow follow-up

- `npx --no-install openspec archive limpeza-do-ci-e-processo` antes do PR; o caminho do archive na
  linha do LB-07 em "Saíram da lista" no mesmo diff; `npx --no-install openspec validate --all
  --strict`.
- Entrega do Portão 2 na ponte, no modelo do `CLAUDE.md`, já com a linha "Lado do GitHub".
- Depois do merge: o CI do push na `main` nos 4 jobs, com a linha "Lado do GitHub" na entrega final.
- O briefing da `limpeza-do-ci-e-processo-2`, com o inventário da proposta.
