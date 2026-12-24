# Proposta · seguranca-do-painel (R3-1)

14 tarefas, uma sessão. É a primeira de seis changes da R3 (Q1).

## Por quê

A R3 traz login, painel e as primeiras contas em produção. Antes disso, é preciso fechar o que hoje só é tolerável porque não há
conta nem dado pessoal no banco de produção:

- a chave secreta de produção está no `.env` da máquina dos agentes, e quem a lê grava e apaga tudo;
- o token dos agentes incorpora um PR sem a aprovação de outra pessoa;
- uma conta banida, com papel e sessão aberta, ainda escreve no banco, e uma conta com papel grava em nome de outra;
- a função que altera conteúdo aceita qualquer coluna e devolve a mensagem crua do banco.

## Regras desta change

- **A. Nada muda para o visitante**, com o site publicado ou não, e com a R2 ligada ou desligada. Provado por teste.
- **B. Nenhuma conta, dado pessoal ou escrita em produção feita por agente.** Contas só no projeto de teste e no banco local.

## O que muda

1. **Chave de produção** (Q2, revista pelo Gabriel em 23/12/2026): a de hoje fica no `.env`, como risco aceito até a entrega final. Os comandos
   de produção só a aceitam do terminal, e a conferência do ambiente a mostra em toda passagem e reprova qualquer outra.
2. **Token dos agentes** (Q3): a `main` passa a exigir a aprovação do Gabriel no GitHub.
3. **Banco, numa migração só (`0018`)**: conta banida ou apagada é recusada na consulta seguinte; ninguém grava autoria, criação,
   alteração ou identificador (Q5); a diretoria só muda a situação das mensagens (Q6); descrição e local de evento têm limite (Q7).
4. **Escrita com contrato** (LB-32, LB-33): notícias e eventos só aceitam campos de uma lista fechada, e a falha diz um motivo, nunca
   a mensagem do banco.
5. **Data do evento e fonte da notícia:** a hora de Brasília pela base de fusos, com 00h00 igual a "sem hora"; e a regra de que
   `fonte` é setor ou veículo. **O banco não consegue conferir se um texto é nome de pessoa:** quem barra é a tela e quem publica.
6. **Barreiras antes da tela**, na tabela abaixo.

### O item 6 do briefing: o que fica pronto aqui

| Código | Pronto aqui | Só na change da tela |
| --- | --- | --- |
| AS-11, ação sem sessão e papel, troca de id | teste que reprova ação de servidor ou rota nova sem a guarda única; no banco, papel, autoria e identificador | a guarda, que nasce com o login, e o teste de cada ação |
| AS-12, revelar se o e-mail existe | regra escrita; teste de que o cadastro público está fechado no banco local | a resposta igual para e-mail que existe e que não existe |
| AS-03, entrada não validada | lista fechada de campos, com tipo e tamanho, no servidor; limites no banco | ligar cada formulário ao contrato e mostrar o erro |
| AS-01, chave em página feita a cada pedido | teste que põe um valor de prova no servidor e o procura em toda resposta | páginas novas na mesma lista |

## Critérios de aceite

1. Cada linha da §6 e cada LB desta change conferida pelo `guardiao-appsec` e movida para "Saíram da lista", ou com novo aceite do
   Gabriel, literal.
