# Relatório — painel-de-noticias

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e 5 deltas em `specs/` (`painel-de-noticias`, `escrita-de-conteudo`, `publicacao-do-site`,
  `entrada-no-painel` e `fundacao-e-ci`) · 15 requisitos (11 novos, 4 modificados) · 15 tarefas
- **Questões em aberto:** Q1 a divisão em três · Q2 a imagem (Gabriel) · Q3 o `corpo` · Q4 o Zod · Q5 o pedido sem `Origin` · Q6 o endereço da
  lista · Q7 as dez diferenças do protótipo (Gabriel) · Q8 a autoria no `DADOS-PESSOAIS.md`. Recomendação: (a) em todas
- **Diferente do pedido do líder técnico, a conferir:**
  - Q2 (b): o cartão público **não tem** quadro no lugar da foto. O código o tirou até a R3 (`CartaoDaNoticia.tsx`), e a proposta diz isso;
  - Q7, linha 10, acrescentada: o aviso flutuante do protótipo vira um aviso parado, porque ele cobre um campo e não funciona sem JavaScript;
  - Q8, acrescentada: a constitution (princípio 6) pede finalidade, base legal e prazo, e a autoria que o banco guarda desde a `0018` não os tem;
  - a tela da notícia publicada já avisa que a mudança aparece "em alguns minutos", porque esta change deixa editá-la.
- **Contradições com documentos, com destino na 5.1:** o `PADROES-DE-CODIGO.md` §4 manda usar o Zod, e o código não o usa (Q4); o
  `DADOS-PESSOAIS.md` §1.2 diz que a fonte se troca "na hora", e o site leva até 5 minutos
- **Incompleto:** a validação do OpenSpec não foi rodada, porque este agente não roda comando. O contraste do design é conta, e não medida; o que
  acontece com "Sair" enviado a outra tela foi lido no `SEGURANCA.md`, e não medido (tarefa 4.1)

## dev-frontend

**3.2, a moldura e o início** (29/12/2026)

- **Arquivos:** `src/app/(painel)/TelaDoPainel.tsx` junta moldura, destinos e "Sair"; em `src/componentes/layout/`, `MolduraDoPainel` e
  `GavetaDoPainel`, a única parte no navegador; `layout.tsx` e o início; `QuadroDoPainel`, `AvisoDaChegada`, `AvisoDaEntrada` e `FormularioDeSair`
- **RP-12:** 8 de 8 vermelhos, com os cinco da tarefa

**3.3, a lista**

- **Arquivos:** `painel/noticias/page.tsx`; em `features/noticias/componentes/`, `ListaDoPainel`, `TabelaDeNoticias` e `AcaoDaNoticia`; `Dica` e `Aviso`
  em `ui/`, o lápis em `Icone.tsx`; `AvisarUmaVez` em `padroes/`
- **O ícone:** nome "Editar: <título>" ou "Abrir: <título>", dica no mouse e no foco, alvo de 44 × 44 px, desenho no centro (desvio 0 em 390 e 1280)
- **RP-12:** 8 de 8 vermelhos

**3.4, o formulário**

- **Arquivos:** `painel/noticias/nova` e `[id]`; `FormularioDaNoticia`, `CamposDaNoticia`, `CartaoDeSalvar`, `NoticiaArquivada`, `NoticiaForaDoAr`;
  `Selecao` e `MolduraDoCampo` em `ui/`, e `Campo` com data e link. Os textos ficam em `conteudo.ts`, e um teste os compara com a tabela do D8
- **RP-12:** 10 de 10 vermelhos. Os 26 das três tarefas foram desfeitos, e os arquivos, conferidos por md5

**As três, juntas**

- **Tokens novos:** 12, no bloco `painel-de-noticias` do `tokens.css`, com a origem de cada um; nenhuma linha antiga removida. Nenhum componente acima
  de 150 linhas
- **Comandos:** `npm test -- --maxWorkers=6` 0, 4785 de 4785 · `npm run verificar` 0 · `npm run build` 0 · `npm run test:painel:local` 0, 114 de 114, na
  terceira execução (abaixo) · `npx playwright test` **vermelho**: 917 passaram, 28 pulados, **1 falhou**, 50 não rodaram. Rodados depois, à parte, os 50
  passaram
- **A falha que fica:** `tests/e2e/painel-desligado.spec.ts:222` fixa as ações do build, e `criarNoticia` e `salvarNoticia` são novas. Não mexi: ele pede
  que alguém confira antes os campos que as fariam agir, e o D9 dá essa contagem ao `qa-acessibilidade` (4.1). Sem esses campos, o "com efeito 0" dele
  não prova nada sobre as duas
- **`test:painel:local`, as três execuções:** a 1ª, 2 falhas por causa da moldura, consertadas nos testes; a 2ª, 1 falha, em
  `entrar-e-sair.painel.ts:43`; a 3ª, verde. **A da 2ª não foi consertada:** o clique em "Sair" chega antes de o JavaScript assumir o formulário, e sem
  internet o navegador mostra a página de erro dele. Repetido à parte: 1 em 48, depois 0 em 200 e 0 em 80 com o processador 6 vezes mais lento; na versão
  de antes, 0 em 200 e 0 em 80. Não sei dizer se a moldura pesa nisso. Pode voltar no CI
- **`tests/painel/`, 12 arquivos, por causa da moldura:** o e-mail se procura dentro do `<main>`; `abrirMenu` no celular; os links do caminho inteiro
  passam de 15 a 21; o teste do teclado passa pelos três links do menu; `/noticias` é destino aceito
- **Páginas de antes:** 54 prints em 390, 768 e 1280, comparados byte a byte com a base: entrada, recuperação, 404 e públicas iguais. Só a vitrine mudou
- **Navegador, com banco local (Chromium):** 77 telas em 10 larguras, 0 violações do axe, 0 rolagem, 0 alvo abaixo de 44 px. Sem JavaScript, o menu, criar,
  o erro e o conflito funcionam. "Sair" a partir de `/noticias/nova` funcionou com e sem JavaScript: o risco do D7 não apareceu no `next start`
- **Diferente do protótipo, além da Q7:** "Painel" no menu em `accent-300` e "Sem link" em `accent-700`, por
  contraste; a última coluna não tem título
- **Textos fora da tabela do D8, a conferir:** "1 item nesta seção", o singular, que é meu; "LIACUP", "Painel" e "https://…", vistos no protótipo
- **Melhorias de UI ou UX propostas (aplicadas depois, abaixo):** "Voltar à lista" na arquivada, porque no celular só há o menu · dizer na tela quais campos são obrigatórios,
  porque hoje só se sabe errando · "Escolha" na opção vazia, porque em branco parece defeito · título próprio na arquivada, que hoje diz "Editar" · mais
  espaço entre a dica e o contorno do foco, porque com o teclado os dois se encostam
- **Incompleto:** as telas de notícias não foram medidas no WebKit nem entraram nas suítes de navegador (4.1 e 4.2). A dica não aparece no toque: no
  celular, a ação é só o desenho, e o nome fica para o leitor de tela

**Correções depois da comparação com o protótipo** (29/12/2026)

- **Igualado:** "Fonte" antes de "Data", também na arquivada · logo e "X" do menu para dentro em 390 (8,8 px, o degrau dos 10) · "Voltar ao site" e
  "Sair" com 197 px em 1280 (194 no protótipo; 214 antes) · 35 px entre os cartões até 1024 px (34) · linha embaixo da última notícia
- **O "·" do título:** a Caprasimo não tem esse sinal. No protótipo, quem o desenha é a fonte do aparelho; aqui, o Next punha antes dela uma Arial a
  115%. Só esse sinal ganhou a letra do protótipo, com o token novo `--font-ponto-do-titulo-do-painel`. Medido: Segoe UI, como lá
- **Aplicadas como proposta, à espera do aval:** "Escolha" · "(opcional)" · "Notícia arquivada" · "Voltar à lista" · a dica a 8,8 px do contorno. O lugar
  dela foi de 57,2 a 66 px, e sobram 4. Contei o vão do contorno, como pedido, e não do ícone, como nos números do guardião
- **RP-12:** 11 de 11 vermelhos, desfeitos, com `src/` igual por md5
- **Comandos:** `npm test -- --maxWorkers=6` 0, 4787 de 4787 · `npm run verificar` 0 · `npm run build` 0. As suítes de navegador não foram rodadas
- **Navegador (Chromium, banco local):** nova, arquivada e lista em 12 larguras, 36 telas: 0 violações do axe, 0 rolagem, 0 alvo abaixo de 44 px. As
  telas da entrada, a 404 e as públicas: 51 prints de 51 iguais aos de antes
- **Quebra um teste do `qa-acessibilidade`:** `campo()`, em `tests/painel/apoio-das-noticias.ts:26`, procura o rótulo exato, e "Fonte" e o link agora
  terminam em "(opcional)" (`TEXTOS_DO_FORMULARIO.opcional`)
- **Incompleto:** na aba do navegador, a arquivada continua "Editar Notícias", porque o título da aba é decidido antes de ler a notícia

