# Tarefas · imagem-das-noticias

15 tarefas (1.1 a 6.1), com as opções recomendadas das Qn. A seção 7 é o fim do grupo, com o Gabriel e o PR único. Comandos em sintaxe de bash. Depois de
**cada** passagem de subagente, o líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para quem visita; nenhuma escrita em produção nem painel externo por agente; nenhum valor de chave, sessão ou senha em
arquivo, print, saída ou conversa; nenhuma foto de pessoa real; nada plantado entra em commit. Todo teste novo é visto falhando antes (RP-12) e diz quanto
mediu. O que pode mudar em teste existente está no design, D11. No máximo 2 rodadas por agente; a 3ª vai ao gestor antes de rodar. `npm run test:painel` e
`npm run test:banco` **não rodam inteiros** no projeto de teste até a leitura do Gabriel (7.1): usam-se os dois com `:local`.

## 1. Primeiro

- [x] 1.1 **Líder técnico:** os registros e a §3.
      - No `relatorio.md`: a aprovação do Portão 1 e a decisão de cada Qn, literais e com a data; no da `publicar-noticias`, a do Portão 2 local.
      - **Na §3 do `SEGURANCA.md` (herança g):** a situação de partida, a versão e a confirmação valem para o que passa pelo portal; para quem é da
        diretoria e fala direto com o banco, a trava é só o papel.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e a conferência do ambiente com código 0;
      `git grep -n "a trava é só o papel" -- docs/SEGURANCA.md` com uma linha.
- [x] 1.2 **`dev-dados`:** a herança do servidor, itens a, c, d e f (D10). **RP-12:** vistos vermelhos: `criar` e `alterarComVersao` aceitando `publicado`; "Com
      link" para `https://` sozinho; a falha dentro do `after` sem linha no registro; e `https://...`, `https://a@b.org/` e `https://a:b@c.org/` aceitos ao
      gravar e na leitura. Verificar: `npm test` com código 0; os casos do item a com **zero** pedidos ao banco; endereço com `@` só no caminho continua
      aceito; publicar e tirar do ar continuam funcionando em `npm run test:banco:local`.
- [x] 1.3 **`qa-acessibilidade`:** a base dos números e a herança dos testes, itens b e h (D10). Referência: `npm test`, 5090; `npx playwright test`, 969 e 28
      pulados; `npm run test:painel:local`, 213; `npm run test:banco:local`, 776; OpenSpec, 22 de 22 sem esta change. **A base se mede antes da 1.2.**
      **RP-12:** vista vermelha cada visita que prova a ausência, com a lista do site indisponível. Verificar: uma linha por comando, com o código e os
      contadores; quantas visitas passaram a provar que a lista carregou; a lista de nomes dos casos guardada fora do repositório.

## 2. Banco e servidor

- [x] 2.1 **`dev-dados`:** a migração `0023` e o que a confere (D1): o balde, as colunas, as regras, a escrita de `imagem_url` revogada; o armazenamento ligado no
      banco local, com o teste mudado; a lista nominal, o catálogo com o balde e as regras de `storage.objects`; os tipos; a soma das concessões; os dados de
      exemplo; e o `voltar-a-0023.sql`. **RP-12:** vistos vermelhos no verificador: uma regra a mais no armazenamento, uma a menos, o balde público, o tipo a
      mais e o limite maior; e, no teste do contrato, um `revoke` ignorado. Verificar: `npm run test:banco:local` com código 0 e o número novo de fatos
      iguais à lista; os tipos iguais aos gerados do banco local; o caminho de volta ensaiado, com o esquema igual ao de antes da `0023`, fora o balde vazio.
