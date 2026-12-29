# Design · painel-em-subdominio

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto supõe a opção recomendada em cada Qn.

**Medido em 28/12/2026 pelo líder técnico**, na internet e numa cópia fora do repositório:

- `www.liacup.com.br` responde 200, e `liacup.com.br` responde 308 para ele. `painel.liacup.com.br` não existe no DNS, que é do Registro.br.
- Com o Next 16.5.3 compilado e a decisão pelo cabeçalho `Host`: em `painel.liacup.com.br`, `/` deu 307 para o painel, `/sobre` 404 e
  `/painel/entrar` 200; em `www`, `/painel/entrar` 404 e `/sobre` 200. O destino do desvio sai relativo.
- Uma ação que redireciona funciona em `painel.localhost`, no Chromium, com e sem JavaScript. Com o `next start`, o Next faz por dentro um
  pedido com `Host: localhost`, que cai no lado do site e recebe 404; o navegador então navega do jeito comum e chega certo.
- O Chromium aceitou o cookie `__Host-…`, `Secure`, com `Path=/`, em `http://painel.localhost`, e não o mandou a `localhost` nem a
  `www.localhost`. O WebKit abre `painel.localhost`, mas não guarda cookie `Secure` por http.
- Os cabeçalhos do D6, postos no interruptor, saem uma vez só no 200, no 404 e no desvio, e o `Referrer-Policy` do painel substitui o do
  `next.config.ts`. A página do site não os recebe.
- Um formulário em `www.localhost` que envia a uma ação em `painel.localhost`: o Next responde 500 e não cria o cookie. O mesmo formulário, no
  próprio painel, cria. Sem JavaScript, no Chromium.
- O Node do Windows não resolve `painel.localhost`. Fora do navegador, o pedido vai a 127.0.0.1 com o cabeçalho `Host`, que o `fetch` não deixa
  pôr e o `node:http` deixa. O `next dev` já aceita `*.localhost`.

**Lido na documentação:**

