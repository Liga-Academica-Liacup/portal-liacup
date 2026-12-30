# Portal LIACUP · Plano de desenvolvimento v7 (reorganização)

**Status:** aprovado pelo Gabriel em 18/11/2026
**Data:** 18 de novembro de 2026
**Substitui:** a v6 de 20/08/2026, que organizava o projeto em 26 features sequenciais com Spec Kit.

## Decisões do Gabriel na aprovação (18/11/2026)

1. **Interruptor** `SITE_PUBLICADO` em vez de branch longa (seção 6).
2. **O design do protótipo não muda.** Ele foi aprovado pela liga. O que recomeça é a implementação, que não ficou boa. Melhorias de UI e UX são bem-vindas, desde que mostradas lado a lado com o protótipo e aprovadas pelo Gabriel. O site precisa ser responsivo em todas as larguras.
3. **O CI não é simplificado.** Todas as verificações ficam. A change de CI só entra para melhorar a automação e o fluxo (seção 7, R0; desde 20/11, na R1).
4. **Conteúdo pendente não segura entrega.** Texto da Secretaria, acréscimo do FAQ 1, números da home e confirmação da marca UnB: a R1 sai sem eles, mostramos à liga e ajustamos depois.
5. **Pasta local do repositório:** `C:\Projetos\portal-liacup` (não mais `C:\Dev`).
6. **A rodada mobile v3 foi aplicada no protótipo.** Medido em 18/11: cabeçalho de 62 px em 390 px, nenhum alvo de toque abaixo de 44 px em 390 px nas 10 páginas medidas (de 11; a de Processo seletivo, aberta pelo botão do cabeçalho, ficou fora da medição), nenhuma rolagem horizontal, menu lateral com `aria-expanded` e `aria-controls`.

Documentos que andam junto com este: `equipe-de-agentes.md` (quem faz o quê e como os agentes trabalham), `constitution-sdd.md` v3 (as regras), `referencia-visual.md` (como o visual volta a seguir o protótipo) e `historico-fase-anterior.md` (o que foi feito até agosto e o que se aprendeu).

---

## 1. Onde estamos de verdade

Medido em 18/11/2026, no repositório e no ar, não pelos documentos antigos.

| Item | Situação |
|---|---|
| Produção | `liacup.com.br` e `portal-liacup.vercel.app` mostram a página "Portal em construção" (logo, Instagram, e-mail). **Fica no ar até a R1.** |
| Repositório | `github.com/Liga-Academica-Liacup/portal-liacup`, público. Os documentos antigos citam `github.com/liacup`, que não é o endereço atual |
| `main` | `1cd261f`, de 27/08. Tem a F00 (fundação e CI), a F01 (7 componentes e vitrine), a F02 (13 tabelas no Supabase com RLS) e o RP-13 |
| `feat/F03-layout-base` | 23 commits à frente da `main`, parada desde 31/08, nunca incorporada. 75 arquivos, 8.579 linhas acrescentadas: cabeçalho, menu lateral, rodapé e dez rotas vazias |
| Ferramenta de SDD | Spec Kit 0.16.6. Não é OpenSpec |
| Domínio | Registrado, pago e apontando para a Vercel |

Em três meses foram quatro features e nenhuma página com conteúdo que a liga pudesse ver. No repositório há perto de 12.400 linhas de spec e documentação, 4.000 de código de produto, 3.400 de testes e 1.400 de scripts de verificação.

## 2. O que saiu do trilho

1. **Cascata.** As 26 features andavam em fila, e a Fase 0 inteira (fundação, design system e banco) veio antes de qualquer página. O primeiro marco que a liga veria só chegaria depois de 14 features.
2. **O processo ficou maior que o produto.** A spec da F03, que é cabeçalho e menu, tem 461 linhas, 46 requisitos e 52 tarefas. Cada feature passou por três paradas com veredito escrito, e boa parte do esforço foi verificar os próprios verificadores (RP-13, `next-env.d.ts`, proteção de branch, contagem de seletores).
3. **A fidelidade foi medida no lugar errado.** O visual foi remontado classe a classe a partir do `liacup.css`, e cada ajuste (contraste, 44 px, espaçamento) foi justificado sozinho. Nunca houve comparação de tela inteira contra o protótipo. Cada linha estava certa e o conjunto ficou diferente. O protótipo nem está no repositório.
4. **A coordenação trocou de mãos.** Claude, GPT e um agente no ChatGPT se revezaram, e regras importantes ficaram em notas fora do repositório. Foram cinco episódios de trabalho perdido no Git.
5. **Documento demais.** O projeto chegou a 41 documentos, mais da metade vereditos de rodada.

## 3. O que muda

| Antes | Agora |
|---|---|
| Spec Kit: spec, plan, tasks | **OpenSpec**: explore, propose, apply, archive |
| 26 features em fila | **Releases pequenas**, cada uma publicável sozinha |
| Três paradas com veredito longo | **Dois portões**: a proposta e o PR com prévia |
| Fidelidade por propriedade de CSS | **Fidelidade por tela**: print do protótipo ao lado do print do site, nas mesmas larguras |
| Coordenação trocando de ferramenta | **Eu como gestor** neste projeto; **Claude Code como líder técnico** com uma equipe de subagentes no repositório |
| Verificação da verificação | **Definição de pronto curta** e CI com o essencial |

## 4. O que fica

- **Stack** (ADR-0001, validado): Next.js, TypeScript, Supabase, Vercel.
- **E-mail** (ADR-0002, validado): Resend com domínio próprio. Só entra na R3.
- **Paleta, contraste e fontes locais** (ADR-0003, validado) e as duas regras de controle: alvo de toque de 44 px e campo com fonte de 16 px.
- **Fontes de verdade visual, estados interativos e validação visual humana** (ADR-0006, aprovado pelo Gabriel em 01/09). A consequência que ele previa, reabrir F01 e F03, é exatamente o recomeço deste plano.
- **Conteúdo institucional** e as decisões D1 a D6 (`conteudo-institucional.md` e `relatorio-divergencias.md`).
- **Contas da liga**, domínio, Vercel e o CI básico.
- **A camada de dados da F02**, que está na `main`. Fica dormente até a R2. Não é apagada.
- **Estrutura de pastas e regra de camadas** (`padroes-de-codigo.md`).
- **A página "Portal em construção"** em produção, até o lançamento da R1.

## 5. O que recomeça

- **A implementação do visual.** O design do protótipo continua valendo como está. Os componentes da F01 e o layout da F03 são refeitos a partir dele, tela por tela, com liberdade para melhorias de UI e UX aprovadas pelo Gabriel. Os tokens (cores, fontes e escala de espaçamento do `liacup.css`) continuam, porque são da identidade aprovada.
- **A branch da F03 não é incorporada.** Ela vira a tag `arquivo/F03-layout-base`, para consulta. A lógica do menu lateral com `<dialog>` nativo e os testes de teclado servem de referência.
- **O Spec Kit sai.** A pasta `.specify`, as skills `speckit-*` e as pastas `specs/001` a `004` vão para `docs/historico/`, fora do caminho.

## 6. Como o "em construção" continua no ar enquanto o site cresce

**Decidido: um interruptor por variável de ambiente**, `SITE_PUBLICADO`.

