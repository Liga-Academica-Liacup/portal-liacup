# Tarefas · recuperar-a-senha

15 tarefas, com a opção recomendada da Q1 à Q4. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz
as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para o visitante; nenhuma conta, dado pessoal ou escrita em produção, nem painel externo, por agente;
nenhum valor de chave, sal, prova, link de troca, senha de teste nem a credencial do protótipo em arquivo, print, saída ou conversa; nada
plantado entra em commit; o CI não é afrouxado. No máximo 2 rodadas por agente; a 3ª vai ao gestor antes de rodar.

## 1. Registro e documento

- [x] 1.1 **Líder técnico:** o registro e as ressalvas da Q13, só texto, nesta ordem.
      - **O registro**, no `relatorio.md`, antes da primeira linha de código, literal e com a fonte: a aprovação do Portão 2 local da
        `entrar-no-painel` no sha `7122eec`; as decisões Q9 a Q13; a resposta do Gabriel de 26/12/2026 02:25 sobre os prints, com a leitura
        do gestor; e as decisões da Q1 à Q4. E o `ambiente-decidido.txt` da change.
      - **A ordem das migrações** (Q4 (a) da `entrar-no-painel`) em `README.md:751` e `.claude/agents/dev-dados.md:39`: em produção, depois
        do Portão 2 do grupo e antes do merge. Sai a citação do ADR-0005, que não fala de migração.
      - **`SEGURANCA.md`:** o `x-nextjs-rewritten-path`; a rota da imagem, que não começa pelo interruptor; quando os resumos saem;
        a cota do serviço de contas; a validade da sessão; o cookie apagado na entrada sem encerrar a sessão; a AS-09 na soma do CI;
        o job `Conferencias` na LB-10; os números novos da LB-27, com os críticos pelo nome; e a aprovação dos prints na §7.
      - **PLANO e `REFERENCIA-VISUAL.md` §7:** a prova da LB-22 na prévia, a `0020`, a `atualizar-dependencias` como primeira do próximo
        grupo (Q12 (a)), e a Q10 (a) com o ajuste do Gabriel.

      Verificar: as quatro partes do registro, com a data, e `git diff 7122eec --stat -- src tests scripts supabase .github` sem saída
      nessa hora; uma tabela com cada ressalva (A1 a A8 do `revisor`, rodada 2; A1 a A16 do guardião, passagem 2) e o arquivo e a linha
      em que foi resolvida, ou a tarefa daqui que a resolve; `npm run formatar:check` e a conferência do ambiente com código 0.

## 2. Servidor

- [x] 2.1 **`dev-dados`:** a migração `0020`, o script que registra a prova, a chamada do site com ela, a lista do verificador, as
      tabelas da contagem de produção e os tipos (D2, Q4). No banco local e no projeto de teste. **RP-12:** vistos vermelhos: chamada
      sem prova, com prova errada e com a função antiga ainda aberta; **no código de hoje**, 30.000 linhas recentes que
      apagam a contagem de uma vítima; a prova gravada em claro; a tabela lida pelo público e pela diretoria; o script aceitando a
      chave de produção do `.env`. Verificar: `npm run test:banco:local`, `npm run test:banco`, `npm run banco:rls` e `npm test` com código 0,
      com o número de células e de fatos; o diff do `tipos.ts` só com a função e a tabela; 0 linhas gravadas pelas chamadas recusadas.
      **Acréscimo da Q5 (a), 26/12/2026 16:20:** a `0022`, com a sessão conferida na `privado.abre_o_banco()` (D5-A). **RP-12:** visto vermelho, sem a
      `0022`: o token guardado lendo `mensagens` e gravando em `noticias` depois de sair em todos os aparelhos e depois da troca da senha. Verificar:
      os mesmos comandos, e `npm run test:painel:local` e `npm run test:painel`, com código 0.
- [x] 2.2 **`dev-dados`:** o piso do tempo em `entrar` (D1), a ação do pedido (D4) e o "Sair" que diz se os outros aparelhos saíram (D6).
      **RP-12:** vistos vermelhos: recusa antes do piso; envio antes da resposta; resposta diferente com o limite estourado e com o envio
      falhando; e-mail no registro; cookie gravado pelo pedido; "Sair" calado com o serviço fora; aviso fora da lista aceito. Verificar:
      `npm test` com código 0; as quatro respostas do pedido iguais, comparadas por teste; 0 envios com campo inválido, limite ou painel
      desligado.
