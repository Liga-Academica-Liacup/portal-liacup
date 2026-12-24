# Design · entrar-no-painel

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto supõe a opção recomendada em cada Qn.

**Lido no repositório, no `282fa75`:**

- O teste da AS-11 exige `await exigirPapelDaDiretoria(...)` como primeira instrução de toda ação e rota. Ele não olha páginas, e a lista de
  exceções tem uma só, a rota da imagem.
- O endereço do banco entra no código no build. O build do e2e de hoje aponta para o banco falso, que não tem serviço de contas.
- `controle_de_origem` (`0008`) tem um resumo e um momento, com índice pelos dois, nenhuma política e prazo de 24 h. Nada escreve nela.
- `camada-de-dados` proíbe função exposta com o poder do dono executável pelo público, salvo exceção nomeada com motivo.
- O anexo `relatorios` do CI, público, leva o relatório do Playwright quando algo falha, e o rastro grava o que foi digitado.

**Informado pelo líder técnico, da documentação e do código do Supabase, em 23/12/2026:**

- Limites por endereço: 150 entradas por 5 minutos. As chamadas do nosso servidor saem todas com o endereço dele.
- O banimento é conferido antes da senha: a conta banida é denunciada com qualquer senha. Por isso a tela não repassa o motivo.
- Token de conta banida é recusado na leitura do usuário. O tempo máximo de sessão, no Supabase, é só do plano pago.

**Não verificado, a provar por teste:** a conta com exclusão suave no login e na leitura do usuário; a forma codificada do endereço no
`src/proxy.ts`; o endereço de quem visita, como a Vercel o informa; a diferença de tempo do Auth entre e-mail que existe e que não existe.

## Decisões

### D1. O interruptor (Q2 (a))

- `PAINEL_PUBLICADO`, lido a cada pedido. Só o texto exato `true` liga. A regra mora num arquivo só, como a da R2.
- **`SITE_PUBLICADO` vence.** Não publicado, `/painel` dá o 307 de sempre. Publicado e com o painel desligado, `/painel`, `/painel/...` e
  `/painel.<extensão>`, também em forma codificada, dão o 404 normal.
- **Barrar o endereço não basta:** uma ação de servidor pode ser chamada por POST em qualquer endereço, inclusive `/` com o site não
  publicado. Por isso cada ação confere ela mesma **os dois** interruptores.
- As páginas ficam fora da lista única, que alimenta menu, rodapé, mapa do site e Lighthouse. Levam `noindex` e não são guardadas. O
  `robots.txt` não cita `/painel`.
- **Valores:** produção sem a variável até a `aceite-da-r3`; prévias com `true`; `release/1.0.0` com `false`. Quem os põe é o Gabriel, no fim
  do grupo. Até lá, a prévia responde 404.

### D2. A sessão (Q5 (a), Q6 (a))

- Cookie `httpOnly`, `Secure`, `SameSite=Lax`, só no caminho `/painel`: as páginas públicas nunca o recebem. O `httpOnly` não é o padrão da
  biblioteca, e se põe.
- **Tudo no servidor.** O navegador não fala com o Supabase, e a política de conteúdo não muda.
- A renovação acontece no `src/proxy.ts`, e só em `/painel`.
- **A confiança vem de perguntar** ao serviço de contas a cada pedido, nunca do cookie nem de um token só conferido aqui.
- **12 horas sem uso:** é a validade do cookie, estendida a cada visita. **Limite:** quem copiou o cookie não é parado por ela; quem para é o
  "Sair", o banimento ou a retirada do papel.
- **"Sair"** encerra as sessões da conta em todos os aparelhos. **Limite:** um token já copiado ainda vale para o banco até vencer, no máximo
  1 hora, com o papel conferido a cada consulta.

### D3. As duas guardas (Q3 (a))

| Guarda | Quem começa por ela | O que confere | Se falhar |
| --- | --- | --- | --- |
| `exigirPapelDaDiretoria` | toda página, ação e rota do painel | os dois interruptores, a sessão, o banimento, a exclusão e o papel | 404 com o painel desligado; senão, leva a `/painel/entrar`, e o cookie é apagado |
| `exigirPainelNoAr` | só as exceções nomeadas: a página e a ação de entrar | os dois interruptores | 404 |