- Em produção ele fica desligado e toda rota responde a página em construção.
- Nas prévias da Vercel ele fica ligado. A liga vê o site real pelo link compartilhável da Vercel sobre a prévia da branch `release/1.0.0`, o ambiente de homologação, que o líder técnico atualiza a partir da `main` com `merge --no-ff`, só quando o gestor pede na ponte (acordo de autonomia, 16/12/2026; até então, era o Gabriel quem fazia). O motivo: no plano Hobby, a Standard Protection protege com login tudo menos o domínio de produção, e um domínio próprio de homologação também pediria login (documentação da Vercel, Deployment Protection, https://vercel.com/docs/security/deployment-protection, conferida pelo gestor em 10/12/2026). O limite: um link compartilhável por conta (conferido pelo gestor na tabela de preços da Deployment Protection da Vercel, 10/12/2026); que criar outro revoga o anterior veio do briefing e não foi conferido. Decisão do Gabriel, 10/12/2026, na `homologacao-r1`.
- Todo trabalho entra na `main` em pedaços pequenos, sem branch de longa duração.
- Lançar a R1 é ligar a variável em produção. Voltar atrás é desligar.

A alternativa descartada era uma branch `desenvolvimento` de longa duração, que foi o que travou a F03 (23 commits sem chegar à `main`).

## 7. Releases

Cada release é publicável. Cada item da lista é uma *change* do OpenSpec, pensada para caber em um a três dias de trabalho dos agentes.

### R0 · Reorganização (nenhuma página nova)

| Change | O que entrega |
|---|---|
| `trocar-spec-kit-por-openspec` | `openspec init`, contexto do projeto preenchido com a constitution v3, Spec Kit e specs antigas movidos para `docs/historico/` |
| `montar-equipe-de-agentes` | `CLAUDE.md` do repositório e os subagentes em `.claude/agents/`, conforme `equipe-de-agentes.md` |
| `interruptor-em-construcao` | A variável `SITE_PUBLICADO` e a página em construção servida em produção para toda rota |
| `prototipo-no-repositorio` | Arquivo do protótipo em `prototipo/`, o script que tira os prints e os prints de referência das 11 páginas públicas em 390 e 1280 px |
| `montar-guardiao-appsec` | O sétimo agente, guardião de segurança, como etapa obrigatória antes do Portão 2, com checklist de bloqueio e `docs/SEGURANCA.md`. Ideia do Gabriel, 19/11 |
| `atualizar-next` | **Correção imediata**, aberta pelo primeiro veredito do guardião em 19/11: o `next` 16.3.1 está na faixa de duas falhas críticas de execução remota de código (uma delas a CVE-2026-96889, no otimizador de imagem). Sobe para a versão corrigida mais recente da linha 16.4 |
| `auditoria-de-base-appsec` | Auditoria de linha de base da `main` inteira pelo guardião, com cada achado ligado a uma release. Saiu da `montar-guardiao-appsec` pela E2 |
| `ajustar-ci-ao-novo-fluxo` | **Passou para a R1** (linha 5 da tabela da R1, ordem do Gabriel de 20/11) e foi dividida no Portão 1 dela, em 22/11: o `openspec validate` e os prints foram para a `completar-ci-do-novo-fluxo`. Texto original: todas as verificações atuais ficam. Entram: validação do OpenSpec, prints automáticos das páginas como anexo do CI e cobertura de e2e e Lighthouse derivada da lista de páginas |

Ao fim da R0, o Gabriel recebe um link de prévia que ainda mostra pouco, e um repositório pronto para andar rápido.

### R1 · Site institucional mínimo (o lançamento)

Conteúdo fixo, vindo do `conteudo-institucional.md`. Nenhum banco, nenhum formulário, nenhum dado pessoal coletado. O menu, o rodapé e os botões mostram só as páginas que existem, a partir de uma lista única que também alimenta os testes; cada página nova se acrescenta a ela. Ordem decidida pelo Gabriel em 20/11: as duas changes técnicas que sobraram da R0 entram entre as páginas.

| # | Change | O que entrega |
|---|---|---|
| 1 | `layout-e-hero` | Cabeçalho, menu lateral no celular, rodapé e o hero da página inicial. Com o site publicado, a raiz passa a mostrar a inicial. Nasce a lista única de páginas |
| 2 | `pagina-processo-seletivo` | A conversão principal: apresentação, quem pode, pré-requisitos, etapas, FAQ, estado "inscrições fechadas". O botão do cabeçalho e o "Quero participar" aparecem |
| 3 | `endurecer-agentes-e-git-local` | Os 7 achados de configuração de agente e Git local da auditoria, e a regra 2 da dieta escrita na §5 do `SEGURANCA.md` e na spec |
| 4 | `pagina-sobre-e-equipe` | Apresentação, história, objetivo, finalidade, impacto, docentes, fundadores e os seis cargos |
| 5 | `ajustar-ci-ao-novo-fluxo` | O segredo do CI só no push para a `main`, num ambiente que só ela alcança (LB-02), permissões mínimas (LB-08), ações presas por sha com a verificação (LB-17) e a busca de segredo antes do push. O LB-09 foi para a `papeis-da-diretoria-no-banco`. Dividida no Portão 1 (Gabriel, 22/11/2026). A cobertura do e2e e do Lighthouse pela lista de páginas já entra na change 1 |
| 6 | `completar-ci-do-novo-fluxo` | As três condições de saída do LB-02 da §6: o job com segredo visto no primeiro push para a `main`, a confirmação escrita do Gabriel sobre os segredos e o PAT antigo revogado; a correção do resíduo A1 da `ajustar-ci-ao-novo-fluxo` (Q8 (b)) e as ressalvas baixas e informativas dela (Q9 (a), Gabriel, 22/11/2026); a validação do OpenSpec e os prints automáticos das páginas como anexo do CI; e as ressalvas da `endurecer-agentes-e-git-local` (A2 a A7 do guardião e as 7 da terceira rodada do revisor). **Implementado em 23/11/2026 e incorporado na `main` em `e31d49a`** (as saídas do LB-02 e do A1 valem com o veredito do guardião da change, e o push verde depois do merge se confirma na primeira tarefa da `pagina-projetos`, Q9 (a)): o LB-02 e o A1 fora da §6; o CI em quatro jobs, com um ambiente por segredo (`segredos-da-main` para o PAT, `chave-de-servico-da-main` para a chave) e o build num job sem segredo; o OpenSpec como `devDependency` exata, validado no CI sem telemetria; os prints das páginas como anexo; e as 42 ressalvas com destino no relatório da change, o E-A2 (`.agents/`) para a `lancamento-r1` (Q7 (b)) |
| 7 | `pagina-projetos` | As quatro frentes de trabalho |
| 8 | `pagina-contato` | E-mail, Instagram e sede, sem formulário |
| 9 | `inicio-completo` | Números, faixa do processo seletivo e bloco de contato; as chamadas para as outras páginas são os botões do hero e da faixa (Gabriel, 23/11/2026, Q8 (a) da inicio-completo) |
| 10 | `homologacao-r1` | A liga revisa o site da R1 inteiro pelo link compartilhável da Vercel sobre a prévia da branch `release/1.0.0` (§6), valida textos e telas e manda as respostas e o conteúdo que falta (foto do hero, foto do Sobre, fotos da diretoria e das orientadoras, texto da Secretaria, acréscimo do FAQ 1), que entram na `lancamento-r1`. A change entrega o spec da inicial enxuto e as 9 verificações do RP-12 vistas falhando, o WebKit no CI, a conferência de 320 px e do zoom de 200%, o roteiro de leitor de tela e teclado e o P23 nas seis rotas da homologação. A homologação não é indexada por buscadores. Decisão do Gabriel, 20/11; link compartilhável e respostas na `lancamento-r1`, Gabriel, 10/12/2026 (Q5 (a) da `homologacao-r1`) |
| 11 | `banco-acordado-e-tipos` | Change de infraestrutura, sem tela, depois da pausa do Supabase de produção por inatividade, que deixou o job `Tipos do banco` vermelho na `main` desde 08/12/2026. Os tipos do banco regerados (mudou o gerador, não o esquema: a linha `PostgrestVersion` e 13 linhas `ComputedFields: never`); a conferência dos tipos dizendo a causa quando não consegue regerar e comparando por conteúdo; e a rotina mínima que mantém o banco de produção acordado até a R2: o fluxo agendado `Banco acordado`, todo dia, com 3 leituras pela chave pública, num ambiente só dela (`chave-publica-da-main`), com o aviso de falha do próprio GitHub. Decisões do Gabriel, 14/12/2026 (Q1 a Q6 (a) da change). O que só se vê depois do merge (o CI da `main` verde, o fluxo acionado pelo botão, a primeira execução agendada e a confirmação dos três ambientes) se registra na primeira tarefa da change que vier logo depois |
| 14 | `preparar-lancamento` | Tudo o que o lançamento precisa e não depende da liga, com o `SITE_PUBLICADO` desligado: cabeçalhos de segurança em toda resposta, com a política de script por nonce (Q1 (a)); a página 404 com cabeçalho e rodapé (Q2 (a)); `robots.txt` e `sitemap.xml` gerados da lista única, que bloqueiam e somem enquanto o site não está publicado (Q3 (a)); os dados estruturados da liga na inicial e a imagem de compartilhamento (Q4 (a)). Dividida no Portão 1 pela dieta; decisões do gestor, 16/12/2026 |
| 14-2 | `preparar-lancamento-2` | Os itens 5 a 7 do briefing da R1-14: o anel de foco dos links do Instagram nas duas faixas escuras, os tokens órfãos `--font-size-nome-do-fundador` e `--font-size-nome-do-ocupante` e os nomes da diretoria no `DADOS-PESSOAIS.md`. E a Equipe com um cartão por pessoa (Gabriel, 12/12/2026). A nota de privacidade, item 8, saiu: entra na change que aplicar o retorno da liga, só com o LIG-11 da solicitação de insumos aprovado (gestor, 18/12/2026) |
| 15 | `limpeza-do-ci-e-processo` | As ressalvas de CI e de processo guardadas pelas changes anteriores, a começar pelas da `autonomia-dos-agentes` (Q16 (a) e Q23 (a) dela) |
| 15-2 | `limpeza-do-ci-e-processo-2` | Os itens 6 e 7 do briefing da R1-15: a tabela única das ressalvas, com o inventário de 52 linhas da proposta da `limpeza-do-ci-e-processo`, e o host de onde o CI baixa o WebKit (A3 da `homologacao-r1`); o merge preso ao sha aprovado, no pacote de `.claude/` copiado pelo Gabriel (prazo do Achado 2 da §6 do `SEGURANCA.md`); as ressalvas da passagem final da R1-15; e as ações do CI no Node.js 24. Dividida no Portão 1 da R1-15 (gestor, 17/12/2026) |
| 12 | `lancamento-r1` | Aplica o que a liga mandou na homologação, os achados da auditoria para a R1 que ainda faltarem (os cabeçalhos de segurança, os metadados, o `robots.txt`, o `sitemap.xml` e a 404 vieram na linha 14, e a nota de privacidade depende de a liga aprovar o LIG-11 da solicitação de insumos), a inversão do redirecionamento do domínio para `liacup.com.br`, passo do Gabriel (Q5 (a) da `preparar-lancamento`), o Search Console, auditoria completa do guardião e o interruptor ligado em produção. Também a pasta `.agents/` no AS-17 e na conferência do ambiente, versionada, apagada ou comparada (E-A2 da `endurecer-agentes-e-git-local`, Q7 (b) da `completar-ci-do-novo-fluxo`, Gabriel, 23/11/2026). E três ressalvas da `preparar-lancamento` que moram em `src/`: o comentário que fixa "as 3 recusas" em `politica-de-conteudo.ts`, a comparação de `innerHTML` em `Icone.test.tsx` e a arte da 404 solta em `src/app/` (Qa (a) da `limpeza-do-ci-e-processo-2`, gestor, 17/12/2026). E a entrada dos nomes das docentes no `DADOS-PESSOAIS.md` (Q9 (a) da `preparar-lancamento-2`, gestor, 18/12/2026) |

Ficam para depois, na página inicial: próximos eventos e notícias (R2) e conteúdo educativo (R5).

### R2 · Notícias e eventos

| Change | O que entrega |
|---|---|
| `papeis-da-diretoria-no-banco` | **Antes de tudo na R2.** A migração para as chaves novas do Supabase (`sb_publishable_` e `sb_secret_`), com as antigas desligadas e o segredo que as assinava revogado nos dois projetos, o que invalidou a chave de serviço exposta no CI (risco aceito pelo Gabriel na Q12 (b) da `ajustar-ci-ao-novo-fluxo`, 22/11/2026). A troca da credencial que os agentes usam no `gh` e no envio por um token sem poder de administrador, só no repositório do portal, com 180 dias (Achado 1 da passagem 2 do guardião na `limpeza-do-ci-e-processo`), e a saída do GitHub Desktop e da CLI do Supabase nesta máquina. E a retirada dos nomes da diretoria e das docentes do `supabase/seed.sql` e do banco, com o passo para quem pede a retirada do próprio nome (`DADOS-PESSOAIS.md` §6.3). Dividida em três pelo gestor (Q1 (a), 18/12/2026) |
| `papeis-da-diretoria-no-banco-2` | Os papéis e o banco: LB-01, papel atribuído por administrador, com a recusa testada para conta comum; LB-03, LB-09 (com banco local no CI), LB-19, LB-20, LB-29, LB-30 e LB-31. Também os dois limites da retirada de linhas do `nomes-no-banco` (`SEGURANCA.md` §3, R2). Tem migração, e por isso precisa da CLI do Supabase: com um token só do projeto de teste nesta máquina, e outro, de produção, que o Gabriel cria no dia da migração e apaga em seguida (Q2 (a), 20/12/2026). O cadastro público e o login anônimo continuam desligados nos dois projetos |
| `papeis-da-diretoria-no-banco-3` | As barreiras da chave de serviço: LB-10, LB-11 e LB-21; o verificador de acesso lendo todo esquema que a API expõe, com a regra do papel em visão e função e o GraphQL ligado acusado (Q12 (a) da `tipos-do-banco-graphql-public` e Q8 (a) da `-2`); e o ADR-0007, o papel em `app_metadata` (Q9 (a) da `-2`). **Fica para a próxima change que tocar o `.claude/`** (Q4 (b), gestor, 20/12/2026): o `.claude/agents/dev-dados.md:34` manda rodar o `banco:tipos:check`, que o token de teste não alcança, e o escopo de escrita do `dev-dados` não cita `scripts/` nem `tests/`. Até lá, o agente registra esse comando como não verificado |
| `leitura-de-noticias-e-eventos` | Leitura do Supabase com o esquema da F02, com dados inseridos por nós. Traz também a Q7 (b) da `papeis-da-diretoria-no-banco-3` (gestor, 20/12/2026): o `.env.example` passa a mandar os valores para o `.env`, como o README, com o texto conferido pelo gestor (Q6 (a) do Portão 1) e o `git add` feito pelo Gabriel em 21/12/2026, porque a barreira o recusa ao líder técnico |
| `pagina-noticias` | Lista, filtro por categoria e cartão com link externo, com `rel="noopener noreferrer"` (LB-19). **Pendência da `leitura-de-noticias-e-eventos`** (gestor, 20/12/2026): `noticias` não tem coluna de categoria, e o filtro pede migração (com concessão ao público, tipos, verificador e o passo do Gabriel em produção), nesta change ou numa antes dela; o Portão 1 desta change confere que projeto do banco as prévias da Vercel leem (acordo §5) e mede o cache da leitura com o banco fora (Q1 (a)). **Entregue na change** (21/12/2026): a migração `0017` (categoria e fonte), a página escondida pelo interruptor `R2_PUBLICADA` até o lançamento da R2, sem imagem até a R3, e as prévias de branch lendo o projeto de teste. **Pendências da liga antes da R2** (gestor, pelo documento de solicitação de insumos, Q3 (b) e Q4 (a)): os rótulos das duas categorias ("Notícias da liga", "Paliativos no geral") e os textos provisórios da página (sobretítulo, título, abertura, descrição, carregando, vazio, categoria vazia, indisponível e o nome do filtro), que vão ao `conteudo-institucional.md` com a aprovação |
| `pagina-eventos` | Próximos e anteriores, em duas abas com endereço próprio, com a data e a hora de Brasília e o link de inscrição só nos próximos. **Entregue na change** (21/12/2026): a página escondida pelo `R2_PUBLICADA`, como `/noticias`; a segunda trava nas duas páginas; e o sinal de espera na troca de aba e de filtro. Sem migração. **Pendências da liga antes da R2** (gestor, Q3 (a) e Q5 (a)): os textos provisórios da página, menos a frase da agenda do §2.0, e o rótulo "Inscrição prévia". **Para a R3** (gestor, Q1 (a)): o tipo do evento, a hora de fim e a observação, três colunas novas que o protótipo mostra; e o painel grava a data com o fuso de Brasília, porque 00h00 na tela quer dizer "sem hora informada" |
| `inicio-com-agenda-e-noticias` | A home ganha os blocos dinâmicos: os três próximos eventos e as três notícias mais recentes, na composição do protótipo. **Entregue na change** (22/12/2026): os blocos só com a R2 ligada, e a inicial igual à da R1, sem consultar o banco, com ela desligada; a espera de no máximo 1,5 s pelos blocos, com a leitura terminando depois da resposta, e a leitura pública sem novas tentativas da biblioteca (Q1 (c)); em `/eventos`, as abas dividindo a largura até 480 px e o ícone de link no cartão com inscrição. **Pendências da liga antes da R2:** o rótulo novo "Últimos eventos", que aparece quando não há evento marcado (decisão do Gabriel, 22/12/2026), e os do protótipo "Agenda", "Próximos eventos", "Ver agenda completa", "O que anda acontecendo" e "Todas as notícias", com os textos das duas páginas |
| `banco-sempre-acordado` | O que sobrou da `banco-acordado-e-tipos` (R1), que já entregou a rotina mínima: a forma definitiva da rotina que impede a pausa do Supabase e o aviso de indisponibilidade na tela. **Entregue na change** (22/12/2026): a rotina do GitHub continua, e a agenda diária da Vercel abre `/`, `/noticias` e `/eventos` (Q1 (b)); os eventos lidos de uma vez, sem a data no pedido, continuam na tela quando o dia vira com o banco fora (Q2 (a)); e, com o banco lento ou fora, um pedido de cada vez por lista, de no máximo 5 s, e 30 s de pausa depois de uma falha, por servidor (Q3 (a)). O aviso na tela é o dos estados já aprovados (Q4 (a)). **Fica para depois:** registrar a primeira visita da agenda que leu o banco, depois do lançamento da R2; e trocar `crons` por `schedules` no `vercel.json`, só configuração, quando a Vercel pedir |

### R3 · Painel mínimo

Login com recuperação de senha (Supabase Auth com Resend), painel com listar, criar, editar e excluir notícias e eventos, exclusão com confirmação. **Teste de aceite da release:** uma pessoa da liga publica uma notícia sozinha. Dividida em seis changes pelo gestor (Q1 (a) da `seguranca-do-painel`, 23/12/2026), em sete desde a Q1 (c) da `entrar-no-painel` (24/12/2026), em oito desde a decisão do Gabriel de 26/12/2026 sobre o subdomínio, e em nove desde a de 28/12/2026 sobre os endereços, nesta ordem:

| Change | O que entrega |
|---|---|
| `seguranca-do-painel` | O que precisa estar fechado antes de existir login, sem tela: 4 achados da auditoria (LB-22, LB-32, LB-33 e LB-34) e o LB-12; o `CODEOWNERS` da aprovação do Gabriel na `main`, desfeito por ele em 26/12/2026, antes do PR do grupo; conta banida ou apagada recusada na consulta seguinte (A2) e autoria, criação e identificador fora do alcance de quem escreve (A4), na migração `0018`; a escrita por lista fechada de campos; e as barreiras da AS-01, AS-03, AS-11 e AS-12. A chave secreta de produção **continua** no `.env`, com aceite novo do Gabriel (`SEGURANCA.md` §6) |
| `entrar-no-painel` | Login e saída, a guarda única da sessão e do papel (`exigirPapelDaDiretoria`), o limite de tentativas (migração `0019`), o interruptor `PAINEL_PUBLICADO`, os testes de ponta a ponta do LB-22 e do LB-34 e o CI em partes paralelas (Q7 (a), autorizada pelo Gabriel em 24/12/2026). É a segunda do grupo aberto pela `seguranca-do-painel` e não o fecha (Q1 (c), gestor, 24/12/2026). A forma de um PR por grupo entrou por ela no `CLAUDE.md`, no `EQUIPE-DE-AGENTES.md` e na seção 9 (Q14 (a) da `seguranca-do-painel`) |
| `recuperar-a-senha` | Pedido e troca da senha, com o roteiro do Resend, que fica pronto antes da `aceite-da-r3` (Q8 (a) da `entrar-no-painel`). As decisões que já existem estão no design D9 da `entrar-no-painel`. **É a terceira e última do grupo, com o PR único nela**, e por isso herda as obrigações abaixo, a copiar para o próprio `tasks.md` |
| `painel-em-subdominio` | (Gabriel, 26/12/2026 17:05) O painel passa de `/painel` para `painel.liacup.com.br`, no mesmo projeto da Vercel, separado pelo endereço: o cookie da sessão só nesse endereço, regras próprias de cabeçalho e de buscador, o site público sem as rotas do painel, os endereços de retorno do Supabase, e os passos do Gabriel no DNS do Registro.br e no domínio da Vercel. No próximo grupo, depois da `atualizar-dependencias` e antes da `painel-de-noticias`, para as telas novas já nascerem no endereço certo. Leva também três acabamentos da `recuperar-a-senha` (gestor, 26/12/2026): o formulário da troca que continua na tela depois de "sem acesso", o aviso que se repete ao recarregar `/painel`, e "Criar uma senha nova" sem "Voltar para a entrada". **A verificação em duas etapas não entra no plano:** fica como pedido possível da liga, no futuro. **Construída em 28/12/2026**, com o painel ainda desligado: o endereço fixo no código, e a prévia com os dois lados juntos (Q1 (a)); o cookie `__Host-liacup-painel` (Q2 (a)); e, com o painel desligado, o endereço dele leva ao site com um desvio temporário (Q3 (a)). O domínio e o DNS ficam para depois do merge do grupo, abaixo |
| `enderecos-do-painel` | (Gabriel, 28/12/2026 13:51: "Pra mim n fez sentido o painel.dominio/painel/entrar. Acho que como o subdomnio já é painel, nao precisa dele depois do /. acho que ficaria melhor painel.dominio/entrar apenas") Em `painel.liacup.com.br`, os endereços sem o prefixo: `/`, `/entrar`, `/recuperar-senha` e `/nova-senha`, e `/painel/...` responde como um endereço que não existe (Q1 (a)). Na prévia, sem subdomínio, o painel continua em `/painel/...`. Leva também "Voltar para a entrada" na tela "Recuperar a senha" sem internet (Q7 (a) da `painel-em-subdominio`). **É a terceira e última do segundo grupo, com o PR único nela** |
| `painel-de-noticias` | **Abre o terceiro grupo, depois do merge do segundo**, já com os endereços sem o prefixo (gestor, 28/12/2026). Criar e editar notícias, com a decisão da imagem, do `corpo` e do Zod. O campo `fonte` avisa que é setor ou veículo, e nunca nome de pessoa. Diz também o que as ações que gravam fazem com um pedido sem `Origin`, com teste (guardião da `painel-em-subdominio`, A3). **O ponto de partida é o 404 de `/noticias` no endereço do painel:** a spec `publicacao-do-site` e o `ENDERECOS_SO_DO_SITE` dos testes o pedem, porque ali `/noticias` é página do site; se a tela da lista ficar nesse endereço, a change modifica o requisito (revisor da `enderecos-do-painel`, A3; gestor, 29/12/2026). Se uma ação servir a mais de uma tela, leva o teste dela enviada a uma tela que não a conhece (guardião da `enderecos-do-painel`, A2). **Dividida em três no Portão 1** (Q1 (a), gestor, 29/12/2026): esta entrega a moldura do painel com o menu, a lista, o rascunho e a edição. O `corpo` fica fora do painel (Q3 (a)), e o Zod não entra (Q4 (a)) |
| `publicar-noticias` | A segunda do terceiro grupo: publicar, tirar do ar, arquivar e restaurar, com confirmação; a busca e o filtro por situação; e os 5 minutos que o site leva para mostrar a mudança, resolvidos ou avisados. As ações da lista são ícones com nome acessível, como o de editar já é (Gabriel, 29/12/2026 17:32). É aqui que uma pessoa da liga passa a conseguir publicar sozinha. **Herda da `painel-de-noticias`** (gestor, 30/12/2026): **primeiro**, corrigir a spec `entrada-no-painel` e a §3 do `SEGURANCA.md` sobre "Sair" sem `Origin`, que na prévia também acontece, e nomear ali as quatro ações sem essa conferência; **no Portão 1**, a frase nova, como Qn, para a edição que o banco grava sem responder e para a segunda tentativa, com o teste desse caso; **antes de qualquer publicação**, recusar o link `https://` sem domínio. E mais: o teste das frases soltas ler a pasta, e não uma lista fixa; o título da aba na arquivada e no conflito; os dois lugares da conferência e as funções que leem o pedido, no `PADROES-DE-CODIGO.md`; os valores padrão do `EstadoDaLista`; o `for` de um caso só no teste do "Sair"; no teste da edição terminada como imagem, cobrar o 404 no endereço do painel e ler a resposta do pedido do link; e o cabeçalho do `tests/painel/apoio.ts` e a §3 do `SEGURANCA.md` dizerem que a trava dos e-mails cobre só o pedido do link |
| `imagem-das-noticias` | **A terceira, que fecha o terceiro grupo com o PR único** (Q2 (a) da `painel-de-noticias`; Gabriel, 29/12/2026 17:32: "Pode fazer as imagens como a terceira etapa"). Envio da foto pelo painel, só JPG, PNG e WebP conferidos pelo conteúdo, com limite de tamanho e descrição obrigatória. Traz uma migração, que o Gabriel leva a produção antes do merge. A autorização de quem aparece na foto vai ao documento de insumos da liga, pelo gestor. **Herda da `publicar-noticias`** (revisor e guardião, 30/12/2026, nenhum obrigatório): só `mudarSituacaoDaNoticia` gravar `publicado` em `noticias`, com teste de que `criar` e `alterarComVersao` o recusam sem pedido ao banco; cada visita da suíte que prova a ausência de uma notícia no site provar também que a lista carregou; "Com link", na lista do painel, seguir a mesma regra de endereço do site; a falha dentro do `after` deixar a linha fixa no registro; na prévia, o foco depois de "Restaurar", que hoje volta ao começo da página; o `endereco-seguro.ts` recusar o endereço feito só de pontos e o que tem usuário ou senha antes do domínio, ao gravar e na leitura; a §3 do `SEGURANCA.md` e a spec `painel-de-noticias` dizerem que a situação de partida, a versão e a confirmação valem para o que passa pelo portal, e que, para quem é da diretoria e fala direto com o banco, a trava é só o papel; e o cabeçalho do `tests/painel/vigiar-enderecos.ts`. **Feita em 30/12/2026, com a herança inteira:** migração `0023`, balde privado, foto refeita no servidor com 1.200 px, e duas portas para abri-la |
| `painel-de-eventos` | O mesmo para eventos, com o tipo, a hora de fim e a observação, que pedem migração (Q1 (a) da `pagina-eventos`). Quem digitar 00h00 como hora vê "sem hora informada". **Herda da `painel-de-noticias`:** tirar os textos da moldura de dentro da feature `noticias`, porque é a segunda a usá-los. **Herda da `publicar-noticias`** (30/12/2026): decidir o arquivar e o restaurar dos eventos, que ainda são os antigos, com uma armadilha: a arquivada continua marcada como publicada, e restaurar a poria no site sem ninguém pedir. Nas notícias, arquivar tira a marca, e restaurar volta como rascunho (`ciclo-de-vida.ts`). **Herda da `imagem-das-noticias`** (30/12/2026): com o serviço de contas sem resposta na hora de salvar, devolver a tela com o texto, sem gravar nada e sem apagar a sessão, nas notícias e nos eventos, porque hoje a guarda leva à entrada e o texto se perde (`guarda-do-painel.ts`; gestor, 30/12/2026 10:03); apagar a coluna `noticias.imagem_url`, que ficou sem uso e já não se grava. A soma das concessões de escrita no `contrato-de-escrita.test.ts` (revisor, A3) **já foi feita nela** |
| `edital-como-arquivo` | (Gabriel, 21/11/2026, Portão 2 da `pagina-processo-seletivo`; Q8 (a) da `seguranca-do-painel`) Upload do PDF do edital pelo painel, com "Baixar o edital" baixando esse arquivo; só PDF conferido pelo conteúdo, limite de tamanho, escrita só para a diretoria, download como anexo com nome gerado pelo sistema |
| `aceite-da-r3` | Auditoria de base, a primeira conta em produção e o teste de aceite. **Vai para o fim, junto com os lançamentos.** Leva ao Gabriel, para resolver ou aceitar por escrito, os limites que sobram do login e da recuperação (gestor, Portão 1 da `recuperar-a-senha`, 26/12/2026): quem fala direto com o Supabase não passa pelo nosso tempo nem pelos nossos limites; o código do link fica no registro da hospedagem, de uso único e por 1 hora; por ali também se descobre quem tem conta; e as cotas de e-mail podem ser gastas, e o link de alguém cancelado, de propósito, por quem sabe um e-mail; os limites por endereço valem para a rede inteira, e uma pessoa no wi-fi da universidade pode travar as outras por até 1 hora; e "Sair" não alcança os outros aparelhos quando a sessão deste já não vale (`SEGURANCA.md` §3). **A primeira prova em produção, ao ligar o painel:** se o sal posto na Vercel é o mesmo da prova registrada (gestor, 26/12/2026). Mede também o que a prévia não mostrou (gestor, 26/12/2026): o tempo do pedido do link com conta, mandando o e-mail pelo Resend; e, com duas redes diferentes, se o site recebe o endereço de quem visita. Da `painel-em-subdominio` (28/12/2026): a _Site URL_ de produção em `https://painel.liacup.com.br`; e, com o painel ligado, a separação dos dois endereços e o cookie conferidos em produção. Da `enderecos-do-painel` (gestor, 28/12/2026): cada tela, cada link, entrar, trocar a senha e sair pelos endereços sem `/painel`. É a primeira prova deles na Vercel, porque a prévia não os mostra. Antes de ligar o painel, o texto que a diretoria lê para pedir ajuda diz que não se copia o endereço nem os cabeçalhos de quem abriu o link da troca, porque levam o código (guardião, 29/12/2026). **O domínio do painel, adiado pelo Gabriel em 29/12/2026** ("vamos deixaer isso pro futuro. Quando eu conseguir o acesso eu te aviso e fazemos"): antes de ligar o painel, o CNAME `painel` no Registro.br, com o gestor; depois dele, a conferência por fora, do líder técnico: `/`, `/entrar` e `/painel/entrar`, o certificado, e o `www` igual. Na Vercel, `painel.liacup.com.br` já está adicionado, como _Invalid Configuration_, e não afeta o site. Da `painel-de-noticias` (29/12/2026): a lista em `/noticias` no endereço do painel, criar e editar. Da `publicar-noticias` (gestor, 30/12/2026): **a R2 ligada antes do painel, ou junto**, porque o aviso "Confira no site" só é verdade com a página de Notícias no ar; e, com os dois ligados, publicar uma notícia, vê-la no site na visita seguinte e tirá-la do ar. Da `imagem-das-noticias` (30/12/2026): pôr e tirar uma foto em produção, com o tempo até ela deixar de abrir. **Da `imagem-das-noticias`:** antes da foto da primeira pessoa real, fazer uma vez a conferência "Conferir se sobrou foto apagada" do README, com quem vai cuidar dela (Q18 (a)). **Condição para ligar a R2, com o gestor:** medir na prévia quantas vezes o Supabase é lido com variações do pedido da foto e com códigos inventados, e quantos bytes e quanto tempo custa cada consulta; levar ao Gabriel os dois limites escritos na §3 do `SEGURANCA.md`, a cota e o código inventado; e decidir com o aviso de 70% se o servidor guarda as fotos por mais tempo, perguntando ao banco a cada pedido (Q19), e se a porta só pergunta pelos códigos que estão nas listas públicas (Q22). Rever também quando o site chegar perto de 60 fotos publicadas, o teto da memória da porta (Q21) |

**Obrigações do fim do grupo** `seguranca-do-painel`, `entrar-no-painel` e `recuperar-a-senha`, nesta ordem:

1. **Antes do PR, Gabriel**, numa mensagem só (**feito em 26/12/2026**; a conta dos agentes foi cancelada por ele, `SEGURANCA.md` §6): na Vercel, `PAINEL_PUBLICADO` e o sal nas prévias, com `PAINEL_PUBLICADO` em `false` na `release/1.0.0` e nada em produção; a prova do sal das prévias, registrada no projeto de teste (Q1 (a) da `recuperar-a-senha`); e o código do link com 10 dígitos no projeto de teste (gestor, 26/12/2026). Os avisos novos da LB-27 já estão aceitos por ele (26/12/2026, `SEGURANCA.md` §6). O líder técnico lê os seis valores do conjunto `21128245`.
2. **No PR, líder técnico:** o CI uma vez, com o tempo medido contra os 25min44s de antes; o P23, com o `Access-Control-Allow-Origin`; o endereço de quem visita, como a Vercel o informa, com um endereço forjado no pedido; e a prova da LB-22 na prévia: o líder técnico tenta entrar com a credencial do protótipo, lida na hora, e registra só "recusada" ou "entrou", sem a credencial na saída.
3. **Depois do Portão 2 do grupo e antes do merge, Gabriel:** as cinco migrações, da `0018` à `0022`, em produção, num passo só (Q4 (a) da `entrar-no-painel`), e, no mesmo passo, a prova do sal de produção registrada (Q1 (a) da `recuperar-a-senha`, gestor, 26/12/2026). O painel continua desligado lá. Antes, ver se produção tem evento fora dos limites, que faria a `0018` não se aplicar. Com as sessões fechadas e o token do dia: a contagem, que ali termina com código 2, só com a tabela `prova_da_contagem` como `NAO MEDIDO`; `npm run banco:migrar -- --projeto producao`; `npm run banco:rls:producao`; `npm run banco:tipos:check`; a contagem de novo, igual à primeira e com a `prova_da_contagem` em 1; e o token do dia apagado. O líder técnico registra as saídas. Se o merge não vier em seguida, vai ao gestor.
4. **No primeiro PR depois do merge, líder técnico:** se ficou "não verificada", a execução da agenda da Vercel, registrada.

**Primeira do próximo grupo:** a `atualizar-dependencias`, change curta, com os três avisos críticos antes (Q12 (a) da `entrar-no-painel`, gestor, 26/12/2026). Não segura este grupo. Depois dela, a `painel-em-subdominio`.

**Obrigações do fim do segundo grupo**, `atualizar-dependencias`, `painel-em-subdominio` e `enderecos-do-painel` (Q4 (a) da `atualizar-dependencias`, gestor, 27/12/2026; a terceira trocada pelo gestor em 28/12/2026). A `enderecos-do-painel`, que fecha o grupo, as copiou para o próprio `tasks.md`:

1. **No PR, gestor:** a execução da agenda da Vercel, que só se vê no painel dela. O líder técnico registra o que ele viu.
2. **No PR, líder técnico:** a versão do Node no log do CI, 22.22.2 ou mais nova, que é o que o `jsdom` pede (o OpenSpec pede 22.20, e o `@lhci/cli`, 22.19), e as notas do Lighthouse 13 de lá; e, no mesmo log, a origem, a versão e a revisão dos navegadores novos do Playwright, para a §7 do `SEGURANCA.md`.
3. **No PR, líder técnico:** a LB-16 e a LB-27 passadas às resolvidas no `SEGURANCA.md`, com a contagem lida de novo no dia. O aceite acaba no merge.
4. **Depois do merge, líder técnico:** o job "Tipos do banco" verde na `main`, com a ferramenta nova.
5. **Depois do merge, gestor ou Gabriel:** o domínio `painel.liacup.com.br` na Vercel e, em seguida, o CNAME no Registro.br, pelo `roteiro-do-fechamento.md` da `painel-em-subdominio`. Podem esperar o merge, e devem: antes dele, o endereço abriria a versão antiga do site. O líder técnico confere `painel.liacup.com.br` e `www` e registra. **Na Vercel, feito pelo gestor em 29/12/2026; o CNAME, adiado pelo Gabriel no mesmo dia**, passou à lista da `aceite-da-r3`.
6. **No PR, gestor:** no painel da Vercel, se as variáveis de sistema estão ligadas no projeto. Sem a `VERCEL_ENV`, a prévia perde o painel; se for o caso, vai ao gestor, sem afrouxar produção (Q1 (a) da `painel-em-subdominio`).
7. **No PR, líder técnico:** na prévia, o painel e o site no mesmo endereço; os cabeçalhos do painel; e entrar e sair com o cookie novo.

**O segundo grupo está na `main` desde 29/12/2026** (PR 46, `7626cee`). O CI dela só ficou verde na segunda tentativa, porque uma porta do banco de teste estava ocupada. As portas saem da faixa de saída do Linux na `painel-de-noticias` (Q2 (a) da entrega final do grupo, gestor, 29/12/2026).

**Obrigações do fim do terceiro grupo**, `painel-de-noticias`, `publicar-noticias` e `imagem-das-noticias`. A última, que fecha o grupo, as copia para o próprio `tasks.md`:

1. **Antes do PR, Gabriel, pelo gestor:** o aval das telas da `painel-de-noticias` (Q9), pedido em 29/12/2026. A resposta literal entra no `SEGURANCA.md` §7, no `REFERENCIA-VISUAL.md` §7 e no relatório dela, pelo líder técnico, no lugar de "pedido e ainda sem resposta". Sem ela, nada vai à `main`. **E, antes de o `test:painel` rodar de novo no projeto de teste:** ler no painel do Supabase desse projeto se o aviso por e-mail de senha trocada está desligado, e registrar a leitura com a data. A suíte troca senhas de contas inventadas, e a trava dela conta só o pedido do link (guardião, 30/12/2026). Se estiver ligado, a suíte não roda ali até ser desligado. Vale também para o `test:banco`, que troca senhas (gestor, 30/12/2026). **E o aval 7.1 da `publicar-noticias`:** os textos, os quatro ícones e as telas, com a resposta literal nos mesmos lugares; e **a decisão dele sobre o texto da busca em endereço**, um risco baixo de dado pessoal que só ele aceita, por escrito e com prazo (`SEGURANCA.md` §3). Aceito, vira linha na §6; recusado, a busca muda antes do PR.
2. **No PR, líder técnico:** o CI verde na primeira tentativa, com as portas novas do banco de teste, e a duração do job "Banco e painel", que ganhou dois servidores e as telas de notícias.
3. **No PR, líder técnico:** no log do CI, que os dois casos só do banco local rodaram: "o rascunho e a arquivada não aparecem em /noticias nem na inicial do site, e a publicada, sim" e "a edição de uma publicada, que diz que ela está no site" (Q15 (a) da `painel-de-noticias`). E, na prévia, criar e editar uma notícia com a conta de teste, apagada no fim; "Sair"; e `/painel/noticias/x.png` com os cabeçalhos do painel, porque a Vercel compara os endereços com código próprio.
   **Da `publicar-noticias`** (30/12/2026): no log do CI, também os 27 casos novos só do banco local, listados no `relatorio.md` dela. E, na prévia, com a conta e a notícia de teste, publicar, corrigir, tirar do ar e arquivar, medindo em quantas visitas e em quantos segundos o site muda: ali há mais de um servidor, o que a máquina não mostra. A notícia fica fora do ar no fim.
   **A fonte do Google mudou** (gestor, 30/12/2026): num build sem cache, os arquivos do `next/font/google` vêm diferentes, e os pixels mudam sem relação com o grupo. Se o retrato da R1 ficar vermelho no PR, ninguém atualiza a imagem esperada nem afrouxa a comparação: prova-se a causa, com o mesmo commit da `main` num build sem cache, e leva-se ao gestor.
4. **Antes do merge, gestor:** a autorização de quem aparece nas fotos, no documento de insumos da liga.
5. **Depois do Portão 2 do grupo e antes do merge, Gabriel:** a migração da `imagem-das-noticias` em produção, com a contagem do banco antes e depois.
6. **Depois do merge, líder técnico:** o CI da `main` em todos os jobs, com o "Tipos do banco" já com a migração.

**Na `painel-em-subdominio`, também:** o `npm run prints:site` com a R2 ligada sai com código 1 e 15 prints, porque o logo do rodapé da inicial em 390 px só carrega rolando (gestor, 27/12/2026). **Resolvido nela em 28/12/2026:** o comando rola a página antes do print, e imagem que não carrega vira falha com o nome da página.

**Versões que ficaram para depois** (Q2 (a) e Q3 (a) da `atualizar-dependencias`, gestor, 26/12/2026): o ESLint 10, quando o `eslint-plugin-import` e o `eslint-plugin-jsx-a11y` o aceitarem, e também o `eslint-plugin-react`, que vem com o `eslint-config-next`; e a saída da exceção da `skills` no `package.json`. **O motivo da exceção:** o OpenSpec 2.4.2 prende a `skills` na 1.10.1, que depende de um `tar` com aviso de segurança. Ela sai quando o OpenSpec pedir a 1.12.2 ou mais nova, conferida a cada atualização dele.

**Candidata a change própria: os arquivos da fonte dentro do repositório** (gestor, 30/12/2026). Hoje o build os busca no Google, e uma versão nova muda os pixels do site sem commit nenhum. Guardá-los aqui tiraria essa dependência. Não está agendada.

**Depois do segundo grupo, uma change própria para as skills do OpenSpec** (Q7 (a) da `atualizar-dependencias`, gestor, 27/12/2026): a 2.4.2 gera textos diferentes dos versionados, que são da 2.1.0, e uma skill nova. O líder técnico prepara o pacote fora do repositório, e o guardião o audita como configuração de agente. Copiar o pacote para `.claude/` é decisão e passo do Gabriel, e o gestor a leva a ele quando a change chegar.

**Antes da entrega final, uma change curta para os avisos de segurança dos pacotes** (Q4 (a) da `painel-em-subdominio`, gestor, 28/12/2026): um fluxo agendado do GitHub, separado do CI, roda o `npm audit` uma vez por semana e fica vermelho com aviso alto ou crítico. O GitHub manda o e-mail a quem mexeu no fluxo por último, hoje a conta do Gabriel. **Dois limites que vão à passagem de bastão da R5:** em repositório público, o GitHub desliga a agenda depois de 60 dias sem atividade, sem avisar no próprio fluxo; e o e-mail segue indo a quem mexeu por último, até uma conta da liga alterar o fluxo. O README diz o que a pessoa faz quando ele fica vermelho.

**Antes da primeira conta em produção:** as migrações da `0018` à `0022` lá, com a prova do sal registrada; o Resend pronto, pelo `roteiro-do-resend.md` da `recuperar-a-senha`; e a resposta literal do Gabriel à pergunta do gestor sobre a chave (`SEGURANCA.md` §6). Pela auditoria da `entrar-no-painel` (26/12/2026), também: resolvidos na `recuperar-a-senha` (Q11 (a) dela, gestor, 26/12/2026) ou aceitos por escrito pelo Gabriel a diferença de tempo da recusa, a contagem que se apaga por enchimento e o e-mail trancado de propósito; a prova, no PR do grupo, de que o visitante não consegue inventar o próprio endereço, sem a qual o painel não é ligado; e, no painel do Supabase, o cadastro público fechado, o limite do serviço de contas, o código do link com 10 dígitos, a validade da sessão, a _Site URL_ em `https://painel.liacup.com.br`, sem barra no fim, a lista _Redirect URLs_ vazia, o modelo "Magic Link" sem link, a troca segura de senha e de e-mail e o segundo fator conferidos pelo Gabriel.

**O ritmo, desde 23/12/2026** (direção do Gabriel, aplicada pelo gestor): as changes de código seguem uma atrás da outra, na ordem deste plano, com tudo escondido por interruptor. Os lançamentos da R1 e da R2 e a `aceite-da-r3` ficam para o fim, juntos, quando a liga responder. O que depende da liga continua com texto provisório e o pedido no documento de insumos. Os portões e os passos do Gabriel em produção não mudam.

**Ideias sem data, para o painel** (gestor, 30/12/2026 11:38): paginação, quando passar de 50 notícias; e mostrar quem criou cada notícia, que o banco já guarda.

### R4 · Fale com a Liga

Começa pela `seguranca-do-formulario` (4 achados da auditoria). Formulário de contato, caixa de mensagens no painel, aviso por e-mail, aviso de privacidade no formulário, retenção e purga. A `seguranca-do-formulario` corrige também a saída da purga quando a segunda tabela falha, que diz "registros apagados: 0" mesmo com a primeira já apagada, e a faz conferir que o destino é o projeto de produção antes do primeiro pedido (guardião da `seguranca-do-painel`, achado 5).

### R5 · Acervo e acabamento

Materiais, conteúdo educativo e recomendações de leitura, galeria (Julho Verde), com o aviso de 70% do espaço das imagens, do ADR-0001 (`imagem-das-noticias`, 30/12/2026), e, como candidata, a limpeza automática por dia das fotos que nenhuma notícia usa (Q18 dela), edição das demais seções no painel, usuários e papéis, exportar e importar conteúdo, manual de operação e passagem de bastão. Na passagem de bastão, os avisos do GitHub sobre a rotina do banco e o e-mail do Supabase sobre a pausa têm de chegar a uma conta da liga (Q1 (b) da `banco-sempre-acordado`).

**R1 a R3 são o núcleo.** Do R4 em diante a ordem pode mudar conforme a liga pedir.

## 8. Ritmo

- **Sprint de uma semana.** Começa com o briefing das changes e termina com um link de prévia.
- **A cada duas sprints**, uma prévia para a liga, com um resumo curto em linguagem não técnica.
- **Limites que impedem o inchaço:** a proposta de uma change cabe em cinco minutos de leitura, e uma change tem no máximo umas quinze tarefas. Passou disso, quebra em duas.
- **Dieta de processo (20/11):** uma sessão do Claude Code por change; guardião proporcional ao risco da release; relatório de uma tela por agente, sem transcrição literal; no máximo duas rodadas por agente; na terceira, a decisão vai ao gestor (ao Gabriel, só se for dele). Detalhes em `EQUIPE-DE-AGENTES.md` §2.
- **A ponte (16/12):** o gestor e o líder técnico trocam briefing, aprovação e entrega pela pasta `C:\Projetos\liacup-ponte\`, fora do repositório; o Gabriel só diz "ponte" a um e ao outro. A fonte é o acordo de autonomia do Gabriel, de 16/12/2026.

## 9. O ciclo de uma change, passo a passo

1. **Gestor:** escreve o briefing da change (o quê, por quê, critérios de aceite, prints de referência) e grava na ponte (`para-o-dev.md`).
2. **Gabriel:** diz "ponte" no Claude Code.
3. **Claude Code:** roda `/opsx:propose`. O subagente especificador escreve `proposal.md`, as specs e `tasks.md` dentro de `openspec/changes/<change>/`.
4. **Portão 1.** O líder técnico grava a proposta na ponte e para; o gestor revisa, aprova ou pede ajuste, decide as Qn e leva ao Gabriel só o que é dele (seção 2 do acordo de autonomia). Nenhuma linha de código antes disso.
5. **Claude Code:** roda `/opsx:apply`. Desenvolvedor implementa, QA testa, guardião visual compara com o protótipo, revisor revisa o diff, e o guardião de segurança audita por último. BLOQUEADO volta para o dev. Depois de **qualquer** correção, o revisor e o guardião rodam de novo, com contexto limpo. Se o mesmo agente pedir correção numa terceira rodada, o líder técnico para e leva ao gestor o que está girando, em vez de seguir corrigindo.
6. **Claude Code:** roda `/opsx:archive` antes do PR. As specs da change entram em `openspec/specs/` e a change vai para `openspec/changes/archive/`. É antes, e não depois do merge, porque a `main` é protegida: arquivar depois exigiria um segundo PR só para isso.
7. **Claude Code:** roda a suíte inteira na máquina, a conferência do ambiente, a busca de segredo e a do `_vercel_share`, e faz o commit e o push, só pelas formas que a barreira do Git libera, sem PR. Grava o **Portão 2 local** na ponte e para. O gestor aprova esse sha, e a change seguinte do grupo parte dele.
8. **Claude Code, no fim do grupo** (até três changes; a regra está no `CLAUDE.md`, "O ciclo de uma change"): abre um PR só, com todas elas. A Vercel gera a prévia. Com o CI do PR verde, grava a entrega do Portão 2 na ponte e para.
9. **Portão 2 do grupo.** O gestor confere o PR e a prévia contra a definição de pronto e os prints, e aprova ou pede ajuste; com a aprovação, o Gabriel leva a migração do grupo a produção, se houver, e o líder técnico faz o merge, confere o CI do push na `main` em todos os jobs, apaga a branch da change e grava a entrega final na ponte. Se o Portão 2 pedir ajuste, a change volta do arquivo antes do merge.

## 10. Definição de pronto

Uma change está pronta quando:

1. os critérios de aceite da proposta passam;
2. o CI está verde, com todas as verificações que ele já tem: tipos, lint, formatação, tokens, unidade, e2e (zero violações do axe e sem rolagem horizontal em 360, 390, 430, 480, 768, 1024 e 1280 px no Chromium, e no WebKit em 390 e 1280 px; Q6 (a) da `homologacao-r1`) e Lighthouse;
3. o PR traz os prints do protótipo e do site lado a lado em 390 e 1280 px, com as diferenças listadas e aceitas por quem o RP-14 diz (o Gabriel, para página com gabarito, com texto da liga ou pedida por ele; o gestor no Portão 2, para as outras);
4. todo texto vem do `conteudo-institucional.md`, e nada foi inventado;
5. alvos de toque têm pelo menos 44 px, campos usam fonte de 16 px, os pares de cor seguem o ADR-0003 e cada controle mostra os estados interativos do ADR-0006;
6. o subagente revisor aprovou;
7. o guardião de segurança não deu BLOQUEADO, ou o Gabriel aceitou por escrito cada risco que sobrou, com motivo, prazo e a change que vai resolver. Achado bloqueante confirmado que já seja explorável em produção não se aceita: vira change de correção imediata.

## 11. Pendências que dependem da liga ou do Gabriel

| Item | Bloqueia |
|---|---|
**Decisão de 18/11: nenhum destes itens segura entrega.** Seguimos com o que temos, mostramos à liga e ajustamos depois.

| Item | Como entra até a liga responder |
|---|---|
| ~~Arquivo do protótipo~~ | **Recebido em 18/11**, com a rodada mobile v3 aplicada |
| Texto da frente Secretaria | Vai o texto provisório do `conteudo-institucional.md` §3 |
| Acréscimo do FAQ item 1 | Vai a resposta atual |
| ~~Números da home~~ | **Resolvido em 07/12/2026**: 4 frentes de trabalho, 100% de eventos gratuitos, 4 ações e fundação em 2026 (`respostas-da-liga`) |
| ~~Confirmação do uso do nome e da marca UnB~~ | **Liberado pela liga em 07/12/2026**; entra nos dados estruturados na `lancamento-r1` |
| ~~Fotos dos ligantes~~ | **Encerrado em 07/12/2026**: a liga não quer os ligantes no site. Ficam para a homologação as fotos da diretoria e das orientadoras, a da inicial e a do Sobre |
| Notícias: quadros 2 e 3 com a mesma descrição | Decidir na R2 |
| Definição da seção Materiais e fotos do Julho Verde | R5 |
| Licença do repositório | Não bloqueia |

O Edital 02/2026 encerrou em 31/08. A página de Processo seletivo nasce no estado "inscrições fechadas", que é o caso normal fora de edital.

## 12. Riscos

| Risco | O que fazemos |
|---|---|
| O processo voltar a inchar | Limite de tamanho da proposta e de tarefas. O gestor corta escopo antes do Portão 1 |
| O visual divergir de novo | Prints lado a lado obrigatórios desde a primeira change de layout, julgados pelo Gabriel |
| Melhoria de UI virar redesenho | Toda melhoria aparece lado a lado com o protótipo no PR, com o motivo, e só entra com aval do Gabriel. Paleta, fontes, borboletas e a estrutura das páginas não mudam |
| Os agentes gastarem esforço verificando a si mesmos | Cada subagente tem escopo fixo, e relatório de no máximo uma tela |
| O conteúdo da liga atrasar | A R1 sai com o que está aprovado; o que falta fica fora da tela, não aparece como rascunho |
