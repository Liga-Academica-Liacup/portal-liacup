# Relatório — edital-como-arquivo

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e 7 specs em `specs/` (`edital-em-pdf`, nova; `pagina-processo-seletivo`, `camada-de-dados`,
  `entrada-no-painel`, `publicacao-do-site`, `painel-de-noticias` e `fundacao-e-ci`) · 25 requisitos (16 novos, 9 mudados), 102 cenários · 14 tarefas
- **Questões em aberto:** Q1 (edital antigo: apagado ou arquivado), Q2 (lugar do botão), Q3 (quando a página pergunta ao banco) e Q4 (autor e programa). Recomendação:
  (a) nas quatro.
- **O que contradisse o código ou uma spec:**
  1. A `camada-de-dados` manda arquivar conteúdo do site. A Q1 (a) pede a exceção do edital, escrita na spec; a §3 do `DADOS-PESSOAIS.md` muda na 5.1.
  2. `/processo-seletivo` no endereço do painel é 404 por spec e por teste. Passa a ser a tela do painel.
  3. A pergunta de 60 em 60 segundos, sozinha, faria o botão novo voltar à página por até um minuto depois de trocar. O design (D6) manda perguntar na hora quando o
     arquivo pedido é outro.
  4. O menu e a exceção da rota pública estão em `painel-de-noticias` e `fundacao-e-ci`: duas specs a mais do que o pedido previa.
  5. "14 tabelas" está também na contagem do banco, em duas specs e em três testes. As telas de confirmação das coleções não servem ao edital, que não tem identificador.
- **Escolhas do especificador, a confirmar no Portão 1:** o endereço da porta do painel (`/processo-seletivo/arquivo/<arquivo>`); ela também entrega anexo, e "Abrir o PDF" pode
  baixar (o líder técnico trocou o rótulo para "Baixar o PDF"); `/EmbeddedFiles` junto dos nomes recusados; o teto de 1.000 partes e 16 MiB; "Enviar" sem a saída do serviço de contas fora; 404 no download com o painel desligado; e os
  textos que os desenhos não trazem (erros, avisos, tirar do ar e descartar).
- **Incompleto:** O líder técnico rodou a validação e a formatação. Sem medida: o número novo de fatos da lista nominal, o tempo dos testes e o peso de um edital
  comum. As telas de tirar do ar e de descartar foram desenhadas depois, pelo líder técnico. A base legal do nome no edital fica para a 5.1.

## Portão 1, as Qn, literais (31/12/2026 13:25)

**Q1. O que acontece com o edital antigo?**

- (a) É apagado ao trocar e ao tirar, com aviso antes · custo: quem quiser o antigo de volta precisa ter guardado o arquivo.
- (b) Fica arquivado, com restaurar · custo: lista, mais uma ação e mais telas, que não cabem nesta change; e o nome de quem assinou fica guardado sem uso.
- Recomendo (a), porque o original é da liga. Pede uma exceção na regra "conteúdo do site se arquiva", já escrita na spec `camada-de-dados`.

**Q2. Onde fica o botão no site?**

- (a) Na faixa, depois do aviso de inscrições fechadas, no lugar do protótipo (desenho 2) · custo: fica perto de onde estaria "Fazer inscrição"; quem distingue é o aviso e "para consulta".
- (b) Depois das etapas (desenho 3) · custo: sai do lugar do protótipo, e no celular só aparece depois de rolar.
- Recomendo (a), porque é o protótipo aprovado, e o aviso é lido antes.

**Q3. Quando a página da R1 pergunta ao banco?**

- (a) Só com o painel ligado; até lá é a de hoje · custo: desligar o painel numa emergência tira também o edital do site.
- (b) Sempre · custo: uma página da R1 passa a depender do banco antes de existir painel.
- Recomendo (a), porque sem painel não há como pôr um edital.

**Q4. Autor e programa dentro do PDF?**

- (a) A tela avisa, e o arquivo vai como está · custo: o nome de quem fez o arquivo pode ir junto, se ninguém limpar antes. O README diz como.
- (b) O portal regrava o arquivo sem eles · custo: uma dependência nova que abre arquivo de fora, e o risco de quebrar assinatura e aparência.
- Recomendo (a), porque o edital vai ao ar igual ao que a liga assinou.

## A aprovação do gestor, literal (31/12/2026 13:32)

> Change: edital-como-arquivo · Etapa: Portão 1 aprovado · Data: 2026-12-31 13:32
>
> # Portão 1 da `edital-como-arquivo`: APROVADO, com cinco ajustes
>
> Li a proposta, o design, as tarefas e as specs `edital-em-pdf` e `camada-de-dados`, e vi dez dos desenhos, entre eles os dois da Q2 (a). A proposta responde aos oito pontos. Aprovação do gestor: as telas, os textos e a base legal continuam provisórios, à espera do Gabriel.
>
> # As respostas
>
> - **Q1: (a).** Um de cada vez, apagado ao trocar e ao tirar. Como é exceção à regra "conteúdo do site se arquiva", entra na lista do Gabriel, antes do PR, com a frase simples: "o edital antigo é apagado do portal, e não guardado". Se ele preferir guardar, vira change própria. Nada se perde até lá, porque não há edital em produção.
> - **Q2: (a).** Na faixa, como no protótipo, depois do aviso.
> - **Q3: (a).** Só com o painel ligado.
> - **Q4: (a).** O arquivo vai como está, com o aviso.
>
> # Os cinco ajustes
>
> 1. **A cópia do edital que sai.** A confirmação de publicar no lugar de outro manda guardar uma cópia do 02/2026, mas só oferece baixar o 03/2026. Ponha ali um link "Baixar o Edital 02/2026", junto da frase. É a última chance de guardar.
> 2. **Um botão só para conferir.** Na mesma tela há dois botões de baixar: o da amostra, que imita o site, e "Baixar o PDF para conferir". Fica só o da amostra, funcionando: ele baixa o que está à espera, pela porta do painel. A frase de cima passa a ser "Ele passa a aparecer na página do processo seletivo, para qualquer pessoa, assim. Toque no botão para conferir o arquivo:". Um botão que parece funcionar e não responde confunde.
> 3. **Um PDF de verdade desde a 2.2.** O edital da liga eu peço ao Gabriel com o resto, no fim do grupo. Para o risco não ficar todo para lá, a 2.2 confere também um PDF feito pelo Chromium da suíte, com texto, link e imagem, e, se já houver na máquina programa que os faça, um do LibreOffice ou do Word. Nada se instala nem se baixa para isso.
> 4. **O nome proibido é o nome inteiro.** `/JS` recusa, e `/JSOutraCoisa` não: um caso para cada lado. E um PDF assinado, com campo de assinatura, é aceito.
> 5. **A porta pública no endereço do painel, e a do painel no endereço do site:** as duas entram na tabela do `dois-enderecos`, com a resposta esperada de cada uma.
>
> # O tempo dos testes
>
> A saída está aprovada: caminho inteiro com os que rodam juntos, recusas nos testes sem navegador, 2 dos 4 caminhos no WebKit, ditos como limite. O limite não muda: acima de 8,5 min na máquina, ou de 8 no CI calculado, para e vem a mim **com a conta e com o que daria para juntar sem cortar caso**. Uma terceira parte no CI é decisão do Gabriel.
>
> # A lacuna do estado das inscrições
>
> Escreva no PLANO como candidata, sem data, como você propôs. Eu levo ao Gabriel no fim do grupo, com a consequência em uma linha.
>
> # Ritmo
>
> Pode ir da 1.1 até a 4.2 sem esperar por mim. Pare só por valor fora do D10, terceira rodada, tempo acima do limite, ou algo que mude o que está aprovado aqui. Valor que mude **pelo mesmo motivo** de uma linha do D10: mude, escreva no D10 e conte na entrega. Os prints chegam antes da 5.2, como nas outras.
>
> Os cinco ajustes entram na proposta, no design e nas specs antes da 2.1.

Os cinco ajustes entraram na proposta, no design, nas specs e nas tarefas antes da 2.1.

## A correção da nota 4 do `revisor` da `publicar-eventos` (1.1)

O D10 arquivado da `publicar-eventos` traz uma linha de "as outras" para "os outros". A frase já estava certa no `de029fa`: a troca não é daquela change. O arquivado não foi
reescrito.

## Líder técnico, as notas 2 e 3 e o achado 3 (1.2)

São dois comentários, em `src/features/eventos/conteudo.ts` e `QuadroDaConfirmacao.module.css`, e uma linha do `SEGURANCA.md`. O líder técnico os escreveu, no lugar do `dev-frontend`: nenhuma instrução mudou em `src/`.

## dev-frontend

### 3.1, a página do site

- `/processo-seletivo` lê `lerEditalDoSite()` e põe o `EditalNaFaixa` na faixa, depois do aviso. Sem edital e com o painel desligado, nem um elemento a mais. Banco fora: a frase do D9.
- Sem `Suspense`: a página espera a resposta guardada, no máximo 1,5 s, e chega inteira. Nada muda de lugar depois.
- `DownloadDoEdital` é o botão e a linha. A confirmação de publicar usa o mesmo, com a porta do painel.
- **Fora da lista de pastas do pedido:** `src/features/processo-seletivo/componentes/FaixaDoTopo.tsx` ganhou `children` (padrão: nada). A faixa é dele, e uma feature não importa outra: quem junta é a página.

### 3.2, o menu, a tela e as três confirmações

- "Processo seletivo" no menu, depois de "Eventos". Quatro páginas em `src/app/(painel)/painel/processo-seletivo/`, cada uma com a guarda na primeira instrução. `proxy.ts` e `painel-publicado.ts` **não** mudaram nesta tarefa.
- Em `features/edital/componentes/`: `TelaDoEdital`, `EnvioDoEdital`, `ConfirmacaoDoEdital` e `BotaoDoPasso`. O maior tem 129 linhas.
- **Subiu para `componentes/padroes/`**, sem mudar marca nem pixel nas notícias e nos eventos: `MolduraDaConfirmacao` (o quadro, tirado do `QuadroDaConfirmacao`), `use-envio-da-acao` (o envio, tirado do `FormularioDaSituacao`) e `AnuncioDoEnvio` (tirado do `CartaoDeSalvar`).
- `CampoDeArquivo` ganhou `largura` (padrão: `total`, a da foto). O edital usa `natural`, como no desenho.
- **Em `features/edital/conteudo.ts`, só acréscimos:** `FORA_DO_AR` e `TEXTOS_DO_ENVIO`, os dois com frases que já existiam.
- O README de `src/app/(painel)/` ganhou as telas novas. O da raiz não foi tocado.

### Textos que o D9 não tem, todos reaproveitados: conferir

| Onde | Frase | De onde vem |
| --- | --- | --- |
| Há erro nos campos | Confira os campos destacados antes de salvar. | comum do painel |
| Escolher de novo (só sem JavaScript) | Escolha o PDF do edital. | D9, erro "sem arquivo" |
| Envio recusado | Não foi possível fazer isso agora. Tente de novo em alguns minutos. | D9 |
| Durante o envio | Salvando | comum do painel |
| Painel com o banco fora | Não foi possível conferir agora se há um edital para baixar. · Tente de novo em alguns minutos. · Tentar de novo | D9 do site e as outras seções |
| Passo que não vale, o link de volta | Processo seletivo | o título da tela |

O lembrete da foto é "Escolha **a foto** de novo: o navegador não a guardou.", e não serve a um PDF. A frase do D9 pede a mesma coisa, mas **não diz o motivo**, que o arquivo se perdeu. Uma frase com o motivo seria texto novo, e é decisão do gestor. "Voltar à lista" não serve: não há lista.

### RP-12, vistos vermelhos

28 defeitos plantados um a um nos arquivos do projeto e desfeitos em seguida, pelo próprio programa. Todos deram vermelho. Um deles, o lembrete com o arquivo ainda no campo, passou na primeira vez: faltava o caso do arquivo escolhido antes de o JavaScript chegar. O teste foi escrito, e o defeito, visto vermelho.

Os oito que a tarefa pede:

```
VERMELHO pergunta com o painel desligado | 1 failed | 3 passed (4) · AssertionError: expected '<section class="_faixa_…' to be '<section class="_faixa_…'
VERMELHO "para consulta" some | 1 failed | 3 passed (4) · Unable to find an element with the text: Edital 02/2026, para consulta · 1,2 MB
VERMELHO nome acessivel sem o tamanho | 1 failed | 3 passed (4) · Unable to find … role "link" and name "Baixar o edital (PDF): Edital 02/2026, 1,2 MB"
VERMELHO banco fora como sem edital | 1 failed | 3 passed (4) · Error: expect(element).toHaveTextContent()
VERMELHO tela sem a guarda | 2 failed | 244 passed (246) · promise resolved "{ …(10) }" instead of rejecting; e a barreira das guardas
VERMELHO "A espera" vazia na tela | 2 failed | 10 passed (12) · expected [ 'Enviar um edital', 'No site', …(1) ] to deeply equal [ 'Enviar um edital', 'No site' ]
VERMELHO nao diz qual edital sai | 1 failed | 13 passed (14) · Error: expect(element).toHaveTextContent()
VERMELHO passo que nao vale com o botao | 3 failed | 11 passed (14) · expected <form …(1)>…(2)</form> to be null
```