- As duas moram em `src/lib/`, porque uma feature não importa de outra. O destino é fixo e nunca vem do pedido (AS-05).
- **Uma página não consegue apagar cookie**, só uma ação ou o `src/proxy.ts`. Quando a guarda recusa numa página, quem apaga é o proxy, no
  pedido seguinte, o de `/painel/entrar`. A tela de entrada nunca leva sozinha ao painel, para os dois não ficarem se chamando.
- A ação "Sair" começa pela guarda do papel: quem já não pode é desconectado por ela, e não precisa de exceção.
- O teste passa a exigir a guarda também em toda página do grupo `(painel)`, e a segunda guarda nas exceções. A moldura (`layout`) não conta.
- **Conta apagada:** a exclusão suave limpa o papel (medido na change anterior), então a guarda a recusa por falta de papel. O teste devolve o
  papel, como a célula do banco, para ver se a recusa se mantém. Se não se mantiver, a tarefa para e vai ao gestor.

### D4. Entrar

- Ordem: interruptores, forma dos dois campos, limite de tentativas, serviço de contas, papel.
- Forma: e-mail com até 254 caracteres; senha não vazia, com até 72 bytes. A senha é usada como foi digitada, sem cortar espaço.
- **Uma frase só** para senha errada, e-mail inexistente, conta banida e apagada. Conta certa sem papel é desconectada na hora e recebe a de
  "sem acesso": só a vê quem já tem a senha.
- Serviço fora ou lento dá uma terceira frase. A mensagem do Supabase nunca vai à tela nem ao registro; o registro diz só o motivo, de uma
  lista fechada, sem e-mail nem endereço.
- **Limite:** o tempo de resposta é o do Auth. A suíte mede os dois casos e registra, sem limiar.

### D5. O limite de tentativas (Q4 (a))

- **A `0019` cria uma função e nenhuma tabela:** as tentativas vão para `controle_de_origem`. Ela recebe o tipo de tentativa e os resumos,
  apaga as linhas com mais de 24 h, conta, registra e responde só "pode" ou "não pode". Contar e registrar é um passo só, para pedidos
  simultâneos não passarem juntos. Os números ficam dentro da função, e não no pedido.
- **Já nasce com os dois tipos**, entrar e recuperar, para a change seguinte não pedir outra migração. Recuperar, em 1 hora: 3 por e-mail e
  10 por endereço.
- **O resumo** é o `resumirOrigem` que existe, com um prefixo por tipo. E-mail em minúsculas, sem espaço nas pontas. Endereço IPv6 pelo
  prefixo de 64 bits. O endereço é o que a hospedagem informa, nunca um cabeçalho que o visitante escreve; confere-se na prévia.
- **Sem sal ou sem resposta da função, ninguém entra**, e a tela diz que está indisponível. Falhar aberto tiraria o limite em silêncio.

**Quem pode chamar a função direto:** qualquer um com a chave pública. Ela precisa do poder do dono, porque a tabela não tem política.
Por isso entra como exceção nomeada no verificador. O que isso permite:

| Tentativa | Por que não dá, ou o que sobra |
| --- | --- |
| trancar a conta de alguém pela função | sem o sal, não se calcula o resumo dela |
| ler quem tentou | a função só responde sim ou não, e só sobre o resumo recebido |
| encher a tabela com resumos inventados | há um teto de linhas; cheio, saem as mais antigas. Ninguém fica trancado, e o limite enfraquece |
| trancar alguém **pela tela**, errando de propósito | **dá, por 15 minutos**, com 30 erros de vários endereços. É o custo de limitar por e-mail |

**Dado pessoal:** resumo de e-mail e de endereço é dado pseudonimizado. O `DADOS-PESSOAIS.md` ganha a linha: finalidade, conter quem tenta
adivinhar senha; base, legítimo interesse, sem revisão jurídica, como as outras; prazo, 24 h. A limpeza acontece na tentativa seguinte;
sem nenhuma, a purga manual continua valendo.