- [x] 2.2 **`dev-dados`, depois líder técnico:** as regras provadas, em permissão e recusa (D1).
      - No banco local, a tabela da M1 inteira, com visitante, conta sem papel e diretoria; mais listar, assinar endereço, gravar por cima, nome fora da
        forma, tipo e tamanho; e **apagar um arquivo que uma notícia usa, recusado, e um sem dono, aceito**.
      - **Na hospedagem (Q8 (a)):** o `dev-dados` confere no código que o arquivo novo não troca senha. O líder técnico roda, nesta ordem,
        `npm run banco:migrar -- --projeto teste`, `npm run banco:rls` e só esse arquivo. Se algo que passa na máquina for recusado ali, para e vai ao gestor.

      **RP-12:** vistos vermelhos: a regra sem a condição de publicada, sem a de arquivada, sem o papel, sem o nome da operação e sem o "nenhuma notícia usa".
      Verificar: `npm run test:banco:local` com código 0; a saída diz quantas permissões e recusas exerceu, nos dois lugares; no projeto de teste, o número de
      contas e de arquivos igual antes e depois; a cópia do Supabase medida: a foto retirada deixa de abrir, com o tempo.
      - **Ajuste do gestor (Portão 1, 1):** o "nenhuma notícia usa" enxerga também a notícia em rascunho, tirada do ar e arquivada; a recusa se prova nos quatro estados.
      - **Condições da Q8:** (1) antes de rodar, o `dev-dados` confirma, com arquivo e linha, que o arquivo novo e o que ele importa não trocam senha, não pedem link e não mandam e-mail; se algum fizer isso, vale a (b); (2) primeiro tudo verde no banco local, com o caminho de volta ensaiado; (3) aplicada no projeto de teste, a `0023` não se edita; se a hospedagem recusar algo, para e vai ao gestor; (4) contas e arquivos em número igual ao de antes.
- [x] 2.3 **`dev-dados`:** o tratamento da foto e a dependência, com versão exata (D3). **RP-12:** vistos vermelhos: sem a conferência dos bytes, SVG e AVIF
      aceitos; sem o limite, a bomba aberta; a foto cortada aceita; a animada aceita; a orientação perdida; a localização na saída; e o original guardado quando
      o tratamento falha. Verificar: `npm test` com código 0; o teste prova que a foto de entrada **tem** localização, aparelho e data, e que a de saída não tem;
      nenhum script de instalação novo no `package-lock.json`; `npm audit` com 0; o peso e o tempo de uma foto gerada com muito detalhe, em KB e ms.
- [x] 2.4 **`dev-dados`:** pôr, trocar e tirar, o tamanho do pedido e a limpeza (D4, D5). **RP-12:** vistos vermelhos: o antigo apagado antes de gravar; o novo
      apagado sem resposta do banco; o novo sobrando no conflito; o identificador lido do pedido; a descrição sem foto e a foto sem descrição aceitas; o arquivo
      tratado antes da guarda ou da origem; a limpeza apagando arquivo com menos de 24 horas; e o identificador no registro. Verificar: `npm test` e
      `npm run test:banco:local` com código 0; cada linha da tabela de falhas do D5 com um caso, conferido no banco e no armazenamento. Se a change não couber,
      é a limpeza que sai (Q1), e isso vai ao gestor.
      - **Ajuste do gestor (Portão 1, 2):** provar a gravação sem resposta que tinha dado certo: passadas as 24 horas, a foto em uso continua.
      - **Ajuste do gestor (Portão 1, Q3):** a guarda ou, na entrada, a conferência de que o painel está no ar vem antes de qualquer trabalho com o corpo. O custo na ação de entrar vai à §3, e o guardião o avalia pelo nome.
- [x] 2.5 **`dev-dados`:** as duas portas, a leitura pública, os nomes das listas guardadas e o otimizador (D2, D6, D8). **RP-12:** vistos vermelhos: a porta pública
      lendo com sessão; sem a segunda trava da R2; a resposta de rascunho diferente da de inventada; o 404 com cópia; o cabeçalho do armazenamento repassado; a
      porta do painel sem guarda; `imagem_url` ainda lida; e a foto pedida por `/_next/image` aceita. Verificar: `npm test` e `npm run build` com código 0; a
      barreira da AS-11 verde, com 8 exceções; no site compilado, a logo e o ícone do e-mail continuam aparecendo.
      - **Ajuste do gestor (Portão 1, 3 e Q7):** o `HEAD` responde como o `GET`; a resposta de rascunho é igual à de inventada também nos cabeçalhos; outro método na rota reprova.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** a foto no cartão do site e na confirmação (D8). **RP-12:** vistos vermelhos: a imagem sem descrição; sem espaço reservado; o cartão
      sem foto com área de imagem; o link que deixa de cobrir a foto; e a confirmação usando a porta do site. Verificar: `npm test`, `npm run verificar` e
      `npm run build` com código 0; token existente nenhum alterado; nenhum componente acima de 150 linhas.
      - **Ajuste do gestor (Portão 1, 4):** se a foto não carregar, a descrição aparece legível no espaço reservado, com contraste, em 390 e 1280.