**Correções depois do `revisor`** (29/12/2026)

- **O digitado que se perdia (defeito 1):** a página desenha sempre o `FormularioDaNoticia`, no mesmo lugar e com a mesma `key`, e manda em `noLugar` o que
  mostrar sem envio (fora do ar ou arquivada). Só ele sabe se houve envio. O cartão não afirma situação que não se leu. As ações não mudaram
- **Prova:** `edicao-depois-do-envio.test.tsx`, 9 casos, com o React do servidor recebendo a resposta da ação, como sem JavaScript. Contra o código
  antigo, 4 vermelhos: banco fora e arquivada antes, sem e com JavaScript. No Chromium, com o banco local, os dois casos em dois envios seguidos, sem e
  com JavaScript: o digitado, o aviso e a versão aberta ficam, e com o banco de volta salva
- **Itens 2 a 7:** o caso da publicada abre também o rascunho · toda página com a moldura tem de estar no menu ou embaixo de um item · o comentário dos
  textos diz o que o teste não vê, e os três textos estão na lista do D8 dele · `MenuDoPainel.tsx` separado, a moldura com 6 props, e `IconeDeMenu.tsx`
  também no menu do site · token novo `--font-weight-da-tabela` · `contagemDaLista` em `regras.ts`, com teste · o cabeçalho do `conteudo.ts`
- **RP-12:** 9 de 9 vermelhos, desfeitos, com `src/` igual por md5
- **Comandos:** `npm test -- --maxWorkers=6` 0, 4797 de 4797 · `npm run verificar` 0 · `npm run build` 0. As suítes de navegador não foram rodadas
- **Pixels:** 51 de 51 prints da entrada, da 404 e das públicas iguais aos de antes; lista, nova, arquivada e menu, em 390 e 1280, só mudam no e-mail
  sorteado da conta
- **Fica:** sem JavaScript, se outra pessoa arquivou antes do envio, o título da tela é "Notícia arquivada" em cima do formulário com o conflito: ele é da
  página, que não sabe do envio. E a notícia que deixou de existir ainda leva à página não encontrada; o painel não tem como apagar uma

**Acabamentos da segunda revisão** (29/12/2026), sem mudar tela nem comportamento

- **Feito:** padrão declarado nas props opcionais dos cinco arquivos · o "100" da frase da lista comparado com `TETO_DA_LISTA_DO_PAINEL`, visto vermelho
  com o teto em 50 · o comentário de `dados.ts` · os casos de data, link e obrigatório em `describe('Campo')` · o esperado direto na `Selecao`
- **Comandos:** `npm test -- --maxWorkers=6` 0, 4802 de 4802 · `npm run verificar` 0. Compilação, navegador e pixels não medidos de novo

## dev-dados

**1.1, as portas do banco de teste** (29/12/2026)

- **Feito:** 54320, 54321, 54322 e 54324 viraram 24320, 24321, 24322 e 24324 nos seis arquivos do D1; só o número mudou. Barreira nova:
  `tests/barreiras/portas-do-banco-local.test.mjs`, 12 casos. Nenhuma migração, tabela ou política
- **RP-12:** com o `config.toml` ainda antigo, a barreira saiu com código 1 e nomeou as quatro portas. Cada uma delas ficou também como caso plantado
- **Comandos, todos com código 0:** `npm test` 4548 de 4548 (4536 + 12), "portas lidas: 4" · `npm run test:banco:local` 684 de 684, 958 células (280 de
  permissão, 678 de recusa), verificador de acesso com 469 fatos, 0 sobram, 0 faltam · `npm run test:painel:local` 114 de 114 · `npm run verificar`
- **`git grep` das portas antigas:** só a barreira nova, 8 linhas, todas de casos plantados
- **Limite:** a barreira só vê porta escrita. Serviço ligado sem a porta no arquivo usa o padrão da ferramenta, e ela não acusa
- **Não rodado:** `banco:tipos:check`, porque o esquema não mudou. O efeito no CI só se vê no PR

**2.2, criar e salvar** (29/12/2026)

- **Feito:** `contrato-de-escrita.ts` diz todos os campos recusados e confere a criação; `ciclo-de-vida.ts` ganhou `criar`; `regras.ts`, a regra do
  formulário e o dia de Brasília; `acoes.ts`, `criarNoticia` e `salvarNoticia`; as frases de erro do D8 em `conteudo.ts`; o estado em `tipos.ts`.
  `src/lib/validacao/exemplo.ts` apagado, e a busca da tarefa saiu vazia
- **RP-12:** 27 defeitos plantados nos testes de unidade, um por vez, 27 vermelhos: os da lista da tarefa e, além deles, a guarda fora de cada ação, os
  espaços, a quebra de linha dobrada e o identificador malformado ao salvar. No banco local, 2 de 2: a notícia que nasce publicada e a versão ignorada

**2.3, a leitura do painel**

- **Feito:** `banco-da-sessao.ts`, o cliente do banco com o token da pessoa, que não renova nem grava cookie; em `dados.ts`, a lista e uma notícia
- **RP-12:** 7 de 7 vermelhos na unidade. No banco local, 5 de 5: a chave secreta no lugar da sessão, o total com mais de 100, a falha como lista vazia,
  só as publicadas e a ordem
- **Prova nova:** `tests/banco/noticias-do-painel.test.ts`, 16 casos, 19 células: 6 de permissão e **13 de recusa**

**2.4, a origem do pedido**

- **Feito:** `origem-do-pedido.ts`, chamada nas duas ações logo depois da guarda. Origem sem endereço dentro, como `file://`, conta como falta, porque o
  Next a deixa passar. Entrar, sair e a recuperação sem mudança; barreira da AS-11 verde, com 7 exceções
- **RP-12:** 5 de 5 vermelhos: a conferência fora de cada ação, depois da escrita em cada uma, e a origem sem endereço

**3.1, os endereços**

- **Feito:** quatro endereços novos em `enderecosDoPainel`, e a edição em `enderecoDaNoticia(lado, id)`; `identificador.ts`. `src/proxy.ts` sem mudança
- **RP-12:** 3 de 3 vermelhos

**Q12 (a), o interruptor em tudo abaixo de `/painel`** (29/12/2026, depois do "`src/proxy.ts` sem mudança" acima)

- **Feito:** segundo endereço no `matcher` do `src/proxy.ts`; a mesma exceção em `ENDERECOS_FORA_DO_INTERRUPTOR`, no `next.config.ts`; comentários dos dois e
  do `politica-de-conteudo.ts`. Teste novo: `src/alcance-do-interruptor.test.ts`, 4 casos, 113 endereços
- **RP-12:** contra o código de antes, vermelhos os 2 casos do painel. Os outros 2 já passavam, porque guardam o que não muda: vistos vermelhos com defeito
  plantado. Ao todo, 7 estados errados, 7 vermelhos
- **Medido com `next start`, antes e depois:** 33 caminhos, 462 respostas de cada vez. `/painel/noticias/x.png` responde como `/painel/noticias/x`, com e sem
  `RSC: 1`, com o painel desligado, ligado, o site não publicado e como prévia. Uma política só em cada resposta, fora os 308 e os 500 do Next, sem nenhuma
- **Muda também:** `/PAINEL/x.png`, que não é tela, passa pelo interruptor: o `headers()` do Next não distingue maiúsculas, e sem isso ficaria sem política
- **Não muda:** `/noticias/x.png` em `painel.liacup.com.br` continua fora do interruptor: 404, sem os cabeçalhos do painel, e sem chegar à edição
- **Comandos:** `npm test -- --maxWorkers=6` 0, 4801 de 4801 · `npm run verificar` 0 · `npm run build` 0, com o endereço do banco falso
- **Não medido:** na Vercel, que compara os endereços com código próprio; só na prévia. Os testes de navegador não foram rodados

**As quatro, juntas**

- **Migrações:** nenhuma · **tabelas:** nenhuma mudou; usada `noticias`, com a permissão da `0018`
- **Acesso por linha:** `npm run test:banco:local` 0 · 700 de 700 (684 + 16) · 977 células: 286 de permissão e 691 de recusa · verificador com 469 fatos,
  0 sobram, 0 faltam
- **Outros comandos:** `npm run verificar` 0 · `npm run build` 0 · `npm test -- --maxWorkers=6` 0, 4700 de 4700
- **`npm test` sem essa opção:** 1 execução verde, 4700 de 4700, em 49 s, e depois 3 vermelhas, em 96 s, com 2, 1 e 5 casos. Todos passaram do limite de
  5 segundos, em barreiras antigas que abrem processos (`chave-de-producao`, `acoes-presas` e `git-de-escrita`). Outros programas ocupavam a máquina, com
  2 GB de memória livres. Nenhum teste nem limite foi mudado. Convém repetir com a máquina livre. Entre a verde e as vermelhas, só mudaram o apoio
  `tests/banco-da-sessao-falso.ts` e este relatório
