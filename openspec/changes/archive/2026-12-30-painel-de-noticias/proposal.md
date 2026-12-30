# Proposta · painel-de-noticias

15 tarefas, mais o aval das telas pelo Gabriel, que virou a 7.1. O texto supõe as opções recomendadas nas Qn.

**Lugar no grupo:** abre o terceiro grupo, na branch `claude/project-thread-sfc6yb`, a partir do `7626cee`. O briefing inteiro não cabe em 15 tarefas,
e por isso esta proposta o divide em três changes (Q1). Esta entrega a lista, o rascunho e a edição, e não fecha o grupo.

## Por quê

O teste de aceite da R3 é uma pessoa da liga publicar uma notícia sozinha. Hoje o painel só deixa entrar e sair. Esta change põe nele a moldura
com o menu e as três primeiras telas de trabalho: ver as notícias, escrever uma e corrigir uma.

## Regras desta change

- **A. Nada muda para quem visita.** O site continua em construção em produção, o painel, desligado, e a R2, escondida.
- **B. Nenhuma escrita, conta ou dado pessoal em produção por agente.** Contas só no banco local e no projeto de teste.
- **C. A separação dos dois endereços não afrouxa:** `/noticias` passa a existir no painel, e as outras páginas do site continuam 404 ali.
- **D. Valor esperado de teste** só muda pela lista do design (D9), por um comportamento escrito nestas specs, sem tirar conferência nenhuma.

## O que muda

| Tela | Em `painel.liacup.com.br` | Na prévia |
| --- | --- | --- |
| Início, dentro da moldura | `/` | `/painel` |
| Lista de notícias | `/noticias` | `/painel/noticias` |
| Notícia nova | `/noticias/nova` | `/painel/noticias/nova` |
| Editar | `/noticias/<identificador>` | `/painel/noticias/<identificador>` |

1. **A moldura do protótipo**, com o menu, a conta, "Voltar ao site" e "Sair", em toda tela com sessão. No celular, o menu abre por um botão.
2. **A lista**, com rascunhos, publicadas e arquivadas, a situação de cada uma e o total. Mostra até 100.
3. **Escrever e corrigir**, com o erro em cada campo, o texto mantido e o aviso quando outra pessoa salvou antes. Salvar guarda rascunho.
4. **A fonte** com o aviso de que é setor ou veículo, nunca nome de pessoa; e a **data** preenchida com o dia de Brasília.
5. **A recusa de pedido sem origem** nas ações que gravam (Q5).
6. **As portas do banco de teste** fora da faixa que o Linux usa, a causa do vermelho da `main`, com uma barreira.
7. **O fechamento do segundo grupo** no relatório e no PLANO, com o domínio adiado.

## Critérios de aceite

1. Uma pessoa com conta cria um rascunho e o corrige pelas telas, com e sem JavaScript, no computador e no celular.
2. O rascunho não aparece no site com a R2 ligada, e a lista do painel funciona com ela desligada.
3. Depois de salvar, a página mostrada é a lista do painel, e nunca a página pública de Notícias.
4. Duas pessoas na mesma notícia: a segunda não apaga a primeira, e não perde o que digitou.
5. Pedido sem sessão, sem origem, com campo a mais, fora do limite ou acima de 1 MB não grava nada.
6. As telas com 0 violações do axe, 0 rolagem nas nove janelas e alvos de 44 px; as páginas públicas e as três telas da entrada com 0 pixels diferentes.
7. A suíte inteira com código 0 e nenhum caso a menos que na base.

## PEDE AO GABRIEL

- **Pelo gestor, junto do Portão 1:** a Q2, sobre a imagem, e a Q7, sobre as diferenças do protótipo, com os prints de `prints/prototipo/`.
- **Pelo gestor, antes do Portão 2 local:** o aval às telas prontas, lado a lado com o protótipo, em 390 e 1280.

## Questões para o Portão 1

**Q1 (gestor). A divisão e a ordem.**

- (a) Três changes: esta; `publicar-noticias`, com publicar, tirar do ar, arquivar e restaurar com confirmação, a busca, o filtro por situação e
  os 5 minutos que o site leva para mostrar a mudança; e a terceira, que fecha o grupo com o PR único: `imagem-das-noticias`, ou
  `painel-de-eventos` se a imagem esperar. As duas têm migração: o Gabriel a leva a produção uma vez só · custo: três Portões 1.
