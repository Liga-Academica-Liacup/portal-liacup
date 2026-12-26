# Proposta · recuperar-a-senha (R3-3)

15 tarefas, contando o fechamento do grupo: é o limite, sem folga. O texto supõe a opção recomendada em cada Qn.

**Aprovada no Portão 1 em 26/12/2026**, com a opção (a) nas quatro Qn e um ajuste na Q1: a prova de produção se registra no passo das
migrações.

**Lugar no grupo:** é a terceira e última do grupo aberto pela `seguranca-do-painel`, na mesma branch, a partir do `7122eec`. **Fecha o
grupo, com o PR único.**

## Por quê

Quem esquece a senha hoje não teria como voltar ao painel sem chamar alguém da tecnologia, e a diretoria muda todo ano. Além disso, a
auditoria do login achou três fraquezas que precisam sair antes da primeira conta: o tempo da recusa mostra quem tem conta, a contagem de
tentativas pode ser apagada por fora, e errar de propósito deixa uma pessoa trancada.

## Regras desta change

- **A. Nada muda para o visitante.** O painel continua fora do ar em produção, e nada novo aparece no site. Provado por teste.
- **B. Nenhuma conta, dado pessoal ou escrita em produção por agente.** Contas só no banco local e no projeto de teste, criadas e apagadas
  pelos testes. O cadastro público e o login anônimo continuam desligados.

## O que muda

1. **Registro e documentos primeiro:** a resposta do Gabriel sobre os prints, as decisões Q9 a Q13 e as ressalvas das últimas passagens.
2. **"Esqueci minha senha"** na entrada, e o pedido do link: a mesma resposta, no mesmo tempo, com e sem conta.
3. **A troca da senha** pelo link, que vale uma vez e por 1 hora. Abrir o link não o gasta. Trocada a senha, os outros aparelhos saem, e a
   pessoa entra neste.
4. **As três fraquezas**, cada uma com teste visto vermelho antes: o tempo da recusa, a contagem (Q1) e o trancamento (Q2).
5. **"Sair" diz a verdade:** avisa, em português, quando a pessoa ainda não saiu, ou quando outros aparelhos podem continuar abertos.
6. **O campo de senha** com a largura inteira e um olho dentro dele, como o Gabriel pediu (Q3).
7. **O roteiro do Resend**, escrito para o Gabriel, para antes da `aceite-da-r3`.
8. **O fechamento do grupo:** o PR, o CI, a prévia, as migrações da `0018` à `0022` em produção, e o merge.

## Critérios de aceite

