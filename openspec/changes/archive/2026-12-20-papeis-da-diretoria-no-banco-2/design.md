# Design · papeis-da-diretoria-no-banco-2

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto abaixo supõe a opção recomendada em cada uma.

**Medido em 20/12/2026:**

- a contagem dos dois projetos, na proposta. As 27 linhas do teste: noticias 3, eventos 2,
  conteudos_educativos 2, projetos 4, materiais 2, leituras 3, faq 8, galeria_albuns 1 e galeria_fotos 2;
- a pasta local da CLI está ligada ao projeto de **produção**: `banco:semear` e `banco:migrar` miram produção
  por padrão;
- CLI do Supabase 2.115.0; banco de produção em Postgres 17.6; Docker 29.2.1 instalado, com o motor parado;
- o identificador do projeto de produção já está em 2 arquivos versionados do repositório público. O de teste
  não está em nenhum, e continua fora;
- CI: `Verificacoes` em 11m47s no PR 36 e cerca de 14 min no push, com limite de 20. O conjunto de regras exige
  só esse job.

**Lido na documentação em 20/12/2026** ([tokens](https://supabase.com/docs/guides/platform/personal-access-tokens)
e [tokens com escopo](https://supabase.com/changelog/scoped-personal-access-tokens-ga)):

- tokens com escopo existem para todos desde 06/10/2026. Escolhem-se projetos, permissões (só leitura, ou
  leitura e escrita) e validade de até 1 ano. As permissões valem iguais para todos os projetos do token e não
  se editam depois. Começam com `sbp_fc`;
- a CLI aceita o token por `supabase login --token` ou pela variável `SUPABASE_ACCESS_TOKEN`, que tem
  precedência. O login pelo navegador continua criando token de conta inteira;
- "Database" com escrita deixa rodar qualquer SQL e criar o papel de entrada que a CLI usa. Gerar tipos pede
  "Database" leitura. `supabase link` pede também ler as chaves secretas: por isso **não se usa `link`**;
- um 403 lista as permissões que faltam. A lista que o `db push` pede não está publicada.

**Não medido, e se mede aqui:**

- os minutos da suíte com banco local no CI;
- se o `--project-ref` vence o projeto ligado (LB-31), e se o `db push` aceita rodar sem projeto ligado;
- as permissões que o `db push` pede;
- se o valor do token novo tem sublinhado depois de `sbp_fc`;
- o tamanho das imagens do banco local.

## Objetivos e não objetivos

- **Objetivo:** banco pronto para receber contas na R3, com a recusa provada, e comandos que não erram de
  projeto.
- **Não objetivo:** login, telas, regra por papel além de "abre ou não abre", e as barreiras de código da `-3`.

## Decisões

### D1. O papel (LB-01, Q3 (a) e Q4 (a))

O papel mora em `app_metadata`, chave `papel`, que só a chave de serviço escreve. Nunca em `user_metadata`, que
a própria conta edita.

Uma função `security definer`, com `search_path` vazio, num esquema `privado` que a API não expõe, lê o papel
atual da conta em `auth.users` e responde se ele abre o banco. Ler a tabela, e não o token da sessão, faz a
retirada valer na consulta seguinte. Só `authenticated` executa a função.

A migração `0014` troca pela função todas as políticas `to authenticated`: ler, criar e alterar nas 11 coleções;
ler e alterar em `mensagens`. As do anônimo não mudam.

- O esquema `privado` também evita mudar `tipos.ts`. O job `Tipos do banco` compara a `main` com produção, e
  ficaria vermelho entre o merge e a migração.
- **Alternativas:** `perfis` em `public`, que o ADR-0001 traz como esboço, e papel só no token da sessão.
- **Como se atribui um papel hoje:** com a chave de serviço, nos testes. Em produção, ninguém atribui nesta
  change.

**Células de recusa.** Por tabela e operação (ler, criar e alterar nas 11; ler e alterar em `mensagens`), para
quatro contas:

| Conta | O que prova |
| --- | --- |
| sem papel | conta comum não é diretoria |
| com `papel` em `user_metadata` | a conta não se promove |
| com papel desconhecido, e com `colaborador` | só a lista conhecida abre (Q4 (a)) |
| com papel retirado, sessão aberta | a retirada vale na hora |

São 35 combinações de tabela e operação por conta. As de permissão continuam, com uma conta de papel válido: a
conta `diretoria.teste@example.com` passa a receber o papel no preparo. Toda recusa é comparada com o que a
chave de serviço enxerga, como a suíte já faz. **RP-12:** as células novas são vistas falhando contra as
políticas de hoje.

### D2. Os dados iniciais e o comando que escreve (LB-03)

Um script só substitui `banco:semear` e `banco:migrar`, e pede `--projeto <teste|producao>` sempre:

- **semear** recusa `producao` antes de chamar a CLI ou a rede;
- **migrar** aceita os dois;
- sem `--projeto`, com valor desconhecido ou com a identidade errada (D3): não executado, nada é chamado.

O `seed.sql` passa a ter identificador fixo em todas as linhas e só apaga por eles, numa transação. Saem os
`delete` de `ligantes` e `docentes`: ele não cria nada lá.

**O teste que hoje exige os 11 `delete` sem filtro** (`tests/barreiras/dados-iniciais.test.mjs`) fixa o defeito.
Passa a exigir que todo `delete` filtre pelos identificadores que o próprio arquivo cria.

**As 27 linhas antigas do teste** têm identificador aleatório, fora o álbum. Saem uma vez, só no teste, numa
transação que para se a soma das 9 tabelas não for 27. **Antes do primeiro seed novo:** as 2 fotos antigas
apontam para o álbum de identificador fixo, e o banco recusa apagar álbum com foto.

### D3. A identidade do projeto

O identificador de produção vira constante em `scripts/projetos-do-banco/`. O endereço de produção do `.env` tem
de ser esse, e o de teste não pode ser. Com os dois blocos do `.env` trocados por inteiro, todo comando para
antes de qualquer pedido.

- Vale para `nomes-no-banco`, `conferir-chaves-do-banco`, semear, migrar e `verificar-rls`.
- Os testes de política recusam rodar se o endereço de teste for o de produção: criariam conta lá.
- Os testes de barreira atuais usam identificadores de mentira: o esperado chega por parâmetro, e um teste
  confere que os comandos reais usam a constante.
- Se o projeto de produção for recriado, a constante muda por change. O README diz isso.

### D4. A retirada de nomes

Se uma tabela apagar um número diferente do contado, o comando para antes da seguinte, conta de novo, diz os
números e sai com 1.

### D5. Os endereços (LB-19)

Restrição no banco, só `https://` ou vazio, nas 10 colunas: `imagem_url` e `link_externo` (noticias),
`inscricao_url` (eventos), `link` (conteudos_educativos e leituras), `arquivo_url` (materiais e galeria_fotos),
`foto_url` (ligantes e docentes) e `capa_url` (galeria_albuns). Lista conferida nas migrações `0002` a `0006`.

A leitura de notícias devolve nulo para endereço que não é `https`, nas duas funções que existem. Recusas
testadas: `javascript:` e `http:`, no banco e na leitura.

### D6. As concessões (LB-20, LB-30)

- O anônimo passa a ter leitura **por coluna**, em todas menos `autor_id`.
- `anon` e `authenticated` perdem TRUNCATE, TRIGGER e REFERENCES.
- Saem as concessões padrão de tabela nova para os dois, as que o dono das migrações pode retirar. As que
  pertencem a outro papel da plataforma, se houver, ficam ditas.
- **Contrapartida:** coluna nova nasce sem leitura pública até ser concedida, e pedir todas as colunas com a
  chave pública passa a dar erro. O código de hoje já nomeia as colunas.

### D7. O verificador (LB-20, LB-29, LB-31)

- **Lista nominal.** Lê do catálogo tabelas, visões e funções, com cada privilégio de cada papel, inclusive os
  de coluna, que a consulta de hoje não vê e que o D6 cria. Compara com a lista esperada, versionada: o que sobra
  ou falta é falha, pelo nome.
- **Políticas.** A lista traz também cada política (tabela, operação, papel e condição). É o que deixa
  `banco:rls:producao` atender a parte do LB-09 que pede comparar produção com as migrações antes de cada release.
- **Funções.** `security definer` sem `search_path` fixo é falha, e corpo diferente do da migração também (revisão,
  20/12/2026).
- **Papel obrigatório.** Política que alcança conta autenticada sem exigir `privado.abre_o_banco()` é falha, mesmo
  constando na lista (guardião, A3, 20/12/2026).
- **Banco local.** O mesmo verificador roda contra ele, com a mesma lista.
- **LB-31.** Primeiro, medir: com o token só de teste e a pasta ainda ligada a produção, uma consulta com
  `--project-ref` do teste. Resposta do teste quer dizer que o `--project-ref` vence; recusa, que o projeto ligado
  vence. Nos dois casos a CLI passa a rodar numa pasta de trabalho temporária, sem projeto ligado, só com os
  arquivos de que precisa, e a saída cita o identificador consultado. O de teste sai mascarado em todo registro
  versionado.
- **LB-29, Q6 (a).** Não forçar. As migrações rodam como `postgres`, que no Supabase ignora a segurança por linha
  mesmo forçada; uma consulta ao catálogo confirma. Se não confirmar, a decisão volta ao gestor.

### D8. O CI (LB-09, Q5 (a))

- `supabase/config.toml` novo, com cadastro público e login anônimo desligados, como em produção, e sem os
  serviços que a suíte não usa. A entrada por e-mail e senha fica ligada: a suíte precisa dela.
- Um script sobe o banco local, aplica as migrações, roda o seed **duas vezes** (prova que não duplica), a suíte e
  o verificador, e derruba o banco. As chaves locais vão só ao processo filho e não são impressas. Endereço que
  não seja da própria máquina é recusado.
- Passo no `Verificacoes`, sem segredo e sem `continue-on-error`. O limite do job sobe de 20 para 30 min.
- As imagens do banco local são baixadas pela CLI, na versão que ela fixa, e não por sha. Fica dito ao guardião.

**RP-12 no CI:** o fluxo só roda com PR aberto ou na `main`. Por isso o PR desta change abre **antes** do archive,
ao contrário da ordem de sempre. Um commit planta uma migração que reabre uma política, o CI fica vermelho, e o
commit seguinte a retira. A migração plantada nunca é aplicada fora do banco local.

### D9. Máscara e busca de segredo

O formato `sbp_` passa a aceitar sublinhado no `verificar-rls`, no `manter-banco-acordado` e na busca de segredo.
O `verificar-tipos-do-banco` já aceita. O `sbp_oauth_` continua acusado com o nome dele. **RP-12** com valores
falsos montados no teste.

### D10. A contagem com dono e momento

O líder técnico roda `node scripts/nomes-no-banco.mjs` antes do merge de toda change que crie conta ou grave dado
pessoal em produção, e antes de cada release, e registra a saída. Texto no `CLAUDE.md`, na §5 do `SEGURANCA.md` e
no README, ao lado da conferência da lista de dispensa.

### D11. Documentos

- **`SEGURANCA.md`:** versão nova; §3, a superfície da R2 e os dois limites resolvidos; §5, a contagem, a
  credencial do banco, as formas e o inventário de processos filhos; §6, as linhas, pela Q7.
- **README e `supabase/README.md`:** os comandos com `--projeto`, o token de teste e a renovação a cada 90 dias, o
  banco local, e o que segue só com o Gabriel. Sai a frase de que semear apaga 11 coleções.
- **`DADOS-PESSOAIS.md`:** a linha que diz que `banco:semear` também apaga.
- **PLANO:** a linha da change, inclusive "um token restrito aos dois projetos", e o `rel` na `pagina-noticias`.

### D12. Escopos

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `supabase/`, `src/` e, **por esta proposta**, `scripts/`, `tests/`, `.github/workflows/ci.yml` e `package.json` |
| Líder técnico | documentos, `relatorio.md`, `ambiente-decidido.txt`, a ponte e o projeto de **teste** |
| Gabriel | painéis, tokens e **toda escrita em produção** |
| `revisor`, `guardiao-appsec` | nada |

## A lista única do Gabriel

Vale depois do Portão 1 e com o código na branch. **Nenhum valor de token vai para o chat, a ponte ou o
repositório.** Os comandos exatos, em bash, vêm na parada, porque o script ainda não existe. Se um "conferir" não
der o esperado, pare e avise.

**Antes do merge**

1. **Conferir os dois projetos no painel.** Cadastro público e login anônimo desligados nos dois; 0 contas em
   produção.
   - Muda: nada. · Conferir: diga por escrito, com a data. · Voltar atrás: não se aplica.
2. **Criar o token de TESTE e guardá-lo.** No Supabase, um token com escopo: só o projeto de teste, "Database" com
   escrita, "Project settings" e "Connection pooling" leitura, 90 dias. No Git Bash, o comando entregue lê o valor com `read -rs`: o que
   você cola não aparece nem entra no histórico.
   - Muda: os agentes voltam a rodar comandos no projeto de teste.
   - Conferir: `cmdkey /list`, que mostra só nomes, traz a entrada da CLI do Supabase.
   - Voltar atrás: apague o token no painel e rode `npx supabase logout`.
   - Se faltar permissão, o líder técnico diz qual, e você recria o token.
3. **Opcional: abrir o Docker Desktop** e autorizar o download das imagens do banco local, de tamanho não medido.
   - Muda: a suíte roda também na sua máquina. Sem isso, o banco local roda só no CI.
   - Conferir: o Docker diz que está rodando. · Voltar atrás: apague as imagens e feche o Docker.

**Depois do merge, no mesmo dia, num terminal só**

4. **Criar o token de PRODUÇÃO.** As mesmas permissões, só o projeto de produção, com a menor validade que o painel
   oferecer. Ele vai só para uma variável do seu terminal, com `read -rs`. Não rode `supabase login` com ele.
   - Muda: esse terminal passa a alcançar produção.
   - Conferir: `cmdkey /list` continua só com a entrada do teste. · Voltar atrás: apague o token no painel.
5. **Migrar produção.** Nesta ordem: a contagem, a migração com `--projeto producao`, o verificador de produção e a
   contagem de novo.
   - Muda: produção passa a ter os papéis, as restrições e as concessões novas.
   - Conferir: código 0 nos quatro; as duas contagens com 0 em tudo.
   - Voltar atrás: **só com uma migração nova**, nunca pelo painel. Se a migração parar no meio, não rode de novo:
     avise.
6. **Apagar o token de PRODUÇÃO** no painel e fechar o terminal.
   - Muda: nada mais alcança o esquema de produção por essa via.
   - Conferir: o token não aparece na lista. · Voltar atrás: criar outro.

## Riscos e contrapartidas

- **Uma política errada fecha demais** → as células de permissão ficam vermelhas no teste e no CI. Nenhuma página lê
  o banco hoje.
- **O `Banco acordado` deixar de ler** com a concessão por coluna → ele pede só o identificador das perguntas
  frequentes, que continua concedido. Confere-se depois da migração em produção.
- **O token de teste na máquina** → alcança só o teste. O agente roda com o usuário do Windows do Gabriel e, em
  princípio, poderia ler a memória do terminal dele no passo 5: por isso nenhum agente trabalha durante os passos 4
  a 6.
- **O registro de imagens fora do ar** → o `Verificacoes` fica vermelho sem culpa do código. Reexecuta-se.
- **O tempo do CI passar do estimado** → mede-se na tarefa 3.3. Perto de 30 min, o LB-09 volta ao gestor (Q1 (a)).

## Plano de implantação

Código na branch; parada com a lista do Gabriel; projeto de teste; PR aberto e o RP-12 do CI; documentos; suíte;
revisor e guardião; archive; Portão 2; merge preso ao sha; passos 4 a 6; contagem final e entrega. A volta do código
é reverter o merge; a do banco, uma migração nova.

## Questões em aberto

Q1 a Q7, na [proposta](proposal.md).