**Os tipos gerados** ganham a função. O `tipos.ts` é o esquema de produção, e o job "Tipos do banco" o compara no push do merge. Por isso a
`0018` e a `0019` vão a produção depois do Portão 2 do grupo e **antes** do merge, como a `0017` (ajuste do gestor na Q4): o job já encontra
produção migrada.

### D6. As provas

- **Suíte própria**, com configuração própria do Playwright, porque precisa de outro build, com o endereço do banco de verdade. Roda igual
  contra o banco local (`npm run test:painel:local`, também no CI) e contra o projeto de teste (`npm run test:painel`), e recusa produção
  antes de qualquer pedido.
- As contas nascem e morrem no teste, com senha sorteada na hora: administrador, editor, sem papel, banida e apagada.
- **Nada do que ela digita sai da máquina:** sem rastro, vídeo nem print, e o relatório dela fica fora dos anexos do CI, que são públicos.
- **LB-22:** a credencial é lida do protótipo na hora, usada na tela de entrada e recusada. A mesma execução vê uma conta certa entrar, para
  a recusa não vir de uma tela quebrada. A falha não mostra o valor.
- **LB-34 e AS-01:** `/painel` com sessão aberta, em HTML e RSC, sem `Access-Control-Allow-Origin`, sem o valor de prova e sem poder ser
  guardada.
- **Regra A:** os quatro servidores do e2e de hoje sobem com o painel desligado; mede-se `/painel`, os endereços abaixo e o POST de cada ação
  em `/`, em `/sobre` e em `/painel/entrar`. O identificador de cada ação vem do build.
- **Telas:** sete larguras, 320 px e zoom de 200%, axe, teclado, alvos, sem JavaScript, e os estados vazio, erro e carregando.
- **Não medido:** a entrada no motor do iPhone, se ele recusar cookie seguro em `http` local. Nesse caso, mede-se só a tela, e isso é dito.

### D7. O CI (Q7 (a))

| Job, todos ao mesmo tempo | O que leva |
| --- | --- |
| Conferências | artefatos, ações, specs, tipos, lint, formatação, tokens, unidade, build com valor de prova e a busca dele |
| Banco e painel | políticas no banco local e a suíte do painel |
| Ponta a ponta, larguras | dois jobs: 360, 430, 768 e 1280 (534 s de teste, dois de cada vez); 390, 480 e 1024 (402 s) |
| Ponta a ponta, em série | os três dos estados, um depois do outro (307 s), e os dois do WebKit (75 s) |
| Desempenho | build com o banco falso, prints e Lighthouse |
| `Verificacoes` | só confere os outros |

- **O job final** roda sempre e falha se qualquer outro não terminou com sucesso. Sem isso, job pulado contaria como verde na regra da `main`.
  O nome não muda, e nenhum painel muda.
- Dividir só por `--shard` não serve: projeto com dependência roda inteiro em cada parte. Os em série rodam num job próprio, sem a
  dependência das larguras, que só existe porque dividem o mesmo banco falso.
- **Nada se perde** (condições do gestor, 24/12/2026): um teste lê o `ci.yml` e o `playwright.config.ts` e exige cada projeto em exatamente um
  job. E o próprio `Verificacoes` soma os casos que passaram e os pulados em cada parte e compara com a suíte inteira: o total, com o que o
  Playwright lista na mesma execução; os pulados, com um número versionado (hoje 28). Parte sem contagem, ou soma diferente, dá vermelho.
- **O tempo medido** no CI de verdade vai ao relatório e ao Portão 2 do grupo.
- Nenhum desses jobs cita segredo. O teste do valor de prova passa a cobrar isso de todos. Os três jobs da `main` não mudam.

### D8. A tela e os textos

Do protótipo: fundo `--color-accent-800`, cartão central, logo, os dois campos, "Mostrar" e "Ocultar" na senha, linha de erro anunciada e
"Voltar ao site". **A caixa da credencial de demonstração não entra**, e é escondida antes de qualquer print do protótipo.