Os outros 20: o lugar vazio na faixa; o bloco também antes do aviso; a confirmação sem a guarda; o banco lido antes dela; o link do que sai baixando o novo; a amostra pela porta do site; o botão com a ação errada; a versão relida no campo escondido; o arquivo grande saindo do aparelho; sem aviso na escolha; o erro velho de volta no envio; "não foi feito" no lugar de "sem confirmação"; o banco fora como "nenhum edital"; e como "não vale"; o lembrete que some sem JavaScript; e o que aparece à toa com ele; o aviso de antes que fica; o item fora do menu; uma pasta a mais virando rota; a largura do botão ignorada.

**Não vistos vermelhos um a um:** os casos de caminho feliz dos testes novos, como o título da aba, a lista fechada de avisos e o caso dos textos reaproveitados.

### Valores esperados mudados em teste existente

| Onde | De | Para | Motivo |
| --- | --- | --- | --- |
| `telas-com-sessao` | 3 destinos no menu, nos dois lados | 4 | D10 |
| `telas-com-sessao` | 13 telas com "Sair" | 17 | D10 |
| `textos-do-painel` | os textos da moldura | + "Processo seletivo" | a linha do menu do D10 |
| `textos-do-painel` | nomes de seção que uma feature pode repetir: 2 | 3 | o mesmo; o total dos outros continua 5 |

O `textos-do-painel` passou também a olhar os componentes do edital. Nenhuma lista de `tests/barreiras/` mudou.

### Os comandos

| Comando | Código | Agora | Base |
| --- | --- | --- | --- |
| `npm run verificar` | 0 | — | — |
| `npm test` | 0 | 6.791 casos em 166 arquivos | 6.729 em 162 |
| `npm run build` | 0 | — | — |
| `npx playwright test` | não rodado | — | é da 4.1 |

### A comparação de imagens com a base da 1.3

745 imagens antes e depois: 559 iguais e 186 diferentes. As 186 são 93 `inteira` e 93 `menu`, cada uma com **694 pixels, no lugar do item novo do menu**. Diferentes em `*.conteudo.png` e em `site-*`: **0**, o que inclui `/processo-seletivo` sem edital e com o painel desligado.

### As telas novas, no navegador

