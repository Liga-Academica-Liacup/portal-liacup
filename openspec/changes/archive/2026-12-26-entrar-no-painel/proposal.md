# Proposta · entrar-no-painel (R3-2)

14 tarefas, uma sessão. **Não coube tudo:** com a recuperação de senha e o fechamento do grupo, seriam 19. A Q1 traz a divisão, e o
texto abaixo supõe a opção recomendada em cada Qn: aqui, o login; a recuperação e o PR do grupo, na change seguinte.

**Aprovada no Portão 1 em 24/12/2026**, com a opção recomendada em todas as Qn e um ajuste na Q4: a ordem da migração em produção.

**Lugar no grupo:** esta change entra no grupo aberto pela `seguranca-do-painel`, na mesma branch, e não o fecha (Q1 (c)).

## Por quê

A diretoria só publica sozinha se puder entrar. Falta a porta: o login, a conferência de quem entrou em cada página e em cada ação, e a
prova, com um serviço de contas de verdade, de que quem não deve entrar não entra. Sem ela, nenhuma tela do painel começa.

## Regras desta change

- **A. Nada muda para o visitante.** O login e o painel ficam fora do ar em produção até a `aceite-da-r3`, e nada aparece no menu, no
  rodapé, no mapa do site nem na homologação da R1. Provado por teste.
- **B. Nenhuma conta, dado pessoal ou escrita em produção por agente.** Contas só no banco local e no projeto de teste, criadas e apagadas
  pelos testes. O cadastro público e o login anônimo continuam desligados.

## O que muda

1. **Documentos primeiro:** a forma de um PR por grupo no `CLAUDE.md`, no `EQUIPE-DE-AGENTES.md` e no PLANO; o parágrafo da Q15 (a) na §6 do
   `SEGURANCA.md`; as ressalvas de texto da `seguranca-do-painel`.
2. **Interruptor do painel** (Q2). Desligado, `/painel` e tudo abaixo dele respondem 404, e nenhuma ação do painel funciona, seja qual for
   o endereço do pedido.
3. **Entrar e sair**, em `/painel/entrar`, por e-mail e senha. Só entra conta com papel de administrador ou de editor. Senha errada, e-mail
   que não existe, conta banida e conta apagada recebem a mesma frase.
4. **`/painel`**, uma página mínima: o título, o e-mail de quem entrou e "Sair". O menu lateral do protótipo vem com a primeira tela.
5. **A guarda única**, que pergunta ao serviço de contas a cada pedido e confere sessão, banimento e papel (Q3).
6. **Limite de tentativas** por e-mail e por endereço (Q4), na migração `0019`.
7. **Provas com contas de verdade**, no CI e no projeto de teste, que fecham a LB-22 e a LB-34.
8. **CI em jobs paralelos** (Q7), com o `Verificacoes` ainda como único check exigido.

## Critérios de aceite

