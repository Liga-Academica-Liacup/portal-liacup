# Design · papeis-da-diretoria-no-banco

## Contexto

O motivo e as questões estão na [proposta](proposal.md).

**Medido na máquina do Gabriel em 18/12/2026, só por contagem e nome:**

- o `.env` tem as 6 variáveis do Supabase, com as 4 chaves no formato antigo; o `.env.local` só tem
  `SITE_PUBLICADO`;
- o `gh` usa a conta `g-andradd`, com token OAuth de escopos `gist`, `read:org`, `repo` e `workflow`;
- o `git push` não usa o `gh`: usa o Git Credential Manager, com a credencial `git:https://github.com` do
  Gerenciador de Credenciais do Windows;
- há ainda as credenciais `gh:github.com:g-andradd`, `GitHub - https://api.github.com/g-andradd` (GitHub
  Desktop) e `Supabase CLI:supabase`. O alcance dessas não foi medido;
- nenhuma página importa a leitura do banco.

**Conferido na documentação em 18/12/2026:**

| Fato | Fonte |
| --- | --- |
| As chaves novas se criam em _Settings › API Keys_, aba "Publishable and secret API keys". Criá-las não desliga as antigas, que se desativam na mesma tela e podem ser reativadas. Cada secreta tem nome e se revoga sozinha. A chave vai no cabeçalho `apikey`. As antigas saem no início de 2027, sem dia | [chaves](https://supabase.com/docs/guides/getting-started/api-keys) e [migração](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys) |
| O segredo JWT se migra à parte, em _Settings › JWT_: "Migrate JWT secret", "Rotate keys", e o legado passa de "Previously used" a "Revoked". Antes de revogar, é preciso desativar as chaves antigas. Uma mudança a cada cerca de 5 minutos. Reversível, menos apagar. Com token de acesso de 1 h, esperar 1h15 antes de revogar | [chaves de assinatura](https://supabase.com/docs/guides/auth/signing-keys) |
| `Authorization: Bearer` com chave nova só é aceito se for igual ao `apikey` | [discussão 29260](https://github.com/orgs/supabase/discussions/29260) |
| O token de granularidade fina pode ter a organização como dona e um repositório só; o do dono da organização não pede aprovação; vale até 366 dias na política padrão; a API de Checks está entre o que ele não alcança | [tokens do GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) |
| A lista de dispensa de um conjunto de regras só volta a quem pode mudá-lo (lido de um resumo; confirmar no passo 12) | [regras](https://docs.github.com/en/rest/repos/rules) |
| Trocar variável exige nova implantação; as antigas ficam com o valor velho | [Vercel](https://vercel.com/docs/environment-variables) |

Os Termos do GitHub (B.3) limitam cada pessoa a uma conta pessoal gratuita e uma de máquina gratuita, o
que importa para a Q2 (b) e (c).

**O que a documentação não diz, e se mede aqui:**

- se o JWT antigo de serviço ainda passa em `Authorization` com a pública nova no `apikey` depois de as
  antigas serem desativadas (M1);
- que valor de segredo uma reexecução do CI usa. Ela roda o mesmo commit, até 30 dias depois;
- se `gh pr checks` e os checks do `gh pr view` funcionam com o token novo em repositório público.

## Objetivos e não objetivos

- **Objetivo:** chave exposta sem valor, agentes sem poder de administrador, banco sem nomes, e nada parado
  entre um passo e outro.
- **Não objetivo:** corrigir os achados LB, mudar o esquema ou proteger a máquina do Gabriel além das
  credenciais dos passos 12 e 13.

## Decisões

### D1. A conferência das chaves

Script novo `scripts/conferir-chaves-do-banco.mjs`, com as funções à parte e os testes em
`tests/barreiras/`. Só módulos nativos e só pedidos `HEAD`. Lê do `.env` apenas as linhas nomeadas, com
aspas simples, duplas ou nenhuma. Nunca imprime valor nem conteúdo.

Para cada projeto, cinco medidas:

| Medida | `apikey` | `Authorization` | Alvo |
| --- | --- | --- | --- |
| pública nova | pública nova | — | `faq` |
| secreta nova | secreta nova | — | `controle_de_origem` |
| pública antiga | pública antiga | — | `faq` |
| serviço antiga | serviço antiga | serviço antiga | `controle_de_origem` |
| M1 | pública nova | serviço antiga | `controle_de_origem` |

O alvo das medidas de serviço é a tabela que só a chave de serviço lê: resposta de sucesso ali prova o
papel.

**Corrigido em 19/12/2026 (Q9), depois da primeira medida real.** A chave de serviço antiga vai nos dois
cabeçalhos. Só no `apikey`, ela dá 401 em `controle_de_origem` e 200 em `faq` mesmo valendo: no formato antigo,
o papel vem do `Authorization`, e sem ele o pedido cai no papel anônimo. Do jeito de antes, a fase depois daria
"recusada" sem provar nada.

- **`--fase antes`:** todas aceitas. É o "visto" do RP-12. **Se uma antiga já vier recusada aqui**, a recusa de
  depois não prova nada: registra-se, e vai ao gestor.
- **`--fase depois`:** as novas aceitas e as três antigas recusadas.
- **Recusa** é só 401 ou 403. Rede, tempo esgotado, projeto pausado ou outro código não são recusa.
- **Códigos:** 0, como esperado; 1, diferente do esperado; 2, não executada ou não medida. A saída diz
  quantas medidas fez. `--projeto <teste|producao>` mede um só.

Durante a migração, as antigas ficam no `.env` como `<NOME>_ANTIGA`, e saem no passo 11.

### D2. A rotina `Banco acordado`

O pedido passa a levar só o `apikey`. Serve à chave antiga e à nova, a medir com as duas. O teste que hoje
exige o `Authorization` (`tests/barreiras/banco-acordado.test.mjs:163`) passa a exigir a ausência dele, e é
visto falhando antes da mudança. Até o merge, a `main` roda a versão de hoje, que manda os dois cabeçalhos
com o mesmo valor, aceita pela discussão 29260; o passo 6 mede isso.

### D3. O mascaramento

O `verificar-rls.mjs` só mascara JWT, `sbp_` e cadeia de conexão. Passa a mascarar também `sb_secret_`,
numa função que o teste alcança sem rodar o script. O resto dele (LB-20 e LB-31) não muda.

### D4. A contagem e a retirada dos nomes (Q6 (a))

Script novo `scripts/nomes-no-banco.mjs`, com os mesmos três códigos de saída:

- **sem opção, só conta**, nos dois projetos: linhas das 13 tabelas, contas, baldes e arquivos guardados. É
  a medida do B1 e a dos nomes. Onde o serviço só responde com conteúdo, o corpo é lido para contar e
  descartado; a listagem é percorrida até o fim. O que não der para contar sai como não medido, e nunca
  como 0;
- **com `--retirar --projeto <teste|producao> --esperado <n>`**, apaga as linhas de `ligantes` e `docentes`
  só se a soma for exatamente `n`, e conta de novo: 0. Diferente de `n`, nada é apagado.

**O que é "esperado" em produção (B1):** 0 contas, 0 mensagens, 0 registros de origem, 0 baldes e 0
arquivos; e cada coleção com 0 linhas ou com a quantidade do `seed.sql` da `main`: projetos 4, faq 8,
docentes 2, ligantes 5, noticias 3, eventos 2, materiais 2, conteudos_educativos 2, leituras 3,
galeria_albuns 1 e galeria_fotos 2. Qualquer outro número vai ao gestor antes do passo 7. No projeto de
teste, a contagem só se registra: a suíte de políticas cria conta e linha lá.

Contar não prova que o conteúdo de uma linha não foi alterado. É o que o requisito B1 pede, e o limite
fica dito.

### D5. O `seed.sql`

Saem os dois `insert` e os comentários deles. O cabeçalho é corrigido nas linhas 5 a 8, que citam as
orientadoras e os fundadores, e 17 a 20, desatualizadas pelo §4.3 do documento de conteúdo. Os `delete`
ficam: são do LB-03. Um teste em `tests/barreiras/` falha se um `insert` nessas duas tabelas voltar.

### D6. Os documentos

- **`DADOS-PESSOAIS.md` e README:** o nome mora só no documento de conteúdo e no código do site; no banco,
  a contagem tem de dar 0. A §6.3 reescrita cita a política da `0009` e a concessão da `0012` (N2). A §3,
  que chama a purga de "única operação do sistema que remove de verdade", passa a citar também esta
  retirada.
- **README, também:** a renovação do token do GitHub a cada 180 dias; a nota da chave `anon`, hoje
  anunciada como troca futura; a CLI do Supabase deslogada por padrão, com o que para e como entrar (D10); e
  a conferência da lista de dispensa no painel antes de cada release (Q7 (a)).
- **`.env.example`:** `ANON_KEY` guarda a chave publicável, e o nome antigo da variável fica (Q4 (a)).
- **`SEGURANCA.md`:** versão nova; a superfície da R2 na §3, que a primeira change da release atualiza; na
  §5, as formas `node scripts/conferir-chaves-do-banco.mjs --fase <antes|depois>` e
  `node scripts/nomes-no-banco.mjs`, **sem** a opção de retirar, o inventário de leitura do ambiente, a
  leitura do conjunto de regras (Q7), a credencial nova e o "Limite da branch sem a barreira nova"; na §6,
  as linhas.
- **`CLAUDE.md`:** sai a nota "Transição (Q15…)"; a regra de Git 10 ganha a leitura "não lida".
- **PLANO:** a linha desta change e as das duas novas. A de hoje fala em "10 achados"; a §6 tem 11.

### D7. A leitura do conjunto de regras (Q7 (a))

O líder técnico lê a resposta e olha primeiro se o campo da lista de dispensa veio. Veio: registra a
quantidade. Não veio: registra "não lida". O filtro de hoje, `.bypass_actors|length`, deixa de ser usado
sozinho, porque dá 0 sobre campo ausente.

### D8. O token do GitHub (Q2 (a) e Q3 (a))

- **Dona:** a organização. **Alcance:** só o repositório do portal. **Validade:** 180 dias.
- **Leitura e escrita:** Contents, Pull requests e Workflows (há PR que muda o CI).
- **Leitura:** Actions, Deployments e Commit statuses. Metadata entra sozinha.
- **Sem:** Administration, Secrets, Environments, Variables e Webhooks.

Cada forma do `gh` da lista fechada é medida com ele. A de abrir o PR e a de incorporar só se medem quando
acontecem. Se os checks não forem lidos, a alternativa é `gh run list` e `gh run view`; a troca da regra vai
ao gestor.

### D9. Escopos

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `supabase/seed.sql` e, **por esta proposta**, `scripts/` e `tests/barreiras/`, que não estão no escopo padrão dele |
| Líder técnico | documentos, `.env.example`, `relatorio.md`, `ambiente-decidido.txt` e a ponte |
| Gabriel | painéis, `.env`, credenciais e a retirada dos nomes |
| `revisor`, `guardiao-appsec` | nada |

### D10. O GitHub Desktop e a CLI do Supabase

Aceito pelo Gabriel em 18/12/2026 (22:09): ele sai dos dois nesta máquina e entra de novo só quando precisar.

- **A medição não lê valor nenhum**, antes nem depois: só se a entrada existe no Gerenciador de Credenciais,
  pelo nome, com `cmdkey /list`.
- **Com a CLI deslogada, param na máquina:** `banco:tipos`, `banco:tipos:check`, `banco:rls`,
  `banco:migrar` e `banco:semear`. **Nenhuma tarefa desta change precisa deles:** `npm run verificar` não os
  chama, `npm run test:banco` usa as chaves do projeto de teste, e o CI tem o token próprio.
- **A `papeis-da-diretoria-no-banco-2` tem migração e vai precisar.** O Gabriel entra com um token restrito
  aos dois projetos, e não com a conta inteira, e sai ao terminar. As permissões exatas do token se definem
  e se medem lá. O README diz o mesmo a quem for usar esses comandos.

## A lista única do Gabriel

Vale depois do Portão 1 e com o código na branch. **Nenhum valor de chave vai para o chat, a ponte ou o
repositório:** copie do painel direto para o destino. Sempre o projeto de **TESTE** antes do de
**PRODUÇÃO**. Se um "conferir" não der o esperado, pare e avise.

1. **Conferir os dois projetos.** No Supabase, veja se o cadastro público e o login anônimo estão
   desligados e quantas contas há.
   - Muda: nada. · Conferir: os dois desligados; em produção, 0 contas. · Voltar atrás: não se aplica.
2. **Criar as chaves novas.** Em _Settings › API Keys_, aba "Publishable and secret API keys", crie uma
   publicável e uma secreta em cada projeto.
   - Muda: passam a existir duas chaves a mais; as antigas continuam valendo.
   - Conferir: as quatro aparecem no painel. · Voltar atrás: apagar as novas.
3. **Atualizar o `.env`.** Acrescente `_ANTIGA` ao nome das 4 linhas de chave de hoje e escreva as novas
   com os nomes de sempre.
   - Muda: a sua máquina passa a usar as chaves novas.
   - Conferir: 4 linhas com `_ANTIGA` e 4 sem. · Voltar atrás: apagar as novas e tirar o `_ANTIGA`.
4. **Medir.** O líder técnico roda `node scripts/conferir-chaves-do-banco.mjs --fase antes`,
   `node scripts/manter-banco-acordado.mjs` e `node scripts/nomes-no-banco.mjs`.
   - Muda: nada. · Conferir: código 0 nos três, e a contagem como no D4. · Voltar atrás: não se aplica.
5. **Vercel.** Olhe se existem variáveis do Supabase no projeto. Se não, não faça nada. Se sim, troque os
   valores pelos novos, em produção e prévia, e reimplante as duas.
   - Muda: as implantações novas usam as chaves novas; as antigas guardam o valor velho.
   - Conferir: `www.liacup.com.br` abre a página em construção, e a prévia também abre.
   - Voltar atrás: pôr os valores antigos e reimplantar.
6. **GitHub.** Em _Settings › Environments_, troque o segredo de `chave-publica-da-main` e o de
   `chave-de-servico-da-main` pelos novos de produção. Depois rode `Banco acordado` pelo botão e reexecute
   todos os jobs do último CI da `main`.
   - Muda: o CI passa a usar as chaves novas. · Conferir: os dois verdes, o CI com os 4 jobs.
   - Voltar atrás: gravar os valores antigos nos mesmos segredos.
7. **Desligar as antigas no projeto de TESTE.** Desative as chaves antigas em _API Keys_. Em _Settings ›
   JWT_: "Migrate JWT secret", "Rotate keys" e, por fim, revogue o segredo legado. Espere cerca de 5
   minutos entre uma mudança e outra. **Não apague nada.**
   - Muda: as chaves antigas do teste deixam de valer.
   - Conferir: o líder técnico roda `--fase depois --projeto teste`, com código 0.
   - Voltar atrás: devolver o segredo legado ao estado anterior e reativar as chaves antigas.
8. **O mesmo em PRODUÇÃO**, só com o passo 7 conferido. Com 0 contas, não há sessão a esperar; com alguma,
   espere 1h15 entre "Rotate keys" e a revogação.
   - Muda: a chave que ficou exposta deixa de valer.
   - Conferir: `--fase depois`, nos dois projetos, com código 0. · Voltar atrás: como no passo 7.
9. **Conferir tudo de novo.** Rode `Banco acordado`, reexecute o CI da `main` e abra o site e a prévia.
   - Muda: nada. · Conferir: tudo verde e no ar. · Voltar atrás: como no passo 7.
10. **Retirar os nomes**, depois de o gestor ver a contagem. Você roda, com o `<n>` que o líder técnico
    informar para cada projeto:
    `node scripts/nomes-no-banco.mjs --retirar --projeto teste --esperado <n>` e, depois, o mesmo com
    `producao`. Projeto com 0 linhas não precisa.
    - Muda: as linhas de `ligantes` e `docentes` são apagadas. · Conferir: código 0 e contagem 0.
    - **Voltar atrás: não tem volta.** Nenhuma página lê essas tabelas.
11. **Limpar o `.env`.** Apague as 4 linhas `_ANTIGA`.
    - Muda: os valores velhos saem da máquina. · Conferir: nenhuma linha com `_ANTIGA`.
    - Voltar atrás: os valores continuam no painel.
12. **Trocar a credencial do GitHub.** Crie o token do D8. Rode `gh auth logout` e depois `gh auth login`,
    colando o token quando ele pedir; o que você cola não aparece. Em _Settings › Applications ›
    Authorized OAuth Apps_, revogue o "GitHub CLI" e o "Git Credential Manager", se estiverem lá. No
    Gerenciador de Credenciais do Windows, apague `git:https://github.com`; depois rode o envio de ensaio
    (`--dry-run`, que não envia nada) no seu terminal e, quando o Windows pedir a entrada no GitHub, escolha
    entrar com token, e não pelo navegador, e cole o mesmo token.
    - Muda: o `gh` e o `git push` perdem o poder de administrador.
    - Conferir: `gh auth status` mostra a conta e um token que não é o OAuth; o líder técnico mede as
      formas do D8 e envia a branch. · Voltar atrás: `gh auth login` pelo navegador.
13. **Sair do GitHub Desktop e da CLI do Supabase nesta máquina.** (a) No GitHub Desktop, saia da conta;
    depois, no site do GitHub, em _Settings › Applications › Authorized OAuth Apps_, revogue o "GitHub
    Desktop". (b) No terminal, na pasta do projeto, rode `npx supabase logout`.
    - Muda: os dois programas deixam de ter acesso às suas contas. Param na máquina os comandos do D10;
      produção, prévia e CI não mudam.
    - Conferir: `cmdkey /list`, que mostra só nomes, não traz mais
      `GitHub - https://api.github.com/g-andradd` nem `Supabase CLI:supabase`.
    - Voltar atrás: entrar de novo no GitHub Desktop; na CLI, `npx supabase login`.
14. **Ver a recusa.** No seu terminal, rode o comando que o líder técnico entregar: ele tenta criar um
    conjunto de regras **desligado**.
    - Muda: nada, se for recusado. · Conferir: erro 403.
    - Voltar atrás: se for criado por engano, não protege nem bloqueia nada; apague-o no painel e avise.
15. **Confirmar por escrito**, com a data: "o segredo JWT legado está revogado nos projetos de teste e de
    produção".
    - Muda: nada. · Conferir: a frase vai literal ao `relatorio.md`. · Voltar atrás: não se aplica.

## Riscos e contrapartidas

- **A chave nova não funcionar em algum lugar** → as antigas continuam valendo até o passo 7.
- **A reexecução do CI usar o segredo velho** → nos passos 6 e 9 não se sabe antes. O `Banco acordado`
  pelo botão é execução nova, e o CI do push do merge confirma os dois.
- **A suíte de políticas com as chaves novas** → roda depois do passo 7 (`npm run test:banco`), e só escreve
  no projeto de teste. A purga não roda aqui: usa a mesma biblioteca da suíte, e fica dita como não medida.
- **O token vence** → o `gh` e o envio param com erro; a renovação está no README.
- **Uma dispensa nova entre duas releases** → só aparece na conferência do Gabriel no painel (Q7 (a)).

## Plano de implantação

Código, testes e scripts na branch; parada com a lista do Gabriel na ponte; os 15 passos e as medições; a §6
e os documentos; revisor e guardião; archive, PR, Portão 2 e merge preso ao sha. Os passos vêm antes do
merge para a evidência entrar nesta change. A volta do código é reverter o merge; a das chaves, o passo 7.

## Questões em aberto

Nenhuma. A Q1 a Q7 foram decididas em (a) no Portão 1, em 18/12/2026; o resultado está na
[proposta](proposal.md).
