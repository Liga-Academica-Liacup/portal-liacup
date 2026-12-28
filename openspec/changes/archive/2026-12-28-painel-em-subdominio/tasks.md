# Tarefas · painel-em-subdominio

15 tarefas, com a opção recomendada da Q1 à Q4. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as
leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para o visitante; nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; nenhum
valor de chave, sal, sessão, link de troca ou senha em arquivo, print, saída ou conversa; nada plantado entra em commit. **Se a separação
exigir afrouxar um teste ou uma verificação do CI, a change para e vai ao gestor.** O que pode mudar em teste existente está no design, D9. No
máximo 2 rodadas por agente; a 3ª vai ao gestor antes de rodar.

## 1. Registro e base

- [x] 1.1 **Líder técnico:** o registro e os textos da Q9 (a) da `atualizar-dependencias`.
      - No `relatorio.md`: a aprovação do Portão 1 e as decisões da Q1 à Q4, literais e com a data. E o `ambiente-decidido.txt` da change.
      - O comentário do `next.config.ts`: a opção existe desde a 16.4.0, e o novo na 16.5 é escrever no `AGENTS.md` a cada `next dev`; o
        `agentRules` escreve sempre na 16.5.3, com ou sem agente; e o nome `experimental.agentFeedback`.
      - No `SEGURANCA.md`, o AS-17: vale também quando muda a versão do `next`; e agente não roda `next upgrade`, com ou sem `--agent` e
        `--ci`, sem decisão registrada.
      - No PLANO, a rotina dos avisos de segurança, na forma que a Q4 decidir, para antes da entrega final.

      Verificar: `git diff 3dd34eb -- next.config.ts` só com linhas de comentário; `git diff 3dd34eb --stat -- src tests scripts supabase .github`
      sem saída nessa hora; `npm run formatar:check` e a conferência do ambiente com código 0.
- [x] 1.2 **`qa-acessibilidade`:** a base dos números, no `3dd34eb`: o código e os contadores de cada comando da 6.1. Verificar: uma linha por
      comando no relatório; `git diff 3dd34eb --stat -- src tests` sem saída.
- [x] 1.3 **`guardiao-visual`:** os prints de antes, em 390 e 1280: as páginas públicas com a R2 desligada e ligada e a página em construção
      (30); e, no banco local, a troca depois de "sem acesso", `/painel` e `/painel/entrar` com o aviso, e "Criar uma senha nova".
      Verificar: 30 prints públicos e 8 do painel; nenhum com credencial, código de link ou dado real.

## 2. Servidor

- [x] 2.1 **`dev-dados`:** a função do lado, o interruptor e as duas guardas (D1 a D3). **RP-12:** vistos vermelhos: `VERCEL_ENV` ausente ou
      desconhecida juntando os lados; `painel.localhost` aceito em produção; `painel.liacup.com.br.outro.site` aceito; o lado lido na
      compilação; a guarda sem conferir o endereço; envio com o painel desligado levado ao site. Verificar: `npm test` e `npm run verificar`
      com código 0; cada linha das tabelas do D1 e do D2 com um caso; as exceções da AS-11 continuam 7.
- [x] 2.2 **`dev-dados`:** o cookie `__Host-` (D5). **RP-12:** vistos vermelhos: cookie com `Domain`; com `Path` diferente de `/`; sem `Secure`;
      e "Sair" ou a recusa sem apagar o nome novo. Verificar: `npm test` e `npm run test:banco:local` com código 0;
      `git grep -n "liacup-painel" -- src` só com o nome novo.
- [x] 2.3 **`dev-dados`:** os cabeçalhos do painel, o robots.txt e o mapa por lado, e a _Site URL_ do `config.toml` (D6, D7). **RP-12:** vistos
      vermelhos: cada cabeçalho tirado do 200, do 404 e do desvio; o robots.txt do painel com mapa; o e-mail com outro endereço. Verificar:
      `npm test`, `npm run build` e `npm run verificar` com código 0; as respostas do site com os mesmos cabeçalhos da base.

