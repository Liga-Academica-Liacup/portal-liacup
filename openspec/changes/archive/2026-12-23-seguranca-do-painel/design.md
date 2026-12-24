# Design · seguranca-do-painel

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto supõe a opção recomendada em cada Qn.

**Lido no repositório em 23/12/2026, na `main` `03a0b61`:**

- **A chave de produção** está no `.env` e no ambiente `chave-de-servico-da-main` do GitHub, e nunca na Vercel. Na máquina, usam-na
  `nomes-no-banco` e `conferir-chaves-do-banco` (só do `.env`), `purgar-dado-pessoal` (ambiente, depois `.env`) e `verificar:chave`,
  que sem valor sai com código 1. `verificar-rls` e `escrever-no-banco` leem só os endereços.
- **`privado.abre_o_banco()`** (`0014`) só confere o papel. A conta autenticada tem INSERT e UPDATE na tabela inteira (`0016`).
- **`alterarComVersao`** (`ciclo-de-vida.ts:39-64`) grava o objeto que recebe e devolve `error.message`. Só os testes a chamam.
- **Não há ação de servidor nem rota de API.** O único `route` é o da imagem de compartilhamento.

**Lido na documentação em 23/12/2026:** no Supabase, um projeto tem várias chaves secretas, e cada uma se apaga à parte, sem volta. No
GitHub, o autor não aprova o próprio PR; revisor obrigatório em ambiente existe no plano gratuito para repositório público; e, com
"prevent self-reviews" ligado, quem disparou não aprova. **Não resolvido pela documentação:** o que a falta da permissão _Workflows_
recusa, e quanto tempo um job espera o revisor.

## Decisões

### D1. A chave de produção (Q2 revista pelo Gabriel, 23/12/2026; Q11)

**A chave atual fica no `.env`, como risco aceito pelo Gabriel**, no lugar da chave do dia. O aceite, literal, está no `relatorio.md`.
Nenhuma chave é criada nem apagada agora. Em cada entrega em produção, o gestor pergunta ao Gabriel se ela fica até a seguinte; na
entrega final, ela é excluída. **O risco que sobra:** quem lê o `.env` grava e apaga dados em produção; o que segue evita o uso por
engano, e não quem procura a chave.

- **Os três scripts de produção** aceitam a chave só do ambiente do terminal, e nunca a do arquivo. A linha
  `SUPABASE_SERVICE_ROLE_KEY` do `.env` é ignorada, com um aviso; chave secreta em outro nome ou outro arquivo é recusada antes de
  qualquer pedido. Sem chave no terminal, terminam como não executados. Endereços, conferências de projeto trocado e projeto de teste
  continuam como estão.
- **`conferir-ambiente-local`** reprova valor com forma de chave secreta, no `.env` ou nos outros arquivos que o site lê, em qualquer
  nome que não seja o da chave de teste. **A única exceção tem nome:** `SUPABASE_SERVICE_ROLE_KEY`, no `.env`, uma vez só, e só com a
  linha `chave SUPABASE_SERVICE_ROLE_KEY .env  # <o aceite>` no `ambiente-decidido.txt` da change. Aceita, ela é dita em toda passagem.
  Assim, tirar o aceite é não escrever a linha na change seguinte. A saída cita o nome e o arquivo, nunca o valor.
  **Limite:** a chave de produção colada na linha da de teste tem a mesma forma, e não é vista.
- **O uso**, só pelo Gabriel, no terminal dele, com as sessões de agente fechadas. Nenhum agente passa a chave do arquivo para o
  terminal:

```bash
export SUPABASE_SERVICE_ROLE_KEY="$(sed -n 's/^SUPABASE_SERVICE_ROLE_KEY=//p' .env | grep -oE 'sb_secret_[A-Za-z0-9_-]+')"
node scripts/nomes-no-banco.mjs
unset SUPABASE_SERVICE_ROLE_KEY
```

