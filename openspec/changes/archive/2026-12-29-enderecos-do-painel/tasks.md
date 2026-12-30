# Tarefas · enderecos-do-painel

14 tarefas, com a opção recomendada da Q1. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as leituras do
`CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para quem visita; nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; nenhum
valor de chave, sal, sessão, link de troca ou senha em arquivo, print, saída ou conversa; nada plantado entra em commit. **A separação não
afrouxa.** O que pode mudar em teste existente está no design, D8; fora dela, vale a regra da Q5 (a). No máximo 2 rodadas por agente; a 3ª vai ao
gestor antes de rodar.

## 1. Registro e base

- [x] 1.1 **Líder técnico:** no `relatorio.md`, a aprovação do Portão 1 e a decisão da Q1, literais e com a data. No PLANO: a linha da `enderecos-do-painel`, a `painel-de-noticias` como primeira do terceiro
      grupo, os nomes certos do segundo e, na `aceite-da-r3`, os endereços curtos vistos em produção com o painel ligado.
      Verificar:
      `git diff d12860f --stat -- src tests scripts supabase .github` sem saída; `npm run formatar:check` e a conferência do ambiente com código 0.
- [x] 1.2 **`qa-acessibilidade`:** a base dos números, no `d12860f`: `npm test`, `npx playwright test` e `npm run test:painel:local` rodados de novo;
      os outros comandos da 6.1, copiados da tabela da 6.1 da irmã, com essa origem dita. Verificar: uma linha por comando, com o código e os
      contadores; a lista de nomes dos casos guardada fora do repositório; `git diff d12860f --stat -- src tests` sem saída.
- [x] 1.3 **`guardiao-visual`:** os prints de antes: "Recuperar a senha" sem internet, em 390 e 1280. As outras telas do painel e as 30 públicas já
      têm o antes em `prints/depois/` da irmã (8 imagens e o `publicos-sha256.txt`). Verificar: 2 prints, sem credencial, código nem dado real.

## 2. Servidor

- [x] 2.1 **`dev-dados`:** a reescrita no interruptor, a marca do pedido interno e a sessão pelo caminho de dentro (D1, D2, D4). **RP-12:** vistos vermelhos: `/` com barra
      sobrando por dentro ou sem a busca; `/robots.txt` reescrito; `/painel/entrar` abrindo; caminho que sai do prefixo; a reescrita com o painel
      desligado ou no lado do site; a marca ignorada no lado do site, ou devolvida na resposta; `/entrar` sem apagar o cookie; as telas da recuperação mexendo na sessão. Verificar: `npm test` e
      `npm run verificar` com código 0; cada linha das tabelas do D1 e do D6 com um caso.
- [x] 2.2 **`dev-dados`:** os endereços num lugar só, a guarda, os desvios das ações e o modelo do e-mail (D3, D5). **RP-12:** vistos vermelhos: a
      ação e a guarda desviando com `/painel` no painel, e sem ele na prévia; o lado tirado de outro lugar que não o `Host`; o modelo com o link
      antigo. Verificar: `npm test` e `npm run test:banco:local` com código 0; as exceções da AS-11 continuam 7;
      `git grep -n "painel/nova-senha" -- supabase` sem saída.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** o contexto, os links das telas e dos `error.tsx`, a Q7 (a), o comentário de `tipos.ts` e o README de `src/app/(painel)`,
      com os endereços curtos, os da prévia e o contexto (D3, D7). **RP-12:** vistos vermelhos: link com `/painel` no painel; sem ele na prévia; o
      pedido sem internet sem saída ou com o foco fora do lugar. Verificar: `npm test`, `npm run build` e `npm run verificar` com código 0;
      `git diff d12860f -- src/features/entrada/conteudo.ts` sem texto de tela mudado; `git grep -n "usePathname" -- "src/app/(painel)" src/features/entrada`
      sem saída; todo link para a entrada com `prefetch={false}`; com `npm run dev`, `http://painel.localhost:3000/entrar` abre.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** as duas barreiras de código (D8). **RP-12:** vistos vermelhos, na forma nova: `<Link>` para a entrada sem
      `prefetch={false}`, escrito `/entrar`, pela função e pelo contexto, dentro e fora das pastas do painel; e a guarda com argumento que roda
      código. Verificar: `npm test` com código 0; todos os casos plantados de antes continuam e continuam vermelhos; a saída conta pelo menos os
      mesmos links para a entrada que a base.
