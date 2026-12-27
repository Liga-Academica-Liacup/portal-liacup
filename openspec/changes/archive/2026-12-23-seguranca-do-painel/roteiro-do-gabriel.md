# Roteiro do Gabriel · a chave de produção e a conta dos agentes

Tarefa 1.2, pelo design D8. **O roteiro inteiro está cancelado:** as partes 2 e 3, por decisão do Gabriel de
26/12/2026 18:03, porque não haverá conta dos agentes nem aprovação exigida na `main` (`docs/SEGURANCA.md` §6). O que segue é só o histórico.
**A parte 1 está cancelada** (Gabriel, 23/12/2026 21:15): a chave atual fica. As partes 2 e 3, com a Q9 (a)
decidida, vão a ele antes do PR. Os nomes dos menus podem
estar um pouco diferentes na tela.

Nenhum valor de chave, senha ou token vai para a conversa, para a ponte ou para captura de tela.

## Antes

1. Avise na conversa: "vou fazer o roteiro". O líder técnico para num ponto seguro e responde.
2. Feche toda sessão do Claude Code nesta máquina. O roteiro se faz no navegador e no Git Bash, na pasta do portal.

## Parte 1 · A chave secreta de produção

3. **Supabase**, projeto de **produção**, _Project Settings › API Keys_: crie uma chave secreta nova, com o nome `ci`, e copie o valor.
4. **GitHub**, repositório do portal, _Settings › Environments › `chave-de-servico-da-main`_: troque o valor do segredo
   `SUPABASE_SERVICE_ROLE_KEY` pelo da chave `ci`.
5. No Git Bash, tire a chave antiga do arquivo. Use **a mesma janela** daqui até o passo 7. Os dois comandos não mostram nada; o primeiro
   passa a chave para a janela, e o segundo põe no lugar dela o valor de prova, que não é segredo:

   ```bash
   export SUPABASE_SERVICE_ROLE_KEY="$(sed -n 's/^SUPABASE_SERVICE_ROLE_KEY=//p' .env | grep -oE 'sb_secret_[A-Za-z0-9_-]+')"
   ```

   ```bash
   sed -i 's/^SUPABASE_SERVICE_ROLE_KEY=.*/SUPABASE_SERVICE_ROLE_KEY=valor-de-prova-da-barreira-3-nao-e-segredo-liacup-ci-7d41c9a2e86f/' .env
   ```

6. Prove que a antiga morreu, contando antes e depois. É só leitura, mostra só quantidades, e a saída não traz segredo:

   ```bash
   node scripts/nomes-no-banco.mjs
   ```

   - **Antes:** TESTE e PRODUCAO com números, e `EXECUTADA`. Se não vier assim, pare e avise, sem apagar nada.
   - **Apague** a chave secreta **antiga** no Supabase, na mesma tela do passo 3. Não tem volta, e é o que se quer. Fica só a `ci`.
   - **Depois**, o mesmo comando: TESTE com números, **PRODUCAO toda como `NAO MEDIDO`**, com a recusa do banco (401 ou 403), e
     `NAO EXECUTADA`. Se PRODUCAO ainda mostrar algum número, espere um minuto e repita; se continuar, pare e avise.
7. Copie as duas saídas, limpe a janela com o comando abaixo e feche-a. Reabra a sessão, cole as saídas e responda, se for verdade:
   **"a chave secreta antiga de produção está apagada, e a do CI está só no GitHub"**

   ```bash
   unset SUPABASE_SERVICE_ROLE_KEY
   ```

## Parte 2 · A conta dos agentes

Pode ser em outro dia, antes de o PR ser aberto, e de novo com as sessões fechadas.

8. Numa **janela anônima**, crie uma conta gratuita em `github.com/signup`, com outro e-mail seu e verificação em duas etapas. Ela é uma
   "conta de máquina": os termos do GitHub permitem uma por pessoa, além da pessoal, e você responde por ela.
9. Com a conta dona da organização, `Liga-Academica-Liacup`:
   - _People › Invite member_: convide a conta nova, com o papel **Member**, e nunca Owner. Aceite o convite na janela anônima;
   - _Settings › Member privileges › Base permissions_: confira que está em _Read_ ou _No permission_.
10. No repositório do portal, _Settings › Collaborators and teams_: dê à conta nova o papel **Write**, e nenhum acima.
11. Na janela anônima, com a conta nova, _Settings › Developer settings › Fine-grained tokens_, crie o token:
    - dona, a organização; só o repositório `portal-liacup`; 180 dias;
    - **leitura e escrita** em _Contents_, _Pull requests_ e _Workflows_;
    - **só leitura** em _Actions_, _Deployments_ e _Commit statuses_; nada mais;
    - se ficar como _pending_, aprove com a conta dona da organização.
12. Troque o token nesta máquina, pelos passos 2 e 3 de "Renovar o token do GitHub", no README: `gh auth logout`, `gh auth login`, e a
    remoção de `git:https://github.com` no Gerenciador de Credenciais.
13. Com a conta `g-andradd`, apague o token antigo dos agentes, em _Settings › Developer settings_.

## Parte 3 · A regra da `main`

Se preferir, o gestor faz esta parte no seu Chrome, com a sua permissão. As partes 1 e 2 são só suas.

14. _Settings › Rules › Rulesets › `main-protegida`_, em _Require a pull request before merging_:
    - _Required approvals_: **1**;
    - marque a aprovação do envio mais recente (_Require approval of the most recent reviewable push_);
    - marque a revisão do dono do código (_Require review from Code Owners_);
    - não mude mais nada, e confira que a _Bypass list_ continua vazia. Salve.
15. _Settings › Actions › General › Workflow permissions_: confira que _Allow GitHub Actions to create and approve pull requests_ está
    **desmarcado**.

## Depois

16. Reabra a sessão, diga o nome da conta nova e a data de vencimento do token, e responda, se for verdade:

    **"o token antigo dos agentes está apagado, e o GitHub Actions não aprova PR"**