- [x] 2.3 **`dev-dados`:** a ação da troca, a sessão neste aparelho, o proxy fora das duas páginas, e o modelo do e-mail com a captura
      ligada no `config.toml` (D5, D9). **RP-12:** vistos vermelhos: senha curta que gasta o código; conta sem papel com a senha trocada ou
      com sessão; frase da conta banida diferente; os outros aparelhos ainda abertos; código no registro. Verificar: `npm test`,
      `npm run verificar` e `npm run test:banco:local` com código 0; cada linha do quadro do D5 com um teste; nenhuma dependência nova.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** o campo de senha com o olho, os dois ícones e a vitrine (D7). **RP-12:** vistos vermelhos: o texto digitado
      perdido na troca; o foco tirado do campo pelo mouse; o nome que não muda; o botão sem JavaScript. Verificar: `npm test` e
      `npm run verificar` com código 0; nenhum componente com mais de 150 linhas; 0 tokens existentes alterados.
- [x] 3.2 **`dev-frontend`:** "Esqueci minha senha", as duas páginas, os avisos e o "Sair" sem internet (D4 a D6, D8). Verificar:
      `npm test`, `npm run build` e `npm run verificar` com código 0; os textos iguais aos do quadro do D8, lidos um a um;
      `git diff 7122eec --stat` sem arquivo de `src/app/(site)/` nem de `src/componentes/layout/`; todo `<Link>` para a entrada com
      `prefetch={false}`.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** a recuperação com contas de verdade (D9): o caminho inteiro pelo e-mail capturado, no banco local; a
      troca e as recusas, nos dois bancos. **RP-12:** vistos vermelhos: link aceito na segunda vez; abrir o link gastando o código; link
      vencido aceito; outro aparelho ainda dentro; o código indo a outro site pelo `Referer`. Verificar: `npm run test:painel:local` e
      `npm run test:painel` com código 0, com o que só rodou no local dito na saída; contas e provas do projeto de teste em igual número
      antes e depois; nenhum rastro nem print gravado.
- [x] 4.2 **`qa-acessibilidade`:** as três da Q11 na suíte do painel: o limiar do tempo, no login e no pedido (D1); a contagem que resiste a
      quem só tem a chave pública (D2); e a pessoa trancada, com os 3 pedidos gastos, que entra pelo link (D3). **RP-12:** cada uma vista
      vermelha contra o código do `7122eec`, com os números. Verificar: as duas suítes do painel com código 0; as medianas e a menor
      resposta de cada caso no relatório.
- [x] 4.3 **`qa-acessibilidade`:** a regra A com as duas páginas e as duas ações, a AS-11 com 7 exceções, a medição das telas e do campo,
      e o prazo de 60 s no `navegadores.spec.ts:203`. **RP-12:** vistos vermelhos: ação nova chamada em `/` com a guarda tirada; exceção
      sem `exigirPainelNoAr`; texto por baixo do olho. Verificar: `npx playwright test` e `npm test` com código 0, com o número de
      endereços, ações e servidores; axe 0 e rolagem 0 nas sete larguras, em 320 px e no zoom de 200%, com alvos e focos contados; o diff do
      `navegadores.spec.ts` só com o prazo; `git diff 7122eec --stat -- tests/e2e/retrato-da-r1` sem saída.
- [x] 4.4 **`guardiao-visual`:** o antes e o depois da entrada, com a senha escondida e visível, e as duas telas novas com os estados vazio,
      erro e resposta, em 390 e 1280. Verificar: cada print aberto e conferido sem credencial, código nem dado real; 0 diferenças não
      explicadas contra a tela de entrada; as linhas da §7 do `SEGURANCA.md` pedidas ao líder técnico; os prints ao gestor e, depois, os do
      campo de senha ao Gabriel, com a resposta literal no relatório.

## 5. Documentos

- [x] 5.1 **Líder técnico:** o `SEGURANCA.md` (§3, §5 e §7, com versão nova), o `DADOS-PESSOAIS.md` (as tentativas de recuperar e
      trocar), o README (a prova, a troca do sal e a recuperação para quem usa) e dois roteiros na pasta da change:
      - **`roteiro-do-resend.md`**, para antes da `aceite-da-r3`: a conta, o domínio, SPF, DKIM e DMARC no Registro.br, e, no Supabase de
        produção, o SMTP, o modelo do e-mail, o endereço do site, a validade de 1 hora e a senha mínima de 12. Os fatos da hospedagem
        reconferidos na documentação, com o link e a data;
      - **`roteiro-do-gabriel.md`**, do fechamento, em duas mensagens, com comandos em bash e o resultado esperado de cada um.

      Verificar: `npm run formatar:check` e `npm test` com código 0; o inventário da §5 conferido com `grep -n`; nenhum valor de segredo nos
      roteiros; a lista dos textos provisórios na entrega.

## 6. Conferência

- [x] 6.1 **Líder técnico:** a conferência final. Verificar: os comandos do critério 6 da proposta e `npm run test:desempenho` com código 0
      e os contadores; as notas das páginas públicas ao lado das de antes.