Banco local, cópia compilada fora do projeto. 19 estados com JavaScript e 1 sem, em 390 e 1280, em `…\scratchpad\edital\telas-3-2\`. Conferido em 320, 390, 1024 e 1280, nos 17 estados medidos: sem rolagem para o lado, um `h1`, e todo link, botão e campo com 44 px ou mais. Conferido também:

- sem sessão, leva à entrada; no endereço do site, os três passos dão 404;
- os três downloads trazem o arquivo certo, com o nome certo;
- o arquivo grande demais não gera nenhum pedido;
- quando outra pessoa muda o edital com a tela aberta, três vezes seguidas, a versão escondida passa a ser a nova, e o envio seguinte vale. **O número digitado se perde** nesse caso, porque a ação leva à tela de novo;
- sem JavaScript: enviar com erro, enviar, publicar e tirar do ar.

### Diferenças entre a tela e o desenho

1. **O quadro das confirmações tem 430 px de largura, e o desenho, 620.** É o quadro comum. Por isso, em 1280, a linha da amostra desce para baixo do botão; no site, ela fica ao lado.
2. Ao publicar com outro no site, há o link "Baixar o Edital 02/2026" embaixo da frase, com aparência de botão, e não há "Baixar o PDF para conferir" (D8).
3. O erro do arquivo vem depois da ajuda, em roxo, e o nome do arquivo aparece: é o campo comum. O desenho põe o erro antes.
4. Com erro, há também a faixa "Confira os campos destacados antes de salvar.", como nos outros formulários.
5. Com um à espera, há a frase "O arquivo novo entra no lugar do que está à espera." (D9), que o desenho 5 não mostra.
6. As duas colunas são 3 para 2, e no desenho, 1,6 para 1: perto de 10 px. Assim não foi preciso token novo.
7. Letras, vãos e fundo do campo são os das peças comuns, com poucos pixels de diferença. No site, o botão é 2 px mais alto e 3 px mais estreito que o do desenho.

### O que a 4.1 precisa saber

- Endereços: `/processo-seletivo` e `/processo-seletivo/{publicar,tirar-do-ar,descartar}`; na prévia, com `/painel` na frente. Sem sessão, 307 para a entrada.
- Campos: "Número do edital" e "Escolher o PDF" (o `input` é transparente: use `setInputFiles`), e o escondido `versao`. Botão "Enviar e revisar"; durante o envio, "Salvando".
- Nas confirmações, `main form button` é o único botão de passo. O passo que não vale não tem `form`.
- O nome acessível do download no site é "Baixar o edital (PDF): Edital 02/2026, 1,2 MB". O da amostra é igual, com outra porta.
- "À espera" não existe na tela quando não há nenhum.
- O `?aviso=` sai do endereço logo depois de abrir, com JavaScript.
- `page.request` não acha `painel.localhost` nesta máquina: use `node:http` com o cabeçalho `host`.

### Propostas, para decidir vendo

- Alargar o quadro só na confirmação de publicar, para a amostra ficar com a linha ao lado, como no site em 1280. Pede um token novo.
- Uma frase própria para o lembrete sem JavaScript, que diga que o navegador não guardou o arquivo.

### Não feito ou não medido

- `npx playwright test`, `npm run testar:painel`, WebKit, Firefox e leitor de tela de verdade.
- Os estados de hover e pressionado não foram fotografados: são os dos botões comuns. O foco foi, no botão do site.
- Os prints sem JavaScript, o do aviso "Edital publicado." e o do foco no site não passaram pela medida de 320.

### Acertos depois da 4.2 (gestor, 31/12/2026 19:07)

- **"antes de enviar", só nesta tela.** A frase é própria do edital, em `conteudo.ts`; a comum não mudou. Vale no lugar do que a tabela de textos e o item 4 das diferenças dizem acima. Uma linha nova no D9 e uma no D10. O `textos-do-painel.test.ts` não mudou: a frase dele é a das notícias. Os de `tests/painel/` leem a constante.
- **"e-mail" inteiro.** Em `EnvioDoEdital.tsx`, a palavra fica num `span` com `white-space: nowrap` (`.semQuebra`). O texto em `conteudo.ts` é o mesmo, sem U+2011 e sem token novo.
- **Vermelhos:** os 3 testes da frase e o novo da quebra, antes da mudança em `src/` (4 falhas em 28). O da quebra, também com a regra do CSS trocada por `normal` e com U+2011 no lugar do hífen.
- **Sonda no Chromium, fora do projeto:** o texto e a regra num HTML solto, com fonte do sistema, de 200 a 700 px. Sem a regra, "e-mail" se parte em 26 das 501 larguras; com ela, em 0. O texto copiado e a descrição do campo são iguais.
- **Comandos:** `npm run verificar`, 0. `npm test`, 0, com 6.792 casos em 166 arquivos (eram 6.791).
- **Não medido:** a tela de verdade em 1280, que fica para a folha 06 refeita, e o WebKit. Nenhum teste de navegador foi escrito nem rodado, e nenhum banco subiu.
- **Q7, com os ajustes das 19:18.** Publicar, tirar do ar e descartar dizem quando o arquivo não foi apagado, e a limpeza roda depois dos quatro passos, só com a gravação confirmada. Unidade: 10 casos vermelhos antes do código, e 3 defeitos plantados (publicar sem anterior caindo no aviso; limpar sem gravar; esquecer o que está à espera). Banco local, só o `edital-do-painel`: 34 verdes; com a limpeza retirada dos três passos, os 3 casos novos vermelhos. Ali, a data de criação é trocada na resposta da lista, porque a API não a muda.
- **O reenvio na mesma aba (4.2, "Depois do revisor").** Causa, lida no Next 16.5.3: o `AvisarUmaVez` tira o `?aviso=` do endereço, e o roteador do navegador continua com a página guardada sob ele. No segundo aviso igual, o parâmetro é o mesmo, e o endereço, não: ele não vê mudança nem "a mesma página", e reaproveita a tela velha (`render-tree.js`, `app-router-state.js`). `irParaATela` agora chama `refresh()`. Unidade: 1 caso novo, vermelho sem a chamada. Navegador, num banco só: o caso novo vermelho com o `src/` de antes ("2ª vez", 02/2026 no lugar do 01/2026) e verde com o de agora; `a-edital.painel.ts` inteiro, 17 de 17, código 0. **Notícias e eventos têm o mesmo caminho**, só lido: `mudar-pelo-pedido.ts:50`, ao restaurar duas vezes seguidas pela lista, quando a mudança não é confirmada. Não corrigido.

## dev-dados

### 2.1, a `0026`, só no banco local

- **Migrações:** `0026` · **tabela:** `edital` · **armazenamento:** `editais` (privado, só PDF, até 3.670.016 bytes)
- **Acesso por linha:** o verificador, no banco local, código 0: 15 tabelas, 50 políticas, 2 baldes, 8 regras de arquivo, **506 fatos** (486 + 20), 0 sobram, 0 faltam
- **Políticas do edital:** 17 permissões e **132 recusas**; na suíte inteira, 370 permissões e **1.026 recusas**
- **Tipos:** `banco:tipos:check` sai com 1 (`causa: acesso recusado ou ausente`). Comparei com os gerados do banco local (`gen types --local`), os dois passados pelo mesmo
  formatador e sem espaço nem vírgula: 13.686 caracteres de cada lado, iguais. A única parte fora é o bloco com a versão do serviço, que o local não escreve. Controle: com
  um tipo mudado, a comparação acusa.
- **Três escolhas dentro do D2:** a linha é sempre visível a quem visita, também vazia, para "sem edital" e "recusado" serem respostas diferentes; quem visita não lê `alterado_em`, que
  contaria a hora de um envio; e a chave de serviço **só lê**, então quem prepara a linha num teste é uma conta da diretoria.

**A volta, ensaiada:**

| Passo | Resultado |
| --- | --- |
| Com um arquivo no `editais` | `ERROR: o armazenamento editais ainda tem 1 arquivo(s): esvazie-o antes. Nada mudou.` O esquema fica igual, byte a byte |
| Sem arquivo | Volta. O esquema é igual ao de um banco que nunca teve a `0026`; sobra o `editais`, vazio e sem regra |
| De novo | `policy "publico abre o edital do site" … does not exist`, e nada muda |
| A `0026` outra vez | Entra. O esquema é igual ao de antes da volta; 506 fatos; os 62 casos do edital verdes |
| As três, `0026`, `0025`, `0024` | Voltam. A diferença para um banco sem elas é a posição da `imagem_url`, já declarada na `0025` |

**RP-12, no banco local:** 34 plantas, 34 vermelhas, uma de cada vez, e a última rodada, sem planta, verde.

| Planta | Vermelhos | A primeira linha |
| --- | --- | --- |
| Cada uma de 7 restrições retirada | 4, 3, 1, 8, 8, 3, 3 | `deveria recusar com 23514: diretoria grava um lugar sem numero: expected undefined to be '23514'` |
| Quem visita lê o trio da espera | 4 | `deveria recusar com 42501: visitante le espera_numero: expected undefined to be '42501'` |
| Quem visita lê a versão | 1 | `deveria recusar com 42501: visitante le alterado_em` |
| Cada uma das 3 políticas da tabela retirada | 3; as outras duas, já na preparação | `expected [] to deeply equal [ { numero: '02/2026' …` · `preparacao falhou` |
| Ler, e alterar, sem exigir o papel | 1 e 2 | `a conta sem papel leu o edital` |
| A diretoria cria, ou apaga, a linha | 1 e 1 | `deveria recusar com 42501: semPapel cria outra linha` |
| A chave de serviço altera | 1 | `deveria recusar com 42501: a chave de servico altera` |
| Sem o gatilho da versão | 1 | `expected '2026-12-31T18:16:21.210775+00:00' not to be …` |
| Controle por linha desligado | 2 | `a conta sem papel leu o edital` |
| Cada uma das 4 regras do armazenamento retirada | 2, 4, 2, 2 | `deveria permitir: visitante abre o do site` |
| Quem visita abre o arquivo à espera | 3 | `deveria recusar: visitante abre o que está à espera` |
| Quem visita assina endereço | 1 | `deveria recusar: visitante: assinar` |
| Abrir, e enviar, sem exigir o papel | 2 e 1 | `deveria recusar: conta sem papel abre: site` · `semPapel envia` |
| Enviar com qualquer nome, e por endereço assinado | 4 e 1 | `deveria recusar: o nome não é um uuid` |
| Apagar o do site, e o da espera | 6 e 5 | `apagou o que nao devia: diretoria apaga o do site: expected 1 to be +0` |
| Balde público, com qualquer tipo, maior | 4, 2, 1 | `deveria recusar: passa do teto por um byte` |

O verificador também ficou vermelho em todas, menos nas das restrições e na do gatilho: ele não lê nenhum dos dois, e quem os segura é a suíte. A oitava restrição, a da linha única, não se
alcança pela API. Com ela, direto no banco: `violates check constraint "edital_uma_linha_so"`; sem ela, 2 linhas. Uma barreira confere que a migração a traz.
**Nas barreiras:** 16 plantas na migração, na lista e na contagem, 16 vermelhas.

**Valores esperados mudados,** todos do D10 ou pelo mesmo motivo:

| Arquivo | De | Para |
| --- | --- | --- |
| `migracoes-de-acesso` | 14 tabelas; escrita por coluna em 12 | 15; 13, com `edital`. Mais 6 casos |
| `producao-sem-exemplo` | 25 migrações | 26 |
| `nomes-no-banco` | 14 tabelas; 12 que não se apagam | 15; 13 |
| `nomes-no-banco`, **pelo mesmo motivo, fora do D10** | 17 contagens por projeto; 34 no total (3 lugares) | 18; 36 |
| `verificar-rls` e `-esquemas` | 14 tabelas; 47 políticas; 1 balde; 4 regras (2 lugares) | 15; 50; 2; 8. Mais uma linha, com os limites do `editais` |

### 2.2, a conferência do PDF

- **`src/lib/utils/conferir-pdf.ts`**, na ordem do D4, só com o que o Node já traz. O limite de peso está em `peso-do-pdf.ts`, para a tela usá-lo sem levar a conferência ao navegador.
  Um teste compara o limite com o da `0026`.
- **Contra entrada hostil:** uma passada só, para a frente, sem expressão regular; o que não se acha não se procura de novo; o teto vai à própria descompressão; e o erro vira recusa.
- **Arquivos nos testes:** 35 aceitos e 128 recusados, em 157 casos. Aceitos, entre outros: o simples, o do Chromium, o com link (também com `/JavaScript` no endereço), o com `/OpenAction`, o com
  `/JSOutraCoisa`, o assinado, com campo de assinatura e com outra versão no fim, e o com `/JS` só no conteúdo comprimido da página.
- **O PDF do Chromium** é um arquivo guardado, `tests/banco/pdf-do-chromium.pdf` (37 KB). Nos dados internos há só "Edital de teste", "Chromium", "Skia/PDF m161" e a data: nenhum autor,
  usuário ou caminho. Escolhi guardar porque gerar na hora poria um navegador no `npm test`. O custo é ele envelhecer: `node tests/banco/gerar-pdf-do-chromium.mjs` o refaz.
- **Word:** há o Word 16 na máquina, e ele não estava aberto. Fiz por linha de comando dois PDFs fictícios, um comum e um PDF/A, com link e imagem: os dois aceitos. Estão só na pasta
  temporária, porque o Word pode escrever o autor. O `Quit` do script falhou, e encerrei esse processo do Word, que era o que eu tinha aberto. **LibreOffice** não achei na pasta padrão.

**O teto de 1.000 partes e 16 MiB fica como proposto.** Uma parte com 200 objetos de estrutura abre em 13,7 KB: 16 MiB são perto de 1.200 delas, e 1.000 partes, perto de 200 mil objetos.

| Arquivo | Peso | Tempo, mediana e pior de 5 | Memória a mais, no pico |
| --- | --- | --- | --- |
| Comum, com 7 imagens de 500 KB | 3,50 MB | 2 e 5 ms | 7 MB |
| O do Chromium; os do Word | 37 KB; 26 e 33 KB | até 1 ms | |
| **O pior que consegui:** 16 MiB abertos de uma parte, e o resto cheio de textos curtos | 3,67 MB | **329 e 362 ms** | 38 MB |
| 1.000 partes de 16 KiB, e o resto cheio de nomes | 3,67 MB | 236 e 238 ms | |
| Bomba: 1 GiB numa parte | 1,04 MB | 9 e 39 ms, recusada | 18 MB |

Durante esse tempo o servidor não faz outra coisa. Medido nesta máquina, e não na Vercel.

**RP-12:** 47 plantas, 47 vermelhas. Na primeira rodada, 3 ficaram verdes: uma estava mal plantada, e as outras duas pediram 2 casos novos. As saídas, literais e curtas:

| Planta | Vermelhos | A primeira linha |
| --- | --- | --- |
| Sem o vazio; sem o peso; sem o começo | 1; 2; 7 | `expected { ok: false, motivo: 'nao-e-pdf' } to deeply equal …` |
| Sem o fim e o índice, e 3 variações | 9; 1; 4; 1 | `cortado: em qualquer lugar :: expected { ok: true, …(1) } to deeply equal { ok: false …` |
| Sem a proteção; a proteção depois do programa | 4; 1 | `proteção: com senha :: expected { ok: true …` |
| Sem cada um dos 9 nomes | 9 no `/JavaScript`, 8 nos outros | `/JS num objeto :: expected { ok: true …` |
| Sem o nome em código | 28 | `proteção: com o nome em código :: expected { ok: true …` |
| Pelo começo do nome | 2 | `com /JSOutraCoisa :: expected 'com-programa' to be 'aceito'` |
| Pelo resumo do nome, sem conferi-lo | 1 | `com um nome que só difere na letra :: expected 'com-programa' to be 'aceito'` |
| Sem abrir as partes comprimidas; a que não abre passa | 39; 13 | `/JavaScript numa parte comprimida :: expected { ok: true …` |
| Sem o teto de partes; sem o de bytes; por parte, e não na soma; sem contar o não comprimido | 1; 3; 2; 1 | `até 1000 partes, aceita; com uma a mais, recusa :: expected { ok: true …` |
| **O teto só depois de abrir** | 1 | `256 MiB em 256 KB … :: expected 267913431 to be less than …` |
| O conteúdo das páginas conta; os textos contam | 11; 6 | `o do Chromium … :: expected 'com-programa' to be 'aceito'` |
| Voltar a procurar o fim do texto, ou o da parte | não acabaram em 280 s | |
| Os disfarces (texto que não fecha, texto com objeto, comentário, parte falsa, parte sem tipo ou sem conteúdo, `>>>`) | 1 cada | `um programa num comentário :: expected { ok: true …` |
| Compressão: outra, parâmetros, noutro arquivo, dita duas vezes, duas | 6; 1; 1; 1; 1 | `com outra compressão :: expected { ok: true …` |
| Mudar os bytes; deixar o erro escapar | 23; 1 | `o arquivo mudou: expected false to be true` · `Error: detalhe interno` |

Depois da primeira rodada, uma linha mudou: a procura de objeto dentro de um texto só vale no arquivo, e não na parte já aberta, o que baixou esse caso de 572 para 99 ms. Repeti 45
das 47 no código final, todas vermelhas. As duas que não acabam em 280 s não se repetiram.

### Os comandos

| Comando | Código | Contadores | Base |
| --- | --- | --- | --- |
| `npm run test:banco:local` | 0 | 981 casos em 24 arquivos, 506 fatos, 26 migrações, 1 min 37 s | 919 e 486 |
| `npm test` | 0 | 6.539 em 156 arquivos, 36 s | 6.376 em 155 |
| `npm run verificar` | 0 | 53 s | |
| `npm run banco:tipos:check` | 1 | motivo conhecido, acima | 1 |

### O que quem segue precisa saber

1. **`nomes-no-banco.mjs` antes da `0026` sai com 2** (`edital: NAO MEDIDO`), porque a tabela ainda não existe. O "antes" da lista do grupo, em produção, vai dar isso, e não é defeito.
2. **A conferência devolve um motivo, e não a frase.** `cortado` também é o arquivo que não se conseguiu ler; `com-programa` também é a parte de objetos que não abre, usa outra compressão ou passa do teto. A
   frase do D9 fala em programa, e nesses casos pode não ser um; o conselho dela serve.
3. **Recusa por engano, a mais do que o design diz:** a parte de objetos com parâmetros de compressão. Não vi nenhum programa que a faça, mas só testei Chromium e Word.
4. **O que ela não alcança, com nome:** um objeto escondido no conteúdo de uma página ou de uma imagem e apontado pelo índice; e ações fora da lista do D4.
5. **RP-13:** o PDF do Chromium sai de um comando. O verificador de artefatos não o acusa, e a exceção não está registrada: a lista fica fora do meu escopo.

- **Incompleto:** nada da 2.1 nem da 2.2. **Não medido:** a `0026` no projeto de teste e na hospedagem (6.1), o tempo na Vercel, um PDF do LibreOffice ou do Google Docs, um PDF assinado de verdade (o
  dos testes é gerado) e o Edital 02/2026.

### 2.3, a leitura, a memória e as duas portas

- **Feature nova `src/features/edital/`**, sem componente. O que servia à foto subiu para lugar comum, com o mesmo comportamento e as mesmas linhas de registro: `lib/supabase/armazenamento.ts`
  (abrir, guardar, apagar, limpar), `lib/utils/contar-a-idade.ts` e `lib/utils/arquivo-escolhido.ts`. Os testes da foto não mudaram.
- **Porta do site** (`/processo-seletivo/edital/<arquivo>`): começa por `if (!painelNoAr()) return …`. A segunda instrução dá 404 no endereço do painel, porque o proxy não roda em endereço
  terminado em `.png`. Antigo, inventado, malformado e à espera: o mesmo 307, sem cópia. Banco ou armazenamento fora: 503 com a frase do D9.
- **Porta do painel** (`/processo-seletivo/arquivo/<arquivo>`): começa pela guarda e abre só os dois arquivos da linha. **O design não diz o que responder a outro arquivo;** ficou o desvio para a
  tela do painel.
- **Memória:** as regras do D6, mais um intervalo mínimo de 1 segundo entre o começo de duas perguntas. Depois de ler o arquivo, confere de novo se ele ainda é o do site, antes de guardar e
  de servir. Sem resposta do banco depois dos 60 segundos, responde 503, mesmo com os bytes na memória.
- **`src/proxy.ts`:** com o painel desligado, `/processo-seletivo/edital/…` é a página comum de "não encontrada".
- **10 minutos simulados** (relógio falso): 600 pedidos do mesmo arquivo, **1 leitura e 10 perguntas**; com mais 6.000 inventados, dez por segundo, **1 leitura e 600 perguntas**.
- **Barreira da guarda:** 9 exceções (eram 8), e as ações com a saída que não interrompe continuam 4. A nona exige a trava na primeira instrução, vinda de `painel-publicado.ts`.

### 2.4, as quatro ações e a limpeza

`enviarEdital`, `publicarEdital`, `tirarEditalDoAr` e `descartarEdital`, em `acoes.ts`; a ordem entre a linha e o arquivo, em `dados-da-mudanca.ts`. Conferido no banco local, com a sessão do portal,
em 45 situações, cada uma na linha e no balde:

| O que falha | A linha | O armazenamento | A pessoa vê |
| --- | --- | --- | --- |
| Ler a linha (as quatro), ou guardar o arquivo (enviar) | igual | igual | não aconteceu |
| Gravar, versão antiga ou outra pessoa antes (as quatro) | igual, ou a da outra pessoa | o novo sai; os de antes ficam | o edital mudou |
| Gravar, recusado (as quatro) | igual | o novo sai; os de antes ficam | não aconteceu |
| Gravar, sem resposta, e não gravou (as quatro) | igual | nada se apaga; um dia depois sai só o sem dono | sem confirmação |
| Gravar, sem resposta, mas gravou (as quatro) | a nova | nada se apaga; um dia depois sai só o que saiu da linha | sem confirmação |
| Apagar o antigo (as quatro) | a nova | o antigo sobra; sai um dia depois | o aviso normal; ao tirar, só "Edital fora do ar." (mudou na Q7: os três passos avisam) |

- **Aviso ao site:** só publicar e tirar do ar, logo depois da gravação e antes do apagar. A gravação sem resposta usa o aviso "sem confirmação" que as notícias já usam.
- **Limpeza:** nunca apagou arquivo em uso. Com a leitura da linha trocada por uma vazia, o portal pediu para apagar os dois, e o banco recusou.

### 2.3 e 2.4, vistos vermelhos (RP-12)

Um defeito por vez, servido em memória, sem mudar o projeto. **47 de 47 vermelhos** nos testes de unidade, com o proxy; a base, sem defeito, verde. Os que a tarefa pede:

```
pública sem a trava          | expected { status: 200, …(2) } to deeply equal { status: 404, …(2) }
do painel sem a guarda       | expected Response { status: 503, … (e não a ida à entrada)
à espera servido no site     | expected { status: 307, …(2) } to deeply equal { status: 200, …(2) }
nome do navegador no anexo   | expected { status: 200, …(2) } to deeply equal { status: 200, …(2) } (o cabeçalho)
botão novo volta à página    | expected [ 'pergunta do site' ] to deeply equal [ 'pergunta do site', …(2) ]
troca no meio da leitura     | expected 'os do antigo, 01/2026' to be 'nao-encontrado'
enviar sem a guarda          | expected { numero: '04/2026', versao: '', …(2) } to be '/entrar'
publicar sem a guarda        | expected '/processo-seletivo?aviso=nao-feito' to be '/entrar'
tirar do ar sem a guarda     | expected '/processo-seletivo?aviso=nao-feito' to be '/entrar'
descartar sem a guarda       | expected '/processo-seletivo?aviso=nao-feito' to be '/entrar'
sem a origem (4 vermelhos)   | expected '/processo-seletivo/publicar' to deeply equal ObjectContaining{…}
versão antiga aceita (8)     | expected '/processo-seletivo/publicar' to be '/processo-seletivo?aviso=mudou-antes'
estado que não vale (3)      | expected '/processo-seletivo?aviso=publicado' to be '/processo-seletivo?aviso=nao-vale'
apagado antes de gravar      | enviar: 5 vermelhos; as outras três: 15 | expected [ Array(4) ] to deeply equal [ 'lê a linha', 'grava', 'apaga' ]
aviso ao site esquecido (10) | expected [] to deeply equal [ [ 'updateTag', 'edital' ] ]
```

A origem, a versão, o estado e o aviso moram num lugar só: o defeito foi plantado ali, e cada ação teve o próprio caso vermelho. No banco local, 10 defeitos: **8 vermelhos e 2 verdes**, os dois
porque há uma segunda trava. A versão ignorada só na leitura é recusada na gravação; a limpeza que esquece o da espera é recusada pelo banco. Os testes de unidade pegam os
dois. Na barreira, os casos plantados reprovam: sem a trava, depois de outra instrução, sem devolver, ao contrário, com outra condição, com outro nome, com `await`, de outro arquivo, em
outro método, e a do painel só com a trava.

### 2.3 e 2.4, os comandos

| Comando | Código | Agora | Base |
| --- | --- | --- | --- |
| `npm run verificar` | 0 | build, lint, tipos e chave no pacote | 0 |
| `npm test` | 0 | 6.729 casos, 162 arquivos | 6.539, 156 |
| `npm run test:banco:local` | 0 | 1.012 casos; 1.026 células de recusa e 370 de permissão; 506 fatos | 981; 506 fatos |
| `npm run build` | 0 | as duas portas aparecem, as duas a cada pedido | 0 |

Nenhum contêiner no ar. **Valores esperados mudados:** só `acoes-e-rotas-com-guarda`, exceções, 8 para 9, no número e no nome do caso (D10).

### 2.3 e 2.4, o que o `dev-frontend` precisa saber

- **Página do site:** `lerEditalDoSite()`, em `dados.ts`, devolve `com-edital` (com `edital`), `sem-edital` ou `indisponivel`. Com o painel desligado, `sem-edital`, sem perguntar.
- **Tela e confirmações:** `lerEditalDoPainel()`, em `dados-do-painel.ts`, devolve `noSite`, `aEspera` e `versao`, ou `indisponivel`. `editalDoPasso(passo, leitura)` diz de qual edital é a
  confirmação, ou `null` se o passo não vale.
- **Ações:** `enviarEdital(estado, formulario)`, para `useActionState`, com `estadoInicialDoEnvio(versao)` e os campos de `CAMPOS_DO_ENVIO`; as outras três recebem só o formulário, com `versao`.
  Sem JavaScript, o formulário de enviar mostra a versão do `estado`, e não a que a página releu. O aviso do estado cabe em `AvisoDeNaoSalvou`: `invalida`, `recusada` ou `sem-confirmacao`.
- **Aviso na tela:** `avisoDoEndereco(aviso)`, e a frase em `AVISOS_DO_EDITAL`. **Textos:** todos em `conteudo.ts`; o peso, por `pesoParaMostrar`.
- **Endereços:** `enderecosDoProcessoSeletivo(lado)`, em `painel-publicado.ts`; os dos downloads, em `enderecos.ts`.
- **O D9 não tem frase para dois casos do formulário:** o aviso geral de "há erro nos campos" e o lembrete de escolher o arquivo de novo depois de um erro.

### 2.3 e 2.4, limites e o que não foi feito

- **Até a 3.2, no endereço do painel, a tela e as confirmações são 404.** As ações e o desvio da porta do painel já levam a elas. As ações só entram no build quando uma tela as usar.
- **Endereço inventado ainda custa uma pergunta por segundo em cada servidor.** O botão recém-publicado pode esperar até 1 segundo por ela.
- **Depois de uma falha do banco, a porta do site fica 30 segundos sem perguntar**, como as outras leituras: 503 nesse intervalo, se o minuto da memória já passou.
- **O nome do arquivo no aparelho é olhado num ponto:** só para distinguir "nenhum escolhido" de "arquivo vazio", como na foto. Não é guardado, mostrado nem registrado.
- **Serviço de contas fora, na porta do painel:** leva à entrada e encerra a sessão, como a guarda comum. A saída da foto continua só dela.
- **Não medido:** as portas no site compilado, num navegador, e a cópia de 60 segundos da Vercel. Os dois ficam para a 4.1 e para a prévia.

### Depois do guardião (G-01 e G-02, 31/12/2026)

- **G-01, corrigido.** A leitura da descrição continua de onde a parte anterior parou, com a compressão já sabida. Recomeçar a descrição a cada conteúdo pulado, a ideia do pedido, abriria uma recusa de hoje:
  a compressão dita antes de uma parte falsa se perderia. Dois casos novos guardam isso. Li `fimDoTexto`, `temObjeto`, `ehIndice` e a busca de `endstream`: cada um anda uma vez só.
- **G-02, as duas formas agora são recusadas:** (a) `/N` e `/First` juntos, e a palavra `stream` fora do lugar; (b) num texto, `obj` no começo de uma linha, com um `%` antes. Os PDFs do Chromium, os dois do
  Word e os gerados continuam aceitos.
- **RP-12, vermelhos antes:** 1.000 partes com espaços, 6.073 ms, e com nomes curtos, 36.533 ms, para o limite de 5.000; e as duas formas do G-02, `expected { ok: true …`. Os dois casos da compressão
  já passavam, e foram vistos vermelhos com plantas: recomeçar a descrição (2 vermelhos) e esquecer a compressão anterior (1).

| Arquivo de 3,67 MB, em ms | Antes | Depois, mediana e pior de 7 |
| --- | --- | --- |
| 1.000 partes, espaços | 5.723 | 31 e 47 |
| 1.000 partes, nomes curtos | 30.694 | 66 e 69 |
| 16 MiB abertos, 999 partes, o resto de `/J` | 32.080 | 182 e 186 |
| **O pior que consegui agora:** 16 MiB abertos de `/N`, o resto de `/N`, e 999 partes | não medido | **767 e 855** |

- **O "pior" da 2.2 (329 e 362 ms) estava baixo:** eu não tinha tentado nomes que a conferência conhece. Sem as 999 partes, o de `/N` já custava 659 ms no código de antes, e 654 agora. É custo por byte, e não partes × peso.
- Medido nesta máquina, como estava, e não na Vercel. A memória não foi medida de novo.
- **Comandos:** a conferência, 163 casos, 37 aceitos e 132 recusados; com os testes de `src/features/edital`, 330 em 8 arquivos; `npm run verificar`, 0; `npm test`, 0, 6.804 em 166 arquivos.

**Segunda correção (G-1 e a medida sem relógio)**

- **G-1, a classe:** uma marca só, `desconfia`, no lugar de `semFimDeParte` e `lerTextos`; a regra está no D4. A, B e C dão `com-programa`.
- **Outras formas da classe que achei, também recusadas agora:** a palavra solta na descrição; um começo de parte falso em comentário, texto ou palavra solta, que escondia um `/JavaScript` sem compressão
  nenhuma; um código `<(>`, que fazia a conferência ver um texto que não existe; e um `>` sem par.
- **RP-12:** 21 casos vermelhos no código anterior, e mais 1, o do `>` sem par, na primeira versão desta correção. Esse saiu de uma comparação do código anterior com o novo em arquivos embaralhados: na
  versão final, 1,5 milhão de arquivos, 26.512 aceites viraram recusa e nenhuma recusa virou aceite.
- **Medida sem relógio:** o teste conta as leituras por byte, sem nada no código de produção. No teto do peso, com 1.000 partes: 2,0 com espaços e 5,0 com nomes curtos, para o teto de 20. Com o defeito do
  G-01 de volta, vermelho nos dois: `expected 20.000000272478378 to be less than 20`. Ele substitui os dois casos com relógio.
- **PDFs bons:** o do Chromium, os dois do Word e os gerados continuam aceitos. Não testei outros programas.
- **O pior caso agora:** o mesmo, de `/N`, **735 ms, e 830 no pior de 7**.
- **ABERTO, duas formas de outra classe, que sondei e passam:** (1) dentro de uma parte de objetos, a posição de um objeto apontando para dentro de um texto; (2) um nome sem valor antes de `>>`, que alguns
  leitores podem entender como descrição ainda aberta, e que esconde a compressão. A (2) não testei em nenhum leitor. Não corrigi: fecham só lendo as posições da parte e os pares da descrição.
- **Comandos, no código final:** a conferência, 190 casos, 36 aceitos e 212 recusados; com `src/features/edital`, 357 em 8 arquivos; `npm run verificar`, 0; `npm test`, 0, 6.831 em 166 arquivos.
- **Não rodei** `tests/banco/edital-do-painel.test.ts` nem os testes de painel, que pedem banco ou navegador.

## guardiao-visual

### 4.2, as telas contra o protótipo (31/12/2026)

**Veredito: aprovado com itens a decidir.** Viu as 17 folhas em 390 e 1280, e 7 telas de notícias e de eventos contra a base: 0 pixels diferentes no conteúdo.

- **Não estava escrito em lugar nenhum:** o botão roxo em "Tirar do ar" e "Descartar", que aqui apagam o arquivo (o motivo aprovado nas notícias era "porque nada se apaga"): vira a Q6. Faltavam na §7 o quinto
  item da lista do protótipo, a busca, a contagem e a data, o contorno mais claro e a forma de botão de "Baixar o Edital 01/2026": escritos.
- **Defeitos leves:** "antes de salvar", a quebra de "e-mail", a linha da amostra e o lembrete sem JavaScript, já respondidos pelo gestor. Também o botão, que diz "Salvando" durante o envio: fica, porque é a peça comum e o D9 não o muda.
- **Folhas a acertar no texto:** 02 em 1280, 08, 09, 10, 12 e 13.
- **Não conferiu:** outras larguras, ponteiro em cima, botão pressionado e as frases de erro sem imagem.

**Q6, para o Gabriel, no fim do grupo. O botão que apaga o edital é roxo ou vermelho?**

- (a) Roxo, como em todo o painel. Custo: nenhum. O aviso de que não há volta fica só no texto.
- (b) Vermelho, como o "Excluir" do protótipo. Custo: um token novo, com contraste medido, e a primeira cor de perigo do painel.
- Recomendo (a), porque a tela já diz que não há volta, oferece uma cópia e tem "Cancelar".

Enquanto não há resposta, fica a (a).

## qa-acessibilidade

### 1.2, as notas 1, 5 e 6

- **Nota 1, o furo provado:** com o aviso ao site retirado só do envio sem JavaScript, o caminho antigo ficou verde: 8 casos em 8, código 0.
- **O conserto**, em `tests/painel/caminho-da-publicacao-dos-eventos.ts`: logo depois de cada um dos 7 envios da tela que mudam um evento, e antes de o segundo evento receber o
  passo, quem visita lê os 3 lugares do site (21 leituras por caso, com a testemunha). As 30 visitas de antes continuam. Sem JavaScript, o segundo evento passa a receber o
  passo também pelo formulário.
- **A ordem dos casos, também mudada:** cada aviso se repete 6 segundos depois. Na primeira versão do conserto, a repetição do caso com JavaScript cobria a falta do aviso no
  caso seguinte, e o vermelho só vinha um passo depois. Agora o caso sem JavaScript roda primeiro.
- **RP-12, o vermelho literal**, nos 4 casos sem JavaScript (Chromium e WebKit, os dois endereços), com os 4 com JavaScript verdes:

  ```
  Error: logo depois de publicar, pela tela: /: não mostra o que está no ar
  4 failed · 4 passed
  ```

  Uma ação de cada vez, no Chromium: publicar, tirar do ar, arquivar e salvar, cada uma vermelha nos 2 casos, no passo dela. Sem a planta: 8 em 8, código 0. A planta entrou só na
  cópia que a suíte compila e apaga; `src/` não foi tocado, e o `git diff -- src` é o de antes, pelo sha256.
- **O que o caminho não alcança:** restaurar sem avisar o site. O evento não aparece antes nem depois; quem cobre são os testes de unidade.
- **Notícias:** o furo não existe. A visita já vem logo depois do envio, sem outro no meio; com a mesma planta, 4 vermelhos em 4 casos sem JavaScript, no "depois de publicar".
  A ordem dos casos é a antiga, e a repetição do caso anterior ainda pode cobrir um passo seguinte. Não corrigi.
- **Notas 5 e 6:** um `import type` só em `apoio-das-noticias.ts`; a linha em branco saiu de `dois-enderecos.painel.ts`.
- **Tempo do caminho dos eventos**, 8 casos: na suíte, 53,5 e 54,3 s antes; 55,5, 56,6 e 58,5 s depois. Sozinho no banco: 58,2 s antes, 63,7 s depois.

### 1.3, a base

| Comando | Código | Contadores | No `14217cf` |
| --- | --- | --- | --- |
| `npm run verificar` | 0 | 1 min 29 s | |
| `npm test` | 0 | 6.376 em 155 arquivos | igual |
| `npm run build` | 0 | | |
| `npx playwright test` | 0 | 987, e 28 pulados, em 15,3 min | igual, em 15,6 min |
| `test:painel:local`, inteira | **1**, e **0** na segunda rodada | 383 passaram nas duas; 10 min 58 s e 10 min 48 s | 383, em 10 min 52 s |
| `test:painel:local`, `juntos` | 0 | 337 + 4, em 7 min 10 s | 7 min 19 s |
| `test:painel:local`, `em-serie` | 0 | 46, em 4 min 59 s | 4 min 59 s |
| `npm run test:banco:local` | 0 | 919 casos, 486 fatos | igual |

- **Defeito, para o gestor:** a suíte do painel inteira, num comando só, está no teto do Playwright (`globalTimeout`, 600 s, em
  `playwright.painel.config.ts`). Na primeira rodada, código 1, depois do último caso: `Timed out waiting 600s for the teardown for plugin setup to run`. Na segunda, no mesmo
  código, código 0, em 10,0 min. No `14217cf` já eram 9,9; o conserto da nota 1 soma 2 a 5 s, e o resto é variação.
  As duas partes, que são o que o CI roda, estão abaixo de 8,5 min. Com os cerca de 22 casos do D11, a inteira não deve caber na 6.1 (estimativa). Não mexi no teto.
- **Nomes dos casos:** painel 383, e2e 1.015 (com os 28 pulados), unidade 6.376 e banco 919.
- **Imagens:** 127 telas e estados, 745 imagens, em 390, 1024 e 1280: `/processo-seletivo`, a inicial, `/eventos` e `/noticias` com o painel ligado e desligado, e as telas do painel de
  notícias e de eventos, com as confirmações. As 639 que já existiam na
  base da `publicar-eventos` (`depois-da-q8`) saíram iguais, com 0 pixels diferentes.
- **RP-12 da comparação**, um pixel mudado em 1 de 255 de uma cor, código 1:

  ```
  site-processo-seletivo-painel-desligado.390.inteira.png: 1 pixel(s) diferente(s), entre (195,1737) e (195,1737)
  prints: 745 antes, 745 depois · iguais 744 · diferentes 1
  ```

- **Cuidado ao comparar:** numa das rodadas, com o mesmo código, as 745 imagens saíram um pouco diferentes na borda das letras. O Chromium desta máquina tem dois modos de desenhar letra e
  usa um por rodada; o motivo não foi achado. Guardei as duas bases: vale a que der 0. Uma diferença de verdade aparece nas duas.
  Outra rodada, no mesmo código, deu 27 pixels, de no máximo 2 em 255, na borda do campo "Situação" de uma tela (`eventos-lista-aviso-fora-do-ar`, 1280): diferença pequena se
  confere com outra rodada.
- **Onde está**, fora do repositório: `C:\Users\gabri\AppData\Local\Temp\claude\s\795414775516\scratchpad\edital\base\`, com `LEIA-ME.txt`, o script das imagens e o que compara. É pasta
  temporária: uma limpeza a apaga.
- **Um pedido saiu da máquina, por engano meu:** com o painel desligado, o endereço dele leva a `https://liacup.com.br/`, e o navegador do script seguiu o desvio uma vez. Foi
  uma leitura da página pública, sem sessão. O script agora não segue.
- **Sem cobertura nesta passagem:** axe, rolagem, alvos e foco além do que as suítes já medem; a tela do edital, que não existe; o tempo no CI.

### 4.1, o caminho inteiro, as recusas e os dois endereços

**A cobertura, por item da tarefa:**

- **O caminho inteiro**, em `caminho-do-edital.ts`. No Chromium, 4 (endereço do painel e prévia, com e sem JavaScript); no WebKit, 2 (prévia sem, endereço do painel com). Em cada um:
  15 telas, 7 passos, 9 visitas ao site, 8 PDFs iguais aos enviados e 9 portas fechadas. O caso sem JavaScript roda antes, e a visita vem logo depois do aviso, antes de recarregar a tela.
  Em todo download: os bytes, o nome do anexo, o tipo, `nosniff` e nenhum cabeçalho do armazenamento. A amostra da confirmação baixa o que está à espera; o link, o que vai ser apagado.
- **O endereço antigo:** na hora, nos 6 caminhos, a porta do site ainda respondeu 200, com o arquivo que saiu, da memória do servidor (até 60 s, D6). Depois do pedido de outro arquivo,
  307 para a página. **A cópia de mais 60 s é da Vercel e não foi medida:** aqui só se confere que a porta a pede.
- **Recusas:** 9 famílias, com e sem JavaScript; guardados 0; o número continua, e o arquivo certo passa em seguida.
- **Duas pessoas e versão antiga:** 5 chegadas tarde, das duas formas; mudaram 0. **Passo que não vale:** 3 telas sem botão, e 6 pedidos diretos recusados.
- **Banco ou armazenamento fora:** 2 telas, 2 envios, 2 passos e as 2 portas (503, com a frase), das duas formas; nada mudou, e com eles de volta publicou. **Grava e não responde:** a tela diz
  que não houve confirmação, os 2 arquivos ficam, e a segunda tentativa não muda nada.
- **Pedidos diretos:** 102 chamadas (sem sessão, sem papel, sem `Origin`, 3 outras origens, 5 versões ruins, 4 campos ruins, passo que não vale); mudaram 0; inteiros, agiram 8 de 8.
  **Ação em tela que não a conhece:** no painel, 60 chamadas, agiram 0. Na prévia, o Next a repassa e ela age, só com sessão e origem: 4 de 4, limite já declarado.
- **As duas portas, com e sem conta:** abertas 6, fechadas 29, no endereço errado 8 (404), outros métodos 8 (405).
- **Os dois endereços:** com o painel ligado, 35 endereços dos eventos e do edital × 9 nomes × 2 formas, iguais ao que não existe; no do painel, 84 endereços. Desligado, 114 endereços × 4 servidores
  × 2 formas, e a porta pública terminada como imagem, 16 respostas, 404 vazio. Menu com 4 destinos; "Sair" nas 4 telas, das duas formas.
- **Renovação da sessão que falha:** 20 páginas, 2 portas e 20 ações; falhas 0. **No fim da suíte**, a linha vazia e 0 arquivos, com testemunha.
- **Notícias:** era só a ordem, em dois arquivos. Sem JavaScript vem primeiro.

**Os comandos:**

| Comando | Código | Agora | Base |
| --- | --- | --- | --- |
| `npm run verificar` | 0 | | |
| `npm test` | 0 | 6.791 em 166 arquivos | igual |
| `test:painel:local`, `juntos`, 1ª rodada | **1** | 6 vermelhos em 354: a contagem de links do menu (tabela abaixo); 7 min 42 s | |
| `test:painel:local`, `juntos`, 2ª rodada | 0 | 354 + 5, em 7 min 54 s | 337 + 4, em 7 min 10 s |
| `test:painel:local`, `em-serie` | 0 | 49, em 5 min 16 s | 46, em 4 min 59 s |
| `npx playwright test`, 11 arquivos | 0 | 417, e 12 pulados | não há: a base é a suíte inteira |

- Os e2e: `processo-seletivo`, `paginas-publicas`, `regra-a-r1-identica`, os dois `painel-desligado`, `cabecalhos-de-seguranca`, `reflow`, `seo`, `interruptor`, `chave-e-origem-nas-respostas` e
  `nao-publicado-sem-moldura`. A primeira rodada deu 2 vermelhos em 414, corrigidos em `tests/`: a comparação da porta pública não desfazia a troca de nome, e um caso passou dos 30 s.
- Depois da 2ª rodada da `juntos`, mudou uma linha de `tests/dois-enderecos.ts`. Rodei de novo só os dois arquivos do painel que a usam: 16 em 16, código 0. A parte inteira não.

**O tempo** (limites: 8,5 na máquina e 8 no CI calculado; nenhum passou, e nenhum teto mudou):

| Parte | Máquina | D11 | CI calculado | A conta |
| --- | --- | --- | --- | --- |
| `juntos` | 7,9 min | 7,8 a 8,0 | 7,4 a 7,8 | 7,9 × (6,9 a 7,1 ÷ 7,3), com 0,1 de folga para cima |
| `em-serie` | 5,3 min | 5,3 a 5,5 | 5,5 a 6,0; **7,9 na conta mais dura** | 5,27 × (5,2 a 5,7 ÷ 4,98); na dura, 5,27 × (7,5 ÷ 4,98) |

A conta dura da `em-serie` está a 0,1 min do limite: a próxima change que somar casos ali passa dele.

**Vistos vermelhos (RP-12).** Planta só em cópia compilada e apagada, nunca em `src/`:

| Planta | O que ficou vermelho | A saída |
| --- | --- | --- |
| Sem o aviso ao site ao publicar, sem JavaScript | 2 em 2 no Chromium, 1 em 1 no WebKit | `logo depois de publicar: botões do edital no site`, esperado 1, recebido 0 |
| Sem o aviso ao tirar do ar, sem JavaScript | os mesmos 3 | `logo depois de tirar-do-ar`, esperado 0, recebido 1. Na prévia, no Chromium, parou antes, em `antes de tudo`: o site ainda guardava o edital do caso anterior |
| O arquivo antigo não sai | 4 em 4 no Chromium | `o arquivo antigo não saiu`, 1 a mais. Nos outros 3, `antes de tudo`, pelo mesmo motivo |
| A ação posta na tela de início | 1 em 1 | `enviarEdital em /, com JavaScript: agiu` |
| Notícias, sem o aviso, sem JavaScript | os 4 sem JavaScript; os 4 com, verdes | `depois de publicar: /: não mostra o que está no ar` |
| Sem a guarda, na ação e na porta do painel | 4 | `publicarEdital, sem sessão`; na porta, 503 no lugar de 307 |
| A porta do site aceita no endereço do painel | 1 | `edital/x.png`, esperado 404, recebido 307 |
| Apaga sem saber se gravou; o número some; o motivo e o menu errados | 7 em 10 | `apagou sem saber`; `sem arquivo: o número`; "Sair" e duas pessoas |
| Sem o destino no menu | 1 | o foco não chega a "Processo seletivo" |
| Um PDF que sobrou no armazenamento | a conferência do fim | 1 arquivo a mais |
| Painel desligado, sem as duas travas da porta pública | 2 em 16, nos e2e | 503 no lugar de 404; e `x.png` |

Sem vermelho próprio: o caso do banco fora (a planta não o alcançou), e as linhas novas do `dois-enderecos` na prévia e da marca do painel.

**Valores esperados mudados em teste existente:**

| Onde | De | Para | Motivo |
| --- | --- | --- | --- |
| Ações conhecidas com o painel desligado | 16 | 20 | D10 |
| Menu, pelo teclado | 3 destinos | 4 | D10 |
| `/processo-seletivo` no endereço do painel | 404 | 307 para a entrada | D10 |
| `caminho-inteiro.ts`: links escritos | 23 | 25 | **fora da tabela do D10, pelo motivo da linha do menu:** 1 destino a mais, em 2 telas |
| Renovação que falha: a porta do edital | toda porta, 404 vazio e cookie intacto | a do edital leva à entrada e apaga o cookie; a da foto, como antes | **fora da tabela:** D5 |
| `painel-desligado.spec.ts`, "outro método recebe 404" | 1 caso | 4, um por servidor | **não é valor:** com 20 ações, passou dos 30 s (22,7 s na base). As mesmas chamadas; o tempo não mudou |

**Defeitos em `src/`:** nenhum achado. **Para saber:** com o serviço de contas fora, tocar em "Baixar o PDF" no painel leva à entrada e encerra a sessão. É o que o D5 escreve; na foto, a sessão fica.

**Limites:**

- **Não feitos no WebKit:** o endereço do painel sem JavaScript e a prévia com ele (D11).
- Quem roda ao mesmo tempo: só o caso "nenhuma página o cita", do `dois-enderecos`, lê a página do site enquanto o edital muda. Ele só lê, e passa com e sem edital. A vez da linha entre arquivos é
  uma pasta criada por quem a tem, em `apoio-do-edital.ts`.
- Se um caminho falha no meio, o site daquele servidor guarda o edital, e os casos seguintes caem em `antes de tudo`: vale o primeiro vermelho.
- O caso "nenhuma ação do painel acontece" foi de 15,1 a 22,0 s, com limite de 30: com mais quatro ações, precisa se dividir.

**Não feito ou não medido:** a suíte e2e inteira (6.1); axe, rolagem, alvos, campos e foco das telas do edital, que são da 4.2; o tempo real do CI; a cópia da Vercel; o projeto de teste, que não tem a `0026`.

**Arquivos.** Novos, em `tests/painel/`: `a-edital.painel.ts`, `a-publicacao-do-edital-no-webkit.sozinho.painel.ts`, `apoio-do-edital.ts`, `caminho-do-edital.ts`, `edital-com-o-servico-fora.ts`. Alterados, em
`tests/`: `acoes-do-painel.ts`, `dois-enderecos.ts`, `e2e/painel-desligado.spec.ts`; e em `tests/painel/`: `a-publicacao-no-webkit.sozinho.painel.ts`, `a-servico-fora.painel.ts`, `apoio-das-noticias.ts`, `apoio.ts`,
`caminho-inteiro.ts`, `dois-enderecos.painel.ts`, `intermediario.ts`, `outros-servidores.painel.ts`, `pedidos-diretos.ts`, `publicacao.sozinho.painel.ts`, `renovacao-que-falha.ts`, `telas.painel.ts`,
`ultima-conferencia.sozinho.painel.ts`, `vigiar-enderecos.ts`. O `partes.mjs` não mudou: os novos entram pelo nome.

### 4.2, medidas, prints e folhas (31/12/2026)

Regra nova do Gabriel, recebida no meio da tarefa: nenhuma suíte inteira na máquina dele. Medidas e fotos saíram de uma passagem só, num banco local e numa cópia fora do projeto, já apagada.

**Desvio meu, contra essa regra:** às 18:33 a suíte do painel inteira começou a rodar por engano. O filtro `qa42` casava com o nome da pasta da cópia. Parei-a uns 5 minutos depois; o resultado dela não foi usado.

#### Medidas

Nove janelas em cada estado: 360, 390, 430, 480, 768, 1024, 1280, 320 (refluxo) e 640 × 450 (1280 com zoom de 200%). Uma leitura é um estado numa janela. Em cada uma: axe, rolagem, texto cortado, sobreposição, alvos e fonte dos campos.

| Onde                                             | Estados | Leituras | Alvos | Campos | Focos | Falhas |
| ------------------------------------------------ | ------- | -------- | ----- | ------ | ----- | ------ |
| Painel, Chromium                                 | 33      | 297      | 1.389 | 414    | 437   | 0      |
| Painel com o banco fora                          | 2       | 18       | 46    | 0      | 18    | 0      |
| Painel com os programas da página barrados       | 5       | 45       | 358   | 72     | 99    | 0      |
| Menu aberto (as 8 janelas até 1024)              | 1       | 8        | 88    | 16     | 7     | 0      |
| Site sem edital e com ele                        | 2       | 18       | 399   | 0      | 9     | 0      |
| Site com o banco fora                            | 1       | 9        | 175   | 0      | 0     | 0      |
| Tamanho máximo: painel (4 estados) e site (1)    | 5       | 45       | 404   | 18     | 69    | 0      |
| WebKit, amostra: tela, publicar e site           | 3       | 27       | 331   | 18     | 45    | 0      |

- O menor lado de alvo foi 44 px, e nenhum campo teve fonte abaixo de 16 px.
- Os 33 estados do painel: sem edital, só à espera, os dois, nome de arquivo comprido, os 9 erros, enviando, envio sem confirmação, publicar pela primeira vez e no lugar de outro, tirar, descartar, as três sem confirmação, as três que não valem e os 8 avisos.
- "Só no site" foi medido com o aviso "Edital publicado.", e não sem aviso.
- O foco do painel foi medido em 390 e 1280. No site, só no botão novo, nas nove janelas.
- Um `h1` em cada tela conferida, e cada campo com nome e com o erro ligado a ele.
- Tamanho máximo: número com 200 algarismos (recusado), 88/8888 com "3,5 MB", e nome de arquivo com 255 letras sem espaço.
- Só pelo teclado: número, arquivo e botão, nessa ordem. O anel aparece no botão desenhado, e não no campo transparente. A troca de arquivo mantém o foco. Com o envio preso no caminho, "Salvando" está na região `status`, e um segundo Enter não envia de novo. O erro chega em `alert`, e o foco vai ao campo recusado.

#### Contraste na imagem, no ponto mais claro atrás

| Onde                                    | Fundo mais claro | Texto do botão | Borda  | Linha                                  |
| --------------------------------------- | ---------------- | -------------- | ------ | -------------------------------------- |
| Site, sobre o círculo                   | `#68457b`        | 6,47:1         | 3,44:1 | 6,09:1 até 480; 8,52:1 de 640 em diante |
| Amostra da confirmação, sem o círculo   | `#4e3260`        | 9,05:1         | 4,35:1 | 8,52:1                                 |

- Os mínimos são 4,5 para texto e 3 para borda. São 390.131 pontos lidos no Chromium, e as mesmas contas passaram no WebKit.
- O anel de foco tem a cor do texto do botão, e a área lida inclui o lugar dele: 6,47:1 no pior ponto.
- **Calculado, e não medido:** sobre o círculo, com o ponteiro, texto 5,52 e borda 3,09. Pressionado, texto 4,71 e borda 2,77 contra o fundo do próprio botão, mas 3,80 contra o fundo de fora.

#### Testes novos

Três casos em `a-edital.painel.ts`, com as funções em `telas-do-edital.ts`: as telas (15 s), o site com o contraste (8 s) e o teclado (1 s). Entram na parte `juntos`; nada foi para a `em-serie`.

Nove defeitos plantados, só na cópia, cada um visto vermelho pelo próprio motivo, e os três casos verdes sem eles:

| Caso    | Defeitos plantados                                                                        |
| ------- | ----------------------------------------------------------------------------------------- |
| Telas   | rolagem para o lado (1440 em 360 px); erro solto do campo; segundo título principal       |
| Site    | círculo mais claro; linha mais larga que a tela; botão sem anel                           |
| Teclado | envio sem anúncio; anel só no campo transparente; envio repetido (2 no lugar de 1)        |

Na primeira rodada, dois caíram por outro motivo (espera estourada e contraste) e um por via indireta. Corrigi as medidas e a planta, e refiz.

#### Folhas

17 imagens em `C:\Projetos\liacup-ponte\prints-edital-como-arquivo\`, cada uma conferida contra a imagem:

- 01, site sem edital
- 02, site com edital e o protótipo (duas)
- 03, painel sem edital
- 04, painel com um à espera
- 05, painel com os dois e o protótipo (duas)
- 06, arquivo recusado e nada preenchido
- 07, publicar pela primeira vez
- 08, publicar no lugar de outro
- 09, tirar do ar e o protótipo (duas)
- 10, descartar
- 11, avisos depois de cada passo
- 12, menu com o quarto destino
- 13, quando algo falha
- 14, navegador sem programas

Folhas refeitas em 31/12/2026: imagem nova na 03, 04, 05, 06, 11 e 14, com "antes de enviar" e "e-mail" inteiro em 1280; recorte do protótipo trocado na 02 em 1280; só o texto na 08, 09, 10, 12 e 13.

#### Achados em `src/`

Nenhuma falha de limiar. Para decidir:

1. O aviso de erro diz "antes de salvar", e o botão é "Enviar e revisar".
2. O lembrete sem JavaScript reusa "Escolha o PDF do edital." e não diz que o navegador esqueceu o arquivo.
3. Em 1280, a linha da amostra desce para baixo do botão; no site, fica ao lado.
4. Em 1280, a ajuda do arquivo quebra "e-mail" no hífen ("e-" numa linha, "mail" na outra).

#### Comandos e tempo

| Comando                                                        | Código | Tempo  |
| -------------------------------------------------------------- | ------ | ------ |
| `npm run verificar`                                            | 0      | 62 s   |
| `npm test`: 6.791 em 166                                       | 0      | 50 s   |
| `a-edital.painel.ts` inteiro, na cópia: 16 de 16               | 0      | 104 s  |
| Passagem das medidas e fotos: 4 de 5; a quinta refeita depois  | 1      | 177 s  |
| Sem JavaScript, e os três casos novos: 5 de 5                  | 0      | 59 s   |
| As rodadas com os vermelhos, somadas                           | 1      | 261 s  |

- A quinta da passagem era a sem JavaScript: o axe não roda com ele desligado. Refiz com os arquivos de programa barrados, e com o JavaScript desligado conferi a estrutura e fotografei.
- O `a-edital` saiu antes com código 1, com os 16 casos verdes ("a prova da contagem não foi apagada ou contada"). A causa era o meu roteiro, que travava o processo por mais de 100 s; o do projeto não faz isso. Sem a trava, 0.

#### Não feito ou não medido

- Pela regra nova: as duas partes da suíte do painel e a e2e. **O tempo novo da `juntos` não foi medido.** São 24 s de teste a mais, num arquivo que leva 104 s sozinho; pela conta, cabe, mas não foi visto.
- `telas-dos-eventos.painel.ts` não rodou. No `telas-dos-eventos.ts` mudou só um `export`.
- WebKit: erros, avisos, tirar, descartar, "não vale", sem JavaScript, banco fora, menu e o envio pelo teclado.
- Texto a 200% separado do zoom da página; leitor de tela de verdade; ponteiro e botão pressionado na imagem.
- Na folha 14, "Choose File" está em inglês: o navegador completo, que tem português, não abriu nesta máquina.

Nenhum valor esperado, teto ou espera mudou. Arquivos: `tests/painel/telas-do-edital.ts` (novo), `tests/painel/a-edital.painel.ts` (três casos), `tests/painel/telas-dos-eventos.ts` (um `export`), esta seção e as folhas.

#### Depois do revisor

**Defeito em `src/`, para o `dev-frontend`: o reenvio na mesma aba trava na prévia.** O teste novo fica vermelho até o conserto.

1. Na prévia, com JavaScript, abra a tela do edital. Outra pessoa envia um edital, e você envia o seu: aparece "O edital mudou…", e a tela se atualiza. Certo.
2. Sem sair da tela, outra pessoa envia mais um, e você envia de novo: nenhum aviso, "À espera" continua com o edital velho, e a versão escondida também. Outros dois reenvios deram no mesmo. Só recarregar resolve.

- Nada se grava errado: a ação recusa os três. As respostas levam todas ao mesmo endereço, `?aviso=mudou-antes`, e a tela não se renova. A causa provável é a página guardada pelo Next, que não foi investigada a fundo.
- Com `revalidatePath('/painel/processo-seletivo')` antes do desvio de `irParaATela`, só na cópia, o teste passou. É uma pista, e não o conserto escolhido.
- No endereço do painel não apareceu, porque com o `next start` o navegador recarrega a página inteira depois da ação. **Na Vercel não foi medido:** se lá a troca for por dentro, como na prévia, o defeito vale em `painel.liacup.com.br`.
- Publicar três vezes seguidas, e descartar três vezes seguidas, na prévia e na mesma aba: 6 de 6 com o aviso, a tela e a versão certos. Notícias e eventos não foram medidos.

O teste é um caso novo do `a-edital.painel.ts`, "o edital mudou duas vezes seguidas…", só na prévia. Dentro do caso de duas pessoas, no endereço do painel, ele passava também com a versão que não se renova plantada: não provaria nada.

| O que se viu falhar                                | Defeito                                                     | Vermelho                                                       | Verde  |
| -------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------- | ------ |
| O reenvio na mesma aba                             | o de `src/`, sem planta                                     | 2ª vez: "À espera" com o 02/2026, e não o 01/2026              | só com o conserto na cópia |
| Banco fora, e gravação sem resposta, 4 casos       | `acoes.ts`: a ação diz "publicado" quando não deu certo     | 4 de 4: falta a frase de não feito, ou a de sem confirmação    | 4 de 4 |
| `dois-enderecos`, a prévia                         | `proxy.ts`: a porta pública fechada com o painel no ar      | 4 falhas, uma por nome, todas na porta do edital               | 208 respostas, 0 falhas |
| `dois-enderecos`, a marca do painel                | `proxy.ts`: a marca não vale abaixo de `/processo-seletivo` | só `/publicar`, a porta do painel e as ações em `/publicar`    | 1.800 respostas com ela e 240 ações, 0 falhas |

**Folha `15-arquivo-que-nao-se-apagou.png`**, nova. O aviso foi aberto pelo endereço. Nas nove janelas: axe 0 violações, 210 regras; rolagem 0; 59 alvos, o menor lado 44 px; 18 campos; 59 focos; falhas 0. O foco chega ao aviso.

**Tempo que se soma à `juntos`:** 3 s de teste, com o defeito consertado. Rodaram só estes casos, pelo caminho; o `a-edital` inteiro não rodou de novo. `npm run verificar`: código 0, 86 s.

## revisor

### 5.2, primeira rodada (31/12/2026)

**Veredito: aprovado com ressalvas.** Seis achados, nenhum bloqueia:

1. `acoes.ts:58-61`: a falha ao apagar fica calada ao publicar e ao descartar. Vira a Q7.
2. `a-edital.painel.ts`: falta o reenvio na mesma aba depois de "O edital mudou". Vai ao `qa-acessibilidade`.
3. RP-12 sem vermelho próprio no banco fora e nas linhas novas do `dois-enderecos`. Vai ao `qa-acessibilidade`.
4. `tasks.md` e o critério 10 da proposta contra a ordem de 31/12/2026. Corrigido.
5. `README.md:450`, "Até três changes". Corrigido.
6. O PLANO não citava a Q6. Corrigido.

**Não conferiu:** nada executado; o projeto de teste, a prévia e o Edital 02/2026 verdadeiro; e parte dos testes novos.

**Q7, para o gestor. O que a tela diz quando o arquivo não pôde ser apagado, ao publicar no lugar de outro e ao descartar?** (achado 1 do `revisor`)

- (a) Dizer a verdade nos três passos: "Edital publicado. O arquivo do anterior não pôde ser apagado agora. Ele não abre para quem visita, e o portal tenta de novo em outro envio."; "Edital descartado. O arquivo não pôde ser apagado agora. […]"; e o mesmo fim em "Edital fora do ar." Custo: três frases provisórias a mais, no D9.
- (b) Como está: "Edital publicado." e "Edital descartado.", sem dizer que o arquivo ficou. Custo: quem descartou por causa de um telefone no PDF acha que ele sumiu.
- Recomendo (a), porque a confirmação promete que o arquivo é apagado.

**Resposta do gestor, literal (31/12/2026 19:18):**

> **Q7 (a), com dois ajustes.** Li `dados-da-mudanca.ts`, `dados-do-arquivo.ts` e `armazenamento.ts` no disco.
>
> **1. A limpeza roda nos quatro passos, e não só no envio.** Hoje `limparDepoisDaResposta()` só é chamada em `guardarAEspera`. A liga envia um edital por semestre: um arquivo que não saiu podia ficar meses. Chame-a também depois de publicar, tirar do ar e descartar, quando a gravação deu certo. A idade mínima de 24 horas fica, porque protege o envio em curso. Teste novo, visto em vermelho: um arquivo velho sem dono sai depois de cada um dos três passos.
>
> **2. A frase diz o prazo de verdade e o que fazer.** "Tenta de novo em outro envio" não conta as 24 horas, e quem descartou por causa de um telefone no PDF precisa de um caminho. Os três avisos, provisórios, no D9:
>
> - "Edital publicado. O arquivo do anterior ainda não foi apagado."
> - "Edital fora do ar. O arquivo ainda não foi apagado."
> - "Edital descartado. O arquivo ainda não foi apagado."
>
> E o mesmo fim nos três: "O site não o oferece mais, e o portal tenta de novo na próxima mudança do edital, a partir de amanhã. Se ele traz dado de alguém, avise quem cuida do portal."
>
> No descartado, o começo do fim é "Ele não chegou ao site, e o portal tenta de novo…". Usei "o site não o oferece mais" no lugar de "não abre para quem visita" porque, pelo endereço antigo, ele ainda abre por cerca de 2 minutos.
>
> **Para quem cuida do portal:** escreva no README do painel, em poucas linhas, como achar e apagar esse arquivo no painel do Supabase. É passo de pessoa, nunca de agente em produção.

As três frases dele estão no D9. **Q6:** "anotada para o Gabriel, no fim do grupo, com a sua recomendação do roxo, que também é a minha."

**O que o achado 2 mostrou:** um defeito de verdade. Na prévia, o segundo "O edital mudou…" na mesma tela não aparecia, e todo reenvio falhava até recarregar. Consertado com `refresh()` em `irParaATela`, com o caso
vermelho antes e verde depois. **Notícias e eventos têm o mesmo caminho** em `mudar-pelo-pedido.ts:50`, só ao restaurar pela lista duas vezes seguidas sem dar certo. Fora desta change: está no PLANO, na `estado-das-inscricoes`.

### 5.2, segunda rodada (31/12/2026)

**Veredito: aprovado com ressalvas.** Nenhum defeito de código nem de teste; seis achados, só de texto, todos corrigidos: a spec `equipe-de-agentes` contra a ordem de 31/12/2026 (ganhou delta); a regra do `tratar-foto` no
`PADROES-DE-CODIGO`; o caso "Não recebemos a confirmação" no README, no `DADOS-PESSOAIS` e no `SEGURANCA`; a resposta da Q7, agora inteira; o comentário do `TelaDoEdital.test.tsx`; e a tabela da 2.4.

### 5.2, terceira rodada (31/12/2026)

**Veredito: aprovado com ressalvas.** Dois achados, só de texto; nenhum defeito de código nem de teste. Seguiu dez formas de PDF comum na leitura, e nenhuma é recusada além do que o design declara. O teste sem relógio mede o que diz.

1. A §6 dizia três casos de arquivo guardado sem aviso, e faltava a resposta perdida do banco nos quatro passos. Corrigido: quatro casos, iguais na §3.
2. A spec `equipe-de-agentes` dizia a suíte inteira "uma vez por entrega". Corrigido: uma vez por release, na change de aceite.

**Não conferiu:** nada executado, e parte dos testes e dos apoios, que ele nomeou.

**Q8, para o gestor (31/12/2026). O `revisor` pode rodar pela terceira vez?** A correção do guardião mudou código depois da segunda rodada dele.

- (a) Sim, com o diff inteiro. Custo: cerca de 4 minutos. Se ele pedir correção outra vez, paro e levo ao gestor.
- (b) Não: vale a segunda rodada, e o guardião confere sozinho a correção dele. Custo: 1 arquivo de código e os textos sem revisão independente.
- Recomendo (a), porque a regra pede as duas passagens depois de toda correção.

**Resposta do gestor, literal (31/12/2026 20:07):**

> **Q8 (a).** O `revisor` roda pela terceira vez, com o diff inteiro e sem o relatório anterior. A conferência do PDF é a parte mais sensível da change, e a correção não pode ficar sem ele.
>
> 1. Espere a segunda passagem do guardião acabar. Se ela pedir correção, corrija antes, para o `revisor` ler o código final.
> 2. Se o `revisor` pedir correção que mude código, pare e traga. Se só restarem textos ou notas, liste na entrega, sem outra rodada.
> 3. O arquivo que prendia o servidor fica como teste permanente, com uma medida que não dependa da velocidade da máquina, para não falhar à toa no CI.

**Q9, para o gestor (31/12/2026). O `guardiao-appsec` pode rodar pela terceira vez, junto com o `revisor`?** A segunda passagem trouxe um achado baixo na conferência do PDF, que muda código.

- (a) Sim. Custo: cerca de 5 minutos. Se ele trouxer outro jeito de enganar a conferência, de severidade baixa ou menor, vira limite declarado no `SEGURANCA`, sem quarta rodada.
- (b) Não corrigir: declarar o limite, já que a conferência não é antivírus e só a diretoria envia. Custo: um jeito conhecido de passar programa.
- Recomendo (a), porque o conserto é pequeno e fecha a classe inteira.

**Resposta do gestor, literal (31/12/2026 20:14):**

> **Q9 (a), com uma correção.** O `guardiao-appsec` roda pela terceira vez, junto com o `revisor`, cada um numa invocação nova, no código final e com o conserto do G-1 pronto.
>
> **A correção: um achado baixo que fique sem conserto não vira limite declarado por decisão nossa.** Aceitar risco é só do Gabriel (acordo, seção 2, e `SEGURANCA.md` §5), e a autorização da rodada não é aceite. O que sobrar:
>
> 1. entra na §6 em "À espera, e não aceito", ao lado do texto da busca de eventos, com o que pode acontecer e quem conseguiria fazer;
> 2. eu levo ao Gabriel no fim do grupo, antes do PR;
> 3. não impede o Portão 2 local, desde que não seja bloqueante. Sem a resposta dele, o grupo não vai à `main`.
>
> **O G-2 segue a mesma regra.** O README orienta a pessoa, mas a tela continua sem avisar nos três casos. Diga quais são na entrega. Se algum couber num conserto pequeno agora, faça antes da rodada; se não, vai para a lista do Gabriel.
>
> **Sem quarta rodada.** Se a terceira trouxer achado médio ou maior, ou o `revisor` pedir correção que mude código, pare e traga.

Dos três casos do G-2, nenhum cabe num conserto pequeno: a tela de confirmação teria de ganhar um aviso, e os outros dois pediriam frases e estados novos. Estão na §6, à espera do Gabriel.

## guardiao-appsec

### 5.2, primeira passagem (31/12/2026), checklist inteiro

**Veredito: APROVADO COM RESSALVAS.** Bloqueante 0, alta 0, **média 1**, baixa 0, informativa 1.

- **Sem achado:** AS-02, AS-04 a AS-07, AS-09 a AS-12, AS-16 e AS-17. **AS-13:** não se aplica. **AS-03:** só o G-01. **AS-15:** só com a prévia, depois do PR.
- **AS-01 e AS-08, pelos pedidos de comando:** P1, P2 e P3 saíram vazios, com código 1; P4, `npm audit --audit-level=high`, com código 0: "found 0 vulnerabilities".
- **G-01, AS-14, média:** `conferir-pdf.ts`: um PDF feito de propósito podia custar partes × tamanho e prender o servidor por segundos. Pede conta da diretoria e painel ligado. Vai ao `dev-dados`.
- **G-02, AS-14, informativa:** duas formas montadas para enganar a conferência não são vistas. Vai ao `dev-dados`: recusa, se for simples, ou limite declarado.
- **Não verificou:** o tempo real do G-01, o resultado dos testes e dois arquivos de teste de componente.

### 5.2, segunda passagem (31/12/2026), checklist inteiro

**Veredito: APROVADO COM RESSALVAS.** Bloqueante 0, alta 0, média 0, **baixa 2**, **informativa 3**. O custo (G-01 da primeira passagem) está corrigido.

- **AS-01 e AS-08, pelos pedidos:** as duas buscas no relatório vazias, com código 1; `npm audit --audit-level=high` com código 0. **AS-14:** G-1. **AS-16:** G-2. **AS-15:** só com a prévia. Os outros, sem achado, com notas em AS-10 e AS-17.
- **G-1, AS-14, baixa:** `obj` dentro de um texto ou comentário faz a conferência esquecer o que a descrição já disse, e um PDF feito de propósito pode passar com programa. Vai ao `dev-dados`.
- **G-2, AS-16, baixa:** em três casos o arquivo pode ficar guardado sem que a tela nem o README avisem. O README passa a mandar conferir no mesmo dia, sempre que um arquivo com dado de alguém tiver sido enviado.
- **G-3, G-4 e G-5, informativas:** o código AS trocado no `SEGURANCA`; "até três changes" no README; e o que fica sem medir até a prévia, agora listado no PLANO. Corrigidas.
- **Não verificou:** oito testes de unidade novos, nada executado, a prévia e a `0026` aplicada.

### 5.2, terceira passagem (31/12/2026), checklist inteiro

**Veredito: APROVADO COM RESSALVAS.** Bloqueante 0, alta 0, média 0, **baixa 2**, informativa 0.

- **Sem achado:** AS-01 a AS-12, AS-15 (no código) e AS-17. **AS-13:** não se aplica. **AS-14:** achado 2. **AS-16:** achado 1.
- **AS-01 e AS-08, pelos pedidos P1 a P5:** as três buscas no relatório vazias, com código 1; no histórico, 43 commits citam o começo do nome da chave (a busca por valor está na conferência de escopo); `npm audit` com 0 vulnerabilidades, código 0.
- **Achado 1, AS-16, baixa, só texto:** o mesmo caso que faltava na §6. Corrigido.
- **Achado 2, AS-14, baixa, código ou texto:** a §6 falava em duas formas, e a conferência erra uma classe inteira: toma por comprimida uma parte que o leitor lê sem compressão. O critério aceita código ou texto. **Escolhido o texto:** a §3 e a §6 descrevem a classe, sem prometer que são todas. Vai ao Gabriel, sem aceite.
- **Pediu nova passagem depois da correção, mesmo só de texto.** Não rodou: o gestor disse "Sem quarta rodada" (Q9), e o pedido vai escrito na entrega.
- **Não verificou:** a prévia, a `0026` aplicada, leitores de PDF, 13 arquivos novos e a execução dos testes.

## Líder técnico — conferência de escopo

- **1.2 e 1.3, `qa-acessibilidade`:** só arquivos do escopo (5 em `tests/painel/` e este relatório). Índice vazio, `HEAD` `14217cf`, 258 commits alcançáveis, `main` e branch remotas,
  e o conjunto `21128245`, iguais aos de antes. Conferência do ambiente com código 0, e nenhum contêiner no ar.
- **2.1 e 2.2, `dev-dados`:** só arquivos do escopo, com a exceção do D13. `README.md` e `scripts/testar-painel.mjs` são do líder técnico (Q5). As mesmas leituras, todas iguais; ambiente com
  código 0; nenhum contêiner. O líder técnico leu a `0026` e a conferência do PDF inteiras.
- **2.3 e 2.4, `dev-dados`:** só arquivos do escopo, com o `src/proxy.ts`, permitido no pedido, e `tests/edital-falso.ts`, apoio dos testes dele. As mesmas leituras, todas iguais; ambiente
  com código 0; nenhum contêiner. O líder técnico leu a feature e as duas portas inteiras, e decidiu o que o design não dizia: na porta do painel, outro arquivo leva à tela do edital.
- **3.1 e 3.2, `dev-frontend`:** só arquivos do escopo, mais `FaixaDoTopo.tsx`, da feature do processo seletivo, dona da faixa. As mesmas leituras, todas iguais; ambiente com código 0;
  nenhum contêiner. O líder técnico leu os componentes e viu as telas ao lado dos desenhos. O quadro da confirmação fica com a largura comum, e a frase do lembrete sem JavaScript, com a do D9:
  as duas vão à entrega como diferença, à espera do Gabriel.
- **4.1, `qa-acessibilidade`:** só arquivos de `tests/`, todos do escopo. As mesmas leituras, todas iguais: índice vazio, HEAD `14217cf`, 258 commits, `main` remota `b6c9734`, conjunto
  `21128245` ativo e sem dispensa; ambiente com código 0; nenhum contêiner. As duas linhas fora da tabela entraram no D10: os links, pelo motivo do menu; e a porta do edital, que é nova e usa a
  guarda das telas. O tempo ficou dentro dos dois limites, e a conta dura da parte em série, 7,9 min, vai à entrega.
- **4.2, `qa-acessibilidade`:** só arquivos de `tests/painel/` e a pasta das folhas. Mudaram também, no mesmo período, documentos e o `dev-frontend.md`, pelo líder técnico. As mesmas leituras, todas iguais; nenhum
  contêiner. A conferência do ambiente saiu com 1, pelo `CLAUDE.md` e pelo `dev-frontend.md`; registrada a decisão no `ambiente-decidido.txt`, saiu com 0.
- **4.2, `guardiao-visual`:** nenhum arquivo. **Terceiras passagens do `revisor` e do `guardiao-appsec`, juntas:** nenhum arquivo mudou; 96 linhas no `git status` antes e depois, e as mesmas leituras, todas iguais; ambiente com 0. A busca de um valor inteiro de chave (o começo do nome e mais 12 letras ou números) em todo o histórico saiu vazia. **Correções do guardião, `dev-dados`, duas passagens:** só `conferir-pdf.ts`, o teste dele, o D4 e este relatório; leituras iguais. **Prova do líder técnico:** os 8 PDFs que já vinham em programas instalados nesta máquina (macOS, Word e um sem programa declarado), todos aceitos pela conferência final. **Correções da 5.2 (`dev-frontend`, `qa-acessibilidade`):** `src/features/edital/`, um comentário em `armazenamento.ts`, `tests/banco/edital-do-painel.test.ts`, `tests/painel/a-edital.painel.ts`, a
  spec, o design e este relatório; leituras iguais em cada passagem. **Acertos depois da 4.2, `dev-frontend`:** só `src/features/edital/`, `telas-do-edital.test.tsx`, o `design.md` (D9 e D10) e este relatório. As mesmas leituras, todas iguais;
  ambiente com 0; nenhum contêiner.

## Q5, literal (31/12/2026 15:05)

**Q5. Como rodar a suíte do painel na conferência final (6.1)?**

- (a) Em duas partes, `juntos` e `em-serie`, como o CI roda, com a soma dos casos conferida com a lista inteira · custo: a suíte inteira deixa de ser provada num comando só.
- (b) Inteira, com o teto maior · custo: afrouxa um limite de teste, que a barreira `partes-do-painel` cobra, e pede decisão do Gabriel.
- Recomendo (a), porque nenhum caso sai, nenhum limite muda, e é o mesmo que o CI faz.

**A resposta do gestor, literal (31/12/2026 15:10):**

> Change: edital-como-arquivo · Etapa: Q5 decidida · Data: 2026-12-31 15:10
>
> (O Portão 1 das 13:32, com os cinco ajustes, continua valendo. Cópia em `historico/`.)
>
> # Q5: (a)
>
> Duas partes, como o CI roda. Nenhum caso sai e nenhum limite muda. Na 6.1:
>
> 1. A soma das duas partes é conferida, **caso por caso e pelo nome**, com a lista da suíte inteira: nenhum falta, nenhum aparece nas duas. O número sozinho não basta.
> 2. As duas partes rodam no mesmo código, uma depois da outra, cada uma com o banco refeito, e a entrega traz o código e o tempo das duas.
> 3. O README e onde mais mandar rodar a suíte inteira num comando só passam a dizer as duas partes, com o motivo em uma linha. Se o `tasks.md` da 6.1 citar o comando antigo, mude ali também.
> 4. A rodada com código 1 fica escrita no `relatorio.md` como foi: os 383 casos passaram, e o encerramento passou de 600 s.
>
> # O resto
>
> - **Nota 1:** bom achado, e a ordem nova está certa.
> - **A ordem dos casos nas notícias:** troque também, na 4.1, com o caso sem JavaScript primeiro, se for só a ordem. Veja um vermelho, com o aviso ao site retirado desse envio. Se pedir mais que isso, não mude: escreva no PLANO.
> - **Notas 2 e 3 escritas por você:** aceito, são comentários.
> - **A página pública aberta por engano:** foi só leitura, está registrado, e basta. Confira só que nenhum outro script de imagens ou de teste tem o endereço de produção como padrão.
>
> Siga.

**O que foi feito:** a 4.1 e a 6.1 do `tasks.md` e o README. A rodada com código 1 está na seção do `qa-acessibilidade`, "1.3, a base". Nenhum script de imagens ou de teste do
repositório tem o endereço de produção como padrão: ele só aparece como valor esperado, ou em página respondida pelo próprio teste. O script de imagens de fora do repositório só o cita para conferir o desvio, sem segui-lo.

## Menos testes por change, a ordem do Gabriel, literal (31/12/2026)

> Esse teste do caminho inteiro tá demorado muito, muito tempo. Eu não acho necessario assim, se for pra ser feito, só precisa fazer 1x na entrega da r3 por exemplo. Não precisa fazer a cada change. Quero isso a partir de agora. Vamos otimizar o que da pra otimizar, esse tempo de execução tá complicado

O gestor a detalhou às 18:32: vale para as rodadas na máquina, e o CI do PR não muda. A versão dele substitui a Q5 das 15:10 no que for contrário. A tabela está no `docs/EQUIPE-DE-AGENTES.md` §2.

**Nesta change:** a suíte do painel já tinha rodado inteira, em duas partes, na 4.1, antes da ordem: 354 + 5 e 49, código 0. Daqui em diante não roda mais. Mudaram a 4.2 e a 6.1 do `tasks.md`, o `CLAUDE.md`,
o `EQUIPE-DE-AGENTES.md`, o `PLANO` e o `dev-frontend.md`.

**Sobre o CI e o tamanho do PR, o Gabriel, literal (31/12/2026 18:29):**

> O do github mantém, mas quero mais entregas por PR.

O CI do PR fica como está. Às 18:36, o gestor aplicou a palavra dele: o limite de três changes acaba, e o quarto grupo leva seis. Depois desta vêm `encurtar-os-testes`, `estado-das-inscricoes` e
`aviso-semanal-de-dependencias`, que fecha o grupo com o PR único. Mudaram a proposta, o `tasks.md`, o `PLANO`, o `CLAUDE.md` e o `EQUIPE-DE-AGENTES.md`.

## A conferência das folhas pelo gestor, literal (31/12/2026 19:07)

> Vi as 17. **Pode ir à 5.2.** Isto é a minha conferência, e não o aval do Gabriel (RP-14), que vem no fim do grupo.
>
> 1. **"e-mail" quebrando no hífen:** corrija, como você propôs.
> 2. **"Confira os campos destacados antes de enviar.":** sim, só nesta tela.
> 3. **A linha embaixo do botão, na amostra em 1280:** fica. O quadro é estreito, e a folha já diz.
> 4. **Sem JavaScript, depois de um erro:** fica. A frase diz o que fazer, e o caso é raro.
>
> Depois da 1 e da 2, refaça só as folhas que elas mudam. Se o `guardiao-visual` trouxer diferença que mude o que se vê nas telas, corrija e me diga qual na entrega; se pedir escolha, vem como Qn.

## Fechamento, 6.1 (31/12/2026)

| Comando, de um `npm ci` limpo | Código | Contador | Base |
| --- | --- | --- | --- |
| `npm audit` | 0 | 0 vulnerabilidades | 0 |
| `npm run verificar` | 0 | 49 s | 0 |
| `npm test` | 0 | 6.831 em 166 arquivos | 6.376 em 155 |
| `npm run build` | 0 | 15 s | 0 |
| `npm run test:banco:local` | 0 | 506 fatos do catálogo | 0 |
| `openspec validate --all --strict` | 0 | 24 de 24 | 0 |
| `npm run banco:migrar -- --projeto teste` | 0 | só a `0026` | |
| `npm run banco:rls`, no projeto de teste | 0 | 506 fatos, iguais aos da lista | 0 |
| Painel, os 5 arquivos tocados que rodam juntos | ver abaixo | 104 de 104, 334 s | |
| Painel, os 6 tocados que rodam sozinhos e o `tempos-e-contagem` | ver abaixo | 30 de 30, 179 s | |
| Site, `painel-desligado.spec.ts` | 0 | 11 de 11, 98 s | |

- **O código das duas linhas do painel foi 1, com todos os casos verdes:** "a prova da contagem não foi apagada ou contada". É o roteiro de fora do projeto que roda só alguns arquivos: ele trava o processo por mais de 100 s,
  como a 4.2 já tinha visto. O comando do projeto não faz isso. Contas no fim: 0.
- **Uma falha do meu roteiro, entendida:** na primeira vez, os que rodam sozinhos usaram a mesma cópia do site que os outros, e três casos caíram. Dois eram do edital no WebKit: a página do site ainda guardava o edital do teste
  anterior, que o teste apaga direto no banco, sem avisar o site. Repeti dos dois jeitos: em cópia nova, 30 de 30; na cópia usada, a mesma falha. O terceiro caso pede o `tempos-e-contagem` antes dele, que eu não tinha incluído.
- **O limite que isso mostra:** a suíte do painel num comando só, sem `--parte`, deve cair nesses dois casos, porque usa os mesmos servidores do começo ao fim (não rodei). Por parte, como no CI e na `aceite-da-r3`, não: cada parte
  compila a própria cópia. Vai à `encurtar-os-testes`.
- **Não rodou, pela regra nova:** a suíte inteira, o desempenho e os prints do site.

### O que mais demora nos testes, dos relatórios que já existem

Segundos de teste somados, e não de relógio: vários correm ao mesmo tempo.

| Arquivo | Tempo | O que se ganharia | O que se perde |
| --- | --- | --- | --- |
| 1. `noticias-estados.spec.ts` (site) | 340 a 400 s, em série | Um banco falso por teste, para correrem juntos | Nada na prova; mais peças de teste |
| 2. `navegadores.painel.ts` | 319 s, 26 casos | Pôr os dados direto no banco | Nada, se a tela medida for a mesma |
| 3. `a-servico-fora.painel.ts` | 156 s | Provar parte das falhas sem navegador | A falha vista na tela, no que sair |
| 4. `telas-dos-eventos.painel.ts` | 138 s | Dados direto no banco | Nada, pela mesma condição |
| 5. `telas-das-noticias.painel.ts` | 130 s | O mesmo | O mesmo |
| 6. `dois-enderecos.painel.ts` | 117 s | Uma entrada só para vários casos | Um caso passa a depender do outro |
| 7. `telas-da-foto.painel.ts` | 115 s | Foto já guardada, sem enviar de novo | O envio continua provado no arquivo dele |
| 8. `a-edital.painel.ts` | 113 s, mais uns 27 | Edital já guardado, sem enviar de novo | O mesmo |
| 9. `eventos-com-o-servico-fora.painel.ts` | 113 s | Provar parte sem navegador | A falha vista na tela, no que sair |
| 10. `telas-da-recuperacao.painel.ts` | 109 s | Dados direto no banco | Nada, pela mesma condição |

Fora da lista: `portas-da-foto.painel.ts` tem um caso que espera 60 s parado, e um relógio simulado o tiraria, com a perda de não medir o relógio de verdade. Não refazer o banco entre as partes também pouparia tempo (não medi quanto), e os testes
de uma parte passariam a ver o que a outra deixou. No CI da `main`, a instalação dos navegadores levou 1.148 s uma vez: é da internet, e não dos testes.