- [x] 4.2 **`qa-acessibilidade`:** as duas suítes nos endereços novos (D6, D8).
      - A separação: os curtos e os antigos, no lado do site, no do painel e na prévia, com ele ligado e desligado, e a ordem dos dois desvios em
        `/entrar/`. Cada ação chamada também nos endereços curtos.
      - O caminho inteiro, com e sem JavaScript, no Chromium e no WebKit: entrar, sair, pedir, ler o e-mail, trocar. Depois de entrar e de trocar,
        a página é a do painel. Nenhum link de tela com `/painel` no painel, e todos com ele na prévia.
      - A tela da Q7 (a) medida: axe 0, rolagem 0, alvos e focos, nas nove janelas.

      **RP-12:** vistas vermelhas contra o `d12860f`; com a reescrita retirada; com um link antigo plantado; e com a inicial do site no lugar do
      painel. Verificar: `npx playwright test`, `npm run test:painel:local` e `npm run test:painel` com código 0 e nenhum caso a menos que na base,
      dizendo quantos endereços, lados e servidores; a marca do D1, mandada de fora ao site, dá 404 e não abre nada, e não aparece em nenhuma resposta dos três lados (Portão 1); 0 ações com efeito e 0 violações da política de conteúdo; a tabela de cada valor esperado
      mudado (teste, de, para, spec); `git diff d12860f --stat -- tests/e2e/retrato-da-r1` sem saída; contas do projeto de teste iguais antes e depois.
- [x] 4.3 **`guardiao-visual`:** os prints de depois. Verificar: os 30 públicos com o sha256 igual ao da irmã, com a mesma data fixa, ou 0 pixels
      diferentes; as 8 telas do painel, abertas pelos endereços novos, com 0 pixels diferentes; "Recuperar a senha" sem internet, antes e depois,
      lado a lado em 390 e 1280, ao gestor, que os leva ao Gabriel.

## 5. Documentos

- [x] 5.1 **Líder técnico:** os documentos e os roteiros.
      - **README:** os endereços curtos, `/painel` só na prévia, as duas tabelas do painel e o "Conferir depois".
      - **`SEGURANCA.md`:** a §3 com os endereços, `/painel/...` como 404, a sessão pelo caminho de dentro e o limite de a prévia não provar os curtos;
        a §7 com a aprovação do Gabriel de 28/12/2026 20:51, literal, os nomes dos prints de `prints/depois/` da irmã e o sha `d12860f`, e com os
        prints desta change; e a versão nova. O README de `src/lib/supabase`, se citar o endereço.
      - **`REFERENCIA-VISUAL.md` §7:** os endereços, a tela da Q7 (a) e a aprovação das três mudanças.
      - **`roteiro-do-fechamento.md`** arquivado da irmã: a conferência em `https://painel.liacup.com.br/entrar`, e o antigo levando ao mesmo lugar.
      - **`roteiro-do-resend.md`** arquivado: a prova em `https://painel.liacup.com.br/recuperar-senha`, com o link em `/nova-senha`.

      Verificar: `npm run formatar:check` e `npm test` com código 0; `git grep -n "painel.liacup.com.br/painel" -- README.md docs` e nos dois roteiros
      só onde se diz que o endereço não existe; nenhum "Aprovação pendente" nas linhas da irmã na §7, e a dos prints de antes dita como o estado anterior, sem aprovação a pedir; nenhum valor de segredo.

## 6. Conferência

- [x] 6.1 **Líder técnico:** a conferência final, a partir de um `npm ci` limpo, um comando de cada vez. Verificar, com código 0 e o contador ao lado
      do da base: `npm audit`, `npm run verificar`, `npm test`, `npm run build`, `npx playwright test`, `npm run test:painel:local`,
      `npm run test:painel`, `npm run test:banco:local`, `npm run test:banco`, `npm run banco:rls`, `R2_PUBLICADA=true npm run test:desempenho`,
      `npm run prints:site` com e sem a R2 e `npx --no-install openspec validate --all --strict`;
      `git diff d12860f --stat -- .github package.json package-lock.json supabase/migrations` sem saída. O CI repete as suítes no PR: depois dela, só se
      repete na máquina o que uma correção tocar.