- **Tipos:** `banco:tipos:check` código 1, "acesso recusado ou ausente", 0 linhas comparadas. **Não verificado**: nesta máquina o token só alcança o
  projeto de teste. O esquema não mudou
- **Achado no caminho:** a suíte do banco roda sem isolamento, e a primeira versão do teste novo derrubou 14 casos do `leitura-publica.test.ts` quando rodou
  antes dele. O teste novo passou a carregar módulos próprios. Conferido em 6 ordens sorteadas: em 5, tudo verde; na outra, só o `zz-relatorio` falhou,
  porque o sorteio o tirou do fim
- **Achado no caminho:** o `verificar` recusou o nome da chave de serviço no apoio de teste (RP-09). O nome saiu; a regra não mudou
- **A decidir:** ao criar, toda falta de resposta usa a frase "Não recebemos a confirmação", mesmo com o banco claramente fora. O cenário "O banco não
  responde" da spec pede "Não foi possível salvar agora"
- **Limite:** `alterarComVersao` ainda devolve só o primeiro campo recusado, porque os testes existentes conferem essa forma. A tela recebe todos, pela
  regra do formulário
- **Incompleto:** o `src/lib/supabase/README.md` não cita `banco-da-sessao.ts` nem `criar` (5.1). As ações não foram exercidas num navegador (4.1)

## guardiao-visual

**4.2, a fidelidade** (29/12/2026, segunda passagem, depois das correções do `dev-frontend`). **Veredito: as telas seguem o protótipo, e nenhuma
diferença está sem explicação. Falta o aval do Gabriel às cinco melhorias e a duas diferenças pequenas.**

- **Comparado:** lista, formulário e formulário com erro × 390 e 1280, e o menu × 390 · lado a lado em `prints/lado-a-lado-*.png` (7), com as mesmas
  cinco notícias do protótipo nos dois lados da lista
- **Para o Gabriel escolher:** `prints/melhorias-propostas.png`, as cinco melhorias, com o antes e o agora de cada uma
- **Prints de depois:** 23, em `prints/depois/`, todos refeitos: 19 das dez telas pedidas e 4 do ícone de perto, com o mouse e com o teclado
- **Como:** cópia do site compilada em `out/`, contra o banco local; Chromium 161.0.8219.4 em português, 390 × 844 e 1280 × 800, escala 1, movimento
  reduzido. O ícone de perto está em escala 3, para dar para ver. Rolagem lateral 0 nas 21 telas inteiras medidas

**As cinco que estavam sem explicação: sumiram**

| Onde | Protótipo | Antes | Agora |
| --- | --- | --- | --- |
| Ordem dos campos | Autor, Data | Data, Fonte | Fonte, Data; na arquivada também |
| Menu em 390: logo e "X" | começa em 28 px; termina em 272 | 18 e 282 | 26,4 e 273,6 |
| Menu em 1280: "Voltar ao site" e "Sair" | 194 px | 214 | 197,2 |
| Vão entre os cartões, 390 | 34 px | 22 | 35,2 |
| Linha embaixo da última notícia, 1280 | tem | não tinha | tem, 1 px |
| Ponto de "Novo item · Notícias", 1280 | 9 px abaixo do alto do "N", 3 px de altura | 6 e 4 | 9 e 3 |

A sobra de 1 a 3 px é a regra do degrau, do `tokens.css`. O ponto usa a letra do aparelho, como no protótipo, e pode variar de um para outro.

**As diferenças que sobram, fora as 11 da Q7:** 10

| Onde | O que mudou | Caso |
| --- | --- | --- |
| Categoria, formulário novo | "Escolha"; no protótipo, "Notícias da liga" já escolhida. Motivo: ninguém salva a categoria errada sem ver | **Pede aval** (melhoria 1) |
| "Fonte" e "Link" | "(opcional)" no nome. Motivo: hoje só se sabe o que é obrigatório errando | **Pede aval** (melhoria 2) |
| Resumo e seta da categoria | Resumo com cantos menores e 90 px de altura (100 em 1280 e 113 em 390), do `Campo` que o site já tinha; seta redesenhada | **Pede aval** |
| Conta, no menu | Uma letra no círculo, e não duas, porque só se conhece o e-mail | **Pede aval** |
| Conta, no menu | Sai "Sessão de demonstração" | Correção obrigatória (§6) |
| Botão cheio, item atual, "PAINEL", "Sem link", ajuda dos campos | Tons mais contrastados; o item atual também sublinhado | Adaptação (§3) |
| Borda dos campos, de "Cancelar" e do botão do menu | Mais escura | Adaptação (ADR-0003, adendo) |
| Botões, campos e menu em 1280 | 44 px de altura, contra 36; campos com letra de 16 px | Adaptação (§3) |
| Erro do campo | Roxo, com "!", borda roxa e o foco no primeiro campo errado; no protótipo, só o texto, em vermelho. Rótulo de 12 px em 390 (13) | Igual à tela de entrada, já aprovada |
| Vãos e margens | 1 a 3 px | Regra do degrau |

- **As outras três melhorias, que também pedem aval**, não têm par no protótipo: "Notícia arquivada" no título (3), "Voltar à lista" (4) e a dica
  afastada (5). Sou a favor das cinco
- **Consequência da Q7, sem contar à parte:** "Notícias da liga" quebra em duas linhas em 1280, pela coluna "Situação"; no celular, o ícone fica na
  linha da situação; o fim do menu encosta embaixo da janela, porque há dois itens
- **A dica:** bem afastada e dentro do lugar reservado, em 390 e 1280. São 8,8 px até o contorno do foco (era 0,4) e 12,8 até o alvo. O lugar tem 66 px,
  a dica ocupa 62, e sobram 4. Em 1280, fica a 14,1 px da etiqueta da situação; em 390, a 49,7
- **A corrigir no texto:** o D7 diz "o vermelho do erro é o da entrada". O da entrada é roxo, `#683f74`, e a tela está igual a ele

**0 pixels diferentes de antes, medido de novo depois das correções**

| Grupo | Prints | Contra | Resultado |
| --- | --- | --- | --- |
| Páginas públicas, com a data em 26/12/2026 | 30 | `publicos-sha256.txt` da `painel-em-subdominio` | 30 sha256 iguais |
| Entrada com aviso, senha nova, "sem acesso" (mouse e teclado) e não encontrada | 10 | `prints/depois/` da `painel-em-subdominio` | 0 pixels |
| "Recuperar a senha" sem internet | 2 | `prints/depois/` da `enderecos-do-painel` | 0 pixels |

Só na primeira passagem, antes das correções: outros 8, da entrada e da recuperação, contra os prints de antes do `dev-frontend`, com 0 pixels. O início
com o aviso da troca (`painel-aviso`) ficou fora, porque ganhou a moldura nesta change.

- **Conferência:** abertos os 23 prints, os 7 lado a lado e o das melhorias: sem credencial, código, sessão nem nome de pessoa. A conta é
  `diretoria@example.com`, criada só no banco local
- **Limpeza:** cópia do site, conta e banco local apagados; portas livres. Um tropeço meu, na primeira passagem: a primeira subida do banco ficou presa,
  e encerrei o processo que eu tinha aberto antes de seguir com outra
- **Não comparado:** a tela "excluir" do protótipo, que não existe aqui (Q7, 2). Início, conflito, arquivada, lista vazia, lista com o aviso de salva e
  edição não têm par no gabarito. **Não medido:** WebKit, outras larguras, a prévia em `/painel/...` e a tela de falha do banco
- **Falta:** o aval do Gabriel. A caixa da 4.2 continua aberta, porque a parte do `qa-acessibilidade` não é minha

## qa-acessibilidade

### 2.1 · a base dos números (medida pelo `dev-dados`, na 1.1, e pelo líder técnico)

Em 29/12/2026, com a 1.1 feita e nenhum arquivo de `src/` mudado. Desvio: a tarefa era do `qa-acessibilidade`; rodar as mesmas suítes outra vez não
traria número novo.

| Comando | Código | Contadores | Diferença da referência |
| --- | --- | --- | --- |
| `npm test` | 0 | 4548 | mais 12, a barreira das portas |
| `npx playwright test` | 0 | 968 passados, 28 pulados, 0 falhos, 0 repetidos | nenhuma |
| `npm run test:painel:local` | 0 | 114 | nenhuma |
| `npm run test:banco:local` | 0 | 684 | nenhuma |
| `npx --no-install openspec validate --all --strict` | 0 | 21 passaram, 0 falharam | nenhuma |