- (b) Duas: esta, e uma com publicar, arquivar, busca e imagem · custo: a segunda passa de 15 tarefas.
- Recomendo (a), porque cada uma cabe na regra e a segunda já permite publicar.

**Q2 (Gabriel, pelo gestor). A imagem das notícias.**

- (a) Change própria, a terceira do grupo: a pessoa envia a foto pelo painel. Só JPG, PNG e WebP conferidos pelo conteúdo, com limite de tamanho e
  descrição obrigatória · custo: uma migração em produção, um lugar para os arquivos no Supabase, uma permissão nova nos cabeçalhos do site, e a
  liga precisa ter a autorização de quem aparece na foto.
- (b) Só texto agora, e a imagem depois da resposta da liga · custo: os cartões do site continuam como hoje, sem lugar de foto: categoria, título,
  resumo, data e fonte. A terceira do grupo passa a ser `painel-de-eventos`.
- (c) Dentro desta change · custo: passa de 15 tarefas e atrasa a lista.
- Recomendo (a), porque cumpre o que ele disse em 23/12, que as imagens "só vão quando a area de adm estiver pronta". A (b) não desfaz nada.

**Q3 (gestor). O `corpo`, o texto longo.**

- (a) Fica fora do painel · custo: texto longo só por link externo, e a coluna continua vazia no banco.
- (b) Entra como campo, com limite · custo: uma migração, e um texto que ninguém lê, porque o site não tem página de notícia.
- (c) Entra com uma página para cada notícia · custo: change própria, e tela nova que o protótipo não tem.
- Recomendo (a), porque é o que o protótipo aprovado mostra.

**Q4 (gestor). O Zod do `PADROES-DE-CODIGO.md`.**

- (a) Sem ele: a conferência continua no contrato de escrita, um arquivo só, no servidor, e a tela mostra o erro que ele devolve. Os §§1 e 4 passam a
  dizer isso, e o arquivo de exemplo, que nada usa, sai · custo: regra escrita à mão, já com testes.
- (b) Com ele · custo: a sexta dependência do site, o contrato reescrito e mais código no celular, se for à tela.
- Recomendo (a), porque a regra já existe, é comparada com o banco por teste e não tem duas cópias para divergir.

**Q5 (gestor). Ação que grava e recebe um pedido sem `Origin`.**

- (a) Recusa antes de gravar, com aviso na tela · custo: quem usar um programa que não seja navegador, ou uma rede que tire o cabeçalho, não salva.
- (b) Deixa passar, como hoje · custo: sobra só o cookie contra o pedido forjado, e ele acompanha envio vindo do `www`.
- Recomendo (a). Todo navegador atual manda o cabeçalho. Entrar, sair e a recuperação ficam como estão: nenhuma grava conteúdo.

**Q6 (gestor). O endereço da lista.**

- (a) `/noticias`, como na tabela acima · custo: muda um cenário da `publicacao-do-site`, porque ali `/noticias` hoje é 404. Passa a ser a lista do
  painel, nunca a página pública, e as outras páginas do site continuam 404.
- (b) Outro nome, como `/editar-noticias` · custo: um endereço estranho para sempre, e o mesmo problema de novo nos eventos.
- Recomendo (a), porque é o endereço que a pessoa espera, e a separação é pelo domínio, e não pelo nome.

**Q7 (Gabriel, pelo gestor, com os prints). As diferenças do protótipo.**