- [x] 6.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. Verificar: o veredito de
      cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; A1, A2, A4 e A7 da passagem 2 ditos resolvidos ou não.

**Entre a 6.2 e a 7.1:** o archive na branch, com o propósito da `entrada-no-painel` atualizado; as três conferências de antes do commit; o
commit e o push; e o **Portão 2 local**, na ponte, onde o líder técnico para. As tarefas 7.1 e 7.2 ficam abertas no archive, e se
registram no `relatorio.md` arquivado.

## 7. Fechamento do grupo

- [ ] 7.1 **O PR único.**

      **Gabriel, antes do PR, numa mensagem só:**
      1. as partes 2 e 3 do roteiro da `seguranca-do-painel`: a conta dos agentes, o token e a regra da `main` (esta, se quiser, o gestor);
      2. na Vercel, `PAINEL_PUBLICADO` em `true` e o sal nas prévias, e `PAINEL_PUBLICADO` em `false` na `release/1.0.0`. Em produção, nada ainda;
      3. a prova do sal das prévias registrada no projeto de teste, com o script da 2.1;
      4. no painel do Supabase de teste, o código do link com 10 dígitos (hoje, 8), antes do P23;
      5. à parte, a resposta sobre os avisos novos da LB-27, que a `atualizar-dependencias` corrige no próximo grupo. **Dada em 26/12/2026 17:31.**

      **Líder técnico, com a conta nova:** a leitura dos seis valores do conjunto `21128245`; o PR; o CI; e, na prévia, o P23 com o
      `Access-Control-Allow-Origin` nas rotas antigas e novas (LB-34), a LB-22, o endereço forjado (D10) e a prova de que nenhuma aprovação
      da conta dos agentes basta (Q9 (a) da `seguranca-do-painel`); e o tempo do pedido do link, com e sem conta. A prévia tem de nascer depois das
      variáveis da Vercel, que só valem numa implantação nova: sem isso, o painel estaria desligado nela.

      Verificar: CI verde, com a soma dos casos igual à da suíte inteira e o tempo ao lado dos 25min44s; cada prova com a saída no
      relatório, sem a credencial; a sexta tentativa forjada recusada pelo limite; **Portão 2 do grupo** aprovado na ponte, no sha final.
- [ ] 7.2 **Produção e merge.**

      **Gabriel, depois do Portão 2 do grupo e antes do merge**, com as sessões fechadas e o token do dia, pelo roteiro:
      1. a conferência de que produção não tem evento fora dos limites da `0018`;
      2. a contagem, com a chave só no terminal, que termina com código 2 só pela tabela nova, `NAO MEDIDO`;
      3. as cinco migrações, da `0018` à `0022`, num passo só: `npm run banco:migrar -- --projeto producao`;
      4. `npm run banco:rls:producao` e `npm run banco:tipos:check`;
      5. o sal de produção, novo, na Vercel, e a prova dele registrada com o script da 2.1. O painel continua desligado;
      6. a contagem de novo, com as tabelas de antes iguais e a nova com 1; e o token do dia apagado;
      7. a aprovação do PR no GitHub.

      **Líder técnico:** as saídas registradas; o `headRefOid` igual ao sha aprovado e a base `main`; o merge preso a esse sha; o PR lido de
      novo; e o CI da `main`. Se o merge não vier em seguida às migrações, vai ao gestor. Sem elas, não há merge.

      Verificar: os três comandos do Gabriel com código 0; o PR incorporado com o sha aprovado; a `main` verde em todos os jobs, inclusive
      "Tipos do banco"; produção ainda com a página em construção, e `/painel` levando a ela; a entrega final na ponte.

## Workflow follow-up

**No primeiro PR do próximo grupo, líder técnico** (obrigação 4 do PLANO): a prova de que o GitHub pede a revisão do dono do código e, se
ficou "não verificada", a execução da agenda da Vercel.

**Antes da primeira conta em produção** (PLANO; `aceite-da-r3`): as cinco migrações e a prova da contagem registradas lá; o Resend pronto; no
painel do Supabase, o cadastro fechado, as cotas de entrada, de e-mail e de conferência de links, a validade da sessão, o código do link com 10 dígitos, a lista _Redirect URLs_ vazia, o modelo "Magic Link" sem link, a troca segura de senha e de e-mail e o segundo fator; a prova do dono do
código; a resposta literal do Gabriel sobre a chave; e os limites que sobram, ditos à liga ou aceitos: quem fala direto com o Supabase
não passa pelo nosso tempo nem pelos nossos limites, o código do link fica no registro da hospedagem, de uso único e por 1 hora, e os outros que a linha da `aceite-da-r3` no PLANO enumera.