As listas de nomes estão fora do repositório: `nomes-unidade-base.txt` (4548 linhas) e `base-pw.json`, em
`C:\Users\gabri\AppData\Local\Temp\claude\s\634804736481\scratchpad\`.

### 4.1 e 4.2 · os testes e as medidas (29/12/2026)

| Comando | Código | Contadores | Base |
| --- | --- | --- | --- |
| `npm run test:painel:local` | 0 | 161 passados | 114 |
| `npm run test:painel` | 0 | 156 passados, 5 pulados · contas 0 antes, 223 criadas, 0 depois | 111 e 3 |
| `npx playwright test` | 0 | 969 passados, 28 pulados | 968 |
| `npm test -- --maxWorkers=6` | 0 | 4801 | 4548 |
| `npm run verificar` | 0 | | |

Nenhum caso da base sumiu; um de unidade mudou de nome (`paginas-do-painel.test.tsx`, "mostra de quem é a conta e, **no menu**, o botão de sair").
`git diff 7626cee --stat -- tests/e2e/retrato-da-r1`: sem saída.

- **Caminho inteiro:** 8 vezes (Chromium e WebKit, com e sem JavaScript, painel e prévia), em dois servidores novos com a R2 ligada, 11 telas cada.
- **Pedidos diretos:** 24 recusados e 0 gravados (sem sessão, sem papel, sem `Origin`, de outra origem, `null`); 33 fora da forma e 0 gravados;
  4 acima de 1 MB (HTTP 500) e 0 gravados; 9 campos a mais em 4 gravações e 0 com efeito; 1920 chamadas pelo endereço do site e 0 com efeito.
- **Conflito:** 2 recusas seguidas por pessoa, com e sem JavaScript, 0 gravadas por cima. **Rascunho no site:** 18 páginas lidas, 0 com ele. A terceira visita, que devia
  levar a sessão da diretoria, não a levava (erro meu, corrigido): agora 6 das 18 a levam.
- **O formulário fica na tela:** com o banco fora, 3 envios com JavaScript e 3 sem, um deles com a leitura também fora; com a notícia arquivada por outra
  pessoa, 2 envios de cada. 0 textos perdidos, 0 gravados por cima. Limite conhecido: sem JavaScript, o título da tela fica "Notícia arquivada".
- **O aviso "ainda não saiu":** 17 estados, 8 com o menu aberto e 9 com ele fechado; axe 0 em 359 regras, 60 alvos, 0 abaixo de 44 px.
- **Ações repassadas na prévia, com JavaScript:** "Sair" em 2 telas (`/painel/recuperar-senha` e `/sobre`): 2 sem sessão e 2 de outra origem, ninguém
  saiu; 2 com a sessão, quem enviou saiu; a outra conta, olhada 6 vezes, continuou nas 6. `criarNoticia` em `/sobre`: sem sessão e sem `Origin`,
  0 gravadas; completa, 1.
- **Medidas das notícias:** 87 estados · axe 0 violações em 2046 regras · rolagem 0 · 820 alvos, 0 abaixo de 44 px · 282 campos, 0 abaixo de 16 px ·
  164 focos, 0 sem contorno. Nas nove janelas do Chromium e, no WebKit, em 390.

| Contraste | Cor | Superfície | 390 | 1280 |
| --- | --- | --- | --- | --- |
| Ícone de editar | `#683f74` | `#f5ead8` em 390, `#ebddc5` em 1280 | 6,91:1 | 6,15:1 |
| O mesmo, com o ponteiro | `#683f74` | `#dbcabc` | 5,17:1 | 5,17:1 |
| Dica | `#f5ead8` | `#4e3260` | 9,05:1 | 9,05:1 |
| Item atual do menu, também sublinhado | `#f5ead8` | `#82558f` | 4,84:1 | 4,84:1 |

A dica: 27 medidas, 969 textos comparados, 0 cobertos.

**Vistos vermelhos (RP-12).** O defeito foi plantado só na cópia que a suíte compila; `src/` não mudou.

| Defeito | O que ficou vermelho |
| --- | --- |
| A marca retirada | 71 casos; quase todos já ao entrar |
| A marca retirada só em `/noticias` | os 2 caminhos com JavaScript no painel com a R2 ligada; com ela desligada, nada, o que prova a razão do servidor novo |
| Conferência de `Origin` retirada | 2 casos: a notícia foi gravada |
| Versão ignorada | 4 casos: o conflito não apareceu |
| `/noticias` do site no endereço do painel | 26 casos |
| Alvo de 20 px, ícone a 3,48:1, item atual a 3,48:1 e dica fora do lugar | as medidas das telas |
| Prévia: "Sair" sem a guarda, encerrando também as sessões vistas antes | "Sair" repassado: 10 falhas; a outra conta caiu nas 6 vezes |
| Prévia: outra origem aceita no `next.config.ts`, e "Sair" que não encerra | "Sair" repassado: 4 falhas, "não foi recusada" e "não saiu", nas 2 telas |
| Prévia: `criarNoticia` sem a guarda | "criar" repassado, sem sessão: resposta diferente; o banco ainda recusou, e nada foi gravado |
| Prévia: conferência de `Origin` retirada | "criar" repassado: 1 notícia gravada |
| O formulário sai da tela quando a página relê a notícia | sem JavaScript: o banco inteiro fora e a arquivada no meio |
| O site lê com a sessão de quem visita | "mostra o que não está no ar", na visita com a sessão |
| O banco fora tratado como salvo | o banco fora ao salvar, com e sem JavaScript, e o banco que não responde a tempo |
| O serviço de contas fora tratado como sessão boa | o serviço de contas fora ao salvar |
| O que foi digitado não volta | o conflito e a arquivada, sem JavaScript, e o envio sem `Origin` |
| Os erros dos campos não voltam | campo vazio, os limites e a medida da notícia nova |
| Corpo de até 5 MB aceito | o limite de 1 MB, pelo pedido e pela tela |
| `publicado` lido do pedido | os campos a mais: a notícia saiu publicada |
| O Tab não dá a volta no menu | o menu no celular e o foco do menu aberto |
| O aviso de sair cortado | a medida com o menu aberto: "texto cortado" |
| A guarda sem conferir o lado nem o interruptor | antes da Q12: as ações pelo endereço do site, só em `/painel/noticias/x.png` |
| `criarNoticia` sem a guarda, em `/painel/noticias/x.png` | antes da Q12: a resposta mudou, no painel e na prévia; o banco recusou |
| Painel ligado, em `/painel/noticias/x.png`, no e2e | antes da Q12: 5 pedidos ao serviço de contas; parou nas 10 primeiras falhas |
| O `matcher` e o `next.config.ts` de antes da Q12 | 7 casos da suíte, e a mesma conferência do e2e num servidor desligado: "cita o painel" e "sem a extensão, 307" |
| O `matcher` de agora, com o `next.config.ts` de antes | **nenhum caso de navegador:** no `next start`, a política do interruptor substitui a outra. Quem fica vermelho é o `alcance-do-interruptor.test.ts`, em `/painel/x.png` |
| Duas telas trocadas na resposta: a inicial do site em `/recuperar-senha`, o início com a sessão em `/nova-senha` | "Sair" a uma tela que não o conhece: 4 dos 8 corpos acusados, 2 pelo site e 2 pela sessão |
| Interruptor aberto, no e2e | `painel-desligado`: no endereço do painel, 80 pedidos ao serviço de contas; como prévia, 222 efeitos, 42 de cada ação das notícias |

No endereço do site, com o interruptor aberto, aquele teste continua verde: ali quem barra é o lado do pedido, e não o interruptor.

**Valores esperados que mudaram**

| Teste | De | Para | Spec |
| --- | --- | --- | --- |
| `painel-desligado.spec.ts`, ações do build | 4 | 6, com os campos e a sessão que as fariam agir | `escrita-de-conteudo` |
| `dois-enderecos.painel.ts`, `/noticias` e o que vem abaixo, no painel | 404 pela spec, não medido | 307 para `/entrar` | `painel-de-noticias` |
| o mesmo, servidores do lado do painel | 1 | 2, com a R2 desligada e ligada | `publicacao-do-site` |
| `/painel/x.png` (Q12) | em `ENDERECOS_SEM_INTERRUPTOR`, fora do interruptor | em `DO_PAINEL_COMO_IMAGEM`, com a resposta dos outros endereços do painel | `publicacao-do-site` |

**Defeitos e achados**

1. **"Sair" enviado, com JavaScript, a uma tela que não o conhece: limite declarado (Q11 (a), gestor, 29/12/2026; `SEGURANCA.md` §3).** No endereço do painel: 8 chamadas, 0 com efeito; os 8 corpos
   lidos têm 2 ou 26 letras, sem nada do site, do menu nem o e-mail. A mesma leitura acusa a inicial do site e o início com a sessão. **Na
   prévia ele acontece:** 6 de 6 (`/painel/entrar`, `/painel/recuperar-senha`, `/painel/nova-senha`, `/`, `/sobre`, `/noticias`), e as duas sessões da
   conta caem. Pelo formulário puro, 6 de 6 deram 409. O pedido levava a sessão da própria conta. **A suíte agora fixa isso**
   em 2 telas: só alcança a conta de quem enviou, e nada muda sem sessão nem de outra origem. O teste diz o que fazer se o Next mudar.
2. **Resolvido pela Q10 (a).** Com o banco fora, ao criar, "Não recebemos a confirmação…"; ao editar, "Não foi possível salvar agora…". O
   `servico-fora.painel.ts` cobra as duas, com e sem JavaScript: 1 envio ao criar e 2 ao editar, de cada forma.