| | No protótipo | Aqui | Por quê |
| --- | --- | --- | --- |
| 1 | Salvar publica na hora | Salvar guarda rascunho; publicar é um passo à parte, na próxima change | Ninguém publica sem querer |
| 2 | "Excluir" apaga | "Arquivar", na próxima change; até lá, sem o botão | O portal nunca apaga conteúdo, e dá para voltar atrás |
| 3 | Sem situação | Coluna "Situação": Rascunho, Publicada ou Arquivada | Sem ela, não se sabe o que está no site |
| 4 | "Autor" | "Fonte", com o aviso de setor ou veículo | O campo é público, e nome de pessoa é dado pessoal |
| 5 | Menu com 14 itens, "Dashboard", exportar e importar | Só "Início" e "Notícias" | Só entra o que existe |
| 6 | Data em texto livre | Campo de data, com hoje preenchido | Evita data errada |
| 7 | "Imagem" e "Descrição da imagem" | Esperam a Q2 | — |
| 8 | Busca | Na próxima change | Divisão da Q1 |
| 9 | "Ao salvar, a mudança aparece imediatamente no site público deste protótipo." | "Ao salvar, a notícia fica como rascunho. Quem visita o site não vê." | Acompanha a 1 |
| 10 | Aviso flutuante, que some e cobre um campo | O mesmo aviso, parado, junto de "Salvar" ou no alto da lista | Não cobre nada, e funciona sem JavaScript |

- (a) Aprovar a lista inteira · custo: nenhum.
- (b) Dizer pelo número o que muda · custo: a 1, a 2, a 7 e a 8 trazem trabalho das próximas changes para esta, que passa de 15 tarefas; a 2 e a 4
  mudam também o banco ou o documento de dados pessoais; a 5 poria no menu telas que não existem; a 3, a 6, a 9 e a 10 são só de tela.
- Recomendo (a), porque cada diferença evita um engano ou espera uma decisão.
- **Respondida:** (a), com uma décima primeira, pedida pelo Gabriel (29/12/2026 17:32): na lista, a ação é um ícone, e não a palavra "Editar", com nome
  para o leitor de tela e dica ao passar o mouse. Na `publicar-noticias`, "Arquivar" também.

**Q8 (gestor). A autoria, que o banco guarda desde a `seguranca-do-painel`.** Cada notícia criada fica ligada à conta de quem a criou. Nenhuma tela
mostra isso, e o `DADOS-PESSOAIS.md` não o diz.

- (a) Escrever agora: o que é, para saber quem criou, por legítimo interesse, até a conta ser removida · custo: um texto sem revisão jurídica, como
  os outros de lá.
- (b) Deixar para a `aceite-da-r3`, antes da primeira conta · custo: o painel ganha a tela que grava antes de o documento a explicar.
- Recomendo (a), porque a constitution pede finalidade, base legal e prazo declarados. Em produção não há conta: nada é guardado hoje.

## Para o gestor saber

- **Esta change sozinha não publica nada.** Quem escreve deixa o rascunho pronto. Publicar chega na `publicar-noticias`.
- **O domínio adiado não a segura.** A prova é na máquina e no CI, e na prévia, com `/painel`.
- **Não tem migração:** as permissões de que ela precisa já vieram na `0018`. Se faltar uma, a implementação para e vai ao gestor.
- **Notícia que já está no site pode ser corrigida.** A versão antiga vale por 5 minutos, e a primeira visita depois disso ainda a recebe. A tela diz "em alguns minutos".
- **Limites declarados** (design, "Riscos"): sessão vencida ao salvar perde o texto digitado, e tempo esgotado ao criar pode deixar dois rascunhos.

## Fora de escopo

Publicar, tirar do ar, arquivar e restaurar; busca e filtro; imagem; `corpo` e página de notícia; a ordem das notícias; eventos; ligar o painel, a R2
ou o site; domínio e DNS; qualquer conta em produção; e reduzir os 5 minutos do site.

## Capacidades

- **`painel-de-noticias`** (nova): 9 requisitos.
- **`escrita-de-conteudo`:** 2 novos. **`publicacao-do-site`:** 2 modificados. **`entrada-no-painel`** e **`fundacao-e-ci`:** 1 modificado cada.

## Impacto

- **Código:** `src/app/(painel)/`, `src/features/noticias/`, `src/features/entrada/`, `src/componentes/`, `src/lib/`, `supabase/config.toml` e `tests/`.
- **Nenhuma dependência nova, nenhuma migração, nenhuma variável nova, nenhuma mudança no CI.**
- **Documentos:** PLANO, `PADROES-DE-CODIGO.md`, `DADOS-PESSOAIS.md`, `SEGURANCA.md`, `REFERENCIA-VISUAL.md` e os README das pastas.
- **Guardião:** checklist inteiro, porque o diff toca `src/lib/supabase/` e `supabase/`.