- [x] 3.2 **`dev-frontend`:** o cartão "Imagem" no formulário, e o foco depois de "Restaurar" (herança e) (D7, D9). **RP-12:** vistos vermelhos: a recusa que apaga
      o texto digitado; o erro que o leitor de tela não anuncia; a prévia por `blob:`; o Enter que faz outra coisa além de salvar; o formulário sem JavaScript
      que não envia o arquivo; e o foco no começo da página. Verificar: `npm test`, `npm run verificar` e `npm run build` com código 0; os textos iguais aos do
      D9.
- [x] 3.3 **`dev-frontend`, depois `guardiao-visual`:** os dois ícones da lista (gestor, 30/12/2026 11:38): o globo para publicar e o mesmo globo riscado para
      tirar do ar. Só o desenho, em `src/componentes/ui/Icone.tsx` (D13). **RP-12:** visto vermelho: o riscado sem o globo dentro, ou sem o risco.
      Verificar: `npm test` e `npm run verificar` com código 0; nomes, dicas, cores, tamanhos e alvos iguais; os dois distintos sem cor, em 390 e 1280, na lista,
      na folha dos ícones e na vitrine; os prints da lista e dos ícones nesta change.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** o caminho inteiro, no Chromium e no WebKit, com e sem JavaScript, no endereço do painel e na prévia.
      - Escrever, pôr a foto, revisar, publicar, vê-la no site, trocar, tirar, tirar do ar, arquivar e restaurar.
      - Depois de cada passo, o endereço da foto pedido como visitante, como conta sem papel e como diretoria, com o tempo até ela deixar de abrir.
      - As recusas: extensão trocada, cortada, com movimento, bomba, pesada, sem descrição e só com descrição, com o texto digitado conferido campo a campo.
      - Duas pessoas trocando a foto; o banco que grava e não responde; o armazenamento fora; pedidos diretos sem sessão, sem papel e sem origem.
      - A R2 desligada: a porta pública responde 404, também com `.png` no fim.

      **RP-12:** vistos vermelhos: a regra de publicada retirada, no caminho; e a cópia longa na porta pública. Verificar: `npm run test:painel:local` e
      `npx playwright test` com código 0 e nenhum caso a menos que na 1.3; a tabela de cada valor esperado mudado; zero violação da política de conteúdo;
      `git diff 7626cee --stat -- tests/e2e/retrato-da-r1` sem saída.
- [x] 4.2 **`qa-acessibilidade`, depois `guardiao-visual`:** as medidas e a fidelidade. **RP-12:** vista vermelha a medida do salto, sem o espaço reservado.
      Verificar:
      - axe 0, rolagem 0, alvos e focos no formulário com foto, sem foto e com cada recusa, na confirmação e em `/noticias`, nas nove janelas, com o contador;
      - o salto de layout da foto, 0; `/noticias` com foto na medição de desempenho, com os mínimos da spec, e o peso da página no celular;
      - os prints lado a lado com os do protótipo, em 390 e 1280: o cartão com foto, com foto e sem foto na mesma linha, e o formulário;
      - as páginas sem foto com 0 pixels diferentes.
      - **Ajuste do gestor (Portão 1, 5):** o print com foto e sem foto na mesma linha mostra o vazio de uns 180 px como ele é. É por ele que o Gabriel decide a Q9.

- [x] 4.3 **`dev-dados`, depois `qa-acessibilidade`:** as correções da parada de 30/12/2026 10:03 (Q12 (a), Q13 (a) e o achado baixo).
      - A porta da foto do painel com o serviço de contas sem resposta (D2), com as cinco provas da Q12, a segunda **lida no site compilado**. Se a (a) não der a
        resposta pedida, vale a (b), com a barreira reprovando a rota que não pare no "sem resposta". Registrar qual ficou, e por quê.
      - O banco fora ao salvar uma edição volta à frase da spec, com a versão salva. Com a leitura da foto fora: nada gravado, nenhum arquivo apagado, o texto na tela.
      - O teste de teclado com as duas paradas da foto, pelo nome.

      **RP-12:** vistos vermelhos: a guarda apagando o cookie na porta da foto; outro arquivo usando o destino novo; e a leitura da foto que cai dando "recusada".
      Verificar: `npm run test:painel:local` com código 0 e nenhum caso sem rodar, com o tempo da suíte inteira medido.