3. **"Sair" sem internet antes de o JavaScript assumir** (`entrar-e-sair.painel.ts`): o navegador envia o formulário sozinho e mostra a página de erro
   dele. A sessão continua. A pessoa pode ver isso, numa janela curta. O teste agora espera o JavaScript; com os scripts atrasados 2 s, falha sem a
   espera e passa com ela.

4. **Resolvido pela Q12 (a): `/painel/noticias/x.png` passava fora do interruptor** (A1 do guardião). Antes do conserto, medido em 432 chamadas,
   nenhuma ação tinha efeito com o painel desligado nem pelo endereço do site, mas a resposta citava o painel nos dados da página. Agora, a suíte fixa
   em `/painel/x.png`, `/painel/noticias/x.png` e `/painel/noticias/x.woff2`, abrindo a página e na troca de página:
   - **Painel desligado, nos quatro servidores (24 respostas), e ligado, no endereço do site, publicado e não (12):** igual à do endereço sem a
     extensão, e 0 citam o painel. Só o caminho que a própria pessoa pediu volta nos dados do 404, como em todo endereço.
   - **Painel ligado, no endereço dele e na prévia (16 respostas):** os cabeçalhos do painel, cada um uma vez, e uma política só.
   - **As seis ações, com e sem sessão, das duas formas (48 pares):** o mesmo resultado em `x.png` e em `/painel/noticias/<uuid>`. No endereço do
     painel, os dois são 404 e nada age; na prévia, agem as que agem na edição.
   - Fora do interruptor ficam `/x.png` e `/noticias/x.png`: 0 com efeito.
5. **Erro meu, corrigido em 30/12/2026: um teste pediu 4 links de troca à hospedagem.** Na conferência final, o `test:painel` saiu com 1: "a edição
   terminada como imagem" chamava `pedirLink` com o e-mail de contas de verdade da suíte, e a trava do `apoio.ts` acusou. Os endereços eram inventados,
   em `example.com`. O registro da prévia teve 2 respostas 400 e 2 respostas 429, que sumiram na execução depois do conserto: pelo que se vê daqui, a
   hospedagem recusou os 4. O registro do serviço de contas não foi lido. No projeto de teste, essa ação vai agora com e-mail sem conta.
   Os 5 pulados: os 3 da base e 2 novos, que põem uma notícia publicada no banco, e o projeto de teste também serve às prévias.

**Sem cobertura:** o foco da lista, do conflito, da publicada e da arquivada só em 640 × 450 (a notícia nova e o início, nas nove janelas; o menu, nas oito
em que se abre); o foco no WebKit.

## revisor

### 1ª passagem (29/12/2026 21:27) · REPROVADO

Leu o diff inteiro e os arquivos novos: 139 arquivos, 5 deltas, 15 requisitos e 63 cenários. Precisam de correção 4; ressalvas, 3; notas, 9.

| Nº | Achado | O que se fez |
| --- | --- | --- |
| 1 | Sem JavaScript, o texto da edição se perde se o banco cai inteiro ou se a notícia é arquivada no meio | `dev-frontend` conserta; `qa-acessibilidade` cobre com o `GET` também barrado |
| 2 | Um teste do formulário abre a publicada duas vezes, e nunca o rascunho | `dev-frontend` |
| 3 | O cenário de "Sair" enviado a outra tela não vale na prévia | Q11 (a): cenário limitado ao endereço do painel, e outro escrito para a prévia |
| 4 | Dois cenários pedem frases diferentes ao criar com o banco fora | Q10 (a): o cenário do banco fora ficou para a edição |
| 5 | O aviso "ainda não saiu" medido com o menu fechado | `qa-acessibilidade` |
| 6 | Testes novos não vistos vermelhos por defeito próprio | `qa-acessibilidade`, ao menos o rascunho no site e o banco fora ao salvar |
| 7 | Falta a lista de obrigações do terceiro grupo no PLANO | Feito pelo líder técnico, e a linha da change encurtada |
| 8 a 13 | Nome de spec errado em dois testes; comentários; `MolduraDoPainel` com duas responsabilidades; peso de letra à mão; função pura fora de `regras.ts` | `qa-acessibilidade` e `dev-frontend` |
| 14 a 16 | A regra do teste para ação em mais de uma tela saiu do `SEGURANCA.md`; a Q9 sem o singular "item"; texto de modelo neste arquivo | Feito pelo líder técnico |

Não conferiu: os números das suítes, que leu aqui; a fidelidade dos prints, do `guardiao-visual`.

### 2ª passagem (29/12/2026 23:32) · APROVADO COM RESSALVA

Invocação nova, sem ler a primeira nem a do guardião. Os 76 rastreados pelo diff inteiro, e os novos; 15 requisitos e 65 cenários. **Nada a corrigir
obrigatoriamente**; 3 ressalvas e 7 notas. O archive não apaga cenário nenhum, e nenhum teste ficou mais fraco.

| Nº | Achado | O que se fez |
| --- | --- | --- |
| 1 | "Sair" enviado a outra tela: o teste não lê o corpo da resposta | Feito: lê os 8 corpos, e nenhum traz nada do site nem de tela com sessão |
| 2 | Prop opcional sem padrão declarado em cinco componentes | Feito |
| 3 | A tabela dos valores esperados sem a mudança da Q12 | Feito, no design e aqui |
| 4 a 7 | O 100 da frase da lista sem teste contra o teto; um comentário; casos no `describe` errado; um esperado escrito torto | Feito |
| 8 a 10 | A ordem das obrigações no PLANO; a conta das tarefas e o escopo sem preencher; o Purpose da spec nova no archive | Feito; o Purpose, no archive |

Não conferiu: os números das suítes, os prints e o `matcher` na Vercel.

### 3ª passagem (30/12/2026 00:07, autorizada pela Q13 (a)) · APROVADO COM RESSALVA

Invocação nova, sem ler as outras nem a do guardião. O diff inteiro e todos os arquivos novos de `src/` e `tests/`; 15 requisitos e 65 cenários. **Nenhuma
correção obrigatória**; 1 ressalva e 8 notas. Pela Q13, nenhuma se corrige aqui:

| Nº | Achado | Destino |
| --- | --- | --- |
| 1 | A spec `entrada-no-painel` e a §3 dizem que "Sair", na prévia, só acontece com a sessão e a origem certas. Sem `Origin` ele também acontece: a Q5 o deixou como estava. O texto certo é "com a sessão certa e sem vir de outra origem; criar exige também a origem" | `publicar-noticias` |
| 2 | Na arquivada, a aba do navegador diz "Editar Notícias", e sem JavaScript o título fica sobre o formulário do conflito | `publicar-noticias` |
| 3 | O teste das frases soltas usa lista fixa de 8 componentes, e um novo escapa | `publicar-noticias`, logo no começo: ela cria componentes ali |
| 4 e 7 | O `PADROES-DE-CODIGO.md` diz "num lugar só", e a obrigatoriedade está em `regras.ts`; e "funções puras" em `lib/utils`, onde duas leem o pedido | `publicar-noticias` |
| 5 | Os textos da moldura moram na feature `noticias` | `painel-de-eventos`, a segunda a usá-los |
| 6 | `EstadoDaLista` com dois valores opcionais sem padrão escrito | `publicar-noticias` |
| 8 | Um `for` de um caso só, no teste do "Sair" | `publicar-noticias` |
| 9 | A lista da tarefa 4.2 termina em ";" | Fechada com ponto ao marcar a caixa |

Não conferiu: os números das suítes, os prints e a Vercel.

### Passagem do conserto (30/12/2026 00:55, só o teste consertado; Q14 (a)) · APROVADO COM RESSALVA

Leu o arquivo do teste inteiro, a trava e o que este relatório diz do conserto. Nenhuma correção obrigatória. O caso continua provando o que diz nos dois
bancos, a trava não mudou, o comentário é verdadeiro e nenhum outro caso tem o mesmo problema.

| Nº | Achado | Destino |
| --- | --- | --- |
| A1 | Baixa, anterior ao conserto: no mesmo teste, `pedirLink` responde igual quando age e quando não age, e o caso não separaria os dois no endereço do painel. As outras cinco ações separam | `publicar-noticias` |
| A2 | Baixa, só texto: na tabela da 4.1 e 4.2, datada de 29/12, a linha do `test:painel` é de 30/12, depois do conserto | Esclarecido aqui: é a execução de 30/12/2026, com 0, 156 passados e 5 pulados. A que falhou está na 6.1 |

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### 1ª passagem (29/12/2026 21:43) · APROVADO COM RESSALVAS

Bloqueante 0 · alta 0 · média 0 · baixa 2 · informativa 3 · conferência completa. Leu 113 dos 145 arquivos, inteiros ou pelo diff, e 30 folhas de
estilo e testes por busca. Sem achado em AS-01, 03, 04, 05, 06, 07, 08, 09, 10, 12 e 17; AS-13 e AS-14 não se aplicam; AS-15 espera a prévia. As duas
ações seguem a ordem guarda, origem, campos e banco.

