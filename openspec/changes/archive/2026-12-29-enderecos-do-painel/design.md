# Design · enderecos-do-painel

## Contexto

O motivo e a Q1 estão na [proposta](proposal.md). O texto supõe a opção recomendada. O desenho foi ensaiado em 28/12/2026 numa cópia fora do
repositório, no `next start`, com um serviço de contas falso, no Chromium: 18 de 18 passos no endereço do painel e 18 de 18 na prévia simulada,
com e sem JavaScript, sem erro no console. O resultado está no `relatorio.md`.

**Como está no `d12860f`:** no endereço do painel, `/` desvia com 307 para `/painel`; `/painel...` passa; `/robots.txt` passa; o resto é 404. Os
endereços das telas são constantes de `src/lib/utils/painel-publicado.ts`, iguais nos dois lados, e servem a três coisas: reconhecer o pedido,
escrever links e desviar.

**O que o ensaio achou:** quando uma ação chamada com JavaScript desvia, o Next busca o destino por dentro e entrega a resposta à tela. No
`next start`, essa busca vai a `localhost`, que é o **lado do site**. Hoje o destino é `/painel`, que ali é 404, e o navegador navega do jeito
comum. Com `/`, que ali existe, **entrar e trocar a senha mostravam a página inicial do site** no lugar do painel. O D1 fecha isso com uma marca.

## Decisões

### D1. O interruptor acha a página por dentro

No lado `painel`, com ele no ar, **todo caminho é reescrito para `/painel` mais o caminho**, menos `/robots.txt`. O endereço na barra não muda.

| Pedido em `painel.liacup.com.br` | Página por dentro | Resposta |
| --- | --- | --- |
| `/` | `/painel` | o início, ou o desvio da guarda para `/entrar` |
| `/entrar`, `/recuperar-senha`, `/nova-senha` | `/painel/entrar` e as outras | a tela |
| `/robots.txt` | sem reescrita | o arquivo do painel |
| `/sobre`, `/sitemap.xml`, `/nao-existe` | `/painel/sobre` e os outros, que não existem | 404 |
| `/painel`, `/painel/entrar` | `/painel/painel`, `/painel/painel/entrar`, que não existem | 404 (Q1) |

- **A marca do pedido interno.** No lado do painel, o interruptor põe `x-pedido-do-painel` nos cabeçalhos do pedido, e o Next os copia nessa busca
  por dentro. No lado do site, pedido com a marca recebe 404 sem corpo, com `no-store`, e o navegador busca a tela pelo endereço certo. Ela só
  fecha: quem a escrever de fora ganha esse 404, e o lado continua vindo só do `Host`. Não volta na resposta, e a prévia não a usa.
  **Descartados:** o destino com o endereço completo, que o Next também busca em `localhost` (lido no código); e o início num endereço que não seja
  `/`, que contraria o pedido do Gabriel.
- **`/` vira `/painel`, sem barra no fim.** A busca (`?codigo=`, `?aviso=`) vai junto.
- O prefixo entra no começo do caminho já lido pelo Next, e a origem é a do pedido: `//outro.site` e `/%2e%2e/sobre` não saem dele. Tem teste.
- A 404 é a mesma da irmã, sem a moldura do site, e o link dela leva a `/`.
- **O prefixo ainda aparece por dentro:** o Next escreve a página de dentro em `x-middleware-rewrite` e em `x-nextjs-rewritten-path`, e o nome da
  pasta, nos dados da página. Só com o painel no ar, e não diz nada que a tela não diga. Limite declarado, na §3.
- **Descartado: mover a pasta para a raiz.** Colidiria com a página inicial do site, e a prévia, que tem os dois juntos, perderia o painel.

### D2. `/painel/...` no endereço do painel não existe (Q1 (a))

Sai do D1, sem regra própria. **Descartado: o desvio para o endereço curto.** O domínio nunca existiu, e ninguém tem o endereço antigo; o desvio
seria mais uma regra para manter, e levaria o código do link por mais um endereço.

### D3. Um lugar só diz os endereços

- **Dois conceitos, dois nomes.** O **caminho de dentro** (`/painel/entrar`) é fixo e só serve ao interruptor e à sessão. O **endereço da tela**
  depende do lado: sem prefixo em `painel`, com `/painel` em `junto`. Os dois moram em `src/lib/utils/`.
- **No servidor** (páginas, ações e guarda), uma função recebe o lado do pedido, que já se lê pelo `Host`, e devolve os endereços. A página entrega
  ao link o endereço pronto, e não o caminho de dentro, que iria no HTML.
- **No navegador** (componentes de cliente e os `error.tsx`), um contexto que o `layout.tsx` do painel preenche com o lado. Sem o contexto, vale o
  endereço curto, o de produção: a prévia é o caso especial. Ele mora em `src/lib/`, e não na feature `entrada`, porque as próximas features do
  painel também vão precisar dele, e uma feature não importa de outra.