- [x] 4.4 **`qa-acessibilidade`:** a Q15 e as provas da renovação da sessão (gestor, 30/12/2026 11:45).
      - `servico-fora.painel.ts` vira `a-servico-fora.painel.ts`, com o motivo no topo e as citações corrigidas em `tests/painel/`.
      - Com 429 ou 401 na renovação e o token vencido, nenhuma página, ação ou porta do painel devolve conteúdo. Sessão encerrada em outro aparelho, senha trocada,
        conta banida, apagada ou sem papel: recusadas, e o cookie some no fim do caminho. O que já estiver provado se aponta, e não se repete.
      - No WebKit, em 390: axe, alvos e foco do formulário com foto, sem foto e com uma recusa.
      - As páginas públicas sem foto contra os prints registrados da `publicar-noticias`, com a origem dita.

      **RP-12:** visto vermelho: a guarda que deixa passar quando a renovação falha. Verificar: `npm run test:painel:local` com código 0, os mesmos casos pelo
      nome e os novos, 0 sem rodar, e o tempo medido.

- [x] 4.5 **`dev-dados`, depois `qa-acessibilidade`:** as correções da segunda passagem do `revisor` e da primeira do guardião (Q16 (a) e Q17 (b), D14).
      - O conflito com a foto mudada por outra pessoa, nos dois sentidos, com e sem JavaScript, com o texto na tela e nenhum arquivo enviado nem apagado.
      - A memória e o tempo do tratamento com a pior foto, sozinha e com 2, 4 e 8 juntas; o tempo máximo; e a fila, se a medida pedir.
      - O pedido grande a uma página pública, abaixo e acima de 4 MB, no site compilado.
      - Os três casos longos do painel divididos, com a tabela "caso antigo, casos novos". Nenhuma conferência sai, e nenhum limite muda.

      **RP-12:** vistos vermelhos: o conflito dito como erro da foto, nos dois sentidos; o tratamento sem tempo máximo; e, se houver fila, duas fotos juntas.
      Verificar: `npm test`, `npm run verificar`, `npm run build` e os casos novos com código 0; a suíte inteira, na 6.1.

- [x] 4.6 **`dev-dados`:** a memória curta da porta pública e a frase da fila (Q19 e Q20, D15).
      - Até 60 segundos por foto aberta, pelo identificador; a resposta diz só o que resta; uma leitura para os pedidos juntos; 404 e falha nunca; só a porta pública;
        teto de 60 fotos (Q21 (a)), amarrado por teste ao limite da lista do site.
      - O tempo que acaba na fila dá "Não foi possível guardar a foto agora…"; o que acaba no tratamento, "Não conseguimos abrir esta foto…".

      **RP-12:** vistos vermelhos: N variações do pedido com mais de uma leitura; 60 segundos novos a cada resposta; a foto do rascunho abrindo no site; a frase trocada.
      Verificar: `npm test`, `npm run verificar` e `npm run build` com código 0; a suíte inteira, na 6.1.

## 5. Documentos e revisão

- [x] 5.1 **Líder técnico:** os documentos.
      - **`SEGURANCA.md`** §3: o balde, as portas, o tratamento, a oitava exceção, o tamanho do pedido e os limites do design. **`PADROES-DE-CODIGO.md`:** onde
        fica o tratamento, e como o cartão recebe a foto.
      - **`DADOS-PESSOAIS.md`:** a foto, com finalidade, base e prazo provisórios (Q11), e como atender quem pede para sair.
      - **README:** como pôr e tirar uma foto, quantas cabem, os comandos e o caminho de volta. **`REFERENCIA-VISUAL.md`** §7: as diferenças, "à espera do
        Gabriel".
      - **PLANO:** esta change feita; apagar `imagem_url` na `painel-de-eventos`, sem a soma das concessões, que já entrou; o aviso de 70% na change da
        galeria; e, na `aceite-da-r3`, uma foto posta e tirada em produção.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e `npm test` com código 0; cada limite do design achado na §3.
      - **Ajuste do gestor (Portão 1, 6):** a Q11 entra no `DADOS-PESSOAIS.md` como "proposta, sem revisão jurídica e sem confirmação da liga".
- [x] 5.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. **RP-12:** o `revisor` confere que cada tarefa
      registrou os vermelhos. Verificar: o veredito de cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; AS-02, AS-06, AS-08, AS-10, AS-11,
      AS-14, AS-15 e AS-16 ditos um a um.

## 6. Fechamento da change