| Achado | Severidade · confiança | Onde | Cenário | Critério para fechar | O que se fez |
| --- | --- | --- | --- | --- | --- |
| A1 · AS-02, 11 e 15 | baixa · confirmado por leitura | `painel/noticias/[id]/page.tsx:25`, `src/proxy.ts:251-255`, `SEGURANCA.md` §3, `tests/acoes-do-painel.ts:38-44` | `/painel/noticias/x.png` chega à página da edição sem passar pelo interruptor. Sobra só a guarda, e com o painel ligado a resposta sai sem os cabeçalhos dele. Hoje nada vaza nem se grava sem sessão | Desligado e pelo endereço do site, resposta igual à de endereço que não existe e nenhuma ação com efeito; ligado, interruptor e cabeçalhos valem, ou o limite se declara; teste com um endereço dessa forma; texto da §3 e do teste | Q12 (a): o interruptor vale em `/painel` e abaixo, e a suíte o fixa |
| A2 · AS-16 | baixa · confirmado por leitura | `DADOS-PESSOAIS.md:39`, `SEGURANCA.md:438`, `README.md:1338`, contra `resposta-guardada.ts:35-38` | "Até 5 minutos" é falso: a primeira visita depois do prazo ainda recebe a versão antiga, e quem corrigiu um nome dá o caso por encerrado cedo demais | Os três textos dizem o que o código garante e como confirmar que o nome saiu | Corrigidos. A frase da tela, "em alguns minutos", fica: não promete prazo |
| A3 · AS-11 | informativa · confirmado | `SEGURANCA.md:516-520` | O repasse na prévia vale para toda ação, e não só para "Sair" | A §3 diz isso, com o que se mediu de "criar" e de "salvar", e a Q11 vai ao gestor com esse alcance | Feito |
| A4 · AS-16 | informativa · confirmado por leitura | `DADOS-PESSOAIS.md:80-81` e `:97`, migração `0002` | Conta só banida ou marcada como apagada continua ligada ao que criou | O prazo depende da remoção definitiva, e o passo de tirar alguém diz qual usar | Feito, com o README |
| A5 · AS-01 | informativa · confirmado | `SEGURANCA.md` §7, `REFERENCIA-VISUAL.md` §7 | O marcador da aprovação ir ao commit como se fosse aprovação | A resposta literal do Gabriel no lugar, e a busca do marcador vazia antes do commit | Espera a Q9 |

**Pedidos de comando:** P1 a P4 · AS-01 · `git grep -c -a --untracked` das quatro formas de segredo neste relatório · saída vazia, código 1 nos quatro. P5 ·
AS-08 · `npm audit --audit-level=high` · "found 0 vulnerabilities", código 0. P6 · AS-08 · `git diff main -- 'package-lock.json'` · saída vazia.

**Riscos aceitos pelo Gabriel:** nenhum.

### 2ª passagem (30/12/2026 00:08) · APROVADO COM RESSALVAS

Bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 3 · conferência completa, em invocação nova. Dos achados da primeira, nenhum voltou como estava. Os
sete pedidos, um a um: AS-02, 03, 05, 06, 10, 11 e 16 sem achado de segurança no código. AS-01, 04, 07, 08, 09, 12 e 17 sem achado; AS-13 e AS-14 não se
aplicam; AS-15 e a Vercel esperam a prévia. Não abriu 24 dos 40 prints nem este relatório. Pela Q13, os achados baixos e informativos se registram com
destino, e **não são risco aceito**:

| Achado | Severidade · confiança | Onde | Cenário | Critério para fechar | Destino |
| --- | --- | --- | --- | --- | --- |
| A1 · AS-06 | baixa · confirmado por leitura | `src/features/noticias/acoes.ts:78-82`, `conteudo.ts:89` e `:94-95`, `SEGURANCA.md:436-442` | Ao salvar uma edição, o banco grava e a resposta não chega em 5 segundos. A pessoa lê "Não foi possível salvar agora", e o texto já vale. Se tenta de novo, lê "Outra pessoa salvou esta notícia antes de você. Nada do que você escreveu foi gravado". Sem acesso indevido nem perda | Nenhuma frase da edição afirmar que nada foi gravado quando não se sabe, ou o limite na §3 com as duas frases; e um teste em que o banco grava e não responde, com a segunda tentativa | `publicar-noticias`; é decisão de texto, e toca a Q10 |
| A2 · AS-11 | informativa · confirmado | `SEGURANCA.md:434-435` | "Continua sendo só 'Sair'", quando entrar, pedir o link e trocar a senha também ficam sem a conferência do `Origin` | A frase nomear as quatro, ou dizer por que só "Sair" conta | `publicar-noticias`, com a ressalva 1 do `revisor` |
| A3 · AS-06 | informativa · confirmado | `design.md:139`, `tasks.md:83` | Dizem "até 5 minutos"; a §3 e a proposta dizem o certo | Os textos dizerem o mesmo | Sem ação: são do registro histórico, e o documento que vale está certo |
| A4 · AS-03 | informativa · confirmado | `src/lib/utils/endereco-seguro.ts:9-11` | `https://` sozinho é aceito como link, e daria um cartão com link quebrado. `javascript:` e `http:` são recusados | O servidor recusar link sem domínio, com teste, ou o limite escrito | `publicar-noticias`, antes de a primeira notícia ir ao site pelo painel |

**Pedidos de comando:** P1 a P6 · AS-01 · busca, neste relatório, das formas de chave secreta, de token, do link compartilhável e de endereço do banco com senha ·
saída vazia, código 1 nos seis.

**Riscos aceitos pelo Gabriel nesta passagem:** nenhum.

### Passagem do conserto (30/12/2026 00:58, só o teste consertado; Q14 (a)) · APROVADO COM RESSALVAS

Bloqueante 0 · alta 0 · média 0 · baixa 1 (hipótese) · informativa 0. Em duas invocações: a primeira, APROVADO no código, devolveu seis pedidos de comando; a
segunda, a de decisão, recebeu as saídas e deu este veredito. A trava não afrouxou. AS-01 e AS-10 sem achado; AS-12 com o achado 1; AS-16 sem achado; os outros
não mudam com estas linhas.

| Achado | Severidade · confiança | Onde | Cenário | Critério para fechar | Destino |
| --- | --- | --- | --- | --- | --- |
| 1 · AS-12 com AS-16 | baixa · hipótese; já era assim antes desta change | `tests/painel/pedidos-das-noticias.painel.ts:228-229`, `recuperar-senha.ts:94`, `tests/painel/apoio.ts:344-371` | A suíte troca senhas de contas inventadas no projeto de teste. Se o aviso por e-mail de senha trocada estiver ligado ali, o serviço tentaria mandá-lo a endereços sorteados em `example.com`, e a trava, que conta só pedidos de link, não veria. Nenhuma pessoa receberia nada | Antes da próxima execução do `test:painel` ali, o Gabriel ler no painel se o aviso está desligado, com a data; e os textos dizerem que a trava cobre só o link | A leitura, na lista do Gabriel e nas obrigações do grupo no PLANO; os textos, `publicar-noticias` |

**Pedidos de comando**, com o código: P1, a diferença do `tests/painel/apoio.ts` contra a `main`, 0, e nenhuma linha da contagem nem do erro mudou. P2 e P3, busca
de `429` e de `test:painel` neste relatório, 0 e 0: a falha, os 4 pedidos e a recusa escrita como dedução. P4, busca de e-mail neste relatório, 0: só
`diretoria@example.com`, inventado. P5 e P6, busca de duas formas de chave neste relatório, 1 e 1, com saída vazia; outras quatro formas, também.

**Riscos aceitos pelo Gabriel na passagem do conserto:** nenhum.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** `dev-frontend` · `tests/painel/`, nos testes que a moldura nova quebrava, a meu pedido. `dev-dados` ·
  `next.config.ts`, o espelho do `matcher` (Q12), a meu pedido, e os testes das portas em `tests/`, que a tarefa 1.1 lhe dava. Nenhum outro, em nenhuma
  passagem. O índice, a `HEAD`, os commits, o remoto e o ambiente ficaram iguais em todas.

## Portão 1 · aprovação do gestor, literal (29/12/2026 17:18, na ponte)

> **Portão 1 aprovado pelo gestor.** Conferi no disco: branch `claude/project-thread-sfc6yb` no `7626cee`, só a pasta da change fora do Git; li a proposta, a
> tabela da Q7 e os prints do protótipo (a conta aparece escondida).
>
> - **Q1 (a).** Três changes: esta; `publicar-noticias`; e a terceira, que fecha o grupo com o PR único, conforme a Q2 do Gabriel (`imagem-das-noticias` ou
>   `painel-de-eventos`).
> - **Q3 (a).** O `corpo` fica fora do painel, como no protótipo. Texto longo só por link externo.
> - **Q4 (a).** Sem Zod. Os §§1 e 4 do `PADROES-DE-CODIGO.md` passam a dizer isso, e o arquivo de exemplo sai.
> - **Q5 (a).** Ação que grava recusa pedido sem `Origin`, antes de gravar, com aviso. Entrar, sair e a recuperação ficam como estão.
> - **Q6 (a).** A lista em `/noticias` no endereço do painel, e `/painel/noticias` na prévia. O cenário da `publicacao-do-site` muda só para esse endereço; as
>   outras páginas do site continuam 404 ali, e um teste prova.
> - **Q8 (a).** A autoria entra agora no `DADOS-PESSOAIS.md`, com finalidade, base legal e prazo, como os outros textos de lá.
> - **Os limites declarados** (texto perdido com sessão vencida; dois rascunhos com tempo esgotado) vão para a §3 e o README, como você propôs.

