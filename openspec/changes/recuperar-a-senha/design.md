# Design · recuperar-a-senha

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto supõe a opção recomendada em cada Qn.

**Lido no repositório, no `7122eec`:**

- A `0019` calcula as travas e o resumo no `declare`, antes de conferir a forma do texto (A14), e apaga as linhas mais antigas ao passar de
  30.000, mesmo as recentes (A2). Ela já está no projeto de teste.
- `contar_tentativa` já aceita o tipo `recuperar`: em 1 hora, 3 por e-mail e 10 por endereço.
- A suíte do painel sorteia um sal **a cada execução**, e as prévias terão outro. Os dois usam o mesmo projeto de teste.
- O cliente da sessão usa o fluxo `pkce`, que grava um cookie auxiliar ao pedir a recuperação.
- `sair` leva à entrada mesmo quando o serviço não respondeu, e não avisa.
- O `src/proxy.ts` renova a sessão em todo endereço do painel, menos na entrada.
- O site já manda `Referrer-Policy: strict-origin-when-cross-origin` em toda resposta.
- O protótipo não tem "Esqueci minha senha" nem telas de recuperação.

**Lido na documentação do Supabase em 26/12/2026** ([limites](https://supabase.com/docs/guides/auth/rate-limits),
[envio](https://supabase.com/docs/guides/auth/auth-smtp), [modelos](https://supabase.com/docs/guides/auth/auth-email-templates),
[mudança de 03/06/2026](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier)):

- Por endereço de quem chama, em 5 minutos: 150 entradas e renovações, 30 conferências de link e 30 pedidos de recuperação. Para o serviço,
  todos os visitantes do site são um endereço só, o do nosso servidor.
- Um pedido de recuperação por conta a cada 60 segundos. Pedido repetido antes disso não manda outro link, e o anterior continua valendo.
- Sem SMTP próprio, só manda a quem é da equipe do projeto, e 2 por hora. Com SMTP próprio, 30 por hora, ajustável.
- No plano gratuito, projeto criado a partir de 03/06/2026 só edita o modelo do e-mail com SMTP próprio.
- Robôs de e-mail abrem links e gastam o link comum. O modelo aceita o código e o endereço do site, para montar o nosso.

**Não verificado:** o tempo da resposta do pedido na Vercel, onde o envio acontece depois dela. A suíte o mede com o site na máquina.

## Decisões

### D1. O tempo da recusa (A1, A15)

- Toda resposta de `entrar` que **chegou à contagem** e não entrou só sai depois de um **piso de 1 segundo**, contado do início da ação. O
  piso é maior que as medianas medidas: 119 e 35,5 ms no banco local; 269,5 e 179 ms no projeto de teste.
- O erro de campo sai na hora. Ele não consulta ninguém e não diz nada sobre a conta.
- O `tempos.painel.ts` ganha limiar: nenhuma resposta abaixo de 1 segundo, e as duas medianas a no máximo 50 ms uma da outra.
- **Limites:** com o serviço mais lento que o piso, a diferença volta a aparecer; e quem fala direto com o serviço não passa por ele.

### D2. A contagem só atende o site (Q1 (a); A2, A14)

- **A prova** é o `resumirOrigem` com um prefixo próprio, que nenhum tipo de tentativa usa. Vai em cada chamada, do site ao banco.
- **O banco guarda só o sha256 dela**, numa tabela nova, com RLS, sem política e sem concessão ao público nem à diretoria.
- **A `0020` apaga a função antiga e cria a nova**, com um parâmetro a mais. Sem apagar, as duas conviveriam, e a antiga continuaria aberta.
- **Ordem dentro da função:** a forma dos textos, a prova, e só então as travas, os resumos e a contagem. A recusa não grava nada e não
  repete o que recebeu.
- **A tabela aceita mais de um registro**, cada um com um rótulo do ambiente. É preciso: o projeto de teste atende as prévias e cada
  execução da suíte. A suíte registra a própria prova no começo e a apaga no fim, com sucesso ou com falha.
- **O teto continua**, como segurança do tamanho. Agora só o site chega a ele.

**O registro** é um script, `scripts/registrar-prova-da-contagem.mjs`, com o projeto dito por extenso, como os outros. Ele lê o sal sem
mostrar, grava só o resumo com o rótulo, e lista os rótulos que existem. Para produção, só aceita a chave do terminal, como a contagem.

| Ambiente | Quem registra | Quando |
| --- | --- | --- |
| Banco local e suíte | a própria suíte | a cada execução |
| Prévias (projeto de teste) | Gabriel | com o sal, antes do PR |
| Produção | Gabriel | com o sal, no passo das migrações, depois do Portão 2 do grupo (gestor, 26/12/2026). O painel continua desligado lá |

**Trocar o sal:** registrar o novo, trocar na Vercel, implantar, apagar o registro antigo. Fora dessa ordem, ninguém entra.

### D3. A saída de quem foi trancado (Q2 (a); A4 do guardião)

- O limite de 30 erros por e-mail não muda. O pedido de link tem contagem própria, e errar a senha não a gasta.
- **Por que há um link:** o limite por e-mail só fecha depois de 3 pedidos aceitos na última hora. Pelo menos um deles mandou um link, que
  vale 1 hora. O mais novo que chegou ainda vale enquanto o limite estiver fechado.
- A frase da tela é a mesma, e diz para usar o link do último e-mail.
- **Limites:**
  - se a pessoa já gastou o último link e perdeu a sessão, espera até 1 hora;
  - se o envio falhou, não há link, e a tela não pode dizer isso sem revelar que a conta existe;
  - com 30 pedidos de link em 5 minutos, de vários endereços, o serviço de contas para de mandar para todos por alguns minutos;
  - quem pede links direto ao serviço de contas invalida o anterior a cada pedido, e o mais novo da caixa é o que vale.

### D4. O pedido, em `/painel/recuperar-senha`

- Ordem: interruptores, forma do e-mail, contagem, resposta. **O envio acontece depois da resposta**, e o piso do D1 também vale.
- Conta que existe, que não existe, limite estourado e falha no envio dão **a mesma tela**. Só "indisponível" é diferente: falta o sal ou o
  banco, e isso não depende do e-mail.
- O pedido usa um cliente sem sessão, e não o do cookie: o fluxo `pkce` gravaria um cookie no aparelho.
- O endereço do link vem da configuração do serviço de contas, nunca do pedido (AS-05). A falha no envio vai ao registro só com a categoria.

### D5. A troca, em `/painel/nova-senha`

- **Abrir o link não o gasta**, porque robôs de e-mail abrem links. Só o envio do formulário gasta. Sem código, ou com um fora da forma, a
  página mostra "Este link não vale mais" e o caminho para pedir outro.
- **Ordem na ação:** interruptores; forma do código e da senha nova; contagem do tipo "trocar" (Q4); consumo do código; papel; troca;
  encerramento das outras sessões; sessão neste aparelho. Senha fora da forma não gasta o link.

| Caso | O que acontece |
| --- | --- |
| Link vencido, já usado, inventado, ou de conta banida ou apagada | a mesma frase, "Este link não vale mais" |
| Conta sem papel | a frase "sem acesso" da entrada; a senha não muda, e nenhuma sessão fica |
| Senha nova igual à antiga | sucesso, porque o código já se gastou |
| Serviço cai antes de trocar | a tela diz para pedir outro link, se este não funcionar |
| Senha trocada, mas as outras sessões não foram encerradas | entra, com o aviso de que outros aparelhos podem continuar abertos |

- **A senha:** de 12 caracteres a 72 bytes, sem exigir símbolo, com colar permitido e um campo só, com o olho.
- **O proxy não cuida da sessão nas duas páginas novas.** Senão, ele e a ação escreveriam o mesmo cookie na mesma resposta.
- **O código no endereço:** aparece no registro da hospedagem, no histórico do navegador e, dentro do próprio site, no `Referer`. Para outro
  site, a política de hoje só manda a origem. Por isso a mudança prevista no D9 da `entrar-no-painel` não é necessária. Um teste prova.
- **AS-11:** são 4 exceções novas, com nome (duas páginas e duas ações), todas começando por `exigirPainelNoAr`. O total passa de 3 a 7.

### D5-A. A sessão encerrada também fecha o banco (Q5 (a) do gestor, 26/12/2026 16:20; A3 da passagem 2 do guardião)

- **O defeito, medido no banco local:** depois de sair em todos os aparelhos, ou de trocar a senha, o token de acesso guardado ainda lia `mensagens`
  e gravava em `noticias`, direto na API do banco, até vencer, em até 1 hora. Pelo portal, já não entrava.
- **A `0022`** faz a `privado.abre_o_banco()` conferir também se a sessão que o token diz ter ainda existe em `auth.sessions`, e se é daquela conta.
  Token sem sessão não abre. Todas as políticas passam pela função, então nenhuma muda.
- **O que não muda:** a assinatura, o dono, as concessões e quem abre com a sessão aberta. A chave de serviço não passa por ali.
- **Custo:** mais uma busca pela chave a cada consulta da diretoria.

### D6. "Sair" (item 5 do briefing; A7 do guardião)

- **Sem internet:** o envio nem chega ao servidor. A tela continua no painel e diz que a pessoa ainda não saiu. Só essa falha é tratada ali:
  o erro de outra página do painel não pode dizer isso.
- **Serviço fora:** o cookie sai deste aparelho, e a tela de entrada avisa que os outros podem continuar abertos.
- **Como o aviso viaja:** um valor fixo no endereço, de uma lista fechada; qualquer outro é ignorado, e nenhum texto vem do endereço.
  Funciona sem JavaScript. O D5 usa o mesmo, em `/painel`. **Limite:** alguém pode montar um link que mostre o aviso à toa.

### D7. O campo de senha (Q3 (a))

- A caixa tem a largura inteira, como a de e-mail, e o botão fica dentro dela, à direita, com 44 px. O texto não passa por baixo dele.
- Olho aberto enquanto a senha está escondida; olho riscado enquanto está visível. Dois desenhos novos no `Icone`, no mesmo traço.
- **O foco não muda ao trocar:** com o mouse ou o toque, fica no campo; pelo teclado, fica no botão, que é onde a pessoa está. O texto
  digitado e o cursor ficam.
- Sem JavaScript, o botão não existe. O botão nativo do Edge fica escondido.
- Vale na entrada, na senha nova e na vitrine. A §7 da `REFERENCIA-VISUAL.md` ganha a linha, com a palavra do Gabriel.

### D8. Os textos

**Todos os textos novos são provisórios**, e vão ao documento de insumos com os da `entrar-no-painel`.

| Onde | Texto provisório |
| --- | --- |
| Entrada | "Esqueci minha senha" · "Mostrar senha" · "Ocultar senha" |
| Pedido | "Recuperar a senha" · "Digite o e-mail da sua conta do painel." · "Enviar o link" · "Enviando" · "Voltar para a entrada" |
| Pedido, a resposta única | "Se este e-mail tem conta no painel, o link chega em alguns minutos e vale por 1 hora. Procure também no spam. Se você já pediu há pouco, use o link do último e-mail." |
| Pedido, indisponível | "Não foi possível pedir o link agora. Tente de novo em alguns minutos." |
| Troca | "Criar uma senha nova" · "Senha nova" · "Pelo menos 12 caracteres. Uma frase serve." · "Trocar a senha" · "Trocando" |
| Troca, erros de campo | "A senha precisa de pelo menos 12 caracteres." · "A senha é longa demais. Use uma menor." |
| Troca, o link | "Este link não vale mais. Peça outro." · "Pedir outro link" |
| Troca, limite | "Muitas tentativas. Espere 1 hora e tente de novo." |
| Troca, indisponível | "Não foi possível trocar a senha agora. Tente de novo e, se o link não funcionar mais, peça outro." |
| Troca, aviso | "A senha foi trocada. Os outros aparelhos podem continuar abertos." |
| Sair sem internet | "Você ainda não saiu. Confira a internet e tente de novo." |
| Sair, serviço fora | "Você saiu neste aparelho. Os outros podem continuar abertos." |
| E-mail, assunto | "Troca de senha do painel LIACUP" |
| E-mail, corpo | "Alguém pediu para trocar a senha da sua conta no painel da LIACUP. Para criar uma senha nova, abra o link abaixo. Ele vale por 1 hora e só uma vez. Se não foi você, ignore este e-mail: sua senha continua a mesma." |

### D9. As provas

- **No banco local**, com a captura de e-mail ligada (`local_smtp`, hoje desligada): o pedido pela tela, o e-mail lido da caixa capturada, o
  link aberto e a senha trocada. O modelo do e-mail fica versionado em `supabase/`, e é o que o Gabriel cola em produção.
- **No projeto de teste**, com o link gerado pela administração do teste: a troca e as recusas. O envio não se prova ali, e a suíte o diz.
- **O link vencido** só se prova no banco local, envelhecendo o pedido; esperar 1 hora não cabe.
- **O código entra na lista do que não pode aparecer** no registro dos servidores da suíte, com o e-mail e a senha.
- **As três da Q11, vistas vermelhas no código de hoje:** o tempo; 30.000 linhas recentes que apagam a contagem de uma vítima; e a pessoa
  trancada, com os 3 pedidos também gastos, que entra pelo link.
- **O `navegadores.spec.ts:203`** passa a 60 s de prazo, sem mudar nenhuma conferência.

### D10. O fechamento

As obrigações do PLANO estão nas tarefas 7.1 e 7.2, com os passos do Gabriel separados. Três provas novas na prévia:

- **LB-22:** a credencial é lida do protótipo na hora, tentada na prévia e recusada. A saída diz só "recusada" ou "entrou".
- **O endereço forjado (A3):** seis tentativas com o mesmo e-mail inventado, cada uma com um endereço diferente no cabeçalho. Se a sexta é
  recusada pelo limite, a hospedagem usou o endereço de verdade. Se não, o painel não é ligado, e vai ao gestor.
- **O tempo do CI**, contra os 25min44s de antes.

### D11. Quem escreve o quê

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `supabase/`, `src/lib/`, `src/proxy.ts`, as ações de `src/features/entrada/` e, só nesta change, `scripts/` e os testes dessas partes |
| `dev-frontend` | `src/app/`, os componentes de `src/features/entrada/` e `src/componentes/ui/` |
| `qa-acessibilidade` | `tests/`, as configurações do Playwright e, só nesta change, `scripts/testar-painel*` |
| `guardiao-visual` | os prints da change |
| Líder técnico | documentos, roteiros, `ambiente-decidido.txt` e `relatorio.md` |
| `revisor`, `guardiao-appsec` | nada |

## Riscos e contrapartidas

- [Sal trocado sem registrar a prova] → ninguém entra. O README traz a ordem, e a tela diz "indisponível".
- [A suíte cai antes de apagar a própria prova] → a execução seguinte apaga as sobras, como já faz com as contas.
- [O piso segura o servidor por 1 segundo a cada recusa] → são poucas pessoas, e o limite de tentativas corta o excesso.
- [A caixa de e-mail da pessoa invadida abre o painel] → é da natureza da recuperação por e-mail; banir ou tirar o papel vale na hora.
- [A captura de e-mail deixa o CI mais lento] → medido no PR do grupo.

## Plano de implantação

1. A `0020`, a `0021` e a `0022` vão ao banco local e ao projeto de teste durante a change. A `0021` nasceu na implementação: com 30.000 linhas, a
   limpeza da `0020` passava do tempo do banco, e a `0020` já estava no projeto de teste. A `0022` veio da Q5 (a).
2. Portão 2 local, sem PR. Depois, os passos do Gabriel, o PR único e o Portão 2 do grupo.
3. As cinco, da `0018` à `0022`, vão a produção num passo só do Gabriel, **antes do merge**, para o job "Tipos do banco" encontrar produção
   migrada.
4. Voltar atrás: o painel já está desligado em produção; as migrações podem ficar.