- Quem conta passa a ser o Gabriel; o líder técnico registra a saída. Muda a regra 11 do `CLAUDE.md`.
- O `.env.example` traz o valor de prova sem segredo do `ci.yml`, e um teste exige que os dois sejam iguais.

### D2. O token dos agentes (Q3 (a))

- O conjunto `21128245` passa de 0 para 1 aprovação. `dismiss_stale_reviews_on_push` já está ligado: commit novo derruba a aprovação.
- A segunda conta recebe um token com o alcance do de hoje, e o da conta `g-andradd` é apagado. A troca vem **antes de abrir o PR desta
  change**: aberto pela conta do Gabriel, ele não poderia ser aprovado por ela.
- A aprovação do Gabriel no GitHub é a trava. O Portão 2 continua na ponte, e texto lido pelo `gh` continua não sendo aprovação.
- **A conferir no dia**, porque não foi lido na documentação e pode deixar uma volta:
  1. os termos do GitHub sobre conta de máquina, e se a conta precisa ser membro da organização para ter token de granularidade fina;
  2. a conta dos agentes não pode aprovar PR aberto por outra. Para isso: exigir a aprovação do último envio
     (`require_last_push_approval`, hoje `false`) e conferir que o GitHub Actions não cria nem aprova PR. Se ainda houver caminho, a
     saída é exigir a revisão do dono do código, com o Gabriel como dono de tudo;
  3. a Vercel continuar gerando a prévia quando o envio vem da conta nova. Vê-se no primeiro envio.
- Se um dos três falhar, a tarefa para e a Q3 volta ao gestor. O risco não sai da §6 pela metade.
- **Se a Q3 for (b) ou (c),** a conta e a regra da `main` não mudam, o requisito da aprovação em `equipe-de-agentes` sai da change, e a
  linha da §6 fica com o aceite novo, literal.

### D3. A migração `0018`

**A2, conta banida ou apagada.** `privado.abre_o_banco()` passa a exigir também `deleted_at is null` e `banned_until` nulo ou vencido.
O corpo muda, e com ele o md5 da lista nominal. As políticas não mudam.

**A4, autoria e identidade (Q5 (a)).** Nas 11 coleções, sai a concessão de INSERT e UPDATE na tabela para `authenticated`, e entra a de
cada coluna, sem `id`, `criado_em`, `alterado_em` e `autor_id`. É preciso retirar a da tabela: revogar uma coluna não afeta quem tem a
tabela inteira. `autor_id` ganha o padrão `auth.uid()`. O SELECT não muda.

- `arquivado` continua concedido, porque o gatilho da `0013` altera as fotos como quem altera o álbum.
- O gatilho que carimba `alterado_em` continua funcionando: a permissão vale para o comando, e não para o que o gatilho escreve.

**Mensagens (Q6 (a)).** Sai o INSERT e o UPDATE da tabela para `authenticated`, e entra o UPDATE só de `situacao`. O INSERT não tinha
política, e já era recusado. O do anônimo não muda. Se for (b), as mensagens ficam como estão e a LB-12 segue na §6.

**Tamanhos (Q7 (a)).** `check` em `eventos.descricao` (1 a 2.000) e `eventos.local` (1 a 200). Vazio é nulo, como na `fonte` da `0017`.

**Tipos gerados:** esperado sem diferença, porque `autor_id` já é opcional. O `banco:tipos:check` lê produção e só roda com o token do
Gabriel; antes disso, vale a comparação com os tipos gerados do banco local.

### D4. Os testes do banco

- **A armadilha.** `naoCria` e as células de `enderecos` e `categoria-e-fonte` inserem com `id`. Depois da `0018`, seriam recusadas pela
  coluna, com o mesmo código `42501`, e ficariam verdes sem provar a política. Elas param de mandar `id` e acham a linha por uma marca
  única no texto.