- **Descartado: `usePathname`.** Com a reescrita, o servidor pode ver o caminho de dentro, e o navegador, o de fora: a tela sairia com um endereço
  e trocaria para outro. **Descartado: link relativo.** `entrar` a partir de `/` e de `/painel` leva a lugares diferentes.
- **A guarda recebe um nome, e não um endereço.** Hoje "Sair" passa a ela o endereço do aviso. Calculá-lo no argumento rodaria código antes da
  guarda, e a barreira da AS-11 reprova. O argumento vira um valor fixo, e a guarda calcula o endereço depois de conferir o lado.
- O destino continua fixo no código, escolhido pelo lado, e nunca escrito pelo pedido (AS-05).
- **Fora do painel, nada importa o contexto:** as páginas públicas não podem ganhar arquivo nem dado.

### D4. A sessão compara o caminho de dentro

A renovação do cookie reconhece a entrada, onde apaga, e as duas telas da recuperação, onde não faz nada. Ela passa a receber do interruptor o
caminho de dentro. Se comparasse o de fora, `/entrar` renovaria a sessão em vez de apagá-la, sem erro na tela.

**Consequência:** no endereço do painel, todo caminho menos `/robots.txt` é do painel, e a sessão se renova também num endereço que não existe. Hoje
já é assim em `/painel/nao-existe`.

### D5. O e-mail

O modelo `supabase/modelos/troca-de-senha.html` passa a `{{ .SiteURL }}/nova-senha?codigo={{ .TokenHash }}`. A _Site URL_ não muda.

| Onde | Quem troca o modelo |
| --- | --- |
| Banco local | esta change: ele lê o arquivo |
| Projeto de teste | gestor ou Gabriel, colando o arquivo. Não segura a change: nenhum teste manda e-mail por ele |
| Produção | já é o passo 12 do `roteiro-do-resend.md`; muda só o endereço da prova, no fim do roteiro |

Na prévia, o link do e-mail leva a `painel.localhost`, como hoje, porque a _Site URL_ é uma por projeto.

### D6. O que não muda

- **Lado `site`:** `/painel...` é 404, ou 307 com o site não publicado. `/entrar`, `/recuperar-senha` e `/nova-senha` são endereços que não
  existem, sem regra nenhuma: a resposta é a de qualquer outro, até nos cabeçalhos.
- **Painel desligado:** `GET` e `HEAD` levam com 307 à raiz do site; outro método recebe 404 sem corpo. A reescrita só roda depois dessa conferência.
- **Lado `junto`:** como hoje, com `/painel`.
- A guarda em toda página e ação, as 7 exceções da AS-11, o cookie `__Host-liacup-painel`, os cabeçalhos do painel e o que escapa do interruptor.
- **A barra no fim** (Q6 (a) da irmã): `/entrar/` recebe o 308 do Next para `/entrar`, e depois a resposta de verdade.

### D7. A Q7 (a)

"Voltar para a entrada" entra no `recuperar-senha/error.tsx`, com o componente e o texto que já existem, como na tela da troca. O foco continua no
link que recarrega. O comentário de `tipos.ts:39` passa a dizer que `sem-acesso` também troca o formulário.

### D8. As provas

- **As listas do lado do site ficam com as duas formas**, `/painel/entrar` e `/entrar`: nenhuma perde endereço. Na suíte do painel, os apoios
  separam o endereço no painel do endereço na prévia.
- **Cuidado com `/`:** ele casa com quase tudo. Onde o teste usa o início do painel como começo ou fim de texto (`startsWith`, `**` mais o
  caminho, `${PAINEL}/x`), a comparação passa a ser do endereço inteiro. Sem isso, um teste ficaria verde sem provar nada.
- **As barreiras.** A do link para a entrada reconhece a entrada pelas constantes: passa a reconhecer também `/entrar` escrito e a forma nova do D3,
  em qualquer arquivo de `src/`, com cada forma vista vermelha. A da guarda acha a página pela pasta, que não muda; ganha o caso do argumento que
  roda código.

**Os valores esperados que mudam, e só eles** (no endereço do painel; os da prévia ficam):