- [x] 6.1 **Líder técnico:** a conferência final e o Portão 2 local.
      - De um `npm ci` limpo, um comando de cada vez, com código 0 e o contador ao lado do da base: `npm audit`, `npm run verificar`, `npm test`,
        `npm run build`, `npx playwright test`, `npm run test:painel:local`, `npm run test:banco:local`, `npm run banco:rls`,
        `R2_PUBLICADA=true npm run test:desempenho`, `npm run prints:site` com e sem a R2 e `npx --no-install openspec validate --all --strict`.
      - **"Não rodado", com o motivo:** `npm run banco:tipos:check`, que lê produção e fica vermelho até a 7.5; e `npm run test:painel` e `npm run test:banco`, se
        a leitura da 7.1 ainda não veio.
      - O archive, com o Purpose da `foto-das-noticias`; as três conferências de antes do commit; o commit e o push, **sem PR**; e a entrega na ponte, onde ele
        para.

      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: `git diff 7626cee --stat -- .github` sem saída; em `supabase/migrations`, só a `0023`;
      `git status --porcelain` vazio; `HEAD` igual ao `git ls-remote origin` da branch.

## Emenda 1 (30/12/2026)

- [x] E.1 A medida da página com 50 notícias com foto, antes e depois
- [x] E.2 Os cinco ajustes de tela, e a foto mais leve (Q24 (a))
- [x] E.3 `qa-acessibilidade`, `guardiao-visual`, `revisor` e `guardiao-appsec`, no que mudou
- [x] E.4 A conferência final inteira
- [x] E.5 O commit e o Portão 2 local no sha novo

## 7. Fim do terceiro grupo

Copiado das "Obrigações do fim do terceiro grupo" do PLANO, mais o que é desta change. O archive se faz com estas abertas. **Nada vai à `main` sem elas.**

- [ ] 7.1 **Antes do PR, Gabriel, pelo gestor**, numa lista só:
      - o aval das telas da `painel-de-noticias` (Q9 dela), literal no `SEGURANCA.md` §7, no `REFERENCIA-VISUAL.md` §7 e no relatório dela;
      - no painel do Supabase do projeto de **teste**, se o aviso por e-mail "Password changed" está desligado, com a data da leitura. Ligado, as suítes não
        rodam ali;
      - o aval 7.1 da `publicar-noticias`: os textos, os quatro ícones e as telas, com a resposta literal nos mesmos lugares;
      - a decisão sobre o texto da busca no endereço, por escrito e com prazo. Aceito, linha na §6; recusado, a busca muda antes do PR;
      - **desta change:** a Q9, a Q10, a Q11, os textos do D9 e as telas, com os prints.
      - **Respondido pelo Gabriel em 30/12/2026 16:16**, literal no `relatorio.md`. As telas refeitas nas Emendas 1 e 2, ele aprovou às 21:13 e às 21:44. Sobre a Q11, ele avisou a liga e deu o assunto por resolvido, às 21:44.
      - **Ajuste do gestor (Portão 1, 7):** a Q11 vai ao Gabriel para ele levar à liga, e não como decisão dele sozinho.
- [x] 7.2 **Depois da leitura e antes do PR, líder técnico:** `npm run test:painel` e `npm run test:banco` no projeto de teste, com código 0 e o número de
      contas e de arquivos igual antes e depois. Vermelho para o PR.
- [x] 7.3 **No PR, líder técnico:** feita no `c63ba27`, em 30/12/2026, com as medidas no fim do `relatorio.md`. A memória da foto pesada na Vercel e os bytes de cada consulta ao Supabase ficaram **não medidos**.
      - Medir também, na prévia: quantas vezes o Supabase é lido com variações do pedido da foto (`?`, `Accept`, `Accept-Encoding`, `Authorization`) e com códigos inventados, com os bytes e o tempo de cada consulta (Q22), a memória de uma foto pesada (Q19), o tempo de uma que passe pelos quatro degraus e o de algumas juntas (guardião, B1 da Emenda 1).
      - o CI verde na primeira tentativa, com as portas novas do banco de teste, e a duração do job "Banco e painel", agora com 1,43 GB a mais para baixar;
      - no log, os dois casos só do banco local: "o rascunho e a arquivada não aparecem em /noticias nem na inicial do site, e a publicada, sim" e "a edição de
        uma publicada, que diz que ela está no site"; os 27 da `publicar-noticias`, listados no relatório dela; e os novos desta;
      - na prévia, com a conta de teste, apagada no fim: criar e editar; "Sair"; `/painel/noticias/x.png` com os cabeçalhos do painel; publicar, corrigir, tirar
        do ar e arquivar, medindo em quantas visitas e segundos o site muda;
      - **da foto, na prévia:** pôr, trocar e tirar uma imagem gerada; o tempo até a retirada deixar de abrir; um pedido acima de 4,5 MB; e a foto recusada por
        `/_next/image`. No fim, a notícia fora do ar e a foto tirada;
      - **a fonte do Google mudou:** se o retrato da R1 ficar vermelho, ninguém atualiza a imagem esperada nem afrouxa a comparação. Prova-se a causa, com o
        mesmo commit da `main` num build sem cache, e leva-se ao gestor.