O texto de cada Qn, com as opções, está na `proposal.md`.

## A Q2 e a Q7 · resposta do Gabriel, literal (29/12/2026 17:32, trazida pelo gestor na ponte)

A pergunta do gestor, com os prints `lista-1280`, `formulario-1280`, `excluir-1280` e `menu-390` e a tabela da Q7: "Você aprova a imagem como terceira
etapa, com envio pelo painel, e as dez diferenças do protótipo?"

> Pode fazer as imagens como a terceira etapa. E eu acho que vai ficar mais bonito se no lugar de "editar" ou "arquivar" ser um icone. quero essa mudança. o
> restante eu concordo e aprovo

- **Q2 (a):** a `imagem-das-noticias` é a terceira do grupo e o fecha.
- **Q7 (a), com os ícones** no lugar das palavras nas ações da lista. O gestor pede: nome acessível com a ação e o título, dica ao passar o mouse, alvo de
  44 px, foco visível, contraste medido, e desenho do conjunto que o site já usa. A proposta, o design (D7), a spec e as tarefas 3.3 e 4.2 foram ajustados
  por mim.

## A Q10, a Q11 e a Q12 · respostas do gestor, literais (29/12/2026 22:30, na ponte)

> - **Q10 (a).** Ao criar, com o banco sem responder, fica "Não recebemos a confirmação. Olhe a lista antes de tentar de novo: a notícia pode ter sido salva." Ao editar, "Não foi possível salvar agora." Ajuste o cenário "O banco não responde" para dizer que é da edição.
> - **Q11 (a).** Declare como limite da prévia, na §3 e no README: ali uma ação do painel enviada a outra tela acontece, só com sessão da diretoria e origem certa, e só na conta do próprio pedido. Um teste fixa isso na prévia, e outro prova que no endereço do painel nada acontece.
> - **Q12 (a).** O interruptor passa a valer para tudo em `/painel/`, também com as extensões de arquivo: a linha em `src/proxy.ts`, o texto da §3 e os testes, incluindo `/painel/noticias/x.png` com o painel desligado sem nada que fale de painel. Autorizo a mudança no `src/proxy.ts`, fora do que a tarefa 2.2 previa.
> - **Desvios aceitos:** os textos novos da linha "Proposto com os prints" do D8 antes do aval, como provisórios; a base dos números medida por você e pelo `dev-dados`; o `--maxWorkers=6` pela memória da máquina, sem teste nem limite mudados.
> - **"Sair" sem internet antes de a página carregar** mostra a tela de erro do navegador: é de antes, e fica registrado como achado, sem ação agora.

O texto de cada Qn, com as opções, como foi à ponte:

- **Q9 (Gabriel).** As telas do painel de notícias podem ficar como nos prints, com os ícones que ele pediu, as cinco melhorias e as duas diferenças
  pequenas? (a) Sim, tudo · (b) Dizer o que muda. Recomendado: (a).
- **Q10.** Com o banco fora ao criar uma notícia, que frase aparece? (a) "Não recebemos a confirmação…", e o cenário "O banco não responde" passa a ser da
  edição · (b) "Não foi possível salvar agora." quando a recusa da conexão é certa. Recomendado: (a).
- **Q11.** Uma ação enviada a uma tela que não a conhece, na prévia, acontece. (a) Declarar como limite da prévia, com um teste · (b) Impedir na prévia, com
  código próprio no `src/proxy.ts`. Recomendado: (a).
- **Q12.** Com o painel desligado, `/painel/noticias/x.png` mostra que o painel existe. (a) O interruptor valer para tudo em `/painel/` · (b) Declarar como
  limite. Recomendado: (a).

**Um reparo meu ao texto da Q11:** entrar, pedir o link e trocar a senha não exigem sessão, e na prévia agem também a partir de outra tela, como na delas. A
§3 diz isso. A tarefa que pedia o `src/proxy.ts` sem mudança é a 3.1, e não a 2.2.

## O que depende do Gabriel fica para o fim · palavra dele, literal (29/12/2026 23:20, no chat do projeto)

> Quero que ao final de cada entrega na ponte do seu agente, quero que mande pra esse chat que é o gerente de projeto e de produto do site […]
> E quando ele entregar a ponte, vcs continuam o trabalho, bem ia agentica com agentes é chats conversando entre si. Use as recomendacoes do gerente de
> produto em caso de dúvidas é decisões da mesma forma como está acontecendo é use as recomendaçoes dele pra seguir o desenvolvimento. Caso houver algo que
> precise de mim, ou ate pra fazer a verificacao no final de cada decisao tomada pelo gerente de produto, quero que me entregue apenas no final da change, até
> lá fazendo todo o restante da change que da pra seguir sem mim

O endereço da conversa foi tirado daqui. **Efeito nesta change:** o gestor tinha posto a segunda passagem e o commit à espera da Q9; com esta mensagem, eles
seguem, e o aval das telas vai ao Gabriel na entrega final. **A Q9 continua sem resposta**, e os documentos dizem isso. Nada vai à `main` sem ela.

## A segunda passagem e a Q9 · resposta do gestor, literal (29/12/2026 23:22, na ponte)

> - **Q12, o que fica:** `/noticias/x.png` no endereço do painel, 404 sem os cabeçalhos dele, aceito como limite já escrito na §3. A conferência na Vercel fica nas obrigações do grupo.
> - **A ordem nova está certa.** Isto substitui o trecho das 22:30 que punha a segunda passagem e o commit à espera da Q9. Siga até o Portão 2 local: `revisor`, `guardiao-appsec`, conferência final, archive, commit e push, sem PR. Uma terceira rodada de qualquer agente vem a mim antes de rodar.
>
> Recomendo a (a): os ícones, as cinco melhorias, as duas diferenças pequenas e "1 item nesta seção". Registre com essas palavras, "recomendação do gestor, à espera da conferência do Gabriel".
>
> - O aval sai da tarefa 4.2 e vira tarefa própria, **aberta**, que não se marca sem a resposta literal dele. O archive pode ser feito com ela aberta, e ela entra nas obrigações do grupo no PLANO.
> - Nada vai à `main` sem a Q9 respondida.

**Q9: recomendação do gestor, à espera da conferência do Gabriel.**

## A Q13 · resposta do gestor, literal (29/12/2026 23:28, na ponte)

A pergunta: o `revisor` pode rodar pela terceira vez, depois das correções da segunda passagem? (a) Sim, sobre a change inteira, junto com a segunda do
`guardiao-appsec` · (b) Fechar com a segunda, e o que mudou depois vai na entrega, arquivo por arquivo. Recomendado: (a).

> - **Q13 (a).** Autorizo uma terceira passagem do `revisor`, e só uma, sobre a change inteira, junto com a segunda do `guardiao-appsec`. As duas em invocação nova, sem o relatório anterior.
> - **Antes de rodar:** as correções 1, 2 e 4 a 7 terminadas, `npm run verificar` e os testes dos arquivos mexidos verdes. Nenhum agente escreve enquanto os dois leem.
> - **Para não abrir a quarta rodada:** depois destas duas passagens, ressalva ou nota sem correção obrigatória não se corrige nesta change. Registre no `relatorio.md`, com o destino (a `publicar-noticias` ou "sem ação", com o porquê), e siga.
> - **Pare e traga a mim** se o `revisor` pedir correção obrigatória, se o guardião der BLOQUEADO, ou se ele trouxer achado novo de severidade média ou alta. Achado baixo ou informativo se registra, com destino, e vem na entrega: não é risco aceito, e eu digo no Portão 2 local se algum volta.
> - **O Purpose da spec nova**, no archive, é a exceção prevista: um texto de abertura, sem mudar requisito. Diga na entrega o texto que ficou.

## Líder técnico — Portão 1

- **Leituras depois da passagem do `especificador`** (29/12/2026): `git status` só com a pasta da change; índice com 0 arquivos; `HEAD` `7626cee`;
  `git rev-list --all` com 248 linhas, igual a antes; a branch não existe no remoto; `main` remota em `7626cee`; conjunto `21128245` `active`, 0
  dispensas, 4 regras; conferência do ambiente com código 0. Nenhum arquivo fora do escopo.
- **Correção minha na spec `publicacao-do-site`:** a validação estrita recusou dois requisitos com texto acima de 500 caracteres. O texto dos dois voltou
  a ser o da base, e o que era novo ficou nos cenários. Depois dela, 21 de 21.