## 3. Telas e comando

- [x] 3.1 **`dev-frontend`:** a página de não encontrada sem a moldura no painel, "Voltar ao site" e os três acabamentos (D4, D7, D8). **RP-12:**
      vistos vermelhos: o formulário depois de "sem acesso"; o foco fora de "Pedir outro link"; o aviso de volta ao recarregar, em `/painel` e
      em `/painel/entrar`; a troca sem saída. Verificar: `npm test`, `npm run build` e `npm run verificar` com código 0; `git diff 3dd34eb --
      src/features/entrada/conteudo.ts` sem texto novo; todo link para a entrada com `prefetch={false}`; nenhum componente com mais de 150
      linhas; o painel aberto com `npm run dev` em `http://painel.localhost:3000/painel/entrar`.
- [x] 3.2 **`dev-frontend`:** o `prints:site` rola até o fim e volta ao topo antes de esperar as imagens (D8). **RP-12:** visto falhando antes, com
      código 1 e 15 prints. Verificar: `R2_PUBLICADA=true npm run prints:site` com código 0 e 16 prints; sem a variável, código 0 e 12; uma
      imagem que não carrega ainda faz o comando falhar; `git diff 3dd34eb --stat -- src` igual ao de antes desta tarefa.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** a separação (D2, D9), com a lista de endereços dos dois lados. No e2e, com o painel desligado, nos quatro
      servidores, mais a ordem dos dois desvios em `/painel/` (Q6); na suíte do painel, com ele ligado; e o `junto`, num servidor com `VERCEL_ENV=preview`. **RP-12:** vista vermelha contra o
      `3dd34eb` e com a separação retirada. Verificar: `npx playwright test` e `npm run test:painel:local` com código 0, dizendo quantos
      endereços, lados e servidores; a página não encontrada do painel sem link do site, e a do site sem nada do painel; `git diff 3dd34eb --stat --
      tests/e2e/retrato-da-r1` sem saída.
- [x] 4.2 **`qa-acessibilidade`:** a suíte do painel em `painel.localhost`, com o apoio que pede fora do navegador (D9), e as telas mudadas. O
      cookie visto no Chromium: vai ao painel, e não vai a `localhost` nem a `www.localhost`. **RP-12:** vistos vermelhos: cookie com outro
      nome ou alcance. Verificar: `npm run test:painel:local` e `npm run test:painel` com código 0 e nenhum caso a menos que na base, no
      Chromium e no WebKit; axe 0 e rolagem 0 nas telas mudadas e na página não encontrada do painel, nas sete larguras, em 320 px e no zoom de
      200%; contas do projeto de teste em igual número antes e depois.
- [x] 4.3 **`qa-acessibilidade`:** os cabeçalhos e as ações (D3, D5, D6). Cada cabeçalho, uma vez só, no 200, no 404 e no desvio do painel; cada
      ação chamada pelo endereço do site, das duas formas; e um formulário em `www.localhost` que envia ao painel com a sessão aberta.
      **RP-12:** vistos vermelhos: a ação pelo endereço do site, numa cópia sem o interruptor e sem a conferência da guarda; o formulário de
      `www`, numa cópia que aceita aquela origem. Verificar: as duas suítes com código 0; 0 ações com efeito, 0 pedidos ao serviço de contas e 0
      cookies, com o número de chamadas; numa cópia só sem o interruptor, a guarda sozinha recusa; 0 violações da política de conteúdo.
- [x] 4.4 **`guardiao-visual`:** os prints de depois. Verificar: os 30 públicos com **0 pixels diferentes** dos de antes, 28 deles tirados pelo
      `prints:site` e 2 pela ferramenta do guardião; os 8 do painel lado a lado com os de antes, cada diferença explicada; a página não
      encontrada do painel em 390 e 1280; os prints dos acabamentos ao gestor.