- [x] 6.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. Verificar: o veredito de cada um, com
      a contagem por severidade; nenhum BLOQUEADO aberto; AS-02, AS-05, AS-11, AS-12 e AS-15 ditos um a um.

**Entre a 6.2 e a 7.1, líder técnico:** a resposta do Gabriel sobre os prints, literal; o archive; as três conferências de antes do commit; o commit e
o push; e o **Portão 2 local** na ponte, onde ele para. As tarefas 7.1 e 7.2 ficam abertas no archive e se registram no `relatorio.md` arquivado.

## 7. Fechamento do grupo

As sete obrigações do fim do segundo grupo, copiadas do PLANO, com o número de lá.

- [x] 7.1 **O PR único**, com as três changes do grupo.

      **Líder técnico, no PR:**
      - antes de abrir, a busca de segredo de novo, com o corpo do pedido gravado; e o CI, uma vez;
      - (2) no log do CI, a versão do Node, 22.22.2 ou mais nova, e as notas do Lighthouse 13; e a origem, a versão e a revisão dos navegadores novos
        do Playwright, para a §7 do `SEGURANCA.md`;
      - (3) a LB-16 e a LB-27 passadas às resolvidas no `SEGURANCA.md`, com a contagem lida de novo no dia. O aceite do Gabriel da LB-27 vale até o
        merge deste grupo;
      - (7) na prévia, o painel e o site no mesmo endereço, com `/painel`; os cabeçalhos do painel; entrar e sair com o cookie novo; e o P23, registrado
        e commitado;
      - no commit de documentos do P23, as três observações do `revisor` (A3, A4 e A5 da 2ª passagem) e as três do `guardiao-appsec` (A1, A2 e A3), lidas
        depois pelos dois.

      **Gestor, no PR:**
      - (1) a execução da agenda da Vercel, que só se vê no painel dela. O líder técnico registra o que ele viu;
      - (6) no painel da Vercel, se as variáveis de sistema estão ligadas no projeto. Sem a `VERCEL_ENV`, a prévia perde o painel; se for o caso, ele
        decide, sem afrouxar produção.

      Verificar: o CI verde no sha final, com a soma dos casos igual à da suíte inteira; cada obrigação com a saída no relatório; e o **Portão 2 do
      grupo** aprovado na ponte, nesse sha.
- [x] 7.2 **O merge e o depois**, com o domínio "não feito, à espera do domínio" (29/12/2026, no relatório). O grupo não tem migração nem conta em produção.

      **Líder técnico, no merge:** o `headRefOid` igual ao sha aprovado e a base `main`; o merge preso a esse sha; e o PR lido de novo.
      **Líder técnico, depois do merge:** o CI da `main`, em todos os jobs; e (4) o job "Tipos do banco" verde nela, com a ferramenta nova.
      **Gestor ou Gabriel, depois do merge:** (5) o domínio `painel.liacup.com.br` na Vercel e, em seguida, o CNAME no Registro.br, pelo
      `roteiro-do-fechamento.md` da irmã.
      **Líder técnico, em seguida:** `painel.liacup.com.br/`, `/entrar` e `/painel/entrar` levando ao site com 307, sem nada de painel; o certificado; e
      `www` igual ao de antes.

      Verificar: o PR incorporado com o sha aprovado; a `main` verde; produção com a página em construção; as respostas dos dois endereços no
      relatório, ou "não feito, à espera do domínio"; a entrega final na ponte.

## Workflow follow-up

**No projeto de teste do Supabase, gestor ou Gabriel, sem segurar a change:** o modelo "Reset Password" com o conteúdo novo de
`supabase/modelos/troca-de-senha.html`.

**Na `aceite-da-r3`:** com o painel ligado em produção, cada tela, cada link, entrar e sair pelos endereços curtos. É a primeira vez que a Vercel os
mostra.

**Na `painel-de-noticias`, a primeira do terceiro grupo:** o que as ações que gravam fazem com um pedido sem `Origin`, com teste; e as telas novas já
com os endereços pelo lugar único do D3.