- **Células novas de recusa:** a conta banida e a conta apagada, com papel e sessão aberta, nas 35 combinações de tabela e operação cada
  uma; e, nas 11 coleções, a conta com papel tentando gravar cada uma das quatro colunas, na criação e na alteração. Mensagens: nome,
  e-mail, texto e `recebida_em`.
- **Células de permissão:** banimento vencido volta a abrir; a linha criada sem autoria sai com a de quem criou; arquivar um álbum ainda
  leva as fotos.
- **RP-12 da conta apagada.** Não se sabe se a exclusão suave do Supabase limpa o papel. Se limpar, essa célula já nasce verde pela API.
  Por isso o vermelho se vê no banco local, marcando só `deleted_at` por SQL, com o papel intacto.

### D5. A escrita com contrato (LB-32, AS-03)

- Uma lista fechada por coleção, com tipo e tamanho, conferida no servidor antes do pedido:
  - **notícias:** título, resumo, link externo, data, categoria, fonte, ordem e publicado;
  - **eventos:** título, descrição, data, local, endereço de inscrição, ordem e publicado.
- `alterarComVersao` só aceita coleção e campo com contrato. Recusa o pedido inteiro, diz o campo e não faz pedido ao banco. Objeto
  vazio também é recusado.
- **Arquivar e restaurar continuam valendo nas onze**, por um caminho interno que só escreve `arquivado`.
- O tamanho se conta como o banco conta, por caractere, e não por unidade do JavaScript, que conta dois num emoji.
- A função de criar nasce com o painel, usando o mesmo contrato, que já diz os campos obrigatórios.

### D6. O motivo da falha (LB-33, AS-06)

| Motivo | Quando |
| --- | --- |
| conflito | nenhuma linha com aquela versão; devolve o que a pessoa tentou salvar, como hoje |
| recusada | o banco nega a permissão, ou a sessão não vale mais |
| inválida | campo fora do contrato, ou restrição do banco |
| indisponível | todo o resto: rede, tempo, erro do serviço |

- O registro tem uma linha fixa, com a coleção e o motivo, como a leitura já faz. Nunca a mensagem, o conteúdo ou o identificador.
- **Limite:** a política esconde a linha sem dar erro. Uma conta sem papel recebe "conflito", e não "recusada". Quem separa os dois é a
  guarda da sessão e do papel, na change do login.

### D7. As regras de dado e as barreiras

- **Data do evento:** função pura que recebe o dia e, se houver, a hora de Brasília, e devolve o instante pela base de fusos, sem −3
  fixo. Sem hora, grava 00h00. Dia ou hora que não existe é inválido. O par dela é `quandoDoEvento`, que já lê assim. Quem digitar 00h00
  como hora de verdade verá "sem hora", custo já aceito na R2.
- **Fonte:** a regra entra no `DADOS-PESSOAIS.md`, e fica anotada no PLANO para o campo da tela.
- **AS-11:** um teste lê `src/` e reprova toda ação de servidor e toda rota que não chame a guarda única, `exigirPapelDaDiretoria`, antes
  de qualquer outra coisa. A exceção nomeada é a rota da imagem. A guarda ainda não existe: até o login, toda ação nova reprova.
- **LB-22:** o teste lê a credencial do próprio protótipo na hora de rodar e falha se ela aparecer em arquivo versionado fora de
  `prototipo/`. Nem o código nem a saída trazem o valor. Se ela já estiver em algum documento antigo, vai ao gestor, e não vira exceção.
- **AS-01:** os servidores do e2e sobem com o valor de prova no ambiente, e nenhuma resposta das páginas da lista única e das rotas, em
  corpo HTML, RSC e cabeçalhos, pode trazê-lo. É a página feita a cada pedido, que a barreira 3 não alcança. No `ci.yml` muda só o
  comentário que hoje diz que o servidor do e2e roda sem o valor.
- **LB-34:** nenhuma página, redirecionamento ou rota traz `Access-Control-Allow-Origin`, no e2e e no P23 da prévia. O e2e não vê
  cabeçalho posto pela Vercel; o P23 vê. Os arquivos estáticos, iguais para todos, são só medidos e registrados.