- **Prints do protótipo** (`prints/prototipo/`, 9): tirados do arquivo local, sem rede, abrindo o painel pelo estado da tela, sem usar o login de
  demonstração. O e-mail da conta de demonstração foi trocado por "(conta escondida)" antes de cada print.
- **Descuido meu:** uma busca no arquivo do protótipo mostrou a credencial de demonstração na saída do meu terminal. Ela já está nesse arquivo, no
  repositório, e não entra no painel (LB-22). Não foi para arquivo, print nem mensagem.

## Líder técnico — a conferência final (6.1, 30/12/2026)

De um `npm ci` limpo, um comando de cada vez, depois das passagens finais.

| Comando | Código | Contadores | Base (`7626cee`) |
| --- | --- | --- | --- |
| `npm ci` e `npm audit` | 0 e 0 | 0 vulnerabilidades | 0 |
| `npm run verificar` e `npm run build` | 0 e 0 | — | — |
| `npm test -- --maxWorkers=6` | 0 | 4802 | 4536 |
| `npx playwright test` | 0 | 969 e 28 pulados | 968 e 28 |
| `npm run test:painel:local` | 0 | 161 · contas 0 e 0, 248 criadas | 114 |
| `npm run test:painel` | 1, e 0 depois do conserto | 156 e 5 pulados · contas 0 e 0, 223 criadas | 111 e 3 |
| `npm run test:banco:local` | 0 | 700 | 684 |
| `npm run test:banco` | 0 | 699 e 1 pulado | 683 e 1 |
| `npm run banco:rls` | 0 | 469 fatos, iguais aos da lista | 469 |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | desempenho 100 nas 30 execuções | 100 |
| `npm run prints:site`, sem e com a R2 | 0 e 0 | 12 e 16 prints | 12 e 16 |
| `openspec validate --all --strict` | 0 | 21 de 21 | 21 |

O `test:painel` falhou num teste novo, que pedia o link de troca para uma conta de teste: a trava da suíte acusou 4 pedidos, para endereços sorteados em
`example.com`. Pelo registro do site, o serviço de contas recusou os quatro (dois 400 e dois 429). É dedução: o registro do próprio serviço não foi lido. O
conserto está só no teste, e a suíte passou depois dele, no projeto de teste e no banco local. Os dois pulados novos põem uma notícia publicada no banco e só
rodam no banco local (Q15). `.github`, `package.json`, `package-lock.json`, `supabase/migrations` e o retrato da R1 ficaram sem mudança.

O texto da Q14 (que passagens fazer depois desse conserto) e o da Q15 (aceitar os dois pulados ali), com as opções, foram à ponte em 30/12/2026 00:55.

### A Q14 e a Q15 · respostas do gestor, literais (30/12/2026 00:53, na ponte)

> - **Q14 (a).** Uma passagem do `revisor` e uma do `guardiao-appsec`, em invocação nova, só sobre esse arquivo e a linha dele no relatório. É uma exceção autorizada ao alcance e à conta de rodadas, só para este conserto. A trava dos e-mails fica como está. Se um dos dois pedir correção, pare e traga a mim.
> - **Q15 (a).** Aceito os dois casos pulados só no projeto de teste, com o motivo escrito no teste, porque rodam e passam no banco da máquina. A exceção ao D9 fica registrada no `relatorio.md`, com os dois nomes. No Portão 2 do grupo, confirme no log do CI que os dois rodaram.

**Exceção ao D9, os dois casos pulados só no projeto de teste:**

- "o rascunho e a arquivada não aparecem em /noticias nem na inicial do site, e a publicada, sim (só no banco local)", em `noticias.painel.ts`;
- "a edição de uma publicada, que diz que ela está no site (só no banco local)", em `telas-das-noticias.painel.ts`.

O destino dos achados foi aceito, e está nas linhas da `publicar-noticias` e da `painel-de-eventos` do PLANO. Nenhum é risco aceito.

## Portão 2 local · aprovação do gestor, literal (30/12/2026 01:02, na ponte)

> **Sha aprovado: `7ab6ffddb62998cba850014c5f0c13ed4f457943`.** Conferi: topo da branch igual ao remoto, um commit só sobre o `7626cee`, árvore limpa; `.github`, `package.json`, `package-lock.json`, migrações, `.claude` e o retrato da R1 sem mudança; busca do link da Vercel vazia no commit; `main` em `7626cee` e o conjunto `21128245` ativo, com PR e `Verificacoes` obrigatórios (a resposta não trouxe a lista de dispensa: **não lida** por mim); os vereditos e os destinos no relatório e no PLANO. Os contadores das suítes são os seus: não as rodei.
>
> - É aprovação do commit na branch, e **não** o aval do Gabriel. A Q9 (7.1) continua aberta, e nada vai à `main` sem ela.
> - Aceito os dois desvios (as duas invocações do guardião e o escopo a seu pedido).
> - **Certo não rodar o `test:painel` no projeto de teste** até o Gabriel ler o aviso de senha trocada. Até lá, a `publicar-noticias` usa o banco da máquina, e a entrega diz "não rodado", com o motivo.
> - A lista PEDE AO GABRIEL vai a ele agora, por mim. A resposta vem na ponte, literal.

## A resposta do Gabriel, pendente de confirmação (30/12/2026 11:33), como o gestor a gravou na ponte às 11:38

**Não é aval nem aceite de risco até ele confirmar.** A troca dos dois ícones se faz na `imagem-das-noticias`.

> ## 1. A resposta do Gabriel, literal (30/12/2026, 11:33)
>
> > Vi os prints na ponte e conferi o Supabase. No geral, eu aprovaria tudo, com um ajuste opcional nos ícones.
> >
> > 1. Busca no endereço: aceitaria até a `aceite-da-r3`. O painel só abre para a diretoria logada. O histórico fica no computador de quem buscou, e os registros duram pouco. A tela já avisa embaixo do campo para não escrever nome de pessoa. Quando ele for rever, a correção é simples: tirar o termo do endereço.
> > 2. Publicar e arquivar: as telas estão boas. A confirmação ficou melhor que a do protótipo, porque mostra o cartão exatamente como vai aparecer no site, e os textos estão claros. Nos ícones, eu mudaria dois:
> >
> > - Publicar usa a seta de upload. Na próxima etapa vai entrar o envio de foto, que normalmente usa esse mesmo desenho. Aí a pessoa pode confundir publicar com enviar foto.
> > - Tirar do ar usa um sinal de rádio riscado, que é o menos óbvio dos quatro.
> >
> > A sugestão é um globo para publicar ("aparece para o mundo") e o mesmo globo riscado para tirar do ar. Fica um par fácil de entender. Arquivar (caixa) e restaurar (seta voltando) estão ótimos. Se você gostou como está, aprovar assim também não tem problema: cada ícone tem nome e dica.
> >
> > 3. Lista, notícia nova e edição: mantenho o que te disse ontem: aprovaria.
> > 4. "Password changed": está desligado. Acabei de olhar no Supabase de teste, sem mexer em nada. Todos os avisos de segurança por e-mail estão desligados lá.
> >
> > Os três limites:
> >
> > - 6 segundos, ou 5 minutos com falha: tranquilo para um site de liga.
> > - Só as 50 notícias mais novas: suficiente por bastante tempo. Se um dia passar disso, uma paginação resolve.
> > - O painel não mostra quem fez cada mudança: com uma diretoria pequena, aceitável agora. O banco já guarda quem criou cada notícia, então dá para mostrar isso depois sem perder nada.
>
> ## 2. O que isto vale hoje: PENDENTE DE CONFIRMAÇÃO
>
> O texto diz "aprovaria" e "aceitaria" e parece escrito como recomendação para ele. O coordenador perguntou no chat se é a aprovação final. Até ele confirmar:
>
> | Item | Estado |
> | --- | --- |
> | Risco do texto da busca no endereço | **Não aceito.** Nenhuma linha na §6 do `SEGURANCA.md` |
> | Telas, textos e ícones da `publicar-noticias` (7.1) | Pendente de confirmação |
> | Telas da `painel-de-noticias` | Pendente de confirmação |
> | "Password changed" | Leitura informada: desligado, em 30/12/2026. Confirma-se junto. `test:painel` e `test:banco` no projeto de teste seguem no lugar deles, a 7.2 |
>
> Pode transcrever a resposta literal nos relatórios das duas changes, com a palavra "pendente de confirmação". O `SEGURANCA.md` §7 e o `REFERENCIA-VISUAL.md` §7 esperam. Tudo isto segura só a `main`.

## A resposta do Gabriel, literal (30/12/2026 16:16)

Substitui a de cima, que estava pendente de confirmação. A mensagem inteira está em `openspec/changes/archive/2026-12-30-imagem-das-noticias/relatorio.md`, "A resposta do Gabriel, literal". O que é desta change:

> 5. Aprovo as telas da lista, da notícia nova, de publicar e de arquivar.
> 8. Confirmado: o "Password changed" está desligado no Supabase de teste.