2. As recusas do banco vistas vermelhas antes e verdes depois, no projeto de teste e no banco local; `banco:rls` com os fatos novos.
3. Regra A provada; `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco`, `npm run test:banco:local`,
   `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com código 0.

## PEDE AO GABRIEL

- **Decidir** a Q2, a Q3 e a Q4.
- **Antes do PR,** a conta dos agentes, o token e a regra da `main`, pelas partes 2 e 3 do `roteiro-do-gabriel.md`.
- **Durante a change,** um `git add .env.example`, que a barreira recusa ao líder técnico.
- **Depois do Portão 2,** aprovar o PR no GitHub, se a Q3 for (a), e levar a `0018` a produção.

## Questões para o Portão 1

**Q1 (gestor). A divisão da R3.** Decidida em 23/12/2026: (a), com a `aceite-da-r3` no fim, junto com os lançamentos, sem segurar as
changes seguintes.

- (a) Seis changes, nesta ordem:
  1. `seguranca-do-painel`, esta: itens 1 a 7 do briefing;
  2. `entrar-no-painel`: login, recuperação de senha com o Resend, a guarda, e o e2e da LB-22 e da LB-34;
  3. `painel-de-noticias`, com a decisão da imagem;
  4. `painel-de-eventos`, com tipo, hora de fim e observação, que pedem migração;
  5. `edital-como-arquivo`;
  6. `aceite-da-r3`: auditoria de base, primeira conta em produção, e uma pessoa da liga publica uma notícia sozinha.

  Custo: seis ciclos. O aceite da R3 supõe a R2 lançada, porque a notícia precisa de uma página no ar.
- (b) Partir esta em duas, chave e token antes, barreiras depois · custo: mais um ciclo, e a R3 espera.
- Recomendo (a), porque esta cabe em 14 tarefas.

**Q2 (Gabriel). Onde fica a chave secreta de produção.** Decidida como (a) às 20:46 e revista por ele às 21:15 de 23/12/2026: a chave atual fica no
`.env`, com aceite novo (`relatorio.md`).

- (a) Chave do dia: ele a cria no painel com as sessões de agente fechadas, cola só naquele terminal, roda e a apaga · custo: a
  contagem de cada release passa a ser um passo dele.
- (b) A contagem num fluxo manual do GitHub, com a chave do ambiente; ele aciona e o líder técnico lê o registro · custo: a chave
  permanente é usada por mais um fluxo, e fica exposta ao que sobrar da Q3.
- (c) A chave no gerenciador de senhas dele · custo: uma chave permanente passa por esta máquina a cada uso.
- Recomendo (a), porque fora do uso não existe chave a proteger, e o cuidado é o do token do dia, que ele já conhece.

**Q3 (Gabriel). O token que incorpora um PR sem outra pessoa.** Hoje quem abre o PR e quem poderia aprová-lo são a mesma conta, e o
GitHub não deixa o autor aprovar o próprio PR.

- (a) A `main` exige 1 aprovação, e os agentes usam uma segunda conta do GitHub.
  - **O merge depois do Portão 2:** o Gabriel aprova o PR no GitHub, e o líder técnico incorpora como hoje. Commit novo derruba a
    aprovação.
  - Custo: conta nova, troca do token nesta máquina, um clique por PR, e o merge espera por ele. Há três ajustes a conferir no dia
    (design D2), entre eles os termos do GitHub sobre conta de máquina.
- (b) O Gabriel como revisor obrigatório dos dois ambientes com segredo.
  - **O merge depois do Portão 2:** igual ao de hoje, mas dois jobs da `main` esperam um clique dele.
  - Custo: protege os segredos, e não a `main`; o que sobra pede aceite novo.
- (c) Aceitar de novo como está, até a primeira conta em produção.
  - **O merge depois do Portão 2:** igual ao de hoje.
  - Custo: zero agora; volta a bloquear antes do `aceite-da-r3`.
- Recomendo (a), porque é a única que fecha o resíduo.
- **Limite:** nenhuma opção cobre um agente que use o navegador em que o Gabriel já está logado.

**Q4 (Gabriel). LB-22 e LB-34 pedem, pelo critério da auditoria, uma tela de login ou uma página com sessão, que ainda não existe.**

- (a) Aceite novo até a `entrar-no-painel`, com as barreiras já aqui · custo: duas linhas seguem na §6. Frase pronta: **"aceito a
  LB-22 e a LB-34 em aberto até a `entrar-no-painel`, voltando a bloquear se houver conta em produção antes"**.
- (b) Tirar as duas da lista só com as barreiras · custo: contraria o critério escrito.
- Recomendo (a), porque o critério continua valendo e o risco de hoje é nenhum: não há login.

**Q5 (gestor). Como o banco protege a autoria (A4).**

- (a) Permissão coluna a coluna: a tentativa é recusada com erro · custo: coluna nova só se grava depois de concedida.
- (b) Um gatilho que corrige o valor em silêncio · custo: a tentativa não aparece, e é mais uma função para manter.
- Recomendo (a), porque a recusa se vê.

**Q6 (gestor). As mensagens na mesma migração.**

- (a) A diretoria só altera a `situacao`. Resolve também a LB-12, que vence na R4 · custo: uma linha de migração e as células dela.
- (b) Deixar para a R4 · custo: outra migração em produção.
- Recomendo (a), porque o passo em produção já vai acontecer.

**Q7 (gestor). Os tamanhos.** São escolha nossa, sem base da liga.

- (a) Descrição de evento com 2.000 caracteres e local com 200, no banco e no servidor; endereços com 2.000, só no servidor · custo:
  texto maior é recusado, e mudar pede migração.
- (b) Outros números, ditos pelo gestor.
- Recomendo (a). O `corpo` e a `imagem_url` das notícias ficam **fora do contrato** até a `painel-de-noticias`: o primeiro não tem
  limite nem aparece no site, e a imagem ainda será decidida.

**Q8 (gestor). O edital como arquivo**, que o PLANO põe nesta change.

- (a) Change própria, depois do login · custo: nenhum agora; o PLANO muda.
- (b) Aqui, sem tela que o use · custo: armazenamento aberto antes da hora, e passa de 15 tarefas.
- Recomendo (a), porque quem envia o arquivo precisa estar logado.

## Para o gestor saber

- **A agenda da Vercel não foi verificada.** A primeira execução é a de `/eventos`, às 23h UTC de 23/12/2026, e só se vê no painel.
  Com o site não publicado, ela encontra o redirecionamento 307 e não lê o banco.
- **LB-34, medido em 23/12/2026, 21:40 UTC:** `/` nos dois endereços, `/painel` e `/robots.txt` já não trazem o cabeçalho. Os
  arquivos estáticos não foram medidos; por isso a regra vale para páginas, redirecionamentos e rotas.
- **As pendências de texto** de `LeituraDosEventos.tsx`, `AgendaDaInicial.tsx` e `.claude/agents/dev-dados.md` não entram: a change
  não toca nesses arquivos.

## Fora de escopo

A tela de login, a recuperação de senha, o painel, o envio de arquivo, qualquer conta em produção, conteúdo real, o lançamento da R1
e da R2 e o formulário (R4).

## Capacidades

- **`escrita-de-conteudo`** (nova): 3 requisitos.
- **`camada-de-dados`:** 3 novos e 1 modificado.
- **`fundacao-e-ci`:** 4 novos. **`cabecalhos-de-seguranca`:** 1 novo.
- **`equipe-de-agentes`:** 1 novo e 2 modificados.

## Impacto

- **Código:** `src/lib/supabase/`, as regras de notícias e eventos, a migração `0018`, `scripts/` e `tests/`. Nenhuma dependência
  nova, nenhum componente e nenhuma página mudados.
- **Documentos:** `SEGURANCA.md`, PLANO, README, `DADOS-PESSOAIS.md`, `CLAUDE.md` e `.env.example`.
- **Guardião:** checklist inteiro.