1. Recuperação vista funcionando no banco local, com o e-mail capturado, e no projeto de teste, com o link gerado pelo teste.
2. Mesma resposta e mesmo tempo com e sem conta; o link usado pela segunda vez, recusado.
3. As três da Q11 com teste vermelho antes e verde depois.
4. Regra A provada nos quatro servidores, com as duas páginas e as duas ações novas.
5. axe 0 nas telas novas; prints delas e do campo de senha, em 390 e 1280.
6. `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:painel:local`, `npm run test:painel`, `npm run test:banco:local`,
   `npm run test:banco`, `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com código 0.
7. No fechamento: CI verde com a soma dos casos conferida, a prévia conferida, e a `main` verde depois do merge.

## PEDE AO GABRIEL

- **Durante a change:** o `git add .env.example`, já pendente, e o aval aos prints do campo de senha, depois do gestor.
- **No fim do grupo, em duas mensagens:** antes do PR, a conta dos agentes, o token, a regra da `main` e as variáveis das prévias; depois do
  Portão 2, as cinco migrações em produção e a aprovação no GitHub. À parte, a resposta sobre os avisos novos da LB-27.

## Questões para o Portão 1

**Q1 (gestor). A contagem que a chave pública não apaga.** Hoje, cerca de 10.000 chamadas inventadas apagam as tentativas de verdade.

- (a) A função exige uma prova de que é o site quem chama: um valor derivado do sal, do qual o banco guarda só o resumo. Sem ela, recusa
  antes de calcular ou gravar qualquer coisa. Custos:
  - registrar o resumo uma vez por ambiente, com um script, e de novo ao trocar o sal; sem o registro, ninguém entra;
  - em produção, é passo do Gabriel, junto do sal, no passo das migrações; nas prévias, também é dele, antes do PR;
  - uma tabela nova, sem dado pessoal e fechada a todos.
- (b) Ao encher, recusar em vez de apagar · custo: quem tem a chave pública deixa todos de fora.
- (c) Um teto maior · custo: só encarece o ataque.
- Recomendo (a), porque é a única que tira o ataque sem trancar ninguém.

**Q2 (gestor). O trancamento de propósito.** 30 erros trancam um e-mail por 15 minutos, e isso pode se repetir. O limite fica, porque
segura quem adivinha senha. A pergunta é por onde a pessoa entra enquanto isso.

- (a) Pela recuperação: trocada a senha pelo link, ela entra direto naquele aparelho, sem passar pelo login. Se quem ataca gastar também os
  3 pedidos da hora, o link do último pedido já está na caixa dela, e vale. Custos: em ataque repetido, trocar a senha para entrar; e
  depende do e-mail funcionando.
- (b) Um cookie de aparelho conhecido, que não conta no limite por e-mail · custo: mais um cookie, com prazo e linha no `DADOS-PESSOAIS.md`,
  e o aparelho novo continua trancado.
- (c) Tirar o limite por e-mail · custo: abre a adivinhação por muitos endereços.
- Recomendo (a), porque usa o que esta change já constrói e vale em qualquer aparelho.

**Q3 (gestor). O olho e o leitor de tela.** Você pediu o nome que muda ("Mostrar senha", "Ocultar senha") com `aria-pressed`. Juntos, o
leitor diz "Ocultar senha, pressionado", que se entende ao contrário.

- (a) O nome que muda, sem `aria-pressed` · custo: difere do que você escreveu.
- (b) Os dois · custo: a frase confusa.
- (c) O nome fixo "Mostrar senha", com `aria-pressed` · custo: o nome não acompanha o desenho do olho.
- Recomendo (a), porque o nome sozinho já diz o que o botão faz agora.

**Q4 (gestor). O limite na hora de trocar a senha.** O serviço de contas também limita quantos links confere, e conta todos os visitantes
como um só, porque o pedido sai do nosso servidor. São 30 em 5 minutos, pela documentação lida em 26/12/2026. Alguém
mandando links inventados fecharia a saída da Q2.

- (a) A `0020` ganha um terceiro tipo de tentativa, "trocar", com 10 por endereço em 1 hora; e link fora da forma nem chega ao serviço ·
  custo: um tipo a mais na função que já muda. Quem usa muitos endereços ainda consegue.
- (b) Só a conferência da forma · custo: um endereço sozinho esgota a cota.
- Recomendo (a), porque a migração já vai ser escrita, e a Q2 depende desta porta.

## Para o gestor saber

- **A chave pública continua pública.** Quem fala direto com o serviço de contas não passa pelo nosso tempo nem pelos nossos limites. Pode,
  por exemplo, pedir links em nome de alguém, e cada pedido novo invalida o link anterior. O limite de lá se confere antes da 1ª conta.
- **O código do link aparece no registro da hospedagem**, no endereço da página. Ele vale uma vez e por 1 hora.
- **O README cita o ADR-0005 para a ordem das migrações, e o ADR não fala de migração.** A tarefa 1.1 tira a citação.
- **Não coube folga.** Se o Portão 1 acrescentar tarefa, o fechamento (7.1 e 7.2) vira roteiro à parte, ou a change se divide.

## Fora de escopo

As telas de notícias e de eventos, o edital, trocar a senha estando dentro do painel, criar conta pela tela, qualquer conta em produção,
ligar o painel em produção, o Resend de verdade, a atualização das dependências (Q12 (a), próximo grupo) e qualquer conteúdo real.

## Capacidades

- **`entrada-no-painel`:** 6 requisitos novos e 4 modificados.
- **`camada-de-dados`:** 1 novo e 2 modificados. **`fundacao-e-ci`:** 1 novo e 1 modificado.
- **`publicacao-do-site`:** 1 modificado, com a exceção da Q9 (a).

## Impacto

- **Código:** `src/features/entrada/`, `src/app/(painel)/`, `src/lib/supabase/`, `src/proxy.ts` ou o que ele chama, o campo de senha, os
  ícones e a vitrine, as migrações `0020`, `0021` e `0022`, o `config.toml` do banco local, `scripts/` e `tests/`. **Nenhuma dependência nova.**
- **Documentos:** PLANO, `SEGURANCA.md`, `DADOS-PESSOAIS.md`, `REFERENCIA-VISUAL.md`, README e `.claude/agents/dev-dados.md`.
- **Guardião:** checklist inteiro.
