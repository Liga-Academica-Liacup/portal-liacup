# Design · encurtar-os-testes

## Contexto

São dois comandos lentos. O de ponta a ponta, em série, divide um banco falso só, e por isso roda um caso de cada vez. O do painel usa contas de verdade num banco criado na
hora, e a parte em série precisa da máquina e do banco só para si.

## D1. A espera de 10 segundos (Q2)

- **Hoje:** `ListaDasNoticias.tsx` começa sempre com a classe `esperando`, que liga a animação `soltar`, de 10 s. Ela existe para mostrar a lista inteira se o JavaScript não
  chegar. Com até 12 notícias nada está escondido, `assumir` não a desliga, e a régua (`esperarAssentar`, em `tests/e2e/refluxo.ts`) espera por ela até o fim.
- **Depois:** a classe só entra com mais de 12 cartões (`POR_VEZ`). Com 12 ou menos, a lista não leva nem `esperando` nem `pronta`.
- **A condição é o número de cartões, e não o que está à vista.** O teste "com todas já à vista, deixa como está" usa 50 cartões e continua igual.
- **Na tela, nada muda:** sem a classe, as duas variáveis do CSS usam o valor de partida, e com 12 ou menos não há item escondido nem botão. O CSS não muda.
- **Os testes novos são de unidade,** no HTML do servidor: 1, 11 e 12 cartões sem a animação; 13 e 50 com ela. Visto falhar antes: 1, 11 e 12 com o código de hoje, e 13 com a
  condição errada, em 13 no lugar de 12.

## D2. O banco falso por teste fica fora (Q1)

O endereço do banco entra no site na compilação (`tests/e2e/banco-falso/constantes.mjs`). Um banco por teste pede um site por teste, com cópia do build, como o
`site-a-parte.ts` já faz num caso. O CI roda esse comando com `--workers=1`, fixado em `scripts/partes-do-ci/funcoes.mjs`: dividir o banco sem mudar isso não economiza nada lá. Vai ao PLANO
como opção para o Gabriel.

## D3. Só alguns arquivos do painel

`npm run test:painel:local -- --arquivo=a-edital.painel.ts --arquivo=foto.sozinho.painel.ts`

**O que se aceita.** O nome inteiro de um `*.painel.ts` de `tests/painel/`, sem pasta. Tudo o mais termina com código 2, antes de subir banco ou compilar, e diz o motivo:

- nome que não existe, vazio, repetido ou com pasta;
- junto de `--parte`, ou de qualquer outra opção;
- no `npm run test:painel`, que fala com o projeto de teste;
- a própria conferência do fim, que já entra na última rodada e sozinha não provaria nada.

**O nome vai exato ao Playwright.** Ele trata o argumento como expressão e procura no caminho inteiro: `noticias.painel.ts` pegaria também `telas-das-noticias.painel.ts`. O comando
monta a expressão com a barra antes, o fim depois e os pontos escapados, para os dois tipos de barra.

**As rodadas,** em `rodadasDaParte` ou numa função ao lado dela:

1. os que rodam juntos, nos projetos da parte `juntos`, se houver algum pedido;
2. os sozinhos pedidos, mais a conferência do fim, que é a última pelo nome.

As duas vão com `--no-deps`. Sem ele, o Playwright rodaria inteiros os projetos de que o `painel-sozinho` depende, sem olhar o filtro. Se a primeira falha, a segunda não roda, como nas
partes. Nenhuma rodada grava números em `out/partes-do-ci/`.

**O que se diz no fim.** A última linha não é a do `executar`, e sim a do script do banco local, que tem as próprias palavras. **As duas mudam.** Por exemplo:

`=== PASSOU — SÓ UMA PARTE do painel (arquivos: a-edital.painel.ts) no banco local: banco criado, só esses arquivos rodados e banco apagado ===`

O texto da suíte inteira, `PASSOU — suíte do painel`, não aparece no modo parcial. A falha também diz que era só uma parte.

**A conferência do fim.** O primeiro caso dela exige que algum link de troca tenha sido pedido, para o 0 não ser de quem não ouve. Com alguns arquivos, pode não haver pedido. O
comando passa ao Playwright uma variável com os arquivos; com ela, **só essa exigência** deixa de valer, e a saída escreve "não conferido: só alguns arquivos". Continuam iguais: conta
criada, toda conta conferida, nada que ficou no banco nem nos arquivos. A variável só nasce no comando: o ambiente do processo filho é montado por lista, e uma posta por fora não passa.

**O CI.** A barreira (`conferirPainel`) só lê `--parte=<nome>`. Um `--arquivo` no `ci.yml` já cai em "comando que não sei ler". Falta o caso que prova isso, e é só ele que entra. Nenhuma
instrução da barreira muda.

**Limite: entre as duas rodadas os servidores do site recomeçam.** As respostas guardadas em disco ficam, e a memória do que já venceu se perde. Num comando só isso não acontece. Atinge o que é uma linha
só, como o edital, e o D5 resolve ali; notícias e eventos usam um título novo por caso. O comando **não** apaga as respostas entre as rodadas, porque isso esconderia o defeito do D5.

## D4. A parte em série do painel (Q3)