- **AS-12:** a regra escrita, e um teste de que `enable_signup` e o login anônimo estão desligados no `config.toml`. **Limite:** ele
  descreve o banco local; o cadastro dos projetos da hospedagem se confere no painel, no `aceite-da-r3`.

### D8. O passo do Gabriel, numa mensagem só

**Mudou em 23/12/2026:** os passos 2 a 5 estão cancelados (Q2 revista), e os passos 6 e 7 vão a ele antes do PR, pelas partes 2 e 3 do
`roteiro-do-gabriel.md` (Q9 (a), Q10). O texto abaixo é o aprovado no Portão 1.

Vai a ele depois do Portão 1, com os endereços e o texto final. Nenhum valor entra em conversa.

1. Fechar toda sessão de agente.
2. **Chave do CI:** no Supabase, projeto de produção, criar uma chave secreta. No GitHub, trocar por ela o segredo do ambiente
   `chave-de-servico-da-main`.
3. **Apagar a chave atual** no Supabase.
4. **Provar que ela morreu,** com ela ainda no `.env`: `node scripts/nomes-no-banco.mjs`. Esperado: TESTE com números, PRODUCAO toda
   como `NAO MEDIDO` por resposta de recusa (401 ou 403), e código 2. Algum número em PRODUCAO: parar.
5. **Trocar a linha do `.env`** pelo valor de prova, que não é segredo:

```bash
sed -i 's/^SUPABASE_SERVICE_ROLE_KEY=.*/SUPABASE_SERVICE_ROLE_KEY=valor-de-prova-da-barreira-3-nao-e-segredo-liacup-ci-7d41c9a2e86f/' .env
```

6. **Token** (Q3 (a)): criar a conta dos agentes, dar a ela escrita só no repositório do portal, criar o token com o alcance do atual,
   entrar com ele pelo passo de renovação do README e apagar o antigo.
7. **Regra da `main`:** 1 aprovação, a aprovação do último envio, e as conferências do D2.
8. Reabrir a sessão, colar a saída do passo 4 e responder: **"a chave secreta antiga de produção está apagada, a do CI está só no
   GitHub, e o token antigo dos agentes está apagado"**.

### D9. Quem entra

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `src/lib/supabase/`, as regras de notícias e eventos, `supabase/`, e, só nesta change, `scripts/` e os testes dessas partes |
| `qa-acessibilidade` | `tests/` e o `playwright.config.ts` |
| Líder técnico | documentos, o comentário do `ci.yml`, `ambiente-decidido.txt` e `relatorio.md` |
| `revisor`, `guardiao-appsec` | nada; o guardião com o checklist inteiro |

O `dev-frontend` e o `guardiao-visual` não entram: nenhum componente, página ou texto de tela muda.

## Riscos e contrapartidas

- [A chave de produção ao alcance dos agentes] → risco aceito pelo Gabriel até a entrega final (D1), perguntado a cada entrega em produção.
- [O merge parado porque o Gabriel não está] → é o custo da Q3 (a). Correção urgente também espera.
- [Coluna nova sem concessão de escrita] → o verificador e o teste das migrações passam a comparar as colunas que a conta grava.
- [A `0018` no projeto de teste antes do merge] → só recusa mais; nada no ar escreve nele.
- [Entre o merge e a produção, os dois bancos diferem] → nenhum código no ar escreve, e produção não tem conta.

## Plano de implantação

Merge sem efeito para o visitante. Depois, no mesmo dia, o Gabriel leva a `0018` a produção: sessões fechadas, token do dia,
contagem antes, migração, `banco:rls:producao`, conferência dos tipos, contagem depois, token apagado. Se não acontecer no
mesmo dia, as linhas da §6 que dependem de produção voltam aos riscos em aberto, como na `papeis-da-diretoria-no-banco-2`. Voltar
atrás pede migração nova; a `0018` não apaga nem altera linha.