| Texto | Origem |
| --- | --- |
| "Painel LIACUP" · "Acesso restrito à diretoria" · "E-mail" · "Senha" · "Mostrar" · "Ocultar" · "Entrar no painel" · "Voltar ao site" | protótipo |
| "E-mail ou senha incorretos." | provisório |
| "Esta conta não tem acesso ao painel. Fale com quem administra o portal." | provisório |
| "Muitas tentativas. Espere 15 minutos e tente de novo." | provisório |
| "Não foi possível entrar agora. Tente de novo em alguns minutos." | provisório |
| "Digite um e-mail válido." · "Digite a senha." | provisório |
| "Entrando" · "Você entrou como" · "Sair" | provisório |

O campo de senha é um tipo novo do `Campo`, com fonte de 16 px, colar permitido e o gerenciador de senhas do navegador funcionando. O e-mail
digitado fica depois do erro; a senha, não.

### D9. O que vai para a `recuperar-a-senha` (Q1 (c), Q8 (a))

Fica escrito para não se perder; a change de lá o transforma em spec.

- **Pedido** em `/painel/recuperar-senha`: mesma resposta e mesmo tempo com e sem conta, porque o envio acontece depois da resposta.
- **Troca** em `/painel/nova-senha`: abrir o link não o gasta, porque robôs de e-mail abrem links; só o envio do formulário o gasta. Vale uma
  vez e por 1 hora. Trocada a senha, todas as sessões acabam. Proposta de senha: de 12 caracteres a 72 bytes, sem exigir símbolo.
- **O endereço da troca não pode vazar pelo `Referer`:** usar `same-origin`, e não `no-referrer`, com o qual o formulário sem JavaScript manda
  origem nula e a ação seria recusada. A provar.
- **O envio se prova** no banco local, com a captura de e-mail ligada. No projeto de teste, com o link gerado pela administração do teste: sem
  SMTP próprio, o Supabase só manda à própria organização, e o modelo não se edita em projeto novo do plano gratuito.
- **Do Gabriel, antes da `aceite-da-r3`:** a conta no Resend; os registros SPF, DKIM e DMARC no Registro.br; no Supabase de produção, o SMTP,
  o modelo do e-mail, o endereço do site, a validade do link e a senha mínima.
- **O fechamento do grupo:** as quatro obrigações do PLANO, copiadas no fim do [tasks.md](tasks.md).

### D10. Quem entra

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `src/proxy.ts`, `src/lib/`, as ações de `src/features/entrada/`, `supabase/`, `package.json` e, só nesta change, `scripts/` e os testes dessas partes |
| `dev-frontend` | `src/app/(painel)/`, os componentes e, só nesta change, o `ci.yml`, como na `completar-ci-do-novo-fluxo` |
| `qa-acessibilidade` | `tests/` e as configurações do Playwright |
| `guardiao-visual` | os prints da change |
| Líder técnico | documentos, `ambiente-decidido.txt` e `relatorio.md` |
| `revisor`, `guardiao-appsec` | nada |

## Riscos e contrapartidas

- [O interruptor ligado em produção por engano] → sem conta lá, ninguém entra; o cadastro público está fechado.
- [A atualização do `supabase-js` muda a leitura pública] → as suítes de leitura, de políticas e do banco com falha rodam antes e depois.
- [A `0019` no projeto de teste antes do merge] → só acrescenta uma função; nada no ar a chama.
- [O CI dividido esconder um teste] → o teste de projeto em um job só, e a contagem comparada.
- [Cada pedido do painel pergunta ao serviço de contas] → uma ida a mais por página, para poucas pessoas; em troca, banir vale na hora.

## Plano de implantação

Esta change fecha sem PR, com o Portão 2 local. A `0019` vai ao banco local e ao projeto de teste. Em produção, vai com a `0018`, no mesmo
passo do Gabriel, depois do Portão 2 do grupo e antes do merge. Voltar atrás: desligar o interruptor; a função pode ficar.