- [x] 7.4 **Antes do merge, gestor:** a autorização de quem aparece nas fotos, no documento de insumos da liga. **Encerrada:** o Gabriel avisou a liga e deu o assunto por resolvido, 30/12/2026 21:44; não segura mais o merge.
- [x] 7.5 **Depois do Portão 2 do grupo e antes do merge, Gabriel:** a `0023` em produção, com as sessões de agente fechadas, no Git Bash. Se um resultado for
      diferente do escrito, parar, sem rodar de novo, e, nesta ordem: limpar a janela com o comando abaixo, apagar o token do dia no painel do Supabase, se já foi criado, e avisar o gestor.

      ```bash
      unset SUPABASE_SERVICE_ROLE_KEY SUPABASE_ACCESS_TOKEN
      ```

      1. A contagem de antes. Esperado: código 0, `ligantes` e `docentes` em 0. Anotar `baldes` e `arquivos guardados` de produção.

         ```bash
         export SUPABASE_SERVICE_ROLE_KEY="$(sed -n 's/^SUPABASE_SERVICE_ROLE_KEY=//p' .env | grep -oE 'sb_secret_[A-Za-z0-9_-]+')"
         node scripts/nomes-no-banco.mjs
         ```

      2. O token do dia, só do projeto de produção, criado como o README ensina. Esperado: a janela pede o token e não o mostra.

         ```bash
         read -rsp 'Cole o token de PRODUCAO e tecle Enter: ' SUPABASE_ACCESS_TOKEN; echo; export SUPABASE_ACCESS_TOKEN
         ```

      3. A migração. Esperado: só a `0023` na lista, e a última linha começando por `=== EXECUTADO`.

         ```bash
         npm run banco:migrar -- --projeto producao
         ```

      4. A conferência do acesso. Esperado: código 0, com **478 fatos**, 0 sobrando e 0 faltando.

         ```bash
         npm run banco:rls:producao
         ```

      5. A conferência dos tipos. Esperado: código 0.

         ```bash
         npm run banco:tipos:check
         ```

      6. A contagem de depois, e a limpeza da janela. Esperado: código 0 e tudo igual ao passo 1, **menos `baldes`, com 1 a mais**.

         ```bash
         node scripts/nomes-no-banco.mjs
         unset SUPABASE_SERVICE_ROLE_KEY SUPABASE_ACCESS_TOKEN
         ```

      7. No Supabase, apagar o token do dia, e avisar o gestor. O merge só vem depois dessa confirmação.

      **Feita em 30/12/2026.** As saídas do Gabriel, conferidas pelo gestor: só a `0023` aplicada, "=== EXECUTADO — migrar, PRODUCAO ==="; acesso 478, 0 e 0;
      tipos com 759 linhas; na contagem, só `baldes` mudou, de 0 para 1, com 34 de 34 medidas. Os códigos de saída não foram impressos. O token do dia foi apagado,
      confirmado por ele às 23:14 ("apaguei sim").
- [x] 7.6 **Líder técnico:** as saídas do Gabriel registradas; o `headRefOid` igual ao sha aprovado e a base `main`; o merge preso a esse sha; o PR lido de novo; e
      o CI da `main` em todos os jobs, com o "Tipos do banco" já com a migração. Se o merge não vier em seguida à 7.5, vai ao gestor.

      **Feita em 30/12/2026.** `headRefOid` `5c6b1aa2fd2b9a59f447799964e2f0dd61a74f18`, o aprovado, com a base `main`; merge às 23:14, no commit
      `b6c97347ef5cb712d09a5daac65ea716f80ab517`; o PR lido de novo, igual; e o CI da `main` (execução 52884755329) com os 11 jobs verdes, "Tipos do banco" entre eles.

A pasta `out/medida`, o Gabriel apaga quando quiser: não segura nada.