| Teste | De | Para |
| --- | --- | --- |
| `src/proxy-dos-dois-lados.test.ts`, a raiz | 307 para `/painel` | mostra `/painel` por dentro, com a busca |
| O mesmo, "o painel passa" | `/painel...` passa | `/`, `/entrar` e as outras mostram a página de dentro; `/robots.txt` passa |
| O mesmo, "o resto é não encontrado" | mostra `/_sem-pagina` | mostra `/painel` mais o caminho; `/painel...` entra na lista |
| `src/proxy.test.ts`, "publicado e ligado" | `/painel...` passa | mostra `/painel` mais o caminho; entram os curtos; os cabeçalhos iguais |
| `src/lib/supabase/sessao.test.ts`, a guarda | `/painel/entrar` | `/entrar`; caso novo na prévia, com o valor antigo |
| O mesmo, a sessão no interruptor | pedidos a `/painel...` | pedidos aos curtos, com o mesmo resultado |
| O mesmo, "fora do painel não toca na sessão" | `/`, `/sobre` e `/painelx`, no endereço do painel | `/robots.txt` ali; os três, na prévia (D4) |
| `src/features/entrada/acoes.test.ts` | `/painel` · `/painel/entrar`, com e sem aviso | `/` · `/entrar`, com e sem aviso |
| `acoes-da-recuperacao.test.ts` | `/painel`, com e sem aviso | `/`, com e sem aviso |
| `VoltarParaEntrada.test.tsx`, `recuperacao.test.tsx` | `/painel/entrar` · `/painel/recuperar-senha` | `/entrar` · `/recuperar-senha`; casos novos na prévia |
| `paginas-do-painel.test.tsx`, os links | os quatro com `/painel` | os curtos; casos novos na prévia |
| O mesmo, o pedido sem internet | um link só | dois: o que recarrega, com o foco, e "Voltar para a entrada" (D7) |
| `tests/barreiras/email-da-troca.test.mjs` | `{{ .SiteURL }}/painel/nova-senha` | `{{ .SiteURL }}/nova-senha` |
| `tests/barreiras/link-para-a-entrada-do-painel.test.mjs` | duas constantes | as formas novas, sem perder nenhuma antiga |
| `tests/banco/sessao-do-painel.test.ts` e `recuperar-senha.test.ts` | recusa leva a `/painel/entrar` | a `/entrar` |
| `tests/painel/apoio.ts` e `apoio-da-recuperacao.ts` | os quatro endereços com `/painel` | os curtos, e os da prévia à parte |
| `tests/painel/dois-enderecos.painel.ts`, no painel | `/` dá `307 /painel`; `/painel/entrar` dá 200 | `/` dá `307 /entrar`, sem sessão; `/entrar` dá 200; `/painel...` dá 404 |
| `tests/painel/recuperar.painel.ts` | link em `/painel/nova-senha`; "foi para /painel" | em `/nova-senha`; "foi para /" |
| `tests/painel/telas-da-recuperacao.painel.ts` | "sem internet" sem saída; chega a `/painel` | com "Voltar para a entrada"; chega a `/` |

**Só crescem, sem mudar o esperado:** `tests/dois-enderecos.ts` (os endereços curtos, cada um com o seu par que não existe),
`painel-desligado.spec.ts` e `painel-desligado-dois-enderecos.spec.ts` (os contadores sobem), `AvisoDaChegada.test.tsx`, e
`painel-publicado.test.ts`, que continua a reconhecer o caminho de dentro e ganha a tabela dos endereços por lado. Os outros arquivos de
`tests/painel/` mudam pelos apoios. **Sem mudança esperada:** os casos de hoje da `acoes-e-rotas-com-guarda.test.mjs`.

Fora da lista, vale a regra D da proposta. Teste apagado, limite afrouxado, caso pulado ou verificação a menos param a change.

### D9. Quem escreve o quê

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `src/proxy.ts`, `src/lib/` (menos o contexto), as duas `acoes*.ts` de `src/features/entrada/`, `supabase/modelos/` e os testes dessas partes, inclusive `tests/banco/` e o do e-mail |
| `dev-frontend` | `src/app/(painel)/`, o contexto e o resto de `src/features/entrada/`, com os testes |
| `qa-acessibilidade` | `tests/`, fora os do `dev-dados` |
| `guardiao-visual` | os prints da change |
| Líder técnico | documentos, roteiros, `ambiente-decidido.txt`, `relatorio.md` e o Git |
| `revisor`, `guardiao-appsec` | nada |

## Riscos e contrapartidas

- [Depois de entrar, a tela mostra a inicial do site] → aconteceu no ensaio, e a marca do D1 fecha. A suíte confere a página, e não só o endereço.
- [Na Vercel, a busca por dentro sai de outro jeito] → pelo código, ela vai ao próprio endereço do painel; simulada, os 9 passos com JavaScript
  passaram. Se for ao do site, a marca vale igual, desde que atravesse a hospedagem. Sem prova até haver domínio e painel ligado: `aceite-da-r3`.
- [A reescrita com link e com ação nunca foi vista na Vercel] → a prévia não a usa. A mesma técnica já mostra a página em construção em produção.
  A prova com o painel ligado vai para a `aceite-da-r3`.
- [Um link esquecido com `/painel` no endereço do painel] → vira 404, e não falha em silêncio. A suíte procura `/painel` em todo link das telas.
- [O modelo do projeto de teste fica com o endereço antigo] → só alcança e-mail pedido de uma prévia, e o link já não abre fora da máquina.
- [Página pública ganha arquivo do painel] → os prints, o retrato da R1 e a comparação das respostas do site com as de antes.

## Plano de implantação

1. Portão 2 local e, depois dele, o PR único do grupo. Nada muda em produção até o merge, e depois dele o painel continua desligado.
2. Na prévia: o painel junto do site, com `/painel`, os cabeçalhos e o cookie.
3. Depois do merge: o domínio na Vercel e o CNAME, pelo `roteiro-do-fechamento.md` da irmã.
4. **Voltar atrás:** antes do merge, desfazer o commit. Depois, uma change de correção: com o painel desligado, ninguém percebe.