1. Entrada e saída vistas no banco local e no projeto de teste; recusa vista para conta sem papel, banida e apagada.
2. LB-22 e LB-34 fora da §6, pela conferência do `guardiao-appsec`; a §6 com o texto da Q15 (a).
3. Regra A provada nos quatro servidores de hoje, com `/painel` e com o pedido direto de cada ação.
4. axe 0 nas telas novas; Lighthouse sem perder nota nas páginas públicas.
5. `npm run verificar`, `npm test`, `npx playwright test`, a suíte nova do painel nos dois bancos, `npm run test:banco`,
   `npm run test:banco:local`, `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com código 0.

## PEDE AO GABRIEL

- **Durante a change:** um `git add .env.example`, que a barreira recusa ao líder técnico, e **aprovar os prints da tela de entrada**. Ela
  tem gabarito no protótipo, e o RP-14 os dá a ele; o briefing pede os prints ao gestor, que os vê antes.
- **Só no fim do grupo:** a conta dos agentes, o token, a regra da `main`, as variáveis da Vercel, e a `0018` e a `0019` em produção.

## Questões para o Portão 1

**Q1 (gestor). A divisão.** São 14 tarefas do login, 2 da recuperação (servidor; telas e provas) e 3 do fechamento do grupo.

- (a) Tudo aqui, em até 15 · custo: juntar 19 trabalhos em 15 linhas, com mais de uma sessão.
- (b) O grupo fecha antes, com a `seguranca-do-painel` sozinha no PR · custo: esta fica com 16, ainda acima, e a `main` recebe um PR a
  mais, com o CI de 25 minutos, contra o pedido do Gabriel de acumular.
- (c) A recuperação vira a `recuperar-a-senha`, a terceira e última do grupo, com o fechamento nela, em cerca de 11 tarefas · custo: mais
  um Portão 1 e um Portão 2 local; a `0018` espera um pouco mais.
- Recomendo (c), porque as duas cabem com folga, continua **um PR só** e três changes é o limite que você fixou para o grupo.

**Q2 (gestor). O que segura o painel fora do ar.**

- (a) Interruptor próprio, `PAINEL_PUBLICADO`, que só liga com `true`, e só com o site publicado · custo: uma variável a mais na Vercel
  (produção sem ela; prévias com `true`; `release/1.0.0` com `false`).
- (b) O mesmo interruptor da R2 · custo: lançar a R2 abriria o login.
- Recomendo (a), porque o painel e a R2 podem ir ao ar em dias diferentes.

**Q3 (gestor). A exceção à guarda.** A página e a ação de entrar são públicas por natureza, e o teste da AS-11 pede exceção com nome.

- (a) As duas viram exceção nomeada, obrigadas a começar pela conferência do interruptor; e o teste passa a cobrar também as **páginas** do
  painel, que hoje ele não olha · custo: a recuperação pedirá mais quatro exceções.
- (b) Só a exceção, sem estender às páginas · custo: página nova sem a guarda passa verde.
- Recomendo (a), porque conferir só na moldura da página não protege a página.

**Q4 (gestor). O limite de tentativas.** Pelo servidor, todos os visitantes dividem um só endereço diante do Supabase.

- (a) No banco: a `0019` cria uma função que conta tentativas na tabela `controle_de_origem`, que já existe, só com resumos feitos com sal
  secreto e guardados por no máximo 24 h depois da próxima tentativa. Em 15 minutos: 5 por e-mail e endereço juntos, 20 por endereço, 30
  por e-mail. Custos:
  - um sal na Vercel, passo do Gabriel;
  - a `0018` e a `0019` vão a produção antes do merge, e não depois, para o job "Tipos do banco" não ficar vermelho na `main` (ajuste do
    gestor no Portão 1);
  - a função é aberta ao público e pede exceção nomeada no verificador de acesso (design D5).
- (b) Na memória do servidor · custo: zera a cada servidor que a Vercel abre; protege pouco.
- (c) Só o limite do Supabase · custo: um robô esgota a entrada de todos.
- Recomendo (a), porque é a única que cumpre o pedido. Os números são escolha nossa.

**Q5 (gestor). Quanto dura a sessão.**

- (a) 12 horas sem uso, e "Sair" encerra a conta em todos os aparelhos · custo: quem esquece aberto num computador da universidade fica
  exposto até 12 horas.
- (b) 2 horas sem uso · custo: quem demora num texto entra de novo, e pode perder o que não salvou.
- (c) O padrão da biblioteca, mais de um ano · custo: computador compartilhado fica aberto.
- Recomendo (a), porque cobre um dia de trabalho sem atravessar a noite.

**Q6 (gestor). Dependência nova.**

- (a) `@supabase/ssr` 0.12.7, a biblioteca oficial da sessão em cookie, com o `supabase-js` de 2.112.3 para 2.121.0 · custo: uma dependência
  direta a mais (a única dela é `cookie`) e uma atualização que alcança a leitura pública.
- (b) Cookie e renovação escritos por nós · custo: código de autenticação próprio para manter, contra o princípio 6.
- Recomendo (a), porque é a implementação consagrada.

**Q7 (gestor). O tempo do CI.** Medido na execução 51438237512: 25min44s, dos quais 15min30s do ponta a ponta e 5min46s do Lighthouse.

- (a) Aqui: os mesmos testes em jobs paralelos, e um job final, `Verificacoes`, que só fica verde se todos ficarem. **Estimativa, não
  medida:** 8 a 10 minutos. Divisão do ponta a ponta, pela medição local (14min09s, 929 testes passaram e 28 pulados): as sete larguras em
  dois jobs, de cerca de 4min30s e 3min30s, e os em série com o WebKit num terceiro, de cerca de 6 minutos · custo: cada job repete a instalação (1 a 2 minutos), e somam-se mais
  minutos, sem preço em repositório público.
- (b) Change própria · custo: o PR do grupo ainda roda o CI lento.
- (c) Não mexer · custo: 25 minutos por PR e por merge.
- Recomendo (a), porque o ganho já vale no PR do grupo.
- **Decidida:** o gestor perguntou ao Gabriel, que respondeu "autorizo" (24/12/2026 00:18). As condições estão no design D7.

**Q8 (gestor; a conta nova é do Gabriel). Quando o Resend fica pronto.** A recuperação precisa dele em produção.

- (a) Antes da `aceite-da-r3`, com o roteiro escrito na `recuperar-a-senha`, que prova o envio no banco local · custo: a entrega numa caixa
  de verdade só se vê mais tarde.
- (b) Já · custo: conta, domínio e DNS com o Gabriel agora, sem ninguém para usar.
- Recomendo (a), porque nada antes da primeira conta em produção manda e-mail.

## Para o gestor saber

- **Desvios do briefing, se a Q1 for (c):** os itens 3, 8, 9 e 10 e os critérios da recuperação passam à `recuperar-a-senha`. A tela de
  entrada nasce sem "Esqueci minha senha", porque link só leva a página que existe.
- **O limite por e-mail também tranca.** Quem souber o e-mail de alguém e errar 30 vezes, de vários endereços, o deixa sem entrar por 15
  minutos. Por isso o número por e-mail é o mais folgado.
- **A chave pública é pública.** Quem falar direto com o Supabase não passa pelo nosso limite; lá vale o dele, pelo endereço de quem ataca.
- **Sem Zod**, como na change anterior: são dois campos, e a decisão é da `painel-de-noticias`.
- **Os textos novos são provisórios** (design D8) e vão ao documento de insumos, que é seu.

## Fora de escopo

A recuperação de senha e o PR do grupo (Q1), as telas de notícias e eventos, o menu do painel, o link no rodapé, o edital, o formulário
(R4), criar conta ou dar papel pela tela, qualquer conta em produção e qualquer conteúdo real.

## Capacidades

- **`entrada-no-painel`** (nova): 9 requisitos.
- **`publicacao-do-site`** e **`camada-de-dados`:** 1 novo cada.
- **`fundacao-e-ci`** e **`equipe-de-agentes`:** 1 novo e, na ordem, 2 e 1 modificados.

## Impacto

- **Código:** `src/proxy.ts`, `src/lib/`, `src/app/(painel)/`, `src/features/entrada/`, o campo de senha, a migração `0019`, `tests/`,
  `scripts/`, `playwright.config.ts` e o `ci.yml`.
- **Documentos:** `CLAUDE.md` (só a forma de um PR por grupo), `EQUIPE-DE-AGENTES.md`, PLANO, `SEGURANCA.md`, `DADOS-PESSOAIS.md`,
  `REFERENCIA-VISUAL.md`, README e `.env.example`.
- **Guardião:** checklist inteiro.