1. **Medir.** Um cronômetro escreve o nome fixo da etapa e os milissegundos: a entrada pela tela, `esperarOJavaScript`, cada passo, cada visita ao site, a preparação e a limpeza. Sem rastro, sem título
   de passo do Playwright e sem endereço, e-mail ou texto digitado. Ele **não fica no commit**; a tabela vai ao `relatorio.md`.
2. **Mudar só o que for espera ou preparação.** O candidato conhecido é `esperarOJavaScript`, em `tests/painel/apoio.ts`. Ele tenta com os intervalos de fábrica (100, 250, 500 e 1000 ms) e pode
   passar até um segundo além do necessário. Tentar com intervalo curto e fixo espera a mesma condição, com o mesmo limite de 10 s.
3. **Não mudar:** passo, visita, medida, ordem, limite, trabalhadores nem o que entra pela tela quando a tela é o que se prova.

Se a etapa medida não for espera nem preparação, fica como está, e o relatório diz. Se a conta do CI continuar perto de 8 min, o gestor leva a terceira parte ao Gabriel.

## D5. Os dois casos do edital no motor do iPhone

**A causa.** `a-edital.painel.ts` termina apagando a linha do edital direto no banco. O site não é avisado, e a resposta guardada, com um edital, vale por 5 minutos. O caso seguinte
começa com "nenhum botão no site" e encontra um.

**O relógio de teste serve.** `tempo-e-fila-no-servidor.mjs` adianta o `performance.now()`, e é ele que o Next usa para a idade do que guardou. `adiantarORelogio` já move juntos os dois servidores com a
R2 ligada, e os dois casos usam justamente esses.

**Só adiantar não basta.** Vencida a validade, o site ainda entrega a resposta velha uma vez, e busca a nova por trás. O caminho:

1. depois de o apoio esvaziar a linha, adiantar mais que os 5 minutos da validade;
2. visitar `/processo-seletivo`, no servidor do caso, até a página não ter botão nem a frase de banco fora, com limite de 10 s;
3. só então começar o caso.

- **Onde mora:** uma função do `apoio-do-edital.ts`, chamada pelos dois casos do `a-publicacao-do-edital-no-webkit.sozinho.painel.ts`. Não entra no preparo comum do edital, porque o `a-edital.painel.ts` roda
  junto de outros, e ali o relógio não se mexe.
- **O que se mede não muda:** as 9 visitas, os 8 arquivos baixados e as 9 portas fechadas continuam, a começar por "antes de tudo".
- **Conferido no código, sem rodar:** os outros arquivos em série só visitam o site por esses mesmos dois servidores, então ninguém recebe lista com data do futuro.
- **A prova:** `--arquivo` com os dois arquivos do edital, vermelho antes e verde depois. Se não ficar vermelho antes, a causa é outra: para e vai ao gestor.

## D6. Os textos do `SEGURANCA.md`

| Onde | O que passa a dizer |
| --- | --- |
| §3, as quatro ações do edital | A situação de partida é conferida na leitura da versão que a pessoa viu, e a mesma versão vai no comando que grava |
| §6, o PDF com programa | Mais duas formas, que a §3 já declara: o objeto com programa dentro do conteúdo comprimido de uma parte comum e apontado pelo índice; e as ações fora da lista de nomes. A causa vale também para elas, e a §3 e a §6 dizem o mesmo |
| §6, o arquivo que fica | O caso 3 vale para toda recusa da gravação, como a sessão que acabou. E o servidor pode ser interrompido entre guardar e gravar, ou entre gravar e apagar |

Os dois riscos continuam "à espera, e não aceitos".

**Também no `SEGURANCA.md`:** a §5 cita linhas do `scripts/testar-painel.mjs` pelo número (`:76`, `:141`, `:146`, `:214` e `:219`). O D3 as desloca, e os números são relidos na 5.2.

## D7. A prova de que nada foi cortado

- **A lista:** `npx playwright test --list` e a do painel, com projeto, arquivo e nome, guardadas fora do repositório antes da primeira mudança e comparadas no fim. Diferença esperada: nenhuma linha. Os
  testes novos são só de unidade e de barreira, que não entram nessas listas.
- **O tempo:** por arquivo, antes e depois, na mesma máquina. No painel em série, são todos os arquivos dela, porque são o assunto da change, e rodam com `--arquivo`.
- **O total do CI** só se lê no PR do grupo.

## D8. Quem escreve o quê

- **`dev-frontend`:** a lista de notícias e o teste de unidade dela.
- **`dev-dados`, por exceção declarada:** `scripts/testar-painel.mjs`, `scripts/testar-painel/` e as barreiras delas em `tests/barreiras/`.
- **`qa-acessibilidade`:** o resto de `tests/`.
- **Líder técnico:** `docs/`, README e `relatorio.md`.
- **`guardiao-visual` não entra:** nenhuma tela muda. A prova é a comparação de imagens da 2.1.

## Riscos e limites declarados

- **O ganho do CI é conta** até o PR do grupo. O job em série continua, provavelmente, o mais longo.
- **O ganho do painel em série pode ser pouco** (Q3).
- **Verde com `--arquivo` não é verde da suíte.** A saída e os documentos dizem isso, e quem roda tudo é o CI.
- **Uma lista que passa de 12 com a página aberta** liga a animação nessa hora. Hoje ela já corre desde a abertura, e o fim é o mesmo.
