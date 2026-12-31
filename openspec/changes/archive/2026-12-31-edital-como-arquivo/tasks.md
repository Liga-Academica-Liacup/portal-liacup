# Tarefas · edital-como-arquivo

14 tarefas, com as opções recomendadas das Qn. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as leituras do
`CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; contas e exemplos fictícios, só no projeto de teste e no
banco local; `npm run banco:semear` só com `--projeto teste`; nenhum valor de chave, sal, sessão ou senha em arquivo, print, saída ou conversa; nenhuma cópia de `src/`
ou de `tests/` dentro do projeto. Todo teste novo é visto falhando antes (RP-12) e diz quanto mediu. O que pode mudar em teste existente está no design, D10; fora dele,
para e vai ao gestor. No máximo 2 rodadas por agente; a 3ª vai ao gestor antes de rodar. **Ritmo:** cada tarefa roda só os testes do que tocou; a suíte inteira roda no CI
do PR do grupo e, na máquina, uma vez, na `aceite-da-r3` (Gabriel, 31/12/2026).

## 1. Primeiro

- [x] 1.1 **Líder técnico:** os registros, só texto. No `relatorio.md`, a aprovação do Portão 1 e cada Qn, literais e com a data, e a correção da nota 4 do revisor (a frase
      do D10 da `publicar-eventos` já estava certa no `de029fa`), sem tocar no arquivado. No PLANO, a linha da change, a `0026` nas obrigações do grupo e a lacuna:
      estado das inscrições, cronograma e link do formulário, "candidata, sem data", com a consequência. **RP-12:** não se aplica, porque é texto. Verificar:
      `npm run formatar:check` e a conferência do ambiente com código 0; `git diff --stat` só com `.md`.
- [x] 1.2 **As pendências da Q10, antes de qualquer código novo.** `qa-acessibilidade`: a nota 1, com a visita ao site logo depois do envio **sem** JavaScript e antes de
      qualquer envio com JavaScript, e as notas 5 e 6. `dev-frontend`: os comentários das notas 2 e 3. Líder técnico: a linha dos eventos no `SEGURANCA.md` diz a condição
      dos 6 segundos ou aponta para a das notícias. **RP-12:** a nota 1 vista vermelha, com o aviso ao site retirado do envio sem JavaScript. Verificar: o caminho dos
      eventos com código 0 e o tempo dele antes e depois; `npm run verificar` com código 0; nenhuma instrução mudada em `src/`.
- [x] 1.3 **`qa-acessibilidade`:** a base dos números e das imagens. Da entrega do `14217cf`, só a 1.2 pode diferir. **RP-12:** vista vermelha a comparação de imagens, com um
      pixel plantado. Verificar: cada comando com o código e os contadores, ao lado dos do `14217cf`; a lista de nomes dos casos; e, fora do repositório, os prints de
      `/processo-seletivo` com o painel ligado e desligado e das telas do painel, em 390, 1024 e 1280.

## 2. Banco e servidor

- [x] 2.1 **`dev-dados`:** a `0026`, a lista nominal, a contagem, os tipos, as barreiras do D10 e o `voltar-a-0026.sql` (D2), só no banco local. **RP-12:** vistos vermelhos:
      cada restrição e cada regra retirada; quem visita lendo o trio da espera; o arquivo à espera aberto por quem visita; o apagar de um arquivo em uso. Verificar:
      `npm run test:banco:local` com código 0; o verificador sem sobra nem falta, com o número de fatos; os tipos iguais aos gerados; a volta ensaiada, com recusa quando há
      arquivo, e a `0026` aplicada de novo.
- [x] 2.2 **`dev-dados`:** a conferência do PDF (D4), com PDFs gerados no teste, um do Chromium da suíte e, se houver na máquina, um do
      LibreOffice ou do Word. **RP-12:** vistos vermelhos, um a um: cada recusa retirada; o nome em código; o nome dentro de
      uma parte comprimida; o teto do que se abre. Verificar: `npm test` com código 0, com o contador de arquivos aceitos e recusados; aceitos: o simples, o do
      Chromium, o com link, o com `/OpenAction`, o com `/JSOutraCoisa`, o assinado, com campo de assinatura, e o que tem `/JS` só no conteúdo comprimido de uma página; o tempo de conferir um arquivo no teto.
- [x] 2.3 **`dev-dados`:** a leitura pública, a memória e as duas portas (D5, D6, D7). **RP-12:** vistos vermelhos: a porta pública sem a trava; a do painel sem a guarda; o
      arquivo à espera servido; o nome do navegador no anexo; o botão novo que volta à página por causa da memória. Verificar: `npm test` com código 0; a mesma resposta
      para antigo, inventado, malformado e à espera; em 10 minutos simulados de pedidos, uma leitura do arquivo; a barreira da guarda com 9 exceções.
- [x] 2.4 **`dev-dados`:** as quatro ações e a limpeza (D3, D8). **RP-12:** vistos vermelhos, em cada ação: sem a guarda; sem a origem; a versão antiga aceita; o estado que não vale; o
      arquivo apagado antes de gravar; o aviso ao site esquecido. Verificar: `npm test` e `npm run test:banco:local` com código 0; cada linha da tabela do D3 conferida
      na linha do banco e no armazenamento; nenhum arquivo em uso apagado pela limpeza.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** a página do site (D7, D9). **RP-12:** vistos vermelhos: a pergunta ao banco com o painel desligado; "para consulta" que some; o nome acessível sem o
      tamanho; o banco fora mostrado como "sem edital". Verificar: `npm run verificar`, `npm test` e `npm run build` com código 0; sem edital e com o painel desligado, 0
      pixels diferentes da 1.3; o retrato da R1 sem mudança.
- [x] 3.2 **`dev-frontend`:** o menu, a tela e as três confirmações (D8, D9). **RP-12:** vistos vermelhos: a página sem a guarda; "À espera" vazia na tela; a confirmação que não
      diz qual edital sai; o passo que não vale com o botão. Verificar: `npm run verificar`, `npm test` e `npm run build` com código 0; os textos iguais aos do D9; as
      telas de notícias e de eventos com 0 pixels diferentes, fora o item novo do menu; nenhum componente acima de 150 linhas.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** o caminho inteiro, nos caminhos e navegadores do D11.
      - Enviar, revisar, cancelar, publicar, baixar, enviar outro, trocar, abrir o endereço antigo, descartar e tirar do ar, com uma visita ao site a cada passo.
      - Uma recusa por família; duas pessoas; versão antiga; passo que não vale; banco fora; gravação sem resposta.
      - Pedidos diretos sem sessão, sem papel, sem `Origin`, de outra origem, malformados, e cada ação enviada a uma tela que não a conhece.
      - Nas notícias, o caso sem JavaScript passa a rodar primeiro, como nos eventos, se for só a ordem; visto vermelho com o aviso ao site retirado desse envio. Se pedir mais que
        isso, não muda e vai ao PLANO.

      **RP-12:** vistos vermelhos: o aviso ao site retirado; o arquivo antigo que não sai; a ação aceita na tela errada. Verificar: os arquivos novos e tocados com código 0;
      o tempo de cada parte ao lado do D11, e **acima de 8,5 min na máquina, ou de 8 no CI calculado, para e vai ao gestor**; a tabela de cada valor esperado mudado.
- [x] 4.2 **`qa-acessibilidade`, depois `guardiao-visual`:** as medidas, a fidelidade e os prints, só nas telas novas e em `/processo-seletivo`. **RP-12:** vista vermelha a medida de rolagem, com um defeito plantado. Verificar:
      axe 0, rolagem 0, alvos e focos em cada tela e estado, nas nove janelas, com o contador; o contraste do botão e da linha sobre a faixa; os prints em `pt-BR` ao lado
      do protótipo, em 390 e 1280; e as folhas na ponte **antes** da 5.2, com cada diferença escrita. Diferença fora do D7 e do D8 vira Qn.

## 5. Documentos e revisão

- [x] 5.1 **Líder técnico:** os documentos.
      - **`SEGURANCA.md`:** as quatro ações, as duas portas, o que a conferência recusa e não alcança, os limites do design, os fatos da lista e a versão nova.
      - **`DADOS-PESSOAIS.md`:** a §1.8, as linhas da §2 como propostas à espera do Gabriel, e a §3 (D12).
      - **`REFERENCIA-VISUAL.md`** §7: as diferenças do D7 e do D8, "à espera do Gabriel".
      - **README:** enviar, trocar, tirar e descartar; como limpar autor e programa no Word e no Google Docs; e o aviso sobre "Inscrições fechadas".

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e `npm test` com código 0; cada limite do design achado no `SEGURANCA.md`;
      `git grep -n "14 tabelas" -- scripts docs README.md` sem saída que fale de hoje.
- [x] 5.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. **RP-12:** o `revisor` confere que cada tarefa registrou os
      vermelhos. Verificar: o veredito de cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; cada item do checklist dito um a um.

## 6. Fechamento da change

- [x] 6.1 **Líder técnico:** a conferência final e o Portão 2 local.
      - A `0026` no projeto de teste, por `npm run banco:migrar -- --projeto teste`, só depois da 5.2 e com tudo verde no banco local. Depois disso, ela não se edita.
      - De um `npm ci` limpo, um comando de cada vez, com código 0 e o contador ao lado do da base: `npm audit`, `npm run verificar`, `npm test`, `npm run build`,
        `npm run test:banco:local`, `npm run banco:rls` e `npx --no-install openspec validate --all --strict`; e os testes de navegador, do painel e do site, só dos arquivos novos ou tocados.
      - A suíte inteira, o desempenho e os prints do site **não rodam aqui** (Gabriel, 31/12/2026): o CI do PR roda tudo, e a rodada na máquina fica para a `aceite-da-r3`.
      - A lista curta do que mais demora nos testes, tirada dos relatórios que já existem, com o que se ganha e o que se perde.
      - O archive, com esta caixa marcada; as três conferências de antes do commit; o commit e o push, **sem PR**; e a entrega na ponte, onde ele para.

      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: `git diff 14217cf --stat -- .github package.json package-lock.json next.config.ts
      tests/e2e/retrato-da-r1` sem saída; em `supabase/migrations`, só a `0026`; `git status --porcelain` vazio; `HEAD` igual ao `git ls-remote origin` da branch.

## Workflow follow-up

Esta change não fecha mais o grupo (Gabriel, 31/12/2026: "quero mais entregas por PR"). As obrigações do fim do quarto grupo estão no `docs/PLANO-DE-DESENVOLVIMENTO.md`,
e quem as copia é a `aviso-semanal-de-dependencias`, que fecha.