- `VERCEL_ENV` vale `production`, `preview` ou `development`, ao compilar e ao rodar, e pode ser desligada no projeto
  ([Vercel](https://vercel.com/docs/environment-variables/system-environment-variables)).
- O subdomínio de um DNS de fora se acrescenta em _Settings › Domains_, e o CNAME é próprio de cada projeto, copiado da tela
  ([Vercel](https://vercel.com/docs/domains/set-up-custom-domain)).
- O `noindex` só vale se o robots.txt deixar ler a página ([Google](https://developers.google.com/search/docs/crawling-indexing/block-indexing)).
- O `{{ .SiteURL }}` do e-mail é a _Site URL_ do projeto ([Supabase](https://supabase.com/docs/guides/auth/auth-email-templates)). O nosso pedido
  não manda outro endereço.

**Não verificado:** se a `VERCEL_ENV` está ligada no nosso projeto; o redirecionamento das ações na Vercel; e se ela reescreve o
`x-forwarded-host`. Não achamos documento sobre este último, e por isso só o `Host` é usado.

## Decisões

### D1. De que lado está o pedido (Q1 (a))

O endereço do painel é fixo no código, como o do site. **Uma função só**, ao lado do interruptor do painel, lê o `Host` e responde:

| Onde o site roda | `Host` | Lado |
| --- | --- | --- |
| Prévia (`VERCEL_ENV` é `preview`) | qualquer um | `junto`: site e painel no mesmo endereço, como hoje |
| Qualquer outro caso | `painel.liacup.com.br` | `painel` |
| Fora da Vercel | `painel.localhost` | `painel` |
| Qualquer outro caso | o resto, inclusive ausente ou parecido | `site` |

- **Falha fechada:** com a `VERCEL_ENV` ausente ou desconhecida, vale a separação. O pior caso é a prévia perder o painel.
- Maiúsculas e a porta não contam. `painel.liacup.com.br.outro.site` e `xpainel.liacup.com.br` são `site`.
- O lado é lido **a cada pedido**, e não na compilação. O `Host` só diz onde o pedido chegou; quem decide quem entra continua sendo a guarda.

### D2. O que cada lado responde

| Lado | Situação | Resposta |
| --- | --- | --- |
| `site` | qualquer uma | `/painel…` é a página não encontrada de sempre, ou o 307 com o site não publicado. O resto não muda |
| `painel` | no ar | `/` leva a `/painel`, com 307; `/painel…` abre; `/robots.txt` responde (D6); o resto é 404 |
| `painel` | fora do ar (Q3) | `GET` e `HEAD` de qualquer endereço levam, com 307, à raiz do site; outro método recebe 404 |
| `junto` | qualquer uma | como hoje |

- **Por que outro método não é desviado:** o 307 repete o envio inteiro no destino. Quem estivesse com a tela de entrada aberta na hora de
  desligar o painel mandaria e-mail e senha à página inicial do site.
- O destino do desvio é o endereço oficial do site, que já está no código, e nunca vem do pedido (AS-05).
- **A barra no fim ou dobrada** (Q6 (a)): o próprio Next responde 308 para o mesmo endereço sem ela, antes do interruptor, nos dois lados e já
  antes desta change. Só depois vem a resposta da tabela. Ele repete só o que a pessoa digitou. Fica como limite declarado, com um teste da ordem.
- **O que escapa:** `_next/static`, `_next/image` e as imagens e fontes não passam pelo interruptor em nenhum dos dois endereços, como hoje.
  São iguais para todos e não dizem nada do painel.

### D3. As duas guardas também conferem o endereço

Uma ação de servidor pode ser chamada por qualquer endereço. Por isso `exigirPainelNoAr` responde não encontrado no lado `site`, antes de
qualquer consulta, e `exigirPapelDaDiretoria` já começa por ela. São duas travas independentes: o interruptor e a guarda. As sete exceções
nomeadas da AS-11 não mudam.

### D4. A página de não encontrada do painel

- É **a mesma página do site, sem o cabeçalho e o rodapé dele**, escolhida pelo lado do pedido. Os textos são os que já existem. O link
  "Voltar para a página inicial" leva a `/`, que no painel é `/painel`.
- **Por que não uma página à parte:** o Next manda a 404 da raiz junto de toda página pública. Um componente do painel ali poria pedaços do
  painel no site. Uma página dentro da pasta do painel pediria uma oitava exceção na AS-11.
- Esse link não se carrega antes da hora (`prefetch={false}`), porque abrir a entrada apaga a sessão.

### D5. O cookie (Q2 (a))

- Nome `__Host-liacup-painel`, `Path=/`, sem `Domain`, com `HttpOnly`, `Secure`, `SameSite=Lax` e as 12 horas de hoje.
- **`www` e `painel` são o mesmo "site" para o `SameSite`.** Um formulário em `www` que envie ao painel leva o cookie. Quem o segura é a
  conferência de origem que o Next faz em toda ação, e isso ganha teste.
- Na prévia, o cookie acompanha também as páginas públicas daquele endereço. Elas não o leem.
- Quem tinha sessão numa prévia entra de novo. Em produção, não há sessão nenhuma.

### D6. Os cabeçalhos e o buscador

No lado `painel`, em **toda** resposta que passa pelo interruptor, inclusive 404 e desvio; no `junto`, só em `/painel…`:

| Cabeçalho | Valor | Motivo |
| --- | --- | --- |
| `Content-Security-Policy` | a do site, sem `data:` em imagem | o painel não usa imagem embutida; se usar, para e se mede |
| `X-Robots-Tag` | `noindex, nofollow` | fora do buscador |
| `Cache-Control` | com `private` e `no-store` | ninguém guarda, nem o desvio temporário. No 404, o Next escreve o dele, que tem os dois. Na resposta de uma ação (`POST`), o dele tem `no-store` e não `private`: ninguém a guarda do mesmo jeito |
| `Referrer-Policy` | `same-origin` | o código do link não sai do painel, nem para `www` |
| `Cross-Origin-Opener-Policy` | `same-origin` | outra janela não alcança a do painel |

- **`same-origin`, e não `no-referrer`:** com este, o navegador mandaria a origem como `null`, e a conferência do Next barraria as ações.
- Os outros cabeçalhos de segurança do site continuam. Cada cabeçalho sai uma vez só, e o teste confere.
- **robots.txt do painel, no ar:** deixa ler tudo, sem mapa do site, para o `noindex` ser visto. O `/sitemap.xml` dele é 404.
- O robots.txt do site não cita o painel, como hoje.

### D7. O endereço no e-mail e em "Voltar ao site"

| Onde | _Site URL_ | Quem |
| --- | --- | --- |
| Banco local (`config.toml`) | `http://painel.localhost:3000` | esta change |
| Projeto de teste | `http://painel.localhost:3000`, para o link nunca levar a produção | Gabriel, ou o gestor com permissão |
| Produção | `https://painel.liacup.com.br`, sem barra no fim | lista da `aceite-da-r3`, pelo passo 13 do `roteiro-do-resend.md` |

- A lista _Redirect URLs_ fica **vazia** nos dois projetos. O modelo do e-mail não muda.
- "Voltar ao site", na entrada, leva ao endereço oficial do site; na prévia, a `/`. Na máquina, também leva ao site de verdade.

### D8. Os acabamentos e o `prints:site`

- **Depois de "sem acesso"**, o formulário sai: ficam o aviso e "Pedir outro link", com o foco nele, como no link vencido.
- **O aviso uma vez só:** ao mostrá-lo, a página tira o `aviso` do endereço, sem novo pedido ao servidor. O texto continua na tela até a pessoa
  sair dela. **Vale também em `/painel/entrar`**, que tem o mesmo defeito. **Limite:** sem JavaScript, ele se repete ao recarregar.
- **"Criar uma senha nova"** ganha "Voltar para a entrada" em todos os estados, com `prefetch={false}`, como na tela do pedido.
- **`prints:site`:** antes de esperar as imagens, o comando rola a página até o fim e volta ao topo. A espera continua exigindo todas.

### D9. As provas

- **Dois lugares.** O e2e, com o painel desligado, prova os dois endereços nos quatro servidores de hoje. A suíte do painel, com ele ligado,
  prova os dois lados do mesmo servidor, e um servidor a mais, com `VERCEL_ENV=preview`, prova o `junto`.
- **Pedido fora do navegador:** um apoio só, que vai a 127.0.0.1 com o cabeçalho `Host`, usado no Windows e no CI. Os testes do WebKit, que hoje
  levam o cookie por fora do navegador, passam por ele.
- **A guarda sozinha:** com o interruptor retirado numa cópia, a ação chamada pelo endereço do site continua recusada.

**Os valores esperados que mudam, e só eles:**

| Teste | De | Para |
| --- | --- | --- |
| `sessao.test.ts`, `acoes-da-recuperacao.test.ts`, `sessao.painel.ts`, os apoios | nome e `Path=/painel` | `__Host-` e `Path=/` |
| `sessao.painel.ts`, páginas públicas sem o cookie | outro caminho | outro endereço |
| `email-da-troca.test.mjs`, `recuperar.painel.ts` | `localhost` | `painel.localhost` |
| A suíte do painel | origem em `localhost` | origem em `painel.localhost` |
| Testes das guardas e do interruptor | pedido sem lado | pedido com o `Host` do lado certo |

**Acrescentados pela Q5 (a)** (gestor, 28/12/2026):

| Teste | De | Para |
| --- | --- | --- |
| `src/proxy.test.ts`, no ar | `noindex` | `noindex, nofollow` (D6) |
| `recuperacao.test.tsx`, "sem acesso" | sem "Pedir outro link" | com ele, e sem o formulário (D8) |
| `paginas-do-painel.test.tsx`, "Voltar ao site" | `/` | o endereço oficial do site, e `/` na prévia (D7) |

Outro valor esperado só muda se acompanhar um comportamento escrito nas specs desta change, sem tirar conferência, e vai listado no Portão 2
com o teste, o de, o para e a spec. Teste apagado, limite afrouxado, caso pulado ou verificação a menos param a change, pela regra C.

### D10. Quem escreve o quê

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `src/proxy.ts`, `src/lib/`, `src/app/robots.ts`, `src/app/sitemap.ts`, `supabase/config.toml` e os testes dessas partes |
| `dev-frontend` | `src/app/`, `src/features/entrada/` e, só nesta change, `scripts/prints-do-site.mjs` |
| `qa-acessibilidade` | `tests/` e as configurações do Playwright |
| `guardiao-visual` | os prints da change |
| Líder técnico | documentos, roteiros, o comentário do `next.config.ts`, `ambiente-decidido.txt` e `relatorio.md` |
| `revisor`, `guardiao-appsec` | nada |

## Riscos e contrapartidas

- [A separação só se vê na Vercel depois do DNS] → o painel ainda está desligado lá; a prova com ele ligado fica na `aceite-da-r3`.
- [A `VERCEL_ENV` desligada no projeto] → a prévia responde 404 no painel; confere-se no PR do grupo, e nada se abre em produção.
- [Falha de script numa página do site] → `www` e `painel` são origens diferentes: o script de um não lê o outro, e o cookie não vai a `www`.
- [O CNAME mexe na zona do domínio] → o roteiro manda anotar os registros antes, só acrescentar um e conferir o site depois.
- [Alguém guarda `/painel` no endereço antigo] → não há ninguém: o painel nunca esteve no ar em produção.

## Plano de implantação

1. Portão 2 local, sem PR. Nada muda em produção.
2. No PR do grupo, a prévia prova o painel junto do site, com os cabeçalhos novos.
3. **Depois do merge do grupo:** o domínio na Vercel, o CNAME no Registro.br e a conferência, pelo `roteiro-do-fechamento.md`.
4. **Voltar atrás:** apagar o CNAME e, depois, tirar o domínio da Vercel. O site não depende de nenhum dos dois.