## 5. Documentos

- [x] 5.1 **Líder técnico:** os documentos e os roteiros.
      - **`roteiro-do-fechamento.md`**, na pasta da change, para depois do merge do grupo: o domínio na Vercel, ligado a produção; o CNAME no
        Registro.br, copiado da tela dela; o que anotar antes; o que conferir depois (com o painel desligado, o endereço leva ao site; `www`
        igual; cadeado válido; nenhum registro antigo mudado); e como voltar atrás. Os passos reconferidos na documentação, com link e data.
      - **`roteiro-do-resend.md`** arquivado, passo 13 e "Como saber que deu certo": `https://painel.liacup.com.br`, sem barra no fim.
      - **README:** o endereço do painel, como abri-lo na máquina, a prévia e a tabela do `PAINEL_PUBLICADO`.
      - **`SEGURANCA.md`:** a §3 com a separação, o cookie, os cabeçalhos e os limites (o nome é público; `www` e `painel` são o mesmo "site"; o
        que escapa do interruptor; a barra no fim, Q6, também no README; a prévia); a §7 com os prints; e a versão nova.
      - **PLANO:** a linha da change; a obrigação 5 do segundo grupo, confirmada para depois do merge; as três novas, abaixo; e a _Site URL_ na
        lista da `aceite-da-r3`. **`REFERENCIA-VISUAL.md` §7:** as telas que mudaram.

      Verificar: `npm run formatar:check` e `npm test` com código 0;
      `git grep -n "a definir na" -- openspec/changes/archive/2026-12-26-recuperar-a-senha/roteiro-do-resend.md` sem saída; nenhum valor de segredo nos roteiros.

## 6. Conferência

- [x] 6.1 **Líder técnico:** a conferência final, a partir de um `npm ci` limpo e um comando de cada vez. Verificar, com código 0 e o contador ao
      lado do da base: `npm audit`, `npm run verificar`, `npm test`, `npm run build`, `npx playwright test`, `npm run test:painel:local`,
      `npm run test:painel`, `npm run test:banco:local`, `npm run test:banco`, `npm run banco:rls`, `R2_PUBLICADA=true npm run test:desempenho`,
      `npm run prints:site` com e sem a R2 e `npx --no-install openspec validate --all --strict`; `git diff 3dd34eb --stat -- .github package.json
      package-lock.json` sem saída.
- [x] 6.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. Verificar: o veredito de cada um,
      com a contagem por severidade; nenhum BLOQUEADO aberto; AS-02, AS-05, AS-11, AS-12, AS-15 e AS-17 ditos um a um.

**Depois da 6.2, líder técnico:** o archive; as três conferências de antes do commit; o commit e o push, **sem PR**; e o **Portão 2 local** na ponte,
onde ele para. A `painel-de-noticias` parte do sha aprovado.

## Workflow follow-up

**Passa à `painel-de-noticias`, que fecha o grupo:** as cinco obrigações do segundo grupo que já estão no PLANO e, a mais:

1. **No PR, gestor:** no painel da Vercel, se as variáveis de sistema estão ligadas no projeto, sem o que a prévia não abre o painel.
2. **No PR, líder técnico:** na prévia, o painel e o site no mesmo endereço; os cabeçalhos do painel; e entrar e sair com o cookie novo.
3. **Depois do merge, gestor ou Gabriel:** o domínio na Vercel e, em seguida, o CNAME no Registro.br, pelo `roteiro-do-fechamento.md`. O líder
   técnico registra a conferência de `painel.liacup.com.br` e de `www`.

**No projeto de teste do Supabase, Gabriel ou gestor, sem segurar a change:** a _Site URL_ em `http://painel.localhost:3000`, e a lista _Redirect
URLs_ vazia.

**Na `aceite-da-r3`:** a _Site URL_ de produção; e a separação e o cookie conferidos em produção, com o painel ligado.
