# Relatório — imagem-das-noticias

## líder técnico: o que foi lido e medido antes da proposta (30/12/2026)

Nada do repositório mudou nas medidas. O banco de prova era local, com migração de rascunho e contas
inventadas, e foi apagado no fim. As fotos eram geradas por programa. Nada foi medido na hospedagem.

### M1. Quem alcança a foto, num balde privado do Supabase com regras por linha

Rascunho: colunas `foto_arquivo uuid unique` e `foto_descricao text` em `noticias`; balde privado, 1 MiB, só
`image/webp`; `anon` lê o arquivo só se houver notícia publicada e não arquivada com aquele `foto_arquivo`;
`authenticated` lê, envia e apaga só com `privado.abre_o_banco()`; nome só na forma de uuid.

| Pedido | Visitante | Conta sem papel | Diretoria |
| --- | --- | --- | --- |
| Enviar | 403 | 403 | aceito |
| Abrir, notícia em rascunho | não abre | não abre | abre |
| Abrir, publicada | abre | não abre | abre |
| Abrir, tirada do ar | não abre | não abre | abre |
| Abrir, arquivada com `publicado` verdadeiro | não abre | não abre | abre |
| Apagar | 0 arquivos | 0 arquivos | 1 arquivo |

O endereço público do balde respondeu 400 em todos os estados. A diretoria foi recusada ao gravar por cima do mesmo
nome (403), com nome fora da forma (403), com tipo `image/png` (415) e com 1,2 MB (413). **O armazenamento não olha
o conteúdo:** bytes que não eram imagem, declarados `image/webp`, foram aceitos. A conferência do conteúdo é do portal.
Descrição ausente ou só de espaços com foto: 23514. Gravar `imagem_url` depois do `revoke`: 42501.

### M2. O endereço assinado sobrevive à retirada, se a regra não o impedir

Com a regra simples, o visitante assinou um endereço de um ano para a foto publicada, e **ele continuou abrindo (200)
depois de a notícia sair do ar**. O visitante também listou os arquivos. Com a leitura do visitante limitada a
`storage.allow_any_operation(array['object.get_authenticated','object.get_authenticated_info'])`, abrir foi aceito,
listar deu 0 e assinar foi recusado. Para a diretoria, a mesma lista mais `object.list`, `object.delete` e
`object.delete_many`: abrir, listar e apagar aceitos, assinar recusado.

**Risco a provar na hospedagem:** um relato aberto no repositório do Supabase, de dias atrás
(https://github.com/supabase/supabase/issues/55765), diz que só o nome `object.get_authenticated` funciona no banco
local e recusa tudo na hospedagem, e que os dois nomes juntos funcionam. Aqui só o local foi medido. Funções:
https://supabase.com/docs/guides/storage/schema/helper-functions

### M3. O otimizador do Next guarda a foto retirada por 4 horas

Uma rota que respondia `private, no-store` foi pedida por `/_next/image`. A resposta saiu com
`public, max-age=14400`. Depois que a rota passou a dar 404, `/_next/image` continuou devolvendo a foto (200, HIT).
**Vale mesmo se o site não usar o otimizador:** sem `images.localPatterns`, qualquer visitante monta esse endereço.

### M4. Dados escondidos, bomba de pixels e formatos

Foto JPEG de 4000 × 3000 com localização, aparelho, data e orientação 6. Reescrita em WebP, com a orientação aplicada:

| | `sharp` 0.35.6 | `@next/safe-image-optimization` 0.0.5 |
| --- | --- | --- |
| Dados escondidos na saída | nenhum | nenhum |
| Tempo | 120 ms | 810 ms na primeira, 156 ms depois |
| PNG de 758 KB com 256 milhões de pixels, limite de 50 milhões | recusado em 1 ms | recusado em 2 ms |
| Arquivo cortado ao meio | recusado, com `failOn: 'error'` | **aceito**, com a parte que falta |
| SVG com script | **aceito**, se o formato não for conferido antes | recusado |
| AVIF | **aceito**, se o formato não for conferido antes | não medido |

JPEG e PNG de 48 milhões de pixels: 105 ms e 423 ms com o `sharp`. As duas bibliotecas já estão no
`package-lock.json`: a `sharp` como opcional do Next, a outra como dependência dele. Usar qualquer uma direto é
dependência nova. A terceira saída, `next/experimental/image-optimizer-transform`, pela documentação instalada,
**devolve o arquivo original quando falha** e devolve sem mexer o animado e outros formatos: os dados escondidos
passariam se o código não conferisse `optimized`. Os pesos das fotos geradas (12 a 30 KB) não servem de previsão:
elas têm menos detalhe que uma foto de verdade.

### M5. O tamanho do pedido

- A ação do servidor do Next aceita 1 MB por padrão. Com 900 KB, sem JavaScript, passou; com 1.100 KB e com 4.000 KB,
  a página respondeu 500, sem o formulário. O limite se muda em `experimental.serverActions.bodySizeLimit`, e **vale
  para todas as ações, inclusive a de entrar**.
- O `proxy` guarda até 10 MB do corpo (`experimental.proxyClientMaxBodySize`).

### M6. Prévia e redução no navegador, com a política do painel (`img-src 'self'`)

No Chromium e no WebKit, uma imagem com endereço `blob:` foi recusada. `createImageBitmap(arquivo)` desenhado num
`<canvas>` funcionou sem mudar a política, já com a orientação certa. A mesma tela reduziu a foto de 6.773 KB para
840 KB (JPEG, 1.600 px no lado maior) e sem os dados escondidos. A limpeza que conta continua a ser a do servidor.

### Lido na documentação oficial, em 30/12/2026

- Vercel: pedido e resposta de uma função até 4,5 MB; acima, 413 antes de o portal ver o pedido. Subir pede memória que
  a página só dá aos planos pagos. Hobby: 2 GB de memória. https://vercel.com/docs/functions/limitations
- Vercel, cópias: só guarda resposta de função com `s-maxage`; `private` e `no-store` não são guardadas.
  https://vercel.com/docs/caching/cdn-cache. Limpar por etiqueta no plano Hobby: não confirmado.
- Supabase gratuito: 1 GB guardado, 50 MB por arquivo, 5 GB de saída e 5 GB de saída guardada por mês, e o projeto
  pausa depois de uma semana sem uso. https://supabase.com/pricing
- Balde criado por SQL: https://supabase.com/docs/guides/storage/buckets/creating-buckets. Apagar por SQL não remove o
  arquivo, só a API (https://supabase.com/docs/guides/storage/management/delete-objects), e o banco local recusou o
  `delete` direto em `storage.buckets`: **o caminho de volta não apaga o balde por SQL**.
- Redimensionar pelo Supabase: só nos planos pagos.
  https://supabase.com/docs/guides/storage/serving/image-transformations

### Lido no protótipo e no código

- O protótipo mostra foto no cartão da notícia: faixa de 180 px no topo, sem margem, e no celular `aspect-ratio: 16 / 10`;
  depois, texto com `padding: 20px 22px 24px`. A faixa tem o filtro `.washed`
  (`saturate(0.6) contrast(0.85) brightness(1.1) opacity(0.94)`). Todos os cartões têm a faixa; não há cartão sem foto.
- No formulário do protótipo, o cartão "Imagem" fica na coluna da direita, abaixo do de salvar, com área de 150 px de
  altura e raio 18, "Arraste a imagem"; "Descrição da imagem" é um campo do formulário ("Foto da ação").
- O armazenamento está desligado no `supabase/config.toml`, e `tests/barreiras/banco-local.test.mjs` exige isso. A imagem
  do serviço tem 1,43 GB, que o CI passa a baixar.

## Portão 1: aprovação do gestor, literal (30/12/2026 06:15)

> Change: imagem-das-noticias · Etapa: Portão 1 aprovado · Data: 2026-12-30 06:15
>
> # Portão 1 da `imagem-das-noticias`: APROVADO pelo gestor
>
> Li a entrega, a `proposal.md`, o `design.md`, o `tasks.md`, o `relatorio.md` e as specs `foto-das-noticias`, `camada-de-dados` e `fundacao-e-ci`. Não li os outros quatro deltas nem repeti as medidas M1 a M6. Conferi que o HEAD segue em `dd47304`, com só a pasta da change nova; que a `sharp` 0.35.6 já está no `package-lock.json`; e que produção está na `0022`, pelo meu registro de 26/12, então "só a `0023` na lista" da 7.5 está certo.
>
> O achado do endereço assinado (M2) e o do otimizador (M3) valeram a medida. Os testes dos dois ficam para sempre na suíte.
>
> ## Decisões do gestor
>
> - **Q1 (a).** Inteira, 15 tarefas. Se não couber, a limpeza (Q6) sai para a `painel-de-eventos`, com aviso a mim antes, e o arquivo sem dono vira limite declarado na §3.
> - **Q2 (a).** `sharp` 0.35.6, versão exata. A conferência dos bytes vem sempre antes dela.
> - **Q3 (a), 4 MB**, com a guarda ou, na entrada, a conferência de que o painel está no ar antes de qualquer trabalho com o corpo. O custo na ação de entrar vai à §3, e o guardião o avalia pelo nome.
> - **Q4 (a), 60 segundos.** Só na resposta com a foto; 404 e falha nunca se guardam.
> - **Q5 (a), recusar.**
> - **Q6 (a).**
> - **Q7 (a).** A oitava exceção vale só para leitura; outro método na rota reprova.
> - **Q8 (a), com as condições abaixo.**
> - **Q9 (a), Q10 (a) e Q11 (a)** são só recomendação minha. Implemente assim e deixe marcado "à espera do Gabriel" (Q9 e Q10) e "à espera da liga" (Q11).
>
> ## Condições da Q8
>
> 1. Antes de rodar, o `dev-dados` confirma no código, com arquivo e linha, que o arquivo novo **e o que ele importa** não trocam senha, não pedem link e não mandam e-mail. Se algum fizer isso, vale a (b).
> 2. Primeiro tudo verde no banco local, com o caminho de volta já ensaiado. Só então a `0023` vai ao projeto de teste, pelo líder técnico, e nunca a produção.
> 3. Aplicada ali, a `0023` não se edita mais em silêncio. Se a hospedagem recusar algo, pare e traga a mim: decidimos entre voltar pelo caminho escrito e reaplicar, ou uma migração a mais.
> 4. No fim, contas e arquivos do teste em número igual ao de antes.
>
> ## Ajustes, sem nova rodada da proposta
>
> 1. **2.2, a regra de apagar.** O "nenhuma notícia usa" precisa enxergar as notícias em **rascunho, tirada do ar e arquivada**, e não só as publicadas. Prove a recusa nos quatro estados. Uma arquivada que a regra não visse perderia a foto na limpeza.
> 2. **2.4, a limpeza.** Prove também o caso da gravação sem resposta que tinha dado certo: passadas as 24 horas, a foto em uso continua.
> 3. **2.5, a porta pública.** Um `HEAD` responde como o `GET`, sem revelar a mais; e a resposta de rascunho é igual à de inventada também nos cabeçalhos, e não só no corpo.
> 4. **3.1, a falha da foto.** Se ela não carregar, a descrição aparece legível no espaço reservado, com contraste, em 390 e 1280.
> 5. **4.2, a Q9.** O print com foto e sem foto na mesma linha mostra o vazio de uns 180 px como ele é. É por esse print que o Gabriel decide.
> 6. **5.1, `DADOS-PESSOAIS.md`.** A Q11 entra como "proposta, sem revisão jurídica e sem confirmação da liga".
> 7. **7.1, item da Q11.** Vai ao Gabriel para ele levar à liga, e não como decisão dele sozinho.
>
> ## Os desvios
>
> Aceitos: `imagem_url` fica sem uso e sai na `painel-de-eventos`; a soma das concessões vem para cá; o aviso de 70% vai à change da galeria; e 1.200 px no lugar dos 1.600 do ADR-0001, com o motivo registrado, sem reescrever o ADR. O armazenamento ligado no banco local muda um valor esperado porque o portal passa a usá-lo: não é afrouxar, e os outros quatro serviços continuam exigidos desligados. A foto nova que não se apaga quando o banco fica sem resposta também está certa.
>
> ## Paradas
>
> BLOQUEADO, achado médio ou alto e terceira rodada de qualquer agente param e vêm a mim. Teste apagado, limite afrouxado, caso pulado ou caminho que peça plano pago, também. Fora isso, siga até o Portão 2 local, sem PR.
>
> Do Gabriel, nada agora. Ele ainda não respondeu à lista da `publicar-noticias`; quando responder, transcrevo literal aqui.

**Estado das que não são do gestor:** Q9 e Q10, à espera do Gabriel; Q11, à espera da liga.

## A parada por achado médio: Q12 e Q13, resposta literal do gestor (30/12/2026 10:03)

> Change: imagem-das-noticias · Etapa: Q12 e Q13 decididas · Data: 2026-12-30 10:03
>
> # Para o líder técnico
>
> Li a entrega das 10:00, a seção do `qa-acessibilidade`, a guarda, a `sessao.ts`, as duas portas, a resposta da foto e a ação de salvar. O achado procede, e parar foi certo. O que gravei às 06:15 continua valendo. Não rodei suíte nenhuma.
>
> ## Decisões do gestor
>
> - **Q12 (a), com prova.** A guarda continua a primeira linha e sempre interrompe. O destino novo vale só para o caso `indisponivel` e só na porta da foto do painel. Sem sessão ou sem papel, segue como hoje. A prova pede:
>   1. o caso vermelho do `qa` fica verde: a foto falha, a sessão fica, e o "Salvar" grava o texto;
>   2. a resposta tem status 404, corpo vazio, `private, no-store`, nenhum `Set-Cookie` e nenhum `Location`, lida **no site compilado**, porque o `notFound()` não passa pela `resposta-da-foto.ts`;
>   3. sem sessão e sem papel, a porta continua desviando para a entrada;
>   4. a sessão com o token vencido, quando a renovação falha bem no pedido da foto, também não se perde. Esse caminho passa pelo `src/proxy.ts`;
>   5. a barreira da AS-11 reprova qualquer outro arquivo que use o destino novo.
>
>   Se o item 2 não sair com a (a), está autorizada a **(b)**, sem voltar a mim, desde que a barreira reprove a rota que não pare no "sem resposta". Registre qual das duas ficou, e por quê.
> - **Q13 (a).** As duas paradas entram pelo nome, na ordem da tela, e o valor entra na tabela do D11. Se o Gabriel escolher a (b) na Q10, esse teste muda junto.
> - **O achado baixo:** corrija como propôs, voltando à spec. Prove também que, com a leitura da foto fora do ar, nada é gravado, nenhum arquivo é apagado e o texto fica na tela.
>
> ## Um defeito vizinho, para depois
>
> Na `salvarNoticia` e na `criarNoticia`, se o serviço de contas falha **na hora de salvar**, a guarda apaga o cookie, leva à entrada, e o texto também se perde. Isso já existia antes desta change e não vem da foto, então não entra agora. Declare o limite na §3 e registre no PLANO, na linha da `painel-de-eventos`, que terá o mesmo formulário: com o serviço de contas sem resposta, salvar devolve a tela com o texto, sem gravar nada e sem apagar a sessão. Confira a minha leitura no código antes de registrar.
>
> ## Os riscos da suíte
>
> - **Tempo:** certo não mexer no teto. Na próxima entrega, traga o tempo da suíte inteira medido, e não estimado. Se passar de 8 minutos na máquina, traga junto uma proposta que não corte caso nenhum, para não descobrir isso no PR.
> - **`ENOBUFS`:** se repetir, investigue a causa. Não vale rodar de novo até passar: registre cada rodada, com o resultado.
>
> ## Próximo passo
>
> `dev-dados` corrige os dois achados, `qa-acessibilidade` ajusta o teste da Q13 e roda a suíte do painel inteira, com código 0 e nenhum caso sem rodar. Depois, as medidas da 4.2, o `guardiao-visual`, o `revisor` e o `guardiao-appsec`, até o Portão 2 local, sem PR. Autorizo para isso uma passagem a mais do `dev-dados` e do `qa-acessibilidade`, se o limite de rodadas já estiver no fim. As paradas das 06:15 continuam.
>
> Do Gabriel, nada novo. Ele ainda não respondeu à lista da `publicar-noticias`.

## A resposta do Gabriel sobre a `publicar-noticias`, pendente de confirmação, e os dois ícones: gestor, literal (30/12/2026 11:38)

> As decisões das 10:03 (Q12 e Q13, em `historico/2026-12-30-1003-imagem-das-noticias-q12-e-q13.md`) e as das 06:15 continuam valendo inteiras. Isto se soma a elas.
>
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
>
> ## 3. Os dois ícones: decisão do gestor, reversível
>
> Troque nesta change: **globo** para publicar e o **mesmo globo riscado** para tirar do ar. Concordo com o motivo: a seta de upload colide com o envio da foto, que nasce aqui.
>
> - Só o desenho muda. Nomes, dicas, textos, cores, tamanhos e alvos de 44 px ficam iguais. Nada de dependência nova: o desenho segue o jeito dos ícones que já existem.
> - Os dois precisam se distinguir no tamanho em que aparecem, também sem cor. Confira em 390 e 1280, na folha dos ícones e na vitrine interna.
> - Publicar não divide desenho com "Escolher foto", nem com o ícone de link externo do cartão. Se o globo já tiver outro uso no painel, diga na entrega.
> - Atualize o `REFERENCIA-VISUAL.md` §7 e os prints da lista e dos ícones. Os da `publicar-noticias` arquivada não se reescrevem: a troca fica registrada nesta change.
> - Entra na tarefa 3.2, e o `guardiao-visual` a vê na passagem que já vai fazer. Se ele já passou, só a lista e os ícones se conferem de novo.
>
> O aval dos ícones novos vai ao Gabriel com as telas da foto, no fim da change.
>
> ## 4. Os limites
>
> Ele os achou tranquilos, no mesmo texto a confirmar. Nenhum trabalho novo agora. No PLANO, como ideias sem data: paginação quando passar de 50 notícias, e mostrar no painel quem criou cada notícia.
>
> Siga até o Portão 2 local, sem PR. Quando ele confirmar, transcrevo literal aqui.

## Q15 e a renovação da sessão: gestor, literal (30/12/2026 11:45)

**Q15.** A suíte do painel levou 8 min 37 s medidos. (a) Renomear `servico-fora.painel.ts` para `a-servico-fora.painel.ts`, para o arquivo mais longo começar primeiro. (b) Deixar como está. Recomendada: (a).

> Isto se soma ao que gravei às 06:15, às 10:03 e às 11:38 (cópias em `historico/`). A resposta do Gabriel continua **pendente de confirmação**. Li a entrega das 11:40, a diferença de `renovar-sessao.ts` e de `guarda-do-painel.ts` e a configuração da suíte. Não rodei suíte nenhuma.
>
> ## Q15 (a)
>
> Renomeie para `a-servico-fora.painel.ts`, com o motivo no topo do arquivo.
>
> - Corrija as citações ao nome antigo em `tests/painel/`. Os relatórios já arquivados não se reescrevem.
> - Na rodada final, os mesmos casos, pelo nome, com 0 sem rodar, e o tempo medido.
> - O teto e o número de processos do CI não mudam. Se estourar no PR, pare e traga a mim com o tempo por arquivo.
>
> ## A mudança em `renovar-sessao.ts`: aceita, com três provas
>
> Pelo que li, ela não abre porta: o cookie que fica não dá acesso, porque a guarda pergunta ao serviço de contas a cada pedido. E corrige, para o painel inteiro, uma sessão perdida por falha passageira. Se estas provas já existem, diga onde; se não, acrescente:
>
> 1. com 429 ou 401 na renovação e o token vencido, **nenhuma** página, ação ou porta do painel devolve conteúdo;
> 2. sessão encerrada por "Sair" em outro aparelho, senha trocada, conta banida, apagada ou sem papel continuam recusadas, e o cookie some no fim do caminho, como antes;
> 3. o pedido da foto não estende as 12 horas, nem quando troca o token. **Atenção a este:** pelo código, quando o token muda, `gravarEm` grava o cookie com as 12 horas inteiras, também na porta da foto. Se for assim, diga o efeito real na §3 e no relatório em vez de "não estende"; não precisa mudar o código, porque só acontece com a página aberta e o token vencido.
>
> O `guardiao-appsec` recebe esta mudança pelo nome, com o arquivo e o alcance, "o painel inteiro", e ela entra na lista de mudanças da entrega do Portão 2 local.
>
> ## O que ficou sem prova
>
> - **Páginas sem foto contra a versão antiga:** certo não contornar a barreira. Compare com os prints registrados da `publicar-noticias`, como naquela change, dizendo a origem, e que a fonte do Google pode mudar os pixels.
> - **O painel com foto no WebKit:** faça axe, alvos e foco em 390 no formulário com foto, sem foto e com uma recusa, na passagem do `qa` que aplicar a Q15. É o motor do iPhone, e a diretoria vai mandar foto pelo celular.
> - **A suíte na hospedagem:** fica para a 7.2, como está.
> - **`ENOBUFS`:** 1 em 5 fica registrado. Se voltar na rodada final, investigue antes de entregar.
>
> ## Próximo passo
>
> Termine o `guardiao-visual`, aplique os globos e a Q15, e siga com o `revisor` e o `guardiao-appsec` até o Portão 2 local, sem PR.

## A frase da autorização sai da tela: Gabriel, literal (30/12/2026 12:54, no chat do projeto)

> tire a parte que ta escrito "Só use foto com a autorizaçao de quem aparece nela". nao é necessario fazer todos os testes novamente, só faça a alteraçao mesmo e siga

**Feito pelo líder técnico:** a frase saiu do cartão "Imagem", do `conteudo.ts`, do D9 e da spec. O README, que é o guia de quem usa o painel, continua com a orientação. Testes mudados por isso:
`conteudo.test.ts`, `textos-do-painel.test.ts` e `FotoNoFormulario.test.tsx`, que deixam de esperar a frase.

A mensagem dele não responde à pergunta do coordenador sobre o aval das telas, o risco da busca e os três limites. **Os três continuam pendentes de confirmação.**

## Q16, Q17 e Q18: as perguntas e a decisão do gestor, literais (30/12/2026 13:35)

Q16. As duas correções que faltam pedem `dev-dados` e, depois, a **terceira** passagem do `revisor` e a segunda do guardião. Autoriza?

- (a) Sim: uma passagem do `dev-dados`, uma curta do `qa-acessibilidade`, a terceira do `revisor` e a segunda do guardião. Se uma delas ainda achar algo obrigatório, paro e volto · custo: perto de meia hora.
- (b) Só uma parte · custo: os achados abertos vão ao Portão 2.
- Recomendo (a). Os achados são pequenos e certos, e o `revisor` acertou nas duas vezes.

O que se corrige: (i) numa edição com a foto mudada por outra pessoa, a tela dá "Escolha a foto ou apague a descrição." em vez do aviso de conflito. Nada se perde nem se grava errado, mas a causa dita é falsa. Conferir a versão na mesma leitura, e o conflito vem antes dos erros de campo **da foto**; os dos outros campos continuam primeiro, como hoje. (ii) o tratamento da foto não tem tempo máximo (guardião, A2): medir memória e tempo com a pior foto, e pôr um limite, com a frase que já existe, "Não conseguimos abrir esta foto. Escolha outra.". (iii) um teste do pedido grande a uma página pública (guardião, A1).

Q17. Três casos do painel ficam a 7 ou 8 s do limite de 30 s. Na primeira rodada depois de um reinício do computador, 4 casos o estouraram, com 30 sem rodar; na segunda, com o mesmo código, passaram os 262. Causa não provada.

- (a) `test.slow()` nos três mais longos: o tempo **do caso** passa a 90 s. O teto da suíte não muda · custo: é afrouxar um limite, e por isso não apliquei.
- (b) Dividir cada um em dois ou mais casos, sem perder conferência nem mudar limite · custo: mais uma tarefa do `qa`.
- (c) Não mexer, e trazer a você se estourar no PR · custo: o risco fica para o CI.
- Recomendo (b), junto da Q16: resolve sem afrouxar.

Q18. Se o Supabase falhar ao apagar uma foto, o arquivo fica, fechado ao público, até alguém salvar outra foto (guardião, A3, informativa). Precisa de prazo antes da foto da primeira pessoa real.

- (a) Conferência escrita no README, uma vez por mês, por quem cuida do Supabase, e conferida na `aceite-da-r3` · custo: depende de alguém lembrar.
- (b) Uma limpeza automática por dia · custo: peça nova, com chave e agenda.
- Recomendo (a) agora, com a (b) no PLANO para a change da galeria.

> Li a entrega das 13:35 e as seções do `revisor` e do `guardiao-appsec`. Não rodei suíte nenhuma. O que gravei às 06:15, 10:03, 11:38 e 11:45 continua valendo, menos a frase da autorização na tela, que o Gabriel mandou tirar.
>
> ## Q16 (a), autorizada, com este tamanho
>
> Uma passagem do `dev-dados`, uma do `qa-acessibilidade`, a **terceira** do `revisor` e a segunda do `guardiao-appsec`, as duas em contexto limpo. Achado obrigatório, médio ou alto depois disso: pare e volte.
>
> 1. **O conflito.** Como você propôs: a versão se confere na mesma leitura, e o conflito vem antes dos erros da foto; os dos outros campos continuam primeiro. Prove nos dois sentidos (a outra pessoa tirou a foto; a outra pessoa pôs uma), com e sem JavaScript, com o texto digitado na tela e nenhum arquivo enviado nem apagado. A conferência na leitura não substitui a da gravação, que continua no mesmo comando.
> 2. **O tempo máximo do tratamento.** Meça memória e tempo com a pior foto aceita, sozinha e com 2, 4 e 8 juntas, e escolha o limite a partir da medida. Estourou: a frase que já existe, nada guardado e o texto na tela. **Se poucas juntas passarem de metade dos 2 GB**, está autorizada, sem voltar a mim, uma fila simples no próprio servidor, uma foto por vez, sem dependência nova e com a espera contando no tempo máximo. Diga na §3 que ela vale por servidor, e que a medida é da máquina, e não da Vercel. Se nem assim couber, pare.
> 3. **O pedido grande a uma página pública.** O teste do critério A1, abaixo e acima de 4 MB, e a §3 dizendo que vale para qualquer página.
>
> ## Q17 (b)
>
> Divida os três casos, junto da passagem do `qa` acima. Nenhuma conferência sai, e nenhum limite muda. Entregue a tabela "caso antigo, casos novos", para a contagem maior ficar explicada, e o tempo do caso mais longo depois da divisão. Certo não ter aplicado a (a).
>
> A primeira rodada, com 4 casos estourados, fica no relatório como falha de causa não provada, e não como resolvida.
>
> ## Q18 (a), com um acréscimo
>
> - No README, uma vez por mês e **também no mesmo dia em que alguém pedir para sair de uma foto**: quem cuida do Supabase confere se sobrou arquivo que nenhuma notícia usa. Escreva o passo a passo para quem não programa, com o que fazer se sobrar.
> - No `DADOS-PESSOAIS.md`, o mesmo prazo, junto da Q11, à espera da liga.
> - No PLANO: a conferência na `aceite-da-r3`, antes da foto da primeira pessoa real, e a limpeza automática diária como candidata na change da galeria.
>
> ## A correção do iPhone
>
> A correção está certa e o achado era sério. Pela regra, a terceira passagem do `dev-frontend` devia ter parado e vindo a mim. Fica aceita desta vez e registrada como desvio. Na próxima, grave e pergunte, mesmo com a correção óbvia. Se der, prove também o caso da função ausente no navegador, para o defeito não voltar.
>
> ## O que vai ao Gabriel no fim, pelo que li hoje
>
> - Q10, com a medida do "Salvar" em 1280: 929 px sem foto, contra 243 no protótipo. Traga dois prints, a tela de hoje e o protótipo, com a linha da primeira tela marcada.
> - Os globos, a tela sem a frase da autorização, a Q9 e os textos do D9.
> - A confirmação que ainda falta: telas das duas etapas, risco da busca e os três limites. O risco continua **não aceito**.
>
> ## Próximo passo
>
> Aplicar, passar os dois revisores, fazer a conferência final inteira **uma vez** e entregar o Portão 2 local, sem PR.

## Q19 e Q20: as perguntas e a decisão do gestor, literais (30/12/2026 14:42)

Q19. A porta pública da foto ignora o que vem depois do `?` no endereço. Com a R2 no ar, alguém sem conta pode pedir a mesma foto com `?x=1`, `?x=2` e assim por diante. Cada um tende a ser outra cópia na Vercel, e cada pedido baixa a foto do Supabase de novo. Perto de 17.000 pedidos de 300 KB gastam os 5 GB do mês, e o site fica sem banco. Hoje não é explorável, porque a R2 está desligada.

- (a) A porta só responde ao endereço escrito exatamente como o portal o escreve. Com `?`, ou com letras codificadas (`%61`), dá o mesmo 404 vazio, sem consultar o Supabase · custo: pequeno, `route.ts` e testes. **Não fecha tudo:** a cópia vale 60 s, e quem insistir nos endereços certos ainda gasta a cota, mais devagar. Uma foto de 300 KB pedida sem parar, numa região, dá perto de 430 MB por dia; dez fotos, 4,3 GB.
- (b) A (a), e mais: o servidor guarda os bytes da foto por mais tempo e só pergunta ao banco, a cada pedido, se ela ainda está publicada · custo: peça nova, e a foto retirada fica guardada em mais um lugar, o que mexe no que prometemos a quem pede para sair.
- (c) Não mexer e declarar na §3 · custo: vira risco a aceitar, e só o Gabriel aceita, antes de a R2 ligar.
- Recomendo (a), com o que ela não fecha escrito na §3 e levado ao Gabriel antes de a R2 ligar. A (b) fica no PLANO, junto do aviso de 70% do espaço.

Q20. Corrigir pede a **quarta** passagem do `revisor` e a **terceira** do guardião. Autoriza, e com que tamanho?

- (a) Uma passagem do `dev-dados` para a Q19, os documentos comigo, e os dois revisores olhando **só o que mudou** desde a passagem de hoje. Obrigatório, médio ou alto: paro e volto · custo: perto de 20 minutos.
- (b) Só a Q19, deixando os documentos como estão · custo: o README e a §3 ficam com frases incompletas.
- Recomendo (a). O resto da change já foi lido por inteiro três e duas vezes.

Entram nos documentos, se for a (a): o README avisa que ali nada impede apagar foto em uso, que não há volta, que se compara o código inteiro e que não se mexe na configuração do balde (guardião, baixa), com a hora já na consulta; a §3 diz os três limites do pedido (10 MB do Next, que já existia, 4,5 da Vercel e 4 da ação) e que uma conta da diretoria insistindo com fotos pesadas pode deixar as outras sem salvar foto, com a frase que culpa a foto. Mais as outras notas do `revisor`, de texto. Não proponho frase nova na tela.

> Li a entrega das 14:40, a segunda passagem do guardião, a porta e a `dados-da-foto.ts`, e pedi uma leitura da documentação da Vercel. Não rodei suíte nenhuma. O que gravei antes continua valendo.
>
> ## Q19: nem (a), nem (b). Uma memória curta no servidor
>
> O achado procede, mas a (a) não basta. Pela documentação da Vercel (https://vercel.com/docs/caching/cdn-cache), lida hoje:
>
> - `Accept` e `Accept-Encoding` do pedido separam as cópias por padrão, e também todo cabeçalho que a resposta citar no `Vary`. Quem ataca muda o cabeçalho, com o endereço certo, e tem o mesmo efeito do `?x=1`;
> - pedido com `Authorization` não usa a cópia. Cada um chegaria ao Supabase.
>
> Nada disso se fecha conferindo o endereço. **Decisão:** a porta pública guarda na memória do servidor os bytes da foto aberta, pelo identificador já conferido, por no máximo 60 segundos. Qualquer variação do pedido, por `?`, letra codificada ou cabeçalho, cai na mesma foto.
>
> 1. **O prazo prometido não cresce.** O `s-maxage` e o `max-age` da resposta são o que **resta** dos 60 segundos daquela leitura, e não 60 novos. Confira no caso da última fração: com resto zero, lê de novo. A tela e os documentos continuam dizendo cerca de 2 minutos no pior caso.
> 2. **Pedidos ao mesmo tempo** da mesma foto esperam a mesma leitura.
> 3. **Só a foto aberta se guarda.** 404 e falha, nunca. Assim, publicar aparece na hora.
> 4. **Só na porta pública.** A do painel nunca lê nem escreve ali, e a trava da R2 continua a primeira linha, antes da memória.
> 5. **Teto de tamanho**, de umas 20 fotos de até 1 MiB, saindo a mais antiga. Sem dependência nova, sem disco, sem cópia compartilhada do Next.
> 6. **RP-12:** um teste que conta os pedidos ao armazenamento em N variações de `?`, `%61`, `Accept`, `Accept-Encoding` e `Authorization`, com 1 pedido no total, vermelho sem a proteção; a retirada do ar deixando de abrir dentro do prazo; e a foto do rascunho aberta no painel sem passar a abrir no site.
>
> **Não recuse o `?` nem compare o endereço letra a letra:** a memória já resolve, e seriam duas regras para manter.
>
> **O que continua aberto, e vai escrito na §3:** a memória vale por servidor, e a Vercel pode ter vários; quem insistir em muitas fotos certas ainda gasta a cota, até perto de 430 MB por dia, por foto de 300 KB e por servidor. No PLANO, antes de a R2 ligar: medir na prévia, levar ao Gabriel esse limite, e decidir a (b) com o aviso de 70%. Não é risco aceito: hoje a R2 está desligada, e ela não liga sem essa conversa.
>
> ## Q20 (a), com um item a mais
>
> Autorizadas uma passagem do `dev-dados`, a **quarta** do `revisor` e a **terceira** do `guardiao-appsec`, as duas em contexto limpo, sobre o que mudou desde a passagem de hoje; a memória nova se lê inteira. Se precisar do `qa-acessibilidade` para o caso no site compilado, também. Obrigatório, médio ou alto: pare e volte.
>
> Os documentos entram como você listou, com as notas do `revisor`. O item a mais, com frase que já existe no D9: quando o tempo acaba **na fila**, antes de a foto começar a ser tratada, a tela diz "Não foi possível guardar a foto agora, e nada foi salvo. Tente de novo em alguns minutos.". Quando acaba já tratando a foto, continua "Não conseguimos abrir esta foto. Escolha outra.". Assim ninguém culpa a foto por uma fila.
>
> ## O resto
>
> - A medida valeu: 718 MB por foto, e não os 200 da conta. Corrija o design e a §3 onde ainda disserem 200.
> - A tabela da Q17 está como pedi.
> - Na 7.3, a prévia passa a medir também: quantas vezes o Supabase é lido com variações do pedido, e a memória ocupada por uma foto pesada.
>
> Depois, a conferência final inteira, uma vez, e o Portão 2 local, sem PR.

## Q21: a pergunta e a decisão do gestor, literais (30/12/2026 14:55)



> Li a entrega das 14:55 e o `memoria-da-foto.ts` inteiro. O número 20 foi meu e estava errado: a lista do site mostra até 50. Boa medida. Os seis pontos da Q19 estão no código como pedi.
>
> ## Q21 (a): teto de 60
>
> - **Amarre os dois números.** Um teste fica vermelho se o teto for menor que o limite de notícias da lista pública, com uma folga de pelo menos 10. Assim, quem aumentar a lista um dia descobre na hora.
> - **Repita a medida do rodízio** com 50 e 60 fotos: 1 leitura por foto, no prazo. E com 61, para a §3 dizer o que acontece, com número.
> - **Na §3:** o teto, os até 60 MiB por servidor, e o que não fecha: com mais de 60 fotos publicadas, quem pedir também as antigas pelo endereço certo volta a ler sempre.
> - **No PLANO:** rever antes de a R2 ligar e quando o site chegar perto de 60 fotos, junto do limite que já vai ao Gabriel.
>
> A (c) fica fora: quem insistisse faria a foto sumir para os outros.
>
> Os dois valores esperados que mudaram decorrem da Q19 e da Q20: aceitos. Entram na tabela do D11.
>
> As passagens autorizadas na Q20 continuam valendo, e a memória se lê inteira. Depois, a conferência final uma vez e o Portão 2 local, sem PR.

## Q22 e Q23: as perguntas e a decisão do gestor, literais (30/12/2026 15:22)

Q22. Com a R2 no ar, alguém sem conta pode sortear um código de foto por pedido. Como o 404 nunca se guarda, cada um vira uma consulta ao Supabase, sem teto. Os bytes são poucos, e o custo não foi medido (guardião, média, provável; hoje não é explorável).

- (a) Declarar na §3, medir na prévia e levar ao Gabriel antes de a R2 ligar, junto do limite da cota · custo: o limite continua aberto até lá, escrito e com dono.
- (b) A porta só pergunta ao Supabase pelos códigos que estão nas listas públicas do site · custo: peça nova, com as listas por categoria, e mais uma coisa que precisa vencer quando a foto sai do ar.
- (c) Um teto de pedidos por minuto em cada servidor · custo: quem insistir fecha a foto para os outros, o que você já recusou na Q21.
- Recomendo (a). Guardar o 404 não resolve, porque o código sorteado nunca se repete. A (b) fica no PLANO, ao lado da (b) da Q19.

Q23. Corrigir pede a **quinta** passagem do `revisor` e a **quarta** do guardião. São só textos, e estão abaixo, prontos. Autoriza?

- (a) Aplico os textos abaixo, e os dois conferem só essas linhas. Se pedirem ajuste de palavra, faço e registro, sem outra volta; se acharem defeito de código ou médio, paro · custo: perto de 10 minutos.
- (b) Aplico os textos, e a sua leitura vale como conferência · custo: dispensa a passagem que a regra pede depois de toda correção.
- Recomendo (a).

**Os textos que proponho:**

- **README, a consulta** passa a mostrar **todas** as fotos sem uso, com uma coluna a mais no lugar do filtro: `created_at < now() - interval '1 hour' as pode_apagar`. Passo 3: "se não vier nenhuma linha, não sobrou nenhuma". Passo 4: "se vier alguma, é foto que nenhuma notícia usa. Onde `pode_apagar` diz _false_, ela foi enviada há menos de uma hora, e alguém pode estar salvando: espere completar a hora e rode a consulta de novo, sem dar o pedido por atendido. Onde diz _true_, abra _Storage_…", e o resto como está.
- **§3, a fila:** "a tela quase sempre diz para tentar de novo. A foto que chega à vez com pouco tempo ainda pode receber a frase que culpa a foto."
- **§3, a memória:** "até 60 MiB por servidor nas fotos guardadas, sem contar as que estão sendo lidas ou entregues."
- **§3, a cota, 7.3 e PLANO (Q22 (a)):** "um código inventado, bem formado, consulta o Supabase a cada pedido, sem teto e sem conta, porque o 404 não se guarda. Traz poucos bytes, e o custo não foi medido." A prévia mede o número de consultas e o custo de cada uma.
- **D11:** as quatro mudanças de valor esperado da suíte do painel, efeito da Q19. **Você ainda não as tinha visto:**

| O que se esperava | Antes | Agora |
| --- | --- | --- |
| Cópia permitida pela porta do site | 60 exatos | de 1 a 60, e nunca mais que o que resta |
| Foto trocada, tirada, fora do ar ou arquivada | 404 em até 20 s | ainda abre até o prazo; 404 aos 60 s da leitura, folga de 1 s |
| Retirada, sem cópia, no relógio de verdade | 404 logo | entre 50 e 62 s da leitura |
| Retirada, para quem já a viu | entre 50 e 62 s de quando a viu | entre 50 e 62 s da leitura (mais apertado) |

> Li a entrega das 15:20 e os textos propostos.
>
> ## Q22 (a)
>
> Declarar na §3, medir na prévia e levar ao Gabriel antes de a R2 ligar, junto do limite da cota. **Não é risco aceito:** é limite aberto, com a R2 desligada, e entra no PLANO como condição para ligá-la, com dono (gestor) e com o que se mede: quantas consultas, quantos bytes e quanto tempo cada uma. A (b) fica no PLANO, ao lado da (b) da Q19.
>
> Com isto, o médio do guardião está decidido, e não volta a parar o ciclo se ele o repetir igual. Outro médio, sim.
>
> ## Q23 (a)
>
> Autorizadas a **quinta** passagem do `revisor` e a **quarta** do `guardiao-appsec`, só nas linhas que mudaram, como você propôs. Ajuste de palavra: faça e registre. Defeito de código ou médio novo: pare.
>
> Os textos estão aprovados, com dois retoques:
>
> - **README, passo 4:** depois de "sem dar o pedido por atendido", acrescente que, se a foto é de quem pediu para sair, a pessoa volta **no mesmo dia** para terminar.
> - **README, no começo da consulta:** diga que ela só lê e não apaga nada, para quem não programa não ter medo de rodar.
>
> **As quatro mudanças do D11:** aceitas. Decorrem da Q19, e a última ficou mais apertada.
>
> ## O resto
>
> - A rodada quase inteira, com a cópia vencida, fica no relatório como está: não vale como conferência. Na final, comece da cópia limpa.
> - Depois das duas passagens, a conferência final inteira, uma vez, com os 275 casos, e o Portão 2 local, sem PR.
> - Na entrega, traga a lista do Gabriel já pronta, em linguagem simples: Q9, Q10 com os dois prints, os globos, os textos do D9, a tela sem a frase da autorização, e o que ainda falta confirmar das duas changes anteriores. À parte, a Q11, para ele levar à liga.

## líder técnico: a base dos números (30/12/2026)

Os contadores são os da conferência final da `publicar-noticias`, rodada na mesma madrugada sobre o mesmo código do `dd47304`: `npm test`, 5090;
`npx playwright test`, 969 e 28 pulados; `npm run test:painel:local`, 213; `npm run test:banco:local`, 776. **As suítes não foram rodadas de novo** antes da
1.2. O que se conferiu de novo foi a lista de nomes, guardada fora do repositório: 5090 casos de unidade e 997 de ponta a ponta, que batem; e 775 do banco, um a
menos que o contador. A lista da suíte do painel não sai sem o banco local no ar.

## líder técnico: a `0023` no projeto de teste da hospedagem (30/12/2026, 06:55)

**As condições da Q8, antes de rodar.** (1) `tests/politicas/foto-das-noticias.test.ts` importa `ambiente`, `arquivos`, `clientes`, `colecoes`, `matriz` e
`preparo`. A busca por troca de senha, pedido de link, convite e reenvio nos sete arquivos deu zero. Conta nasce em `clientes.ts:79` e entra em `:89`.
(2) O banco local estava verde (810), com o caminho de volta ensaiado.

| Comando | Código | Resultado |
| --- | --- | --- |
| `npm run banco:migrar -- --projeto teste` | 0 | só a `0023` na lista; `=== EXECUTADO` |
| `npm run banco:rls` | 0 | 478 fatos, iguais aos da lista nominal; armazenamento lido |
| `npm run test:banco -- tests/politicas/foto-das-noticias.test.ts` | 0 | 33 de 33; 20 permissões e 88 recusas |

(4) Antes e depois: 0 contas, 3 notícias, 1 balde e 0 fotos. **A foto retirada deixou de abrir em 92 ms**, com a validade zero no envio: a cópia do Supabase
não a segurou. Os dois nomes de operação funcionam na hospedagem. A `0023` não se edita mais. Produção não foi tocada.

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e 7 deltas em `specs/` (`foto-das-noticias`, nova; `painel-de-noticias`, `pagina-noticias`,
  `leitura-de-noticias-e-eventos`, `escrita-de-conteudo`, `camada-de-dados` e `fundacao-e-ci`) · 20 requisitos (9 novos, 11 modificados), 105 cenários · 15 tarefas,
  mais a seção 7, do fim do grupo
- **Questões em aberto:** Q1 inteira ou dividida · Q2 a biblioteca · Q3 o tamanho do pedido · Q4 a cópia da foto · Q5 imagem com movimento · Q6 o arquivo sem
  dono · Q7 a oitava exceção da guarda · Q8 a prova na hospedagem · Q9 o cartão sem foto · Q10 o lugar do cartão "Imagem" · Q11 a base legal e o prazo.
  Recomendação: (a) em todas. As Q9 e Q10 são do Gabriel, no fim; a Q11, da liga
- **Diferente da direção do líder técnico, a conferir:**
  - quando o banco não responde ao gravar, a foto nova não se apaga: ele pode ter gravado, e a notícia ficaria sem a foto;
  - o banco recusa apagar um arquivo que alguma notícia usa. Não foi medido: a 2.2 o prova;
  - o teste do contrato passa a somar as concessões já aqui, e não na `painel-de-eventos`, porque a `0023` as muda;
  - a prova na hospedagem virou a Q8, porque roda parte do `test:banco` antes da leitura do Gabriel;
  - 1.200 px, e não os 1.600 px do ADR-0001: é três vezes a largura do cartão no celular.
- **Conferido depois pelo líder técnico:** `openspec validate imagem-das-noticias --strict` acusou quatro requisitos com mais de 500 caracteres. O líder técnico encurtou
  os quatro, sem mudar o sentido; no da `camada-de-dados`, a citação da decisão de 18/12/2026 ficou menor. Depois, código 0. Prettier, código 0
- **Incompleto:** não medidos: o peso de uma foto de verdade, a
  cópia do Supabase, as duas cópias somadas, a perda de cor, o tempo a mais no CI e qualquer coisa na hospedagem

## dev-frontend

### 3.1 A foto no cartão, e 3.2 o cartão "Imagem" e o foco (30/12/2026)

- **Arquivos novos**, em `src/features/noticias/`: `componentes/FotoDaNoticia`, `CartaoDaImagem`, `LugarDaFoto` e `AvisoDaLista`; `olhar-a-foto.ts`,
  `copia-da-foto.ts` e `use-foto-escolhida.ts`. Em `src/componentes/ui/`: `CampoDeArquivo` e `CaixaDeMarcacao`, na vitrine em `ArquivoECaixaDemo.tsx`.
- **Arquivos mudados:** `CartaoDaNoticia`, `ConfirmacaoDoPasso`, `NoticiasDaInicial`, `ResultadoDasNoticias`, `FormularioDaNoticia`, `CartaoDeSalvar`,
  `NoticiaArquivada`, `ListaDoPainel`, `MolduraDoCampo`, `telaDaConfirmacao.tsx` e a página da edição.
- **Tokens novos**, e nenhum existente mudou: `--altura-da-foto-da-noticia` (180 px), `--proporcao-da-foto-da-noticia-celular` (16 / 10),
  `--altura-da-previa-da-foto` (150 px) e `--radius-da-previa-da-foto` (18 px), do protótipo; `--espera-da-descricao-da-foto` (1 s), do ajuste 4 do gestor.
- **Prints:** 22, em `prints/depois/`, em 390 e 1280, com fotos geradas por programa e banco falso. O texto do campo vazio sai em inglês porque é do navegador
  do teste.

| Comando                      | Código | Contadores                                                                                    |
| ---------------------------- | ------ | --------------------------------------------------------------------------------------------- |
| `npm run verificar`          | 0      | nenhum erro                                                                                   |
| `npm test -- --maxWorkers=6` | 0      | 5396 passaram, 0 falhas                                                                       |
| `npm run build`              | 0      | nenhum erro                                                                                   |
| `npx playwright test`        | 1      | 966 passaram, 1 falhou (ver abaixo), 28 pulados, 2 não rodaram; antes do último ajuste, no painel |

**O que falha, e eu não mudei:** `banco-com-falha.spec.ts`, "com a resposta guardada, num site à parte". O `tests/e2e/site-a-parte.ts` copia o build, que tem um
atalho para o `sharp`, e o Windows recusa criar atalho (`EPERM`). Três testes ficam sem prova nesta máquina. O arquivo é do `qa-acessibilidade`.

**Valor esperado mudado**, autorizado pelo líder técnico e já no D11: em `FormularioDaNoticia.test.tsx`, a lista exata dos campos ganha `foto` e `foto_descricao`.

**Vermelhos vistos (RP-12)**, um defeito por vez, e todos devolvidos, com as somas dos arquivos conferidas. 3.1: imagem sem descrição; sem espaço reservado, no
computador e no celular; cartão sem foto com área de imagem; link que não cobre a foto; confirmação pela porta do site. 3.2: recusa que apaga o texto; erro não
anunciado; erro não ligado ao campo; prévia por `blob:`; Enter que revisa; sem JavaScript, arquivo que não vai; foco no começo da página. A mais: envio do original;
"Salvar" que não espera a cópia.

**O que a tarefa pediu para dizer:**

- **Redução em curso:** "Salvar" espera a cópia, com "Salvando" na tela, e o original nunca vai. Passados 30 s, ou se a foto não abre, a tela diz isso, e nada é
  enviado. Um JPG de 13,3 MB, com "Salvar" tocado na hora, foi salvo em 1,3 s no WebKit e 1,6 s no Chromium, nesta máquina.
- **O navegador confere antes de reduzir** o formato, o movimento, o tamanho e se o arquivo está inteiro: a cópia, sempre um JPG parado, esconderia isso do
  servidor. Um teste compara as respostas com as do `tratarFoto`, em 14 arquivos.
- **PNG transparente:** com JavaScript, o fundo vira a cor do cartão. Sem ele, a transparência é guardada, e aparece o fundo do cartão atrás. Os dois caminhos não
  dão o mesmo arquivo. Que a cor na tela fica parecida é conclusão de leitura: não foi medido.
- **Foto que não carrega:** a descrição aparece no lugar reservado, com 7,64:1 ou mais, em 390 e 1280, no Chromium e no WebKit. O tamanho dos cartões é o mesmo com
  a foto e sem ela, com e sem JavaScript. 200 caracteres couberam também na prévia de 150 px.
- **Foco depois de "Restaurar":** a causa é que a lista se redesenha no lugar, e o botão usado sai da tela com o foco dentro. No endereço do painel, a página abre
  de novo, com o mesmo efeito. O aviso agora recebe o foco se ele se perdeu, e isso vale para todo aviso da lista.
- **Foco com erro na foto e na descrição:** não era defeito da tela. O print antigo trocava o arquivo por programa, sem abrir a lista de arquivos e sem salvar de novo:
  o foco era o do "Salvar" anterior, quando só a descrição tinha erro. Com a lista aberta de verdade e "Salvar" de novo, o foco vai à foto, no Chromium e no WebKit,
  em 390 e 1280. Ganhou um teste, visto vermelho com o foco no último erro. Os dois prints foram refeitos, com o envio pelo teclado: pelo mouse, o navegador põe o
  foco no campo do arquivo, mas não desenha o contorno.
- **Desistir da foto escolhida:** marcar "Tirar a foto" a solta, e escolher outra desmarca a caixa. O D9 não tem um texto próprio para isso.

**Melhorias propostas, nenhuma feita:** um botão "Não usar esta foto", porque "Ao salvar, ela é apagada" não descreve bem a foto que ainda não foi salva; e o
`tratar-foto.ts` pintar o fundo transparente, para os dois caminhos darem a mesma foto.

**Sem prova:** o cartão sem foto contra a versão anterior compilada. A barreira do Git recusou a cópia dela (`git archive`), e não a refiz por outro caminho. O que se
mediu: tirar da página as regras novas do CSS dá 0 byte de diferença, e o teste confere que nada foi acrescentado ao HTML desse cartão. Também sem prova: Safari e
Firefox de verdade, aparelho e leitor de tela reais, a suíte `tests/painel/` e o banco de verdade.

### 3.3 Os dois globos, e a frase de "Tirar a foto" (30/12/2026)

- **`Icone.tsx`:** `publicar` é um globo, e `tirar-do-ar` é o mesmo globo com um risco. Com as linhas inteiras, o risco sumia em 20 px; por isso elas se abrem em
  volta dele. Só o desenho mudou. Medido na lista, em 390 e 1280: ícone de 20 px, alvo de 44 por 44, a mesma cor, os mesmos nomes, rolagem lateral 0.
- **Sem outro uso:** a vitrine mostra os dois; o link externo e o cartão "Imagem" não têm globo.
- **`CartaoDaImagem.tsx`** (diferença 3 do `guardiao-visual`): "Ao salvar, ela é apagada e não dá para recuperar." só aparece com foto guardada. A caixa aparece
  quando aparecia. Nenhum texto novo, e nenhum valor esperado de teste mudou.
- **Prints**, em `prints/depois/`: novos, `lista-com-globos-*` e `icones-de-perto.png`; refeitos, `formulario-com-foto-escolhida-*`, `formulario-com-recusa-*` e
  `formulario-com-arquivo-que-nao-e-foto-*`. Banco falso, dados inventados e foto gerada. Na folha, o desenho antigo foi posto no navegador, no mesmo botão.

| Comando                      | Código | Contadores                                     |
| ---------------------------- | ------ | ---------------------------------------------- |
| `npm test -- --maxWorkers=6` | 0      | 5468 passaram, 0 falhas (5461 e 7 testes novos) |
| `npm run verificar`          | 0      | nenhum erro                                    |
| `npm run build`              | 0      | nenhum erro                                    |

**Vermelhos vistos (RP-12)**, um por vez, com os arquivos devolvidos e as somas conferidas: o riscado sem o risco; sem o globo; com outro globo; com as linhas inteiras;
o link externo com um globo; a frase sempre; a frase nunca; e a frase que some ao escolher outra foto com uma guardada.

**Sem prova:** `npx playwright test` não foi rodado depois desta mudança; Safari, Firefox e aparelho de verdade (o WebKit do Playwright desenhou os dois igual ao
Chromium). Os `lado-a-lado-formulario-*` do `guardiao-visual`, com foto escolhida e com recusa, ainda mostram a frase antiga.

### Correção depois da primeira passagem do `revisor` (30/12/2026)

- **`copia-da-foto.ts`:** `Promise.withResolvers` saiu. A espera é um `new Promise`, dentro do `try`: qualquer erro vira "não abre", e a promessa não rejeita.
- **`FormularioDaNoticia.tsx`:** a foto recusada no navegador apaga também os erros antigos da foto e da descrição, como já fazia com os outros seis campos.
- **`conteudo.ts`:** o comentário não fala mais do texto da autorização.
- **Mínimos do Next (Safari 16.4 e Chrome 111):** lidos o JavaScript e o CSS que a change levou ao navegador, e o que eles importam; e procurados 12 nomes mais novos no
  JavaScript e no CSS compilados. Nada mais a trocar: o que sobrou está nos remendos do próprio Next.

| Comando                      | Código | Contadores                                      |
| ---------------------------- | ------ | ----------------------------------------------- |
| `npm test -- --maxWorkers=6` | 0      | 5476 passaram, 0 falhas (5468 e 8 testes novos) |
| `npm run verificar`          | 0      | nenhum erro                                     |
| `npm run build`              | 0      | nenhum erro                                     |

**Vermelhos vistos (RP-12):** com o código de antes, a foto sem `Promise.withResolvers` e o erro antigo da descrição; sem o `catch`, os cinco passos que lançam erro.
**Sem prova:** nenhum Safari 16.4 nem Chrome 111 de verdade: a falta da função foi imitada no teste. Os prints `formulario-com-arquivo-que-nao-e-foto-*` são de
antes: ainda mostram "Descreva a foto.", que agora some nesse caso.

### Emenda 1, os cinco pontos de tela (30/12/2026)

- **Sem foto:** faixa lisa em `--color-accent-400`, com `aria-hidden` e o tamanho da foto, 1,67:1 contra o cartão e 3,68:1 contra o anel de foco. Some até 768 px. Se nenhuma notícia da linha tem foto,
  todas ficam com a faixa. A confirmação do painel segue a mesma regra de largura.
- **"Salvar":** no HTML, campos, imagem, salvar. **Ajuste do dev, para o olhar do Gabriel:** acima de 768 px, o lugar da foto no formulário tem 240 por 150 px, porque na coluna larga cortaria a foto muito mais do que o site corta.

| Botão "Salvar", em px, ao abrir | 1280 por 720 | 1024 por 768 |
| --- | --- | --- |
| sem foto | 305 a 349, à vista | 1451 a 1495, fora |
| foto guardada | 305 a 349, à vista | 1536 a 1580, fora |
| recusa nos campos | 389 a 433, à vista | 1605 a 1649, fora |
| conflito, o aviso mais longo | 501 a 545, à vista | 1642 a 1686, fora |

  Em 1024 a tela é de uma coluna, corte que já existia.
- **Um controle só:** `@media (scripting: enabled)`. O campo fica transparente, do tamanho do botão, e o anel aparece no botão. O navegador que não conhece a regra mostra só o campo dele. **Limite:** com
  JavaScript ligado que não carrega, o botão abre a lista de arquivos, e o nome não aparece.
- **"Mostrar mais":** as 50 no HTML, com os cartões feitos no servidor, e o CSS esconde desde o primeiro desenho. 12, 24, 36, 48 e 50; 1 consulta ao banco; nenhuma foto escondida pedida. Se o JavaScript não
  carrega, em 10 segundos o CSS mostra todas e tira o botão. Recarregar a página volta a 12.
- **Textos novos:** "Mostrar mais"; "Mostrando 24 notícias.", só no leitor de tela, com o número da hora; e uma frase da vitrine interna.
- **Comandos:** `npm run verificar`, 0; `npm test -- --maxWorkers=6`, 0, com 5567 em 137 arquivos. No Playwright, uma falha: uma região `status` vazia com 12 notícias ou menos, corrigida.
- **Ocorrência:** a barreira recusou um comando dele, que citava por engano uma escrita no Git. Nada rodou.

### A Q25, o tom da faixa (gestor, 30/12/2026 18:55)

**Q25. Qual lilás fica na faixa da notícia sem foto?** (a) o 400, o de agora; (b) o 300; (c) o 200. Recomendação do líder técnico: (b). **Resposta do gestor, literal:** "Q25: (b), o lilás 300. Vi a comparação. O 300 tira o vão,
continua sendo a cor da liga e deixa o título mandar, também na linha inteira sem foto. O 200 quase some na página." Trocado: `--color-accent-300`, #dcc5e8, com 1,19:1 contra o cartão e 5,17:1 contra o anel de foco. O fio escuro
que ele viu nos cantos era da simulação: no navegador, em 1280, densidades 1 e 2, Chromium e WebKit, nenhum ponto é mais escuro que a faixa. O que o relato da faixa acima diz do 400 vale para antes da Q25.

### O foco depois de "Mostrar mais" em janela baixa: devolvido ao dev (30/12/2026)

O `qa-acessibilidade` achou, com gravidade baixa: o título com o foco ficava todo fora da tela em 683 por 320 e em 640 por 400. Corrigido: o cartão continua sendo trazido à
vista, e, se o título ainda ficar fora da janela ou atrás do cabeçalho, ele vai ao meio dela. Medido em 683x320, 640x400, 640x450, 320x568, 390x844 e 1280x720, no Chromium e no WebKit: 100% do título à
vista nas doze. Três casos novos de unidade; `npm run verificar` e 656 testes da feature, com 0. **Sobra, e fica:** com o botão no alto da janela do celular, o topo da foto do cartão novo entra atrás do
cabeçalho, e 86% dele se vê; o título e o texto, inteiros.

### A abertura medida de novo, com 50 notícias e as fotos tratadas pelo código de verdade: líder técnico (30/12/2026)

Celular em 390 por 844, 1,6 Mbps, 150 ms, processador 4 vezes mais lento, mediana de 3, com as 9 imagens da Q24 em rodízio, que dão 77 KB em média.

| Primeira foto | Aparece em | Antes de rolar | À vista | Salto |
| --- | --- | --- | --- | --- |
| 105,8 KB, no piso | **3,07 s** | 570 KB, 4 fotos | 12 de 50 | 0 |
| 88,8 KB | **2,58 s** | 569 KB, 4 fotos | 12 de 50 | 0 |
| 69,5 KB | 2,07 s | 541 KB, 4 fotos | 12 de 50 | 0 |

Rolando as 12: 1,16 MB. Revelando as 50: 3,96 MB, contra 11,2. **Lighthouse 13.9.0, perfil de celular, 3 rodadas:** desempenho 96, 98 e 99; acessibilidade e SEO 100; maior item em 2,2, 2,1 e 2,1 s, com a
primeira foto de 105,8 KB. O Lighthouse calcula a rede lenta, e a tabela a aplica de verdade: por isso os números diferem. **O critério de 2,5 s não se cumpriu por inteiro:** cumpriu-se com a foto de 69,5 KB, e não com a de 88,8 KB (2,58 s) nem com a do piso, de
105,8 KB (3,07 s). **Aceito pelo gestor em 30/12/2026 18:55:** "Aceito porque o texto aparece em cerca de 1 s, o Lighthouse dá 2,1 a 2,2 s e baixar mais a qualidade prejudicaria o cartaz. Não mexa mais no peso."

## dev-dados

### 1.2 A herança do servidor, itens a, c, d e f (30/12/2026)

- **Migrações:** nenhuma · **tabelas:** nenhuma mudou
- **a.** `publicado` saiu do contrato das notícias (`contrato-de-escrita.ts`). `criar` e `alterarComVersao` o recusam com 0 pedidos ao banco; só
  `mudarSituacaoDaNoticia` o grava. Nos eventos, o campo continua aceito
- **c.** "Com link" usa `enderecoSeguro` (`features/noticias/dados.ts`)
- **d.** A falha dentro do `after` deixa `[noticias] resposta guardada nao expirada: segunda vez` (`resposta-guardada.ts`). O tipo é um texto fixo, e não o nome
  do erro do Next
- **f.** `endereco-seguro.ts` recusa só pontos, e usuário ou senha antes do domínio. Vale nas duas pontas, em notícias e eventos. `@` só depois do domínio continua aceito
- **RP-12, vistos vermelhos antes do código:** 41 casos de unidade e 1 no banco local. `criar` e `alterarComVersao` aceitavam `publicado`, com pedido ao banco; "Com
  link" verdadeiro para `https://`; nenhuma linha no registro na falha do `after`, nas duas funções; `https://...`, `https://a@b.org/` e `https://a:b@c.org/` aceitos
  ao gravar e na leitura, em notícias e eventos; e a lista de campos fora do contrato. Os três casos do formulário foram vistos vermelhos de novo depois de
  mudarem de lugar
- **Comandos:** `npm run verificar` 0 · `npm test` 0, 5145 (base 5090, 55 a mais) · `npm run test:banco:local` 0, 777 (base 776, 1 a mais), 1018 células: 296 de
  permissão e 722 de recusa, com publicar e tirar do ar entre elas. Recusas por contrato com 0 pedidos: 97
- **Valores esperados mudados:** só os da tabela do D11. Em "fora do contrato", a lista por enquanto é `arquivado`, `corpo`, `imagem_url` e `publicado`: `imagem_url`
  sai na 2.1, quando a `0023` revogar a escrita dela
- **Além do pedido:** o endereço com espaço, tabulação ou quebra de linha dentro do domínio também é recusado, porque o navegador apaga a tabulação e a quebra, e
  `https://conhecido.org<tabulação>@outro.example` passaria. Também é recusado o nome vazio, como `https://..org`. O README de `src/lib/supabase/` foi atualizado
- **Limite do item d:** o Next só anota o pedido dentro do `after` e o entrega ao cache depois que a função acaba. Se for essa entrega que falhar, a linha fixa não sai, e o erro fica
  com o Next. Lido em `after-context.js` e `revalidation-utils.js`, do Next 16.5.3; não provocado num servidor. O cenário "A segunda vez falha" fica coberto só em parte
- **Incompleto:** não rodados: `banco:rls` e `banco:tipos:check` (sem migração), `npm run build`, `npx playwright test` e `test:painel:local`

### 2.1 e a parte local da 2.2: a migração `0023` e as regras da foto (30/12/2026)

- **Estado:** 2.1 feita. Da 2.2, só a parte do banco local; falta a hospedagem
- **Dois valores esperados mudados depois**, autorizados pelo líder técnico e acrescentados por ele ao D11: `producao-sem-exemplo.test.mjs`, de 22 para 23 migrações; e
  `migracoes-de-acesso.test.mjs`, em que `noticias` passa a "todas menos as quatro do banco e `imagem_url`", com a exigência de que ela não esteja entre as graváveis.
  Visto vermelho com uma migração de prova, já apagada, que devolvia essa escrita
- **Migração:** `0023_foto_das_noticias.sql` · **tabelas:** `noticias` (`foto_arquivo`, `foto_descricao`; `imagem_url` sem escrita pela diretoria), o balde
  `fotos-das-noticias` e quatro regras em `storage.objects`
- **Comandos:** `npm run test:banco:local` 0, 810 testes (base 777), 1128 células: 316 de permissão e **812 de recusa**; dentro dele, o verificador: **478 fatos** (base
  469), sobram 0, faltam 0 · `npm run verificar` 0 · `npm test` 0, 5172 (base 5145) · os tipos gerados do banco local só diferem dos versionados na forma, com as 6 linhas novas iguais
- **`foto-das-noticias.test.ts`:** 33 testes, 20 permissões e **88 recusas**; contas, notícias, baldes e fotos iguais antes e depois, também com um caso que falha e com
  as regras abertas de propósito. Interrompido, deixa restos, e a execução seguinte os apaga. A foto retirada deixou de abrir em 4 ms, no banco local
- **RP-12, no verificador (código 1):** regra a mais, regra a menos, balde público, tipo a mais, limite maior. **No contrato:** `revoke` ignorado, 7 vermelhos
- **RP-12, nas regras:** sem o papel: leitura 7 vermelhos, envio 1, apagar com a leitura 13; sem a operação: visitante 2 (assinar e listar), leitura da diretoria 1
  (assinar), envio 1 (envio assinado); sem o "nenhuma notícia usa" 6, com os quatro estados; com o uso visto só nas publicadas 5
- **Vermelho que NÃO apareceu na suíte, só no verificador:** a regra do visitante sem "publicada", ou sem "arquivada". A política de `noticias` já esconde a linha, e a
  suíte passa com 33 de 33. Com essa política também aberta, 3 e 1 vermelhos. O mesmo com apagar sem a operação e com uma regra de alterar a mais
- **Caminho de volta ensaiado:** esquema idêntico ao de antes, fora o balde vazio; com arquivo no balde, para sem mudar nada; a `0023` se aplica de novo depois
- **Desvios:** o envio aceita só `object.upload`, para recusar também o envio assinado; `on conflict do nothing` no balde; os campos da foto já entraram no contrato;
  `clientes.ts` ganhou `apagarConta`
- **Para a 2.4:** apagar uma foto em uso, pela biblioteca, volta **sem erro**, com a lista vazia. Quem apaga confere quantos saíram
- **Sem prova:** tudo na hospedagem: aplicar a `0023`, os nomes de operação, o texto das regras no catálogo e a cópia guardada pelo Supabase. Não rodados:
  `banco:tipos:check`, `test:painel:local`, `npm run build` e `npx playwright test`

### 2.3 O tratamento da foto, e 2.4 Pôr, trocar, tirar e limpar (30/12/2026)

- **Estado:** as duas feitas, com a limpeza · **migrações:** nenhuma · **tabelas:** nenhuma mudou
- **Arquivos novos:** `src/lib/utils/tratar-foto.ts`; `dados-da-foto.ts` e `regras-da-foto.ts`, em `src/features/noticias/`; e os testes `tratar-foto.test.ts`,
  `acoes-da-foto.test.ts`, `tests/banco/foto-do-painel.test.ts`, `tests/banco/fotos-geradas.ts` e `tests/barreiras/tamanho-do-pedido.test.ts`
- **Comandos:** `npm run verificar` 0 · `npm test` 0, **5286** (base 5172) · `npm run build` 0 · `npm run test:banco:local` 0, **827** (base 810), 1128 células: 316 de
  permissão e 812 de recusa; verificador com **478 fatos**, sobram 0, faltam 0 · `npm audit` 0 vulnerabilidades · scripts de instalação no lock: os mesmos 2 de antes
- **`npm run test:painel:local` 1:** 191 passaram, 3 falharam e 21 não rodaram, porque esperam os outros. As 3 falhas são o limite que passou de 1 MB para 4 MB:
  `pedidos-das-noticias.painel.ts` (514 e 518, no D11) e **`noticias.painel.ts` (341), que não está no D11**
- **Foto gerada com muito detalhe, 4000 × 3000:** de 3100 KB para 421 KB, em 163 a 229 ms. No site compilado, 0,7 e 1,1 s do toque até a lista

**RP-12, um defeito plantado de cada vez, e devolvido:**

- **2.3, 12 vermelhos em 12:** sem a conferência dos bytes (SVG, AVIF, TIFF e GIF aceitos); sem o limite de pontos; cortada aceita; animada aceita, em WebP e em PNG;
  orientação perdida; localização na saída; original guardado quando o tratamento falha; peso não conferido antes de ler; sem a segunda qualidade; sem o limite do peso
  guardado; foto pequena aumentada
- **2.4, 17 vermelhos em 17:** antigo apagado antes de gravar; novo apagado sem resposta; novo sobrando no conflito; identificador lido do pedido; descrição sem foto;
  foto sem descrição; arquivo tratado antes da guarda e antes da origem, em criar e em salvar; limpeza com menos de 24 h; limpeza sem perguntar pelo uso; identificador
  no registro; apagar sem contar quantos saíram; pedido sem cancelar; sinal ignorado; limite do pedido no padrão
- **No banco local, 6 vermelhos em 6:** os três da ordem, o identificador do pedido, as 24 h e o uso. O das 24 h saiu **verde** na primeira vez: o teste olhava o arquivo
  recém-criado. Passou a olhar 23 horas à frente, e ficou vermelho
- **Defeito achado ao conferir o Next, e corrigido:** com JavaScript, o Next entrega o campo sem foto como um arquivo de 0 bytes chamado `undefined`. Toda gravação sem
  foto seria recusada. Visto vermelho, e conferido no site compilado, com e sem JavaScript

**A tabela do D5, no banco e no balde (25 situações conferidas):** envio falha; conflito; recusada; inválida; sem resposta, tendo gravado ou não; e apagar falha, da antiga e
da nova. **Ajuste 2:** a gravação sem resposta que deu certo mantém a foto em uso um dia depois, em criar e em salvar. O tempo não foi envelhecido no arquivo: a limpeza
recebe a hora de amanhã (`apagarFotosSemDono(agora)`). Só na prova do site compilado um arquivo foi envelhecido, com `update storage.objects set created_at`, no banco local

**O que vem antes do corpo (ajuste da Q3).** A guarda, ou a conferência de que o painel está no ar, é a primeira instrução das dez ações:

| Arquivo                                       | Ação e linha                                                                                             | O que confere            |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------ |
| `features/entrada/acoes.ts`                   | `entrar` 41                                                                                              | `exigirPainelNoAr`       |
| `features/entrada/acoes.ts`                   | `sair` 60                                                                                                | `exigirPapelDaDiretoria` |
| `features/entrada/acoes-da-recuperacao.ts`    | `pedirLink` 38 · `trocarSenha` 60                                                                        | `exigirPainelNoAr`       |
| `features/noticias/acoes.ts`                  | `criarNoticia` 124 · `salvarNoticia` 150; a origem em 125 e 156; a foto só é aberta em 127 e 159         | `exigirPapelDaDiretoria` |
| `features/noticias/acoes-da-situacao.ts`      | `publicarNoticia` 49 · `tirarNoticiaDoAr` 55 · `arquivarNoticia` 61 · `restaurarNoticia` 67              | `exigirPapelDaDiretoria` |

**Mas o Next já leu o corpo antes disso** (`action-handler.js`, 16.5.3): confere a origem e o nome da ação, e lê o pedido inteiro para a memória, até o limite, para
montar os campos. Só então chama a nossa função. O limite vale para **todas** as ações: qualquer pessoa, sem conta, pode fazer o servidor guardar até 4 MB por pedido em
`entrar`, onde antes era 1 MB. O que a guarda impede é abrir a foto. Isso o nosso código não muda, e fica para o guardião avaliar pelo nome

**O contrato para a 3.2:**

- Campos: `foto` (arquivo), `foto_descricao` e `tirar_foto` com o valor `sim` (`CAMPOS_DA_FOTO`, em `tipos.ts`)
- `estado.foto ?? FOTO_VAZIA`: `descricao`, `tirar`, `erros.foto`, `erros.foto_descricao`, `escolherDeNovo` e `naoGuardada`. Os erros vêm com o aviso `invalida`, junto com
  os dos seis campos
- `escolherDeNovo` é verdadeiro sempre que o pedido trazia uma foto e nada foi salvo. Com JavaScript, a tela decide se ainda tem a foto
- `naoGuardada` vem com o aviso `recusada`: a tela mostra `TEXTOS_DA_FOTO.naoGuardada` no lugar da frase dele
- A foto salva está em `NoticiaParaEditar.foto` (`arquivo` e `descricao`), e não no estado
- Textos do D9 em `conteudo.ts`, marcados provisórios: `TEXTOS_DA_FOTO` e `ERROS_DA_FOTO`

**Desvios:**

- Três arquivos novos, onde o D12 cita `dados.ts` e `regras.ts`; `conteudo.ts` mudou, a pedido
- A falha do envio não ganhou aviso novo: `textos-do-painel.test.ts` exige a lista exata dos avisos e não está no D11. A 3.2 precisa dessa autorização para pôr os textos lá
- Valor esperado mudado: a consulta em `dados-do-painel.test.ts`, com os dois campos da foto (D11). `imagem_url` continua lida até a 2.5
- Editar sem escolher foto custa uma leitura a mais no banco, para saber se a descrição é obrigatória. Se ela falhar, nada é salvo, e o aviso é `recusada`

**Incompleto ou sem prova:**

- Tudo na hospedagem: a `sharp` no Linux da Vercel, o tempo lá e a cópia guardada pelo Supabase. No pacote, ela só acompanha as páginas de nova e de editar
- O envio que não respondeu pode ter deixado um arquivo sem dono. Ele fica, privado, até alguém salvar outra foto, 24 horas depois
- O pedido acima de 4 MB num site de pé: é dos dois arquivos do `qa` acima
- Sugestão ao `qa`: pôr `ERROS_DA_FOTO` nas frases de `tests/acoes-do-painel.ts`

### 2.5 As duas portas, a leitura pública e o otimizador (30/12/2026)

- **Estado: feita** · **migrações:** nenhuma · **tabelas:** nenhuma mudou
- **Arquivos novos:** as rotas `src/app/(site)/(publicas)/noticias/foto/[arquivo]/route.ts` e `src/app/(painel)/painel/noticias/foto/[arquivo]/route.ts`;
  `resposta-da-foto.ts` e `endereco-da-foto.ts`, em `src/features/noticias/`; e os testes `src/app/portas-da-foto.test.ts`, `tests/banco/portas-da-foto.test.ts` e
  `tests/barreiras/otimizador-de-imagens.test.ts`
- **Mudaram:** `dados.ts`, `dados-da-foto.ts`, `tipos.ts`, `next.config.ts`, o banco falso do e2e, a barreira da AS-11 e os testes da leitura. No `CartaoDaNoticia.tsx`, só o comentário
- **Comandos:** `npm run verificar` 0 · `npm test` 0, **5329** (base 5286) · `npm run build` 0 · `npm run test:banco:local` 0, **833** (base 827), 1128 células:
  316 de permissão e 812 de recusa; verificador com **478 fatos**, sobram 0, faltam 0 · `npx playwright test --no-deps noticias.spec.ts noticias-estados.spec.ts` 0, 26 passaram

**Valor esperado mudado depois**, autorizado pelo líder técnico e acrescentado por ele ao D11: `telas-com-sessao.test.tsx`, a lista exata das rotas embaixo de `/noticias` no painel,
que ganha `foto/[arquivo]/route.ts`, e só ela. Antes disso, `npm test` saiu com 1: 5328 passaram e esse falhou

**RP-12, 19 vermelhos em 19, um defeito de cada vez, e devolvido** (o `git diff` ficou igual antes e depois):

- **Os oito da tarefa:** porta pública com sessão; sem a trava da R2; recusas diferentes entre si (a malformada, e a recusa do banco dita como falha); 404 com cópia; tipo do
  armazenamento repassado; porta do painel sem guarda; `imagem_url` ainda lida; otimizador sem a lista
- **A mais:** guarda depois da leitura; `DELETE` na rota pública; porta do painel com cópia; sem `nosniff`; pedido sem cancelar; nome antigo da lista guardada; identificador
  malformado entregue à tela; otimizador com curinga; `<Image>` com outro arquivo; endereço do site na prévia do painel
- Rascunho e inventada já chegam iguais do armazenamento. Por isso o defeito plantado foi na malformada e na recusa, e não no rascunho

**As respostas, lidas no site compilado, com o armazenamento falso.** Todas têm ainda o que o site põe em tudo: `Strict-Transport-Security`, `Permissions-Policy`, `Referrer-Policy`,
`Content-Security-Policy` e `Vary`. No painel, também `X-Robots-Tag: noindex, nofollow`, `Cross-Origin-Opener-Policy` e o cookie da sessão renovado

| Porta e caso | Código | `Cache-Control` | `Content-Type` | Corpo |
| --- | --- | --- | --- | --- |
| Site, publicada | 200 | `public, max-age=60, s-maxage=60` | `image/webp` | a foto |
| Site, rascunho, inventada, malformada, `.png` ou `.webp` no fim | 404 | `private, no-store` | nenhum | vazio |
| Site, armazenamento fora ou mudo (5,0 s) | 503 | `private, no-store` | nenhum | vazio |
| Site, R2 desligada | 404 | sem extensão, a página do site; com extensão, `private, no-store` | — | a página do site; com extensão, vazio |
| Painel, com sessão, qualquer situação | 200 | `private, no-store` | `image/webp` | a foto |
| Painel, inventada ou malformada | 404 | `private, no-store` | nenhum | vazio |
| Painel, sem sessão, as quatro iguais | 307 | `private, no-store` | nenhum | vazio, para `/entrar`; na prévia, `/painel/entrar` |
| Site, `POST`, `PUT`, `PATCH` e `DELETE` | 405 | nenhum | nenhum | vazio |

- `X-Content-Type-Options: nosniff` em todas. Nenhum cabeçalho do armazenamento passou
- Rascunho, inventada, malformadas e `.rsc`: respostas idênticas por inteiro, fora o número sorteado da política de conteúdo, que muda a cada pedido. Com `.png`, a política é a
  das páginas sem interruptor, igual exista ou não a foto
- `HEAD` igual ao `GET`, fora o `Transfer-Encoding`, que só existe com corpo
- `OPTIONS` responde 204 com `Allow: GET, HEAD, OPTIONS`. É do Next, igual para todo endereço, e não chega à rota
- **Otimizador:** a foto é recusada (400) nos dois endereços, com busca, com `..`, com barra invertida e com o site por extenso. A logo e o ícone do e-mail saem com 200. Endereço que
  passa pela foto e termina na logo devolve a logo

**O contrato para a 3.1:**

- `NoticiaPublica.foto` é `{ arquivo, descricao }` ou `null`. Sem uma das duas, ou com identificador malformado, vem `null`
- `enderecoDaFoto(lado, foto.arquivo)`, em `endereco-da-foto.ts`. Nas páginas do site, `'site'` escrito: na prévia, o lado do pedido é `junto`, e daria a porta do painel. Nas
  telas do painel, o lado do pedido
- Usar `<img>`, e não `next/image`, que recusa a foto. 404 e 503 vêm sem corpo: a tela cuida da imagem que não carrega
- No banco falso, só a notícia 301 tem foto. Modos novos: `fotos-fora` e `fotos-mudas`; contagem em `fotos`

**Desvios:**

- **A política de conteúdo não foi fechada.** O Next descarta a da rota quando `src/proxy.ts` ou `next.config.ts` já puseram uma. Fechar pede mexer no `proxy.ts`, fora do D12
- Dois arquivos novos na feature, onde o D12 cita três nomes. E sete testes de tela com `foto: null` no lugar de `imagemUrl: null`, para compilar; só o do cartão está no D11
- `imagem_url` saiu da leitura. A coluna fica no banco, como decidido

**Incompleto ou sem prova:**

- Tudo na hospedagem: a cópia de 60 segundos na Vercel e a junção dos cabeçalhos lá
- O resto do e2e com o banco falso novo, e `test:painel:local`, não rodaram nesta tarefa
- **Lido no código, não medido:** a guarda encerra a sessão quando o serviço de contas não responde. Agora uma foto carregando também a chama, e pode encerrá-la
- Sugestão ao `qa`: um caso permanente do otimizador no site compilado. O meu foi um script fora do repositório; o teste que ficou chama a função do Next

### 4.3 A porta da foto sem o serviço de contas, e o banco fora ao salvar (30/12/2026)

- **Estado: feita a parte do `dev-dados`** · **migrações:** nenhuma · **tabelas:** nenhuma mudou · **Q12: ficou a (a).** A resposta pedida saiu com ela, e a (b) não foi precisa
- **Comandos:** `npm run verificar` 0 · `npm test -- --maxWorkers=6` 0, **5461** (base 5396) · `npm run build` 0 · `npm run test:banco:local` 0, **833**, 1128 células: 316 de
  permissão e 812 de recusa; verificador com 478 fatos, sobram 0, faltam 0 · suíte do painel, só 8 casos do Chromium no banco local, 0, 8 passaram, com os três que estavam vermelhos

**Correção 1.** `exigirPapelDaDiretoria('naoEncontrada')`: com o serviço de contas sem resposta, `notFound()` antes de apagar o cookie. Só a porta da foto o usa.
**A guarda sozinha não bastava.** Medido no site compilado, o `src/proxy.ts` fazia duas coisas, corrigidas em `renovar-sessao.ts`:

- com o token válido, regravava o cookie, igual, para estender as 12 horas. Na porta da foto, agora só grava se o token mudou, **também quando a foto abre**: quem estende é a página
- com o token vencido e resposta 429 ou 401 na renovação, apagava a sessão e desviava à entrada. Agora só a recusa da conta apaga. **Vale para todo o painel;** nas páginas e
  ações, a guarda segue levando à entrada

**A resposta, no site compilado, com um serviço de contas falso:** 48 pedidos (painel e prévia; 503, 500, 429, 401, mudo e sem conexão; token válido e vencido; GET e HEAD), os 48 iguais:
404, corpo de 0 bytes, `Cache-Control: private, no-store`, sem `Set-Cookie`, sem `Location`, com `nosniff`. Antes da correção do proxy, 32 dos 48 falhavam. Demora: até 5,0 s com o
serviço mudo ou com o token vencido. Sem sessão e sem papel: 307 à entrada, como antes; sem papel, o cookie sai.

**A barreira da AS-11** lê a guarda em todo `src/`: o destino novo só passa no GET da porta. Constante, conta, escolha, outro nome, `import *` ou a guarda entregue a outra função reprovam.

**Correção 2.** Em `acoes.ts`, a leitura da foto que cai devolve `indisponivel`: "Não recebemos a confirmação", com o link da versão salva. Nada gravado, nenhum pedido ao armazenamento, e texto,
descrição e versão de volta. O mesmo ao trocar e ao tirar (`salvarComFoto`, em `dados-da-foto.ts`), autorizado depois pelo líder técnico: um GET ao banco, e nada enviado, gravado nem
apagado. A leitura não diz por que falhou: a sessão que acaba bem nela também recebe essa frase. O envio que falha (`foto-nao-guardada`) não mudou.
**Valores esperados mudados,** que o líder técnico registra no D11: `acoes-da-foto.test.ts`, "trocar", "tirar" e "só a descrição", de `recusada` para `indisponivel`.

**RP-12, 11 vermelhos em 11, devolvidos** (somas iguais): a guarda apagando o cookie na porta (11 casos); a porta com a guarda das páginas (3); o 404 também sem sessão ou papel (10); outra página
com o destino (2), e por constante (1); a leitura que cai dando `recusada` (3), e ignorada (3); o mesmo ao trocar e tirar (2 e 2); 429 e 401 apagando a sessão (6); a foto estendendo o cookie (1).

**Incompleto ou sem prova:**

- Trocar e tirar com o banco inteiro fora foram provados nos testes de unidade, e não pela tela
- Se o token se renova e o serviço cai logo depois, no mesmo pedido, o 404 leva `Set-Cookie` com o token novo. É de propósito: sem ele, a sessão se perderia. Lido no código, não medido
- A suíte do painel inteira, o e2e e a hospedagem não rodaram nesta tarefa

### 4.5 O conflito antes do erro da foto, e o tempo máximo do tratamento (30/12/2026)

- **Estado: feita a parte do `dev-dados`** · **migrações:** nenhuma, e a `0023` com a mesma soma (`b77f768d…`) · **tabelas:** nenhuma mudou
- **Comandos:** `npm test -- --maxWorkers=6` 0, **5499** (base 5476) · `npm run verificar` 0 · `npm run build` 0 · `npm run test:banco:local` 0, **835** (base 833); verificador com 478
  fatos, sobram 0, faltam 0
- **Valor esperado de teste antigo mudado:** nenhum. O banco falso de `acoes-da-foto.test.ts` passou a responder conforme a versão pedida

**O conflito.** `fotoDaVersao`, em `dados-da-foto.ts`, lê a foto pedindo ao banco a linha naquela versão, como a gravação. Sem linha, mudou ou não existe mais: `conflito`, com o texto e a
descrição de volta. Com outro campo errado, vem o erro dele, e nenhum da foto. A gravação não mudou. Trocar e tirar também não: ali quem dá o conflito é a gravação.

**As medidas.** Um processo por medida, Windows, Node 22, 20 núcleos; pico de memória do processo inteiro, com perto de 80 MB dele antes da foto. A pior de 10 fotos geradas: PNG
entrelaçado, 16 bits, com transparência, 7070 × 7070, 3,3 MB, que passa pelas duas qualidades. Entre parênteses, com a biblioteca em 1 núcleo, mais perto da Vercel

| Juntas | Antes: memória | Antes: tempo da última | Com a fila: memória | Com a fila: tempo da última |
| --- | --- | --- | --- | --- |
| 1 | 718 MB (563) | 2,9 s (2,8) | 707 MB (546) | 1,8 s (1,7) |
| 2 | 1349 MB (1061) | 3,1 s (3,0) | 730 MB (574) | 3,5 s (3,4) |
| 4 | 2540 MB (2008) | 3,8 s (3,3) | 749 MB (575) | 7,0 s (6,9) |
| 8 | 2616 MB (2036) | 7,2 s (6,9) | 777 MB (617) | 14,1 s (13,8) |

- **A fila entrou:** duas juntas já passam de 1 GB. Uma por vez, no servidor inteiro, e não por página. Ela anda quando a biblioteca acaba, e não quando a resposta volta
- **O limite: 20 s,** com a espera. A conta: a pior foto leva 2 s; num servidor três vezes mais lento, 6 s; cabem três na fila. A função da Vercel para em 300 s, no Hobby, sem
  `maxDuration` no repositório (vercel.com/docs/functions/configuring-functions/duration, lido em 30/12/2026)
- **A foto só é virada depois de reduzida.** Do jeito de antes, o limite da biblioteca não parava uma foto com orientação: numa de 400 milhões de pontos, com limite de 1 s, ela trabalhou os 16 s.
  Agora para em 3,5 s. O resultado é igual, ponto a ponto, nas 8 orientações, em cinza, CMYK, P3 e paleta. A segunda qualidade já não abre a foto de novo
- **Se a biblioteca não parar,** a fila anda 10 s depois da hora dela

**RP-12, 13 vermelhos em 13, devolvidos:** o conflito sem conferir a versão, nos dois sentidos, na unidade e no banco local; a notícia que não existe; o conflito antes dos outros campos; a biblioteca sem
limite (trabalhou 28,8 s); a resposta sem hora; sem fila; a fila presa por um erro, e por quem não acaba; a fila só do módulo; a fila andando com a resposta; a espera fora do tempo; sem espelhar.
"Sem fila" saiu **verde** no caso das duas fotos juntas, na primeira vez: no mesmo instante, o Vitest dá à segunda a biblioteca de verdade, que não conta. O caso foi corrigido e ficou vermelho

**Incompleto ou sem prova:**

- Memória e tempo na Vercel: a medida é desta máquina. A fila vale por servidor; dois servidores tratam duas
- A biblioteca só para entre um pedaço e outro da imagem: abrir um PNG entrelaçado vai até o fim, perto de 1 s aqui. E conta segundos inteiros: pode parar até 1 s depois da hora
- Que a foto continue virada só no fim, para o limite valer, está no comentário e na medida, e em nenhum teste
- O conflito pela tela, com e sem JavaScript, é do `qa`. O e2e e a suíte do painel não rodaram

### 4.6 A memória curta da porta pública, e a frase da fila (30/12/2026)

- **Estado: feita, com o teto da Q21 (a)** · **migrações:** nenhuma, e a `0023` com a mesma soma (`b77f768d…`) · **tabelas:** nenhuma mudou
- **Comandos:** `npm test -- --maxWorkers=6` 0, **5532** (base 5499) · `npm run verificar` 0 · `npm run build` 0 · `npm run test:banco:local` 0, **836** (base 835); verificador com 478 fatos,
  sobram 0, faltam 0 · `npx playwright test --project=noticias-estados --no-deps` 0, 7 casos. O resto do e2e e a suíte do painel não rodaram. O build, o banco
  e o Playwright são de antes da Q21, que só mudou o número do teto

**A memória** (`memoria-da-foto.ts`): os seis pontos da Q19. O prazo conta pelos dois relógios do servidor, e vale o que andou mais, porque um pode parar com o servidor suspenso. Na prática, a primeira
resposta diz 59, e não 60. Teto: 60 × 1 MiB = 60 MiB, fora as leituras em curso; com fotos de 300 KB, perto de 18 MB.

**No site compilado, com o banco falso:** 48 jeitos (`?`, `%30`, `Accept`, `Accept-Encoding`, `Authorization`) e 20 pedidos juntos, 68 respostas iguais, **1 leitura** do armazenamento; sem a memória, 50. A foto que
saiu do ar abriu pelos 28 s que restavam, e depois deu 404.

**A fila** (Q20): o tratamento devolve `sem-vez` quando o tempo acaba antes de a foto começar, e a tela diz a frase da foto não guardada. Com outro campo errado, vem primeiro o erro dele.

**O achado do teto, resolvido pela Q21 (a): 60 fotos.** Com o teto de 20, um rodízio de 21 fotos lia sempre, e a lista do site mostra até 50. Medido com 60, em 10 voltas: 50 fotos, 500 pedidos e 50 leituras; 60 fotos,
600 e 60; 61 fotos, 610 e **610**. As duas primeiras ficaram como teste. Outro teste fica vermelho se o teto for menor que o limite da lista (`TETO_DE_ITENS`) mais 10: visto vermelho com 59.

**O que não fecha:** com mais de 60 fotos publicadas, quem pedir em rodízio também as antigas, pelo endereço certo, volta a ler sempre. A conta de 430 MB por dia, por foto e por servidor, só vale até 60 fotos. Hoje não é
explorável: a R2 está desligada.

**Valores esperados antigos que mudaram:**

- `tratar-foto.test.ts`, "a espera conta no tempo": de `nao-abre` para `sem-vez` (Q20)
- `tests/banco/portas-da-foto.test.ts`, "tirada do ar": as respostas são as mesmas, mas o 404 vem depois de o relógio passar dos 60 s, e não na hora (Q19)
- Nesse arquivo e em `src/app/portas-da-foto.test.ts`, os 60 exatos continuam, com o relógio parado

**RP-12, 23 trocas na unidade, todas vermelhas e devolvidas:** sem a memória; 60 novos; arredondar para cima; contar do fim da leitura; memória partilhada com o painel; 404 guardado; falha guardada; pedidos juntos com uma
leitura cada; a rejeição que prende; sem teto; sair a mais nova; bytes que ficam depois do prazo; alarme que segura o servidor; alarme velho que apaga a nova; só um dos relógios (duas); memória só do módulo; sem a trava da R2;
a frase trocada, nos dois sentidos; a vez que chega tarde; a tela sem a frase; a fila antes do outro campo. "A vez que chega tarde" saiu **verde** na primeira vez, e ganhou um caso. No site compilado, mais duas: sem a memória
(50 leituras) e 60 novos. Ali, a primeira tentativa falhou na compilação, não valeu, e foi refeita.

**Limpar a memória quando o portal muda a foto,** não feito, para o gestor decidir: ao trocar e ao tirar a foto, uma linha basta, porque o identificador já está na mão. Ao tirar do ar e arquivar, a ação não sabe
qual é a foto: a linha simples esvaziaria a memória toda. Só limpa o servidor que recebeu a ação, e não a cópia da Vercel: o prazo prometido não muda.

**Incompleto ou sem prova:**

- **A suíte do painel vai falhar até o `qa` a mudar,** porque espera 60 exatos e que a foto feche logo: `apoio-da-foto.ts` (`DO_SITE`, `conferirAsPortas` e o limite de 20 s de `ateDeixarDeAbrir`), `caminho-da-foto.ts` e, em
  `portas-da-foto.painel.ts`, "a cópia do navegador"
- Na Vercel, nada medido: quantos servidores há, e o relógio de um servidor suspenso. Suspenso, o alarme não toca, e os bytes ficam até ele acordar; vencidos, não são servidos
- A frase da fila foi provada na ação, e não numa tela aberta com a fila cheia

### Q24 (a), a foto mais leve (Emenda 1, 30/12/2026)

**Arquivos:** `src/lib/utils/tratar-foto.ts` e o teste dele. A `copia-da-foto.ts` não precisou mudar. **O que mudou:** até 800 px de largura e 1200 de altura, com a foto já em pé; alvo de 90 KB (de
1024); qualidades 80, 70, 60 e 50, e 50 é o piso. A que não cabe no piso é aceita, dentro do limite de 1 MiB. **Além do pedido:** acima de 270 KB na qualidade 80, vai direto ao piso, porque as do meio
não chegariam a 90 KB e custariam 0,75 s da fila.

| Imagem gerada, sem pessoa | Antes | Agora | Dimensões | Qualidade | Passou de 90 KB |
| --- | --- | --- | --- | --- | --- |
| folhagem, deitada | 209,9 KB | 88,8 KB | 800x534 | 60 | não |
| sala, deitada | 59,5 | 37,6 | 800x600 | 80 | não |
| tecido, em pé, girada pelo EXIF | 210,3 | **105,8** | 800x1067 | 50 | **sim** |
| jardim, em pé | 164,5 | 86,8 | 800x1067 | 50 | não |
| tijolos, deitada | 94,2 | 58,2 | 800x450 | 80 | não |
| estante, em pé | 86,3 | 69,5 | 800x1000 | 80 | não |
| cartaz, em pé | 106,9 | 84,7 | 800x1000 | 80 | não |
| cartaz, deitado | 84,3 | 51,2 | 800x450 | 80 | não |
| cartaz sobre folhagem, em pé | 166,1 | 85,3 | 800x1000 | 50 | não |

No piso e acima de 90 KB: 1 de 9. Sem JavaScript, 2 de 9, com 108,8 KB no máximo. **O piso:** em 50, o texto pequeno do cartaz se lê em 390 com densidade 3. O líder técnico também olhou. Fica um pouco
menos nítido que com 1.200 px, e a perda vem do tamanho, e não da qualidade: 80 e 50 são quase iguais.

| Pior caso, 50 milhões de pontos | Antes | Agora |
| --- | --- | --- |
| a mais pesada aceita (1011 KB), sozinha | 698 MB, 1,8 s | 697 MB, 1,8 s |
| a mesma, oito na fila | 767 e 753 MB, 14,8 e 14,3 s | 817 e 793 MB, 14,8 e 14,3 s |
| a que passa pelos quatro degraus, sozinha | 688 MB, 1,3 s | 702 MB, 2,0 s |
| a mesma, oito na fila | 757 e 783 MB, 10,1 e 10,8 s | 743 e 750 MB, **17,5 e 16,4 s** |

Com a máquina ocupada, os dois códigos bateram nos 20 s com oito na fila. **Testes:** 17 casos novos, nenhuma conferência retirada, 11 defeitos plantados e 11 vermelhos. **De, para:** 1200x600 virou 800x400;
1200x500, 800x333; o caso "no limite" passou de 1200x800 a 800x1200; e as duas imagens que passavam de 1 MiB foram refeitas, porque as antigas já não passavam. **Comandos:** 223 testes de foto, `tsc` e
`eslint`, todos com 0. **Não medido:** foto real de câmera, a Vercel e o Safari.

## guardiao-visual

### 4.2, a fidelidade ao protótipo (30/12/2026)

**Veredito:** as telas seguem o protótipo e o que o Portão 1 aprovou. Nenhum desvio exige correção antes do Portão 2. Das 5 diferenças novas, uma foi
corrigida e quatro já estão na §7. Quem decide é o gestor, e o Gabriel nas Q9 e Q10.

**Comparado:** 11 telas, em 390 e 1280 px: 22 imagens `prints/lado-a-lado-<tela>-<largura>.png`. Rolagem lateral 0 em todos os prints do site. No protótipo, o lugar da foto é vazio:
pus nele a mesma foto gerada, só no navegador, e a legenda diz isso.

**Igual ao protótipo:** a faixa de 180 px em 1280 e de 16 por 10 em 390 (221,8 px, contra 221,3), sem margem; o corte no centro; o filtro (a cor média da foto difere em até 1,4
de 255); e, no painel, a prévia de 150 px com raio de 18.

**O vazio da Q9, em 1280.** Do resumo à data, 197,6 px no cartão sem foto, contra 17,6 no cartão com foto: **180 px a mais**, com títulos de mesma altura. Com título de três
linhas, 173,6 px. Em 390 não há vazio, porque é um cartão por linha. Para decidir: `lado-a-lado-com-e-sem-foto-1280.png`. O
`depois/com-foto-ao-lado-de-sem-foto-1280.png` ainda corresponde ao código e mostra o mesmo vazio.

**Já na §7, à espera do Gabriel:** o cartão sem foto e o vazio; a descrição no lugar da foto que não carrega; o cartão "Imagem" acima do de salvar; a descrição junto da foto; o
botão no lugar de "Arraste a imagem"; e a borboleta sem foto. A caixa "Tirar a foto" também está lá.

**As cinco novas da primeira passagem, e o estado de cada uma na segunda:**

| Nº | Onde | O que mudou | Caso |
| --- | --- | --- | --- |
| 1 | Formulário | "Salvar" desce muito. Em 1280, começa em 929 px sem foto, 986 com a escolhida, 994 com a guardada e 1.094 com a recusa "Descreva a foto." numa notícia nova, contra 243: fora de uma tela de 800 px. Em 390, em 1.588 px sem foto, contra 1.011. Em 1280, sobram uns 400 px vazios embaixo dos campos | Efeito da Q10 (a), na §7. Medidas da terceira passagem |
| 2 | Formulário | Embaixo do botão de escolher há um segundo contorno, de 44 px, com o nome do arquivo. Parece um campo de texto | Melhoria de UI, na §7: aval do Gabriel |
| 3 | Formulário | "Ao salvar, ela é apagada e não dá para recuperar" aparecia também sem foto guardada | **Corrigida:** a frase só aparece com foto guardada. A caixa "Tirar a foto" continua depois de um arquivo recusado, com a borboleta na prévia; o código diz que ali ela desiste do arquivo |
| 4 | Arquivada | Se a foto não carrega, a descrição aparece duas vezes: no lugar da foto e embaixo | Defeito leve, declarado na §7: o gestor decide se fica |
| 5 | Cartão com foto | O texto começa 22 px abaixo da foto, contra 28,8, e o cartão fica com 417,2 px, contra 422,4 (em 390, 434,9 contra 439,6) | O D8 prevê ("o espaço de hoje"), e está na §7 |

**Os globos (3.3, segunda passagem).** Publicar é o globo, e tirar do ar, o globo riscado. No tamanho real, os dois se distinguem e o risco se vê, também em cinza. Com o mesmo
conteúdo dos prints `lista-390.png` e `lista-1280.png` de `archive/2026-12-30-publicar-noticias/prints/depois/`, a lista só muda dentro do desenho dos quatro botões de
publicar e tirar do ar: nenhum outro pixel. Continuam iguais o desenho de 20 px, o alvo de 44, a cor (também com o mouse), o nome e a dica. O protótipo tem "Editar" e "Excluir"
em texto; a troca por ícones é anterior a esta change. Na vitrine, os dois aparecem, com o rótulo certo.

**Terceira passagem, só prints:** sem a frase da autorização, que o Gabriel mandou tirar, refiz os 10 `depois/formulario-*` e os 8 `lado-a-lado-formulario-*`. A frase não
aparece em nenhum, e entre a foto e o botão ficam 22 px, sem vão estranho.

**Sem par no protótipo:** a confirmação está ao lado da janela de excluir, e a arquivada, ao lado da edição. Na confirmação com foto, "Publicar" ainda cabe na tela, em 390 × 844
e em 1280 × 800.

**Como foi feito:** a cópia do site já compilada em `out/painel-local/site`, das 11:03, e um banco falso no lugar do banco local. Às 11:46, só o `renovar-sessao.ts`, que não é
tela, diferia do código. Os prints não provam o envio nem o tratamento da foto. Na segunda passagem, o site foi o `.next` da raiz, das 11:54, com o banco falso; nenhum
arquivo de `src/` era mais novo. "No file chosen" é do navegador do teste.

**Não comparado:** a recusa numa notícia com foto guardada; o WebKit, outras larguras, aparelho real, as telas sem JavaScript, as outras frases de recusa (só duas têm print), "tirar do ar" e "arquivar" com foto, e a
inicial fora do bloco de notícias.

### A Emenda 1 (30/12/2026)

**Veredito:** nenhuma correção obrigatória. As telas fazem o que o Gabriel pediu, e só com tokens que já existiam. 16 folhas em `prints/emenda-1/`.

- **O tom da faixa pesa** quando a linha inteira não tem foto: os blocos chamam mais atenção que os títulos. Sugestão: um lilás mais claro, que já existe. Virou a Q25.
- **Sem o vão:** em 1280, os cartões da linha ficam iguais, com 393,2 px. Em 390, sem faixa, como antes.
- **"Salvar", em 1280 por 720:** inteiro ao abrir, de 305 a 349 px sem foto, 271 a 315 com a guardada e 389 a 433 com recusa nos campos. **Recusa só na foto:** a tela desce 783 px, e saem da vista "Salvar" e o aviso
  "Confira os campos destacados"; fica à vista "Descreva a foto.", junto do campo em foco.
- **O lugar da foto,** de 240 por 150 px, mantém a altura do protótipo e quase a largura de antes.
- **"Mostrar mais":** 35,2 px acima, 76 até o rodapé, 44 de altura, centrado, em 390 e em 1280. É o botão secundário do site.
- **Fora da emenda:** título de uma linha com link deixa o resumo uns 20 px mais baixo que no cartão sem link. A regra é antiga.
- **Não comparado:** WebKit e aparelho de verdade; outras larguras; a vitrine; "Tirar do ar" e "Arquivar" sem foto.

**Depois da Q25, com o lilás 300:** cinco folhas regravadas (01, 02, 04, 06 e 15); nas outras onze, 0 pixel diferente. Na linha inteira sem foto, a faixa **não pesa mais**, e os títulos voltam a mandar. Nenhum fio escuro nos cantos, no
Chromium e no WebKit. Medidas iguais. **Não comparado:** larguras entre 769 e 1279 px.

## qa-acessibilidade

### 1.3 (itens b e h) e 4.1: o caminho inteiro da foto (30/12/2026)

**Estado nesta passagem** (a seguinte, logo abaixo, fechou a 4.1): a 1.3 está inteira. A **4.1 fica aberta**: `npm run test:painel:local` sai com 1, com 4 vermelhos. Três dependem do `dev`, e um, de autorização.

| Comando                                                   | Código | Contadores                                                                                                        |
| --------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------- |
| `npm run verificar`                                       | 0      | busca da chave: 1398 arquivos, 0 ocorrências                                                                      |
| `npm test -- --maxWorkers=6`                              | 0      | 5396 passaram, em 135 arquivos                                                                                    |
| `npx playwright test`                                     | 0      | 969 passaram e 28 pulados, como na base                                                                           |
| `npm run test:painel:local`                               | **1**  | 244 casos (base 213, mais 31): 210 passaram, 4 falharam, 30 não rodaram, porque só rodam se os outros passarem    |
| os que rodam sozinhos, por fora do comando oficial        | **1**  | 38: 37 passaram, 1 falhou. São os 30 de cima e os 8 do serviço fora, que depois passaram para a fase em paralelo |
| `git diff 7626cee --stat -- tests/e2e/retrato-da-r1`      | 0      | sem saída                                                                                                         |

Nomes comparados com os da base: nenhum a menos, fora os três títulos de "1 MB", que agora dizem "4 MB". A lista está fora do repositório.

**Defeitos de produção, não corrigidos:**

1. **MÉDIA: a foto criou um jeito novo de perder o que foi escrito.** Com a edição aberta, o serviço de contas falha só enquanto a foto carrega. A porta do painel
   responde com desvio para a entrada e apaga o cookie da sessão, sem a pessoa ver. "Salvar" leva a `/entrar`, nada é salvo, e "voltar" não devolve o texto. Na
   mesma situação sem foto, a sessão continua e o texto é salvo. Se o serviço já estivesse fora na abertura da página, ela iria à entrada antes de escrever.
   Lugar: `src/app/(painel)/painel/noticias/foto/[arquivo]/route.ts`, que usa a guarda das páginas. Caso que prova, vermelho: "o serviço de contas falha por um
   instante com a edição já aberta, enquanto a foto carrega". Sugestão: com o serviço indisponível, a porta responder 503 vazio, sem desvio e sem mexer no
   cookie. Posta só numa cópia descartável, ela deixou o caso verde.
2. **BAIXA: com o banco inteiro fora ao salvar uma edição,** a tela diz "Não foi possível salvar agora", sem o link da versão salva. A spec `painel-de-noticias`,
   "O banco não responde", pede "Não recebemos a confirmação". Nada se perde. Causa: a edição sem arquivo novo passou a ler a foto guardada antes de gravar, e a
   leitura que cai responde "recusada" (`acoes.ts`, `regras-da-foto.ts`). Casos que provam, já existentes: "o banco fora ao salvar", com e sem JavaScript.

**Valor esperado fora do D11, não mudado:** `noticias.painel.ts`, "só pelo teclado: da lista à notícia nova", espera que o Tab vá do link externo direto a "Salvar". O
cartão "Imagem", que o D7 pôs acima de "Salvar", tem duas paradas no meio. Falta autorizar as duas paradas no teste.

**Valores esperados mudados,** os dois do D11:

| Arquivo                         | O que                                                  | Antes  | Agora  |
| ------------------------------- | ------------------------------------------------------ | ------ | ------ |
| `noticias.painel.ts`            | "um texto de mais de", pela tela                       | 1 MB   | 4 MB   |
| `pedidos-das-noticias.painel.ts` | os dois casos "com mais de": salvar, e publicar e tirar | 1 MB   | 4 MB   |
| `pedidos-das-noticias.painel.ts` | o pedido logo abaixo do limite, que precisa passar     | 0,9 MB | 4,1 MB |

O limite do Next é 4 × 1024 × 1024 bytes (4,19 milhões): 4,1 milhões passam, e 4 × 1024 × 1024 + 1000 são recusados.

**1.3, item b.** Nenhuma visita diz que uma notícia não está sem ver outra, publicada para isso, na mesma página. São 452 visitas: 216 no caminho da publicação, 216 no da
foto, 2 no da arquivada antiga e 18 em `noticias.painel.ts`, que já tinha a outra notícia. Com a lista do site indisponível, as 452 ficaram vermelhas. **Item h:** feito.

**4.1, medido:**

- **O caminho,** 8 vezes (Chromium e WebKit, com e sem JavaScript, no endereço do painel e na prévia): em cada uma, 60 respostas das duas portas e 27 visitas ao site.
  Violações da política de conteúdo: 0.
- **Até a foto retirada deixar de abrir:** sem cópia no navegador, de 49 a 241 ms depois do clique. Para quem já a viu, 60 s depois de a ver.
- **Recusas:** 9 com JavaScript e 10 sem, 133 campos conferidos, 0 gravações.
- **Pedidos diretos:** 16 recusados, 0 arquivos deixados. **Duas pessoas:** grava 1, a outra é recusada, 0 fotos a mais.
- **Sessão a vencer:** 16 fotos, em grupos de 8 ao mesmo tempo; todas abriram, 0 sessões perdidas.
- **R2 desligada:** 20 pedidos, também com extensão, e nenhum abriu.
- **Otimizador:** 15 pedidos da foto recusados, nos dois endereços; a logo e o ícone do e-mail saíram nos 6 pedidos.
- **Banco que grava e não responde; armazenamento fora ao salvar e ao abrir:** com e sem JavaScript, o texto fica, e a segunda tentativa não apaga a foto nova.
- **Foto de celular:** 5,18 MB viram 0,73 MB no envio. **Teclado:** 4 paradas na foto, 0 sem foco visível.

**Vermelhos vistos (RP-12),** com o defeito posto só na cópia compilada ou no banco local, e tudo devolvido (somas da produção iguais):

- **A regra de publicada:** tirar só a do armazenamento deixa o caminho **verde**, porque a regra da tabela `noticias` ainda esconde a foto. Tirar as duas deixa os 8
  caminhos vermelhos. Pelo caminho, a falta de uma só não aparece; quem a pega é o `tests/banco/`.
- **A cópia longa na porta pública:** vermelhos os 8 caminhos e o caso da cópia do navegador.
- **Casos novos:** 30 dos 31 foram vistos vermelhos. O outro é o controle "sem foto" do serviço de contas, que ficou verde em todas as rodadas, como devia.
- **O site à parte:** a cópia antiga falha com `EPERM` neste computador.

**O site à parte (`tests/e2e/site-a-parte.ts`):** a cópia recria o atalho da `sharp`, apontado para a pasta de verdade, com o tipo que o Windows aceita sem privilégio.
Atalho partido continua a falhar, e nenhum é pulado. No Windows, os três testes voltaram. A função foi provada também em Linux, num contêiner, e não no CI.

**Para conferir no log do CI: os 24 casos novos que só rodam no banco local**

- `foto.sozinho.painel.ts` (4) e `a-foto-no-webkit.sozinho.painel.ts` (4): "a foto posta, publicada, trocada, tirada, fora do ar, arquivada e restaurada", com e sem
  JavaScript, no endereço do painel e na prévia
- `foto-no-formulario.painel.ts` (2): "duas pessoas trocando a foto", com e sem JavaScript
- `portas-da-foto.painel.ts` (5): "a foto mandada sem a tela"; "com as páginas da R2 desligadas"; "o redimensionador do Next recusa a foto"; "oito fotos do painel ao
  mesmo tempo"; "a cópia do navegador"
- `foto-com-o-servico-fora.ts`, registrados pelo `servico-fora.painel.ts` (8): "o armazenamento fora ao salvar", "o banco grava a troca da foto e não responde" e "o
  armazenamento fora ao abrir a edição", com e sem JavaScript; "o serviço de contas falha por um instante", sem foto e enquanto a foto carrega
- `ultima-conferencia.sozinho.painel.ts` (1): "no fim da suíte: nenhuma foto dos testes ficou no armazenamento"

**Riscos da suíte:**

- **Tempo:** com tudo verde, ela deve levar perto de 7,5 minutos nesta máquina, somadas as duas fases medidas separadas. O teto é 10, e o CI tem menos processos.
- **Uma falha que não se repetiu:** em uma das duas rodadas oficiais, "cada ação do painel, chamada pelo endereço do site" caiu com `connect ENOBUFS`, erro de conexão do
  Windows. Na outra passou. A causa não foi investigada.

**Sem prova:** a suíte oficial inteira verde; a cópia da foto na Vercel e no Supabase, que só existe na hospedagem; a suíte na hospedagem; foto acima de 4 MB sem JavaScript, a
perda já declarada no design; as frases da foto acrescentadas ao `tests/acoes-do-painel.ts`, que não foram vistas vermelhas; `test:banco:local`, não rodado nesta passagem;
e as medidas da 4.2.

### 4.1 e a parte dos testes da 4.3, fechadas (30/12/2026, segunda passagem)

**Estado:** inteiras. Os três casos que dependiam do `dev` ficaram verdes com a 4.3, e a Q13 (a) entrou no teste do teclado.

| Comando                                              | Código | Contadores                                                                       |
| ---------------------------------------------------- | ------ | -------------------------------------------------------------------------------- |
| `npm run test:painel:local`                          | 0      | **253 passaram, 0 falharam, 0 sem rodar** (244 antes, mais 3 daqui e 6 da 4.2)   |
| `npx playwright test`                                | 0      | 972 passaram, 28 pulados (969 e 28 antes, mais 3 da 4.2), em 9 min 25 s          |
| `npm test -- --maxWorkers=6`                         | 0      | 5461                                                                             |
| `npm run verificar`                                  | 0      | busca da chave: 1387 arquivos, 0 ocorrências                                     |
| `git diff 7626cee --stat -- tests/e2e/retrato-da-r1` | 0      | sem saída                                                                        |

Nenhum nome de caso a menos na suíte do painel, comparados os 244 com os 253.

- **Q13 (a):** entre o link externo e "Salvar", o Tab para na foto e na descrição, pelo nome. Nada mais mudou nesse teste.
- **Banco inteiro fora ao trocar e ao tirar a foto,** pela tela, com e sem JavaScript: 4 envios. Em todos, "Não recebemos a confirmação" com o link da versão salva, 0
  gravações, os mesmos arquivos no armazenamento, e texto, descrição e "Tirar a foto" como estavam. Com o banco de volta, a mesma tela salva. São 2 casos novos: o que já
  existia roda também na hospedagem, e contar arquivos só dá no banco local.
- **Token vencido, com a renovação caindo no pedido da foto,** pela tela: a foto responde 404 sem `Set-Cookie`, a sessão fica, e "Salvar" grava. O teste muda a validade no
  cookie do navegador, só na memória: nada vai a arquivo nem à saída.
- **RP-12, na cópia compilada:** a descrição fora do Tab; a leitura da foto que cai ignorada ao trocar (1 arquivo a mais); a frase "recusada" ao tirar; e o proxy apagando o
  cookie quando a renovação cai. O caso de cada um ficou vermelho pelo motivo certo.

**O tempo da suíte, medido: 8 min 37 s,** passa dos 8. O Playwright levou 7,5 min, do teto de 10. O resto é criar o banco, compilar e apagar. Por fase, noutra rodada inteira:
4 min 36 s em paralelo e 2 min 47 s dos que rodam sozinhos.

**Proposta, não aplicada, sem cortar caso:** `servico-fora.painel.ts` é o mais longo e roda em fila, porque o intermediário é um só. Pela ordem do alfabeto, ele começa tarde, e
a suíte espera por ele. Com um nome que o ponha primeiro (`a-servico-fora.painel.ts`), a suíte inteira passou com os mesmos 253 casos, e o Playwright foi de 7,4 para **6,6
min**. O nome já voltou ao de antes. Custo: renomear um arquivo e as citações dele. O ganho no CI, que usa 4 processos, não foi medido.

**`ENOBUFS`, cada rodada inteira:** 1ª, da passagem anterior, caiu uma vez; 2ª, da passagem anterior, não; 3ª, a oficial, não; 4ª e 5ª, as das fases, não. Não se repetiu, e a
causa segue sem investigação.

**A mais na lista dos casos só do banco local,** que agora tem 28: em `foto-com-o-servico-fora.ts`, "o banco inteiro fora ao trocar e ao tirar a foto", com e sem JavaScript, e "o
serviço de contas falha por um instante… com o token vencido"; em `telas-da-foto.painel.ts`, "/noticias no celular com dez fotos".

### 4.2, a parte das medidas (30/12/2026)

**Estado:** medidas feitas, 0 defeitos. A tarefa fica aberta até o `guardiao-visual`. Nove janelas: 320, 360, 390, 430, 480, 768, 1024 e 1280 px, e 640 × 450, que é a de 1280 com
zoom de 200%.

| Tela                                                            | Medidas | Alvos | Menor lado | Focos | axe, rolagem e outras falhas |
| --------------------------------------------------------------- | ------- | ----- | ---------- | ----- | ---------------------------- |
| Formulário com a foto guardada, a escolhida e a que não carrega | 27      | 360   | 44 px      | 78    | 0                            |
| Formulário com cada recusa: 7 frases                            | 63      | 831   | 44 px      | 180   | 0                            |
| Formulário sem foto: vazio e com erro em todos os campos        | 18      | 222   | 44 px      | 123   | 0                            |
| Confirmação e arquivada, com a foto e com a que não carrega     | 36      | 102   | 44 px      | 20    | 0                            |
| `/noticias` com a foto e com a que não carrega                  | 18      | 300   | 44 px      | 300   | 0                            |

- **Salto da foto, chegando ou falhando depois da página: 0.** Mede-se o lugar de cada elemento antes e depois. Site, no Chromium: 22 visitas, 2678 elementos, 0 mudaram, e 0 na
  conta do próprio navegador. Site, no WebKit, em 390 e 1280: 8 visitas, 1264 elementos, 0 mudaram. Painel (edição, confirmação e arquivada), no Chromium, em 390 e 1280: 12
  visitas, 578 elementos, 0 mudaram.
- **Desempenho** (`R2_PUBLICADA=true npm run test:desempenho`, código 0, 4 min 36 s): `/noticias` com foto, 100 em desempenho, acessibilidade e SEO nas 3 medições, com a foto
  carregada em todas, e salto 0. Mínimos: 90, 95 e 95. As outras páginas também com 100, fora o SEO do site não publicado (66), que não tem mínimo. Essa medição usa a tela de
  computador.
- **Peso no celular,** 390 px, dez notícias com foto: ao abrir, o Chromium pede 7 das 10, e as outras quando a pessoa chega. O resto da página pesa 220 KB. As fotos eram ruído
  puro, o pior caso, com 420 KB cada: 2,9 MB ao abrir. A foto de exemplo do e2e pesa 43 KB. Quem decide a distância é o navegador.
- **Páginas sem foto, 0 pixels de diferença** em 30 comparações (15 endereços, em 390 e 1280), 46 milhões de pontos, com e sem o CSS que a change trouxe a elas. Com uma cor
  trocada, as 30 deram diferença. **Isso não é a comparação com a versão antiga.** Também: o retrato da R1 bate, e o `tokens.css` só ganhou linhas.
- **RP-12:** sem o espaço reservado, o salto apareceu no painel (72 faltas) e no site (73 elementos mudam, nos dois motores). Essa prova ficou dentro dos testes: se a régua parar
  de ver o salto, eles reprovam. Também vermelhos no painel: alvo de 30 px, rolagem horizontal, e todas as fotos pedidas ao abrir.

**Sem prova:** a comparação com a versão antiga compilada, que a barreira do Git não deixou montar; axe, alvos e foco das telas do painel com foto no WebKit; o aviso de que a foto
não foi guardada, com o armazenamento fora, nas nove janelas; o desempenho com a tela e a rede de celular; aparelho e leitor de tela reais; a suíte na hospedagem; e
`test:banco:local`, não rodado nesta passagem.

**Arquivos novos:** `tests/painel/telas-da-foto.painel.ts`, `tests/painel/recusas-da-foto.ts` (as recusas, que saíram do `foto-no-formulario.painel.ts` sem mudar) e
`tests/e2e/salto-da-foto.ts`.

### 4.4, a Q15 e a renovação da sessão (30/12/2026)

**Estado:** feita. 0 defeitos no produto. Um risco de tempo na suíte, abaixo. O computador reiniciou às 12:15, no meio da passagem: a rodada daquele momento foi **interrompida**,
não reprovada, e tudo o que estava sem saída completa rodou de novo, num banco novo.

- **Q15:** `servico-fora.painel.ts` virou `a-servico-fora.painel.ts`, com o motivo no topo e 8 citações corrigidas. Dos 253 casos de antes, 0 sumiram; 9 novos.
- **Renovação com 429 e com 401, token vencido** (novo, `renovacao-que-falha.ts`, registrado por `a-servico-fora.painel.ts`). As telas, a porta e as ações vêm do build: 10
  páginas, 1 porta e 10 ações. 72 pedidos a páginas, 4 à porta e 292 a ações: 0 trouxeram conteúdo, 0 gravaram, 0 abriram sessão. Das ações, 108 pararam na guarda, 172 foram a telas que
  não conhecem a ação, e 12 são das três que não pedem conta. Com o token válido, os mesmos pedidos abriram 32 vezes. Endereço que o teste não conhece o deixa vermelho.
- **Sessão perdida, com o token já vencido** (6 novos, `guarda.painel.ts`): "Sair" e troca da senha em outro aparelho, banida, apagada, sem papel, e apagada com o papel devolvido. Com o token
  válido, já havia: `guarda.painel.ts`, "conta … com a sessão aberta"; `entrar-e-sair.painel.ts`, "sair encerra também o outro aparelho"; `recuperar.painel.ts`, "do pedido ao painel". Nenhum
  olhava o cookie: agora `esperarSemAcesso` exige que ele tenha sumido no fim, em todos.
- **As 12 horas** (novo, `portas-da-foto.painel.ts`), no navegador, com 600 s para o cookie vencer: depois da foto com o token válido, 600 s, e o mesmo cookie; com ele vencido, 43.200 s, e outro.
- **De unidade, já havia, e nada falta:** `sessao.test.ts`, "a renovação com o serviço …: o cookie fica", "renovação recusada apaga o cookie" e "na porta da foto: o token válido não grava nada…";
  `portas-da-foto.test.ts`, "o serviço de contas …: 404, a foto nem é pedida, e a sessão fica".
- **A frase da §3 do `SEGURANCA.md`:** certa sobre as 12 horas. Falta um ponto: "deixam a sessão como está" vale só para a foto. Numa página ou ação, a guarda leva à entrada, e o cookie some ali;
  é o que o teste mostra. E "com o painel aberto" é mais estreito que o real: basta pedir a foto com um cookie que ainda não venceu.
- **Buraco achado num teste antigo, corrigido:** em `guarda.painel.ts`, "sem sessão… na troca de página" pedia `?_rsc=1`, e o Next desviava o pedido antes de a página rodar. 3 dos 6 pedidos não
  provavam nada. Agora pedem `?_rsc`, e o teste exige que quem responda seja a guarda. O produto estava certo.
- **WebKit, 390,** formulário sem foto, com a guardada, com a escolhida e com uma recusa: 4 telas, 51 alvos, menor lado 44 px, 35 campos com 16 px, 51 focos, 0 falhas de axe e de rolagem. Nenhuma
  tecla para em link nesse WebKit: 4 dos 51 focos foram por `focus()`, e não pelo Tab.
- **RP-12, só na cópia compilada, já apagada:** a guarda que deixa passar quando a renovação falha, 112 falhas, em todas as 7 páginas com conta, na porta e nas 6 ações das notícias; a foto que estende a sessão;
  a entrada que não apaga o cookie, 11 casos; o cookie renovado com 1 hora; no WebKit, alvo de 30 px e campo sem contorno. De volta ao código, tudo verde.

**Páginas públicas sem foto contra a versão antiga: 0 pixels de diferença, com base indireta,** como na `publicar-noticias`.

| Páginas                                                             | Origem da base                                                         | Resultado   |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------- |
| Públicas com conteúdo, R2 ligada e desligada, e a "em construção"   | `publicos-sha256.txt` da `painel-em-subdominio`, no repositório        | 30 de 30    |
| Entrada, recuperação, 404 e públicas sem banco, em 390, 768 e 1280  | prints de 29/12/2026 18:52, fora do repositório, numa pasta temporária | 51 de 51    |
| Vitrine, que é interna                                              | os mesmos                                                              | 3 mudam, de propósito: as peças novas |

Os prints arquivados na `publicar-noticias` são só do painel: a comparação usa as bases que ela usou. O banco falso agora tem uma notícia com foto; com ela, início e `/noticias` mudam (4 de 30), do cartão
para baixo. Tirada a foto só na memória do banco falso, os 30 bateram. A fonte do Google pode mudar os pixels num build limpo; aqui, os 4 arquivos dela eram os mesmos da base, pela soma.

| Comando                         | Código | Contadores                                                    | Tempo                               |
| ------------------------------- | ------ | ------------------------------------------------------------- | ----------------------------------- |
| `test:painel:local`, 1ª rodada  | **1**  | 228 passaram, **4 estouraram os 30 s**, 30 sem rodar por isso | 6 min 24 s                          |
| `test:painel:local`, 2ª rodada  | 0      | 262 passaram, 0 sem rodar                                     | 7 min 50 s; Playwright, 6,8 min     |
| `npx playwright test`           | 0      | 972 passaram, 28 pulados                                      | 9 min 3 s                           |
| `npm test -- --maxWorkers=6`    | 0      | 5468                                                          | 69 s                                |
| `npm run verificar`             | 0      | 22 itens                                                      | 71 s                                |

**O risco: a suíte passou na segunda de duas rodadas do mesmo código.** Os quatro que estouraram, em segundos (antes, 1ª, 2ª): "cada ação do painel, chamada pelo endereço do site", 16, 30, 23; "no endereço do
site… responde como o que não existe", 21, 30, 22; "no endereço do painel, só ele responde", 21, 30, 22; "mais de cem notícias", 9, 30, 11. Na 1ª, os casos comuns às duas medidas ficaram 32% mais lentos. A causa
não está provada: a máquina tinha acabado de reiniciar, e na 2ª a memória livre desceu a 0,9 GB. O nome novo também pôs o primeiro deles para rodar junto dos outros dois pesados. Três ficam a 7 ou 8 s do limite, e
no CI podem estourar. Não mudei o limite de tempo.

As duas rodadas da suíte do painel são **de antes** da retirada da frase "Só use foto com a autorização de quem aparece nela." (12:54), e a medida no WebKit também. Os outros comandos já são com ela fora.
`ENOBUFS`: 0 nas duas; 1 em 7 rodadas inteiras ao todo, sem causa investigada.

**Sem prova:** o tempo no CI; a suíte na hospedagem (7.2); aparelho e leitor de tela reais; o foco por teclado em link no WebKit; a versão antiga compilada, lado a lado.

### 4.5, o conflito pela tela, o pedido grande, a função que falta e os casos divididos (30/12/2026)

**Estado:** feita. 0 defeitos no produto. A suíte inteira não rodou aqui: é da conferência final, e deve ter 273 casos (262, mais 7 novos e 4 da divisão).

- **O conflito** (4 novos, `foto-no-formulario.painel.ts`, "mudar só o título, enquanto a outra pessoa tirou/pôs a foto", com e sem JavaScript, só no banco local). A outra pessoa age pela tela. Em todos: o aviso de
  que a notícia mudou, o link da versão salva, os seis campos e a descrição no lugar, nenhum erro junto da foto, nada gravado, e os mesmos arquivos antes e depois.
- **O pedido grande** (1 novo, `portas-da-foto.painel.ts`): 84 pedidos com arquivo e sem ação, às 6 páginas públicas com a R2 desligada e às 8 com ela ligada. 0 respostas do painel, 0 cookies, 0 gravados.

  | Tamanho         | Origem certa | Sem origem | Origem de outro site |
  | --------------- | ------------ | ---------- | -------------------- |
  | Abaixo de 4 MB  | 400          | 400        | 500                  |
  | Acima de 4 MB   | 500          | 500        | 500                  |

  Os 500 são do Next. Qualquer visitante consegue provocá-los, e eles vão ao registro da hospedagem como erro.

- **A função que falta** (2 novos, `sem-a-funcao-nova.ts`, no Chromium e no WebKit): sem `Promise.withResolvers` desde antes de cada página carregar, a prévia aparece, e foto e texto são salvos.
- **RP-12, na cópia compilada, já apagada:** 7 de 7 vermelhos. Sem conferir a versão, a tela disse "Escolha a foto ou apague a descrição." e "Descreva a foto."; com o jeito antigo, a prévia não apareceu nos dois
  motores; com o limite em 8 MB, o pedido acima de 4 MB respondeu 400.

**Os casos divididos (Q17 (b)).** Nenhum limite mudou, e nenhum `slow()` entrou.

| Caso antigo, e o tempo dele                                                    | Casos novos, e o tempo                                   | Contadores, antes = depois                                                |
| ------------------------------------------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------- |
| "cada ação do painel, chamada pelo endereço do site…", 23,0 s                  | com JavaScript, 8,4 s; pelo formulário, 4,8 s            | chamadas 3200 = 1600 + 1600; ações 10, nomes 8, endereços 20 em cada um    |
| "no endereço do site… responde como o que não existe, e nada o cita", 21,8 s   | documento, 14,9 s; troca de página, 5,6 s; as páginas, 2,8 s | comparadas 1368 = 684 + 684; páginas lidas 9 = 9; nomes 9, endereços 76 |
| "no endereço do painel, só ele responde…", 21,5 s                              | R2 desligada, 4,7 s; R2 ligada, 5,4 s                    | respostas 624 = 312 + 312; status 200, 307 e 404: 72, 120 e 432, metade em cada |

Só dividir não bastou: ao mesmo tempo, os pedaços de `dois-enderecos` disputavam o mesmo servidor, e dois ainda levavam 18 e 20 s. Os quatro grandes agora vão em fila. **O mais longo dos divididos leva 14,9 s.** Os
tempos de antes são da suíte inteira, e os de agora, só destes arquivos: o número que vale é o da conferência final. O mais longo de todos é a cópia de 60 segundos do navegador, 60 s, que espera de propósito;
depois, a lista nas nove janelas, 34 s. Os dois já tinham prazo maior. O maior com o prazo comum de 30 s é o de 14,9 s.

**A 1ª rodada de hoje, com 4 casos estourados e 30 sem rodar, fica como falha de causa não provada.** A divisão dá folga a três deles. O quarto, "mais de cem notícias", não foi dividido: 11 s na suíte inteira que passou.

| Comando                                                                                              | Código | Contadores                  |
| ---------------------------------------------------------------------------------------------------- | ------ | --------------------------- |
| os cinco arquivos que mudaram (`a-servico-fora`, `dois-enderecos`, `foto-no-formulario`, `portas-da-foto`, `navegadores`) | 0      | 79 passaram, 0 sem rodar, 3,4 min |
| `portas-da-foto`, de novo, depois de incluir as páginas da R2 no pedido grande                       | 0      | 8 passaram                      |
| `npm run verificar`                                                                                  | 0      | 22 itens no último passo    |

**Sem prova:** o conflito e o pedido grande na hospedagem, onde a Vercel corta em 4,5 MB; um iPhone antigo de verdade; o tempo no CI.

### 4.6, a suíte do painel no prazo novo, e a frase da fila (30/12/2026)

**Estado:** feita. 0 defeitos no produto. A suíte inteira deve ter 275 casos: os 273 de antes, mais 2 da fila.

**O relógio.** Cada caminho da foto fecha quatro vezes, e esperar os minutos não caberia no caso. Um arquivo só da suíte (`tempo-e-fila-no-servidor.mjs`, que o `iniciar-site.mjs` carrega nos dois servidores com a R2 ligada)
adianta o `performance.now()` do servidor, um dos dois relógios que a memória olha. Nenhum limite mudou, sem `slow()` nem `test.setTimeout` novo. Só os casos que rodam sozinhos o usam.

| O que se esperava                                            | Antes                                      | Agora                                                                                                                      | Por quê                              |
| ------------------------------------------------------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| A cópia que a porta do site permite (`conferirAsPortas`)     | `max-age` e `s-maxage` de 60 exatos        | de 1 a 60, iguais entre si, e nunca mais que o que resta da leitura                                                        | a resposta diz o que resta (Q19)     |
| Trocada, tirada, fora do ar ou arquivada (`ateDeixarDeAbrir`) | 404 em até 20 s, com o tempo só anotado   | logo depois da ação ainda abre e promete só o que resta; 404 no pedido feito 60 s depois da leitura, com folga de 1 s       | a memória a mostra até o prazo (Q19) |
| A retirada, sem cópia, no relógio de verdade                 | 404 logo                                   | entre 50 e 62 s da leitura                                                                                                 | idem                                 |
| A retirada, para quem já a viu                               | entre 50 e 62 s de quando a **viu**        | entre 50 e 62 s da **leitura** do servidor, vista 5 s depois dela                                                          | mais apertado: não ganha 60 novos    |

**Medido.** 8 caminhos (Chromium e WebKit, no endereço do painel e na prévia, com e sem JavaScript): 480 respostas das portas, 216 visitas ao site e 32 fechamentos. Em todos, restavam 49 s depois da ação, e a foto fechou aos 60. No
relógio de verdade: 59,5 s sem cópia, e 60,1 s para quem a viu aos 5, com 54 prometidos.

- **Pela tela, no banco local:** a foto do rascunho, aberta na confirmação do painel, dá 404 no site; publicada, abre na hora; tirada do ar, fecha no prazo. Está dentro dos 8 caminhos.
- **A fila (Q20), 2 casos novos, com e sem JavaScript, perto de 2 s cada um:** a frase certa, os seis campos e a descrição no lugar, nenhum erro junto da foto, 0 notícias e 0 arquivos; com a vez livre, a mesma tela salva. O teste
  segura a vez pelo nome interno da fila (`portal-liacup.fila-das-fotos`) e adianta 21 s: não são duas fotos pesadas de verdade.

**RP-12, na cópia compilada, já apagada, 5 defeitos, 5 vermelhos:** prometer sempre 59 (59 onde cabiam 49,6, e 59 onde cabiam 55,0); a frase da fila trocada; a memória de 90 s; a porta do painel escrevendo na memória do site (o
rascunho abriu no site); o 404 guardado (a publicada não abriu).

| Comando                                                                                         | Código | Contadores         |
| ----------------------------------------------------------------------------------------------- | ------ | ------------------ |
| `portas-da-foto`                                                                                | 0      | 8 passaram         |
| os que rodam sozinhos, todos, porque dividem os servidores de relógio adiantado                 | 0      | 32 passaram, 3,0 min |
| `noticias.painel` e `telas-da-foto`, de novo, com o cache da cópia limpo                        | 0      | 45 passaram        |
| `npm run verificar`                                                                             | 0      |                    |

**Rodadas vermelhas no caminho, por erro meu, e não do produto.** Primeiro adiantei o relógio de um servidor só. Os dois dividem as listas que o Next guarda em disco, e o outro passou a servir a lista velha: 2 casos da prévia
falharam. Agora os dois andam juntos. As listas com data do futuro ficaram no disco da cópia, que reaproveitei, e derrubaram um caso de `noticias.painel` e um de `telas-da-foto` em três rodadas; com o cache limpo, passaram. A suíte
oficial compila uma cópia nova a cada vez. Uma dessas rodadas, sem querer, levou junto quase a suíte inteira (241 passaram, 2 falharam, 6 não rodaram): não vale como conferência final.

**Sem prova:** a cópia da Vercel e quantos servidores ela liga; duas fotos pesadas de verdade na fila; a suíte inteira.

### A Emenda 1 (30/12/2026)

**Veredito:** passou em tudo o que mediu, com um defeito baixo, o do foco em janela baixa, já corrigido. **A suíte do painel saiu com 1 nas duas rodadas.**

| Comando | Código | Contadores |
| --- | --- | --- |
| `npx playwright test --trace off`, 1ª | 1 | 929 passaram, 1 falhou, 54 não rodaram, 28 pulados; 9,3 min |
| o mesmo, 2ª | 0 | **984 passaram, 28 pulados**; 18,1 min |
| `npm run test:painel:local`, 1ª | 1 | 246 passaram, 3 falharam, 32 não rodaram; 7,5 min |
| o mesmo, 2ª | 1 | **281 passaram, 0 falharam**, e "Timed out waiting 600s for the teardown"; 10,0 min |
| `npm run verificar`; `npx vitest run tests/barreiras` | 0 | 3256 nas barreiras |

`ENOBUFS`: 0 nas duas. As quatro falhas foram o limite de 30 s em testes que ele não mudou, e passaram na segunda. **Causa provável, não provada:** a máquina ocupada, com um jogo aberto e a memória livre em 130 MB no pior momento.
Tempo por arquivo do painel, somado entre processos: a-servico-fora 211 s, telas-das-noticias 198, telas-da-foto 176, telas-da-recuperacao 162, navegadores 137, foto-no-formulario 131, dois-enderecos 120, telas 111,
portas-da-foto 108, acoes-da-situacao 103. Os 6 testes novos somam 31 s.

**A repetição do líder técnico, 18:50 a 19:00:** código 1, com 280 passaram e 1 falhou em 8,9 min no Playwright, e 0 `ENOBUFS`. A falha foi "Execution context was destroyed" no caminho da publicação sem JavaScript, no WebKit, depois de
"Restaurar". Não se sabe se o jogo ainda estava aberto. O gestor pôs o corte em 8,5 min: acima, parar antes do commit e levar a ele os dez casos mais lentos.

**Consertos que não afrouxam:** `medir-tela.ts` e `vitrine.spec.ts` leem o anel e o ponteiro no rótulo quando o campo é transparente. Antes, sem anel no botão, o campo ainda dizia "tem anel".

| De | Para | Por quê |
| --- | --- | --- |
| foto guardada de 1200 por 750 | 800 por 500 | o tamanho máximo novo |
| a testemunha das dez fotos à vista ao abrir | no HTML ao abrir, e à vista depois de "Mostrar mais" | a lista abre com 12 |
| anel e ponteiro lidos no campo | no rótulo | o campo ficou transparente |

**Testes novos, no Chromium e no WebKit:** 11 no site e 6 no painel. "Mostrar mais": 12, 24 e 30; nenhuma das 14 fotos escondidas pedida; 1 leitura do banco; botão de 127 por 44 px; salto 0; sem JavaScript, as 30 e nenhum
botão; se ele não chega, todas em 10 s; axe com a lista aberta. A faixa sem foto: 385 por 180 px em 1280, igual à da foto, e nenhuma de 360 a 768. "Salvar" em 1280 por 720: inteiro sem foto, com foto, com a
publicada e com recusa nos campos. **Só com a foto recusada, fora da vista,** com a tela rolada 694 px até ela. O teclado: campos, foto, descrição, tirar, salvar. O controle do arquivo: 7 momentos com JavaScript e 5 sem, e nunca os dois.
**Vermelho visto:** 23 defeitos plantados no site e 13 no painel, em cada motor; só o salto no WebKit não se vê, porque esse motor não o conta. **O tempo de 300 s** de um teste novo é o que o mesmo arquivo já usa.

**Não medido:** leitor de tela e aparelho de verdade; o salto no WebKit. **Sem vermelho próprio:** o caso "só pelo teclado", o das dez fotos ajustado e o nome que some ao marcar "Tirar a foto".

### A Emenda 1, os três ajustes, e a suíte do painel com a máquina livre (30/12/2026)

- **A corrida de "Restaurar", provada:** ele sai da lista para a própria lista, e o teste se dava por satisfeito com a antiga. Em 40 cliques, com o envio atrasado de 0 a 195 ms: 4 vezes "context was destroyed", **15 vezes leu a lista
  velha e passou**, e 21 vezes leu a nova. Com o conserto, que espera o aviso do passo, 40 de 40 na nova. Sem espera fixa, nova tentativa nem limite maior. Era defeito do teste, e não do portal. O caminho da foto não o tem.
- **A faixa** exige o lilás 300. **O foco de "Mostrar mais"** exige o título inteiro à vista também em 683x320, 640x400, 640x450 e 320x568, visto vermelho sem a correção.
- **Desvio do agente:** com o filtro errado, rodou quase a suíte do painel inteira. Não conta como rodada.

**`npm run test:painel:local`, líder técnico, máquina livre e nenhum outro agente, 19:16 a 19:25: código 0, 281 passaram, 7,9 min no Playwright, 8 min 48 s ao todo, 0 `ENOBUFS`, 0 contas sobrando.** Abaixo do corte de 8,5 min.

## revisor

### Primeira passagem (30/12/2026): correção obrigatória, 1 achado e 5 notas

1. **Obrigatório.** `copia-da-foto.ts:32` usava `Promise.withResolvers` no navegador, fora do `try`. O Next aceita Safari 16.4 e Chrome 111, e a função é mais nova. Num navegador entre
   os dois, a foto nunca se salva, e o texto digitado junto também não. Corrigido pelo `dev-frontend`.
2. Nota: o comentário de `conteudo.ts` ainda citava a frase da autorização. Corrigido.
3. Nota: recusada a foto no navegador, "Descreva a foto." de antes ficava no campo já preenchido. Corrigido.
4. Nota: os documentos não diziam o que sobra se o pedido de apagar falha. Escrito no `DADOS-PESSOAIS.md` e na §3 do `SEGURANCA.md`, pelo líder técnico.
5. Nota: a linha da `painel-de-eventos` no PLANO se contradizia. Corrigido.
6. Nota: a proposta ainda prometia a frase da autorização. Remissão feita.

### Segunda passagem (30/12/2026), em contexto limpo: correção obrigatória, 3 achados e 1 nota

1. **Obrigatório.** `acoes.ts:162-165` e `dados-da-foto.ts:108-115`: `fotoGuardadaDe` lê a foto de agora, e não a da versão que a pessoa abriu. Se outra pessoa tirou a foto
   nesse meio-tempo, quem muda só o título recebe "Escolha a foto ou apague a descrição.", e não o aviso de que a notícia mudou, com a versão salva; no inverso, "Descreva a
   foto.". Nada se perde nem se grava errado. Contraria "Quem salva por último não apaga a mudança de outra pessoa sem saber". Confirmado no código pelo líder técnico.
2. **Obrigatório.** O README dizia "seta para cima" para publicar. Corrigido pelo líder técnico: globo, e globo riscado.
3. **Obrigatório.** O README contava 24 dependências diretas. Corrigido: 25, com a `sharp`.
4. Nota: com outro campo errado, os erros aparecem antes do conflito, como já é hoje. Decidir na correção do 1 e fixar no teste.

### Terceira passagem (30/12/2026), em contexto limpo, autorizada pelo gestor: aprovado, com 6 notas, nenhuma obrigatória

1. `README.md:1372`: "de menos de uma hora" não diz o fuso de `created_at`, que vem em UTC. O erro é para o lado seguro. Sugestão: pôr a hora na consulta.
2. `design.md:103` e `FormularioDaNoticia.tsx:98-101`: a foto recusada no navegador mostra o erro dela antes dos erros dos outros campos. O D5 diz "todos os erros de uma vez".
3. `docs/SEGURANCA.md:469-471` e `design.md:245`: a fila anda 10 s depois da hora se a biblioteca não parar, e aí podem ser duas fotos no mesmo servidor.
4. `tratar-foto.ts:14`: "até 750 MB", e os documentos, "perto de 720 MB".
5. `docs/PLANO-DE-DESENVOLVIMENTO.md`, linha da `aceite-da-r3`: falta um ponto.
6. `docs/PADROES-DE-CODIGO.md` §1 e §4: "o acesso ao banco fica só em `dados.ts`", e há `dados-da-foto.ts`.

As seis foram corrigidas pelo líder técnico e pelo `dev-dados`, com a Q20 (a) do gestor.

### Quarta passagem (30/12/2026), em contexto limpo, só o que mudou, autorizada pelo gestor (Q20): correção obrigatória, 3 achados de documento e 2 notas

No código, nenhum defeito: os seis pontos da Q19 e o teto da Q21 cumpridos, o prazo não cresce em nenhum dos cinco caminhos, e nada do painel entra na memória do site.

1. **Obrigatório.** `README.md:1368, 1372 e 1373`: `created_at` é a hora do envio, e não desde quando a foto está sem uso. Foto enviada há menos de uma hora não aparece, e o texto diz "está tudo certo".
2. **Obrigatório.** `docs/SEGURANCA.md:475`: "a tela diz para tentar de novo, sem culpar a foto" não vale para a foto que chega à vez com pouco tempo e estoura já em tratamento.
3. **Obrigatório.** `design.md:211-212`: o D11 não traz as quatro mudanças de valor esperado da suíte do painel que vieram da Q19.
4. Notas: os 60 MiB não contam as leituras em curso; e um comentário comprido na rota.

### Quinta passagem (30/12/2026), só as linhas de texto, autorizada pelo gestor (Q23): aprovado, com 1 ajuste de palavra

Os três obrigatórios da quarta estão resolvidos, e cada frase bate com o código. Ajuste feito pelo líder técnico: no passo 5 do README, "para ver que as que você apagou sumiram". Não rodou a consulta.

Da terceira passagem: não leu por inteiro 9 arquivos de teste ou apoio, pelo nome na resposta dele, e abriu dois trechos deste relatório fora do combinado,
no fim da leitura.

- **Não conferiu na primeira passagem, por não ter terminal:** o antes e o depois. O líder técnico rodou os três comandos pedidos: `tokens.css` sem linha a menos; um arquivo apagado, o
  `servico-fora.painel.ts`, que a Q15 renomeou; e as mudanças dos testes, à disposição da segunda passagem.

### Emenda 1, primeira passagem (30/12/2026): correção obrigatória, 3 achados e 6 notas. Nenhum defeito de lógica no código

1. `SEGURANCA.md` §3 dizia que o texto da busca "ainda não está aceito", contra a §6. **Corrigido.**
2. A spec do painel prometia "Salvar" à vista em toda recusa, e com só a foto recusada a tela rola até ela. **Corrigido na spec, com a exceção escrita; vai ao gestor como desvio.**
3. Cinco prints ainda no lilás 400. **Refeitos:** estavam em curso durante a revisão.

**Notas:** o anel de foco sem `:has()` no Firefox 113 a 120, **corrigido**; os 10 segundos na spec, **escritos**; os números de memória, **acertados**; o design antigo aponta para o D16. **Ficam:** a foto recusada quando o tempo acaba
num degrau do meio, só com a fila cheia; e a faixa também na confirmação, que mostra o cartão como o visitante o vê, acima de 768 px.

### Emenda 1, segunda passagem (30/12/2026), invocação nova: APROVADO COM RESSALVA, nenhuma correção obrigatória

Ele declarou uma quebra: o diff trazia trechos do relatório da primeira passagem. **Oito notas, e nenhuma aplicada agora, para não abrir uma terceira rodada:** (N1) "Salvar" fora da vista com só a foto recusada, desvio para o gestor; (N2) a
faixa na confirmação, além do pedido, sem frase na spec do painel; (N3) a foto recusada quando o tempo acaba num degrau do meio; (N4) o teste da recusa só da foto não cobra o texto do erro na janela; (N5) comentário antigo em
`tests/painel/noticias.painel.ts:399`; (N6) "sem ela", na §3 do `SEGURANCA.md`, ficou ambíguo: é "sem a fila"; (N7) a `proposal.md` e a spec delta arquivadas ainda dizem 1.200 px, e a spec principal está certa; (N8) o "Antes de lançar" da
R2 no README não tem número a trocar: remete ao PLANO, e ele, à §3, já atualizada.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Primeira passagem (30/12/2026), checklist inteiro: APROVADO COM RESSALVAS

Bloqueante 0 · alta 0 · média 0 · **baixa 2** · **informativa 2**. AS-01 a AS-12 e AS-17 sem achado; AS-15 só se verifica na prévia.

- **A1 · AS-13 · baixa · confirmado por leitura, efeito não medido** · `docs/SEGURANCA.md:463-465` e `next.config.ts:66-70`. No envio sem JavaScript, o Next trata todo `POST` `multipart/form-data`
  como possível ação, lê o corpo inteiro e só depois confere o nome; sem `Origin`, o pedido passa. **Cenário:** alguém sem conta manda muitos pedidos de quase 4 MB a qualquer página pública, e o servidor
  segura cada corpo antes de recusar. Já existia com 1 MB. É custo e disponibilidade, e não acesso. **Critério:** a §3 e o comentário dizem que vale para qualquer página; um teste no site compilado manda a
  uma página pública um `multipart` sem ação, abaixo e acima de 4 MB, e registra o status. O limite não aumenta.
- **A2 · AS-14 · baixa · hipótese** · `src/lib/utils/tratar-foto.ts:74-93`. O tratamento não tem limite de tempo nem de fotos juntas, e os 200 MB por foto são conta, e não medida. **Cenário:** uma conta da
  diretoria, ou quem tem a sessão dela, manda várias fotos de 50 milhões de pontos ao mesmo tempo, e o servidor se esgota. **Critério:** medir memória e tempo com a pior foto aceita, sozinha e com várias; um
  tempo máximo, com recusa e nada guardado, provado por teste; se poucas juntas esgotarem o servidor, também um teto de simultâneas.
- **A3 · AS-16 · informativa · confirmado** · `dados-da-foto.ts:135`. Se apagar falha, o arquivo fica, fechado, até alguém salvar outra foto. **Cenário:** uma pessoa pede para sair, o armazenamento falha, e
  ninguém salva foto por meses. **Critério:** antes da foto da primeira pessoa real, um prazo máximo que não dependa de outra foto, ou uma conferência periódica escrita, com dono e frequência.
- **A4 · AS-15 · informativa · confirmado** · `src/proxy.ts:149`. A foto sai com a política das páginas. Sem cenário de ataque. **Critério:** na prévia, `content-type: image/webp`, `nosniff` e
  `frame-ancestors 'none'`; na porta do painel, também `private, no-store`.

**Renovação da sessão, no painel inteiro:** nenhuma porta aberta. O cookie sobrevive, e a guarda continua a perguntar a cada pedido. **O erro de `fotoGuardadaDe`:** sem efeito de segurança. **O texto da busca:**
continua não aceito.

### Segunda passagem (30/12/2026), checklist inteiro: APROVADO COM RESSALVAS

Bloqueante 0 · alta 0 · **média 1 (provável)** · baixa 1 (hipótese) · informativa 2. O achado médio para o ciclo, pela ordem do gestor.

- **A1 · AS-13 · média · provável** · `src/app/(site)/(publicas)/noticias/foto/[arquivo]/route.ts:24-26` e `resposta-da-foto.ts:21`. A porta ignora a busca do endereço. **Cenário:** com a R2 no ar e uma foto
  publicada, alguém sem conta pede `?x=1`, `?x=2` e assim por diante; cada variação é outro endereço para a cópia da Vercel, e cada pedido baixa a foto do Supabase. Os 5 GB do mês acabam em perto de 17.000 pedidos de
  300 KB, e o site inteiro fica sem banco. Hoje não é explorável: a R2 está desligada. Que a Vercel separe as cópias pela busca não foi medido. **Critério:** variar a busca não gera leituras sem limite do
  armazenamento, com teste que conta os pedidos em N variações, vermelho sem a proteção; rascunho e inventada iguais. Sem correção, o limite entra na §3 e a decisão vai ao Gabriel antes de a R2 ligar.
- **A2 · AS-16, AS-10 · baixa · hipótese** · `README.md:1359-1374`. **Cenário:** na conferência à mão, a pessoa apaga por engano a foto do lado, em uso, e o painel do Supabase não a segura. **Critério:** dizer que ali
  nada impede, que não há volta, comparar o código inteiro e não mudar configuração do balde.
- **A3 · AS-13 · informativa · confirmado** · `docs/SEGURANCA.md:463-466`. O Next já copiava o corpo até 10 MB antes e depois da change; a Vercel corta em 4,5. **Critério:** a §3 cita os três números.
- **A4 · AS-13 · informativa · confirmado** · `docs/SEGURANCA.md:469-471` e `tratar-foto.ts`. **Cenário:** uma conta da diretoria que insista com fotos pesadas faz as dos outros passarem dos 20 s, e eles leem
  "Não conseguimos abrir esta foto. Escolha outra.", que culpa a foto. **Critério:** a §3 declara as duas coisas; frase própria, só se o gestor quiser.

Da primeira passagem, A2 (tempo e memória) está resolvido. **Pedidos de comando da segunda:** três buscas de chave, token e link da Vercel neste arquivo: sem saída, código 1 nas três. Passam.
**Somado pelo líder técnico ao A1, por leitura:** o mesmo endereço escrito com letras codificadas (`%61` no lugar de `a`) também abriria a foto, e a proteção precisa valer para ele.

### Terceira passagem (30/12/2026), só o que mudou: APROVADO COM RESSALVAS

Bloqueante 0 · alta 0 · **média 1 (provável)** · baixa 1 (confirmada) · informativa 1 (hipótese). Da segunda passagem, o A1 está resolvido para quem varia o pedido de uma foto certa.

- **G1 · AS-13 · média · provável** · `memoria-da-foto.ts:86`, `dados-da-foto.ts:41-46`, `docs/SEGURANCA.md:460-462` e `516-517`. **Cenário:** com a R2 no ar, alguém sem conta sorteia um código bem formado por pedido e manda
  centenas por segundo a `/noticias/foto/<código>`. O 404 não se guarda, de propósito, e cada pedido vira uma consulta ao Supabase, sem teto; se o serviço falhar, também uma linha no registro. Os bytes são poucos; o
  custo não foi medido. Hoje não é explorável: a R2 está desligada. **Critério:** a §3 diz isso com verdade; a 7.3 e o PLANO medem o caso e o levam ao Gabriel antes de a R2 ligar. Se a escolha for limitar no código, um
  teste mostra N inventados com menos de N leituras, e a foto recém-publicada abrindo na hora.
- **G2 · AS-16 · baixa · confirmado** · `README.md:1368 e 1372`. **Cenário:** a foto entra às 10h, a pessoa pede para sair às 10h20, o apagar falha, e a conferência das 10h30 vem vazia: quem atende responde que foi apagada.
  **Critério:** não concluir "tudo certo" para foto enviada há menos de uma hora.
- **G3 · AS-14 · informativa · hipótese** · `docs/SEGURANCA.md:462`. **Cenário:** conexões lentas seguram fotos que já saíram da memória. **Critério:** a §3 diz que os 60 MiB são só das guardadas.

Sem pedido de comando. Riscos aceitos: nenhum.

### Quarta passagem (30/12/2026), só as linhas de texto: APROVADO COM RESSALVAS

Bloqueante 0 · alta 0 · **média 1 (o G1, já decidido na Q22; nenhuma nova)** · baixa 1 · informativa 1.

- **G1 · média · provável:** critério cumprido. O que sobra fecha com a medida na prévia e a decisão do Gabriel, antes de a R2 ligar. **G2 e G3:** resolvidos.
- **H1 · AS-15 · baixa · provável** · `README.md:1193-1199`. **Cenário:** quem segue só o README liga a R2 sem a medida nem a conversa com o Gabriel. **Critério:** o "Antes de lançar" da R2 cita a condição e diz que sem
  ela não se lança. **Feito** pelo líder técnico, como ajuste de texto.
- **H2 · AS-16 · informativa · hipótese** · `README.md:1360-1371`. **Cenário:** com outro papel no _SQL Editor_, ou no projeto de teste, a lista sai vazia mesmo com foto sobrando. **Critério:** o passo 1 diz o papel.
  **Feito,** também com o projeto certo.

Sem pedido de comando. Riscos aceitos: nenhum. Os três ajustes de texto entraram depois destas passagens, como o gestor autorizou na Q23 ("Ajuste de palavra: faça e registre").

- **Pedidos de comando da primeira, rodados pelo líder técnico:** P1, busca do link da Vercel no `relatorio.md`: sem saída, código 1. P2, busca de chave secreta no mesmo arquivo: sem saída, código 1. P3,
  `npm audit --audit-level=high`: `found 0 vulnerabilities`, código 0. Os três passam.
- **Riscos aceitos pelo Gabriel:** nenhum.
- **Não conferiu:** a prévia, os prints por dentro, este relatório e parte dos testes novos.

### Emenda 1, primeira passagem (30/12/2026): APROVADO COM RESSALVAS

Bloqueante 0, alta 0, média 0, **baixa 1**, informativa 3. Checklist inteiro. Nenhum metadado sobra na foto, o cliente só recebe cartões prontos e dois textos, os 16 prints não mostram e-mail, chave, sessão nem pessoa, e a linha da §6
é igual, letra por letra, ao aceite do Gabriel.

- **G1, baixa, AS-16:** a §3 se contradizia sobre o aceite do texto da busca. **Corrigido.**
- **G2, informativa:** o comentário da memória e o da fila, no `tratar-foto.ts`. **Corrigido.** A fila de três num servidor três vezes mais lento cabe sem folga: perto de 19,7 s de 20.
- **G3, informativa:** os cinco prints no lilás antigo. **Refeitos.**
- **G4, informativa:** o tempo que acaba num degrau do meio recusa a foto, mesmo já havendo uma versão pronta. Falha fechada, sem correção obrigatória. **Fica.**

### Emenda 1, segunda passagem (30/12/2026), invocação nova: APROVADO COM RESSALVAS

Bloqueante 0, alta 0, média 0, **baixa 2**, informativa 3. Os sete pedidos de comando dele rodaram: P2 a P7, vazios, sem chave nem link; P1 confirmou o B2.

- **B1, baixa, AS-14:** a 7.3 pede na prévia a memória de uma foto pesada, e não o tempo nem a fila. **O líder técnico mede os três na 7.3:** a memória, o tempo de uma foto que passe pelos quatro degraus e o de algumas juntas, e a §3 passa a dizer quantas cabem.
- **B2, baixa, AS-16:** a linha da `aceite-da-r3` no PLANO não cita a decisão sobre o texto da busca. **Entra no commit de registro do PR do grupo.**
- **I1:** a frase do Gabriel nomeia o endereço da página, e a §6 inclui os registros da Vercel e do Supabase. A pergunta que ele respondeu nomeava os três lugares. **I2:** o mesmo da N3. **I3:** o cabeçalho do `SEGURANCA.md` não cita a linha nova da §6.

As notas N4 a N7, o B2 e o I3 vão ao gestor, com a proposta de entrarem no commit de registro do PR.

## Desvios do líder técnico

- **30/12/2026:** o defeito do iPhone (`Promise.withResolvers`), achado pelo `revisor` na primeira passagem, foi corrigido na terceira passagem do `dev-frontend` sem parar antes na ponte. O gestor aceitou desta
  vez (13:35). Na próxima, gravar e perguntar, mesmo com a correção óbvia.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** nenhum. O `dev-dados` escreveu também em `tests/banco/`, `tests/e2e/` e no comentário do `next.config.ts`, a pedido do líder técnico.
- **Leituras depois de cada passagem:** índice vazio, HEAD `dd47304`, 250 revisões, branch e `main` remotas, conjunto de regras `21128245`, conferência do ambiente e soma da `0023`: iguais em todas.

## Conferência final do líder técnico (30/12/2026, de um `npm ci` limpo, depois do archive)

| Comando | Código | Contador | Base |
| --- | --- | --- | --- |
| `npm audit` | 0 | 0 vulnerabilidades | 0 |
| `npm run verificar` e `npm run build` | 0 | | |
| `npm test -- --maxWorkers=6` | 0 | 5532 | 5090 |
| `npx playwright test --trace off` | 0 | 973 passaram, 28 pulados | 969 e 28 |
| `npm run test:painel:local` | 0 | 275 passaram, 0 sem rodar, 9 min 3 s (8,1 no Playwright); 440 contas criadas, 0 sobraram; 0 fotos sobraram | 213 |
| `npm run test:banco:local`, 1ª vez | 2 | não rodou: o banco local não subiu | |
| `npm run test:banco:local`, 2ª vez | 0 | 836; 478 fatos | 776; 469 |
| `npm run banco:rls` | 0 | 478 fatos | 469 |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | desempenho e acessibilidade 100 em todas; SEO 100 com o site publicado | |
| `npm run prints:site`, sem e com a R2 | 0 e 0 | 12 e 16 | |
| `npx --no-install openspec validate --all --strict` | 0 | 22 | |

- **A primeira vez do banco local** parou em `password authentication failed for user "postgres"`, logo depois de a suíte do painel desligar o mesmo banco. A segunda, sem mudar nada, passou. **Causa não provada.**
- **Os prints com a R2** saíram com 1 na primeira vez, porque o build apontava para o projeto de teste, e o script recusa isso. Com o build do banco falso, 0.
- **`ENOBUFS`:** 0 na rodada final.
- **Os casos mais longos do painel:** 60,0 s, a cópia do navegador, que espera de propósito; e oito de 30 a 48 s.
- **A consulta do README** "Conferir se sobrou foto apagada" rodou no banco local, sem erro, e veio vazia. Com foto sobrando, não foi vista.
- **Não rodados:** `npm run banco:tipos:check`, que lê produção e fica vermelho até a 7.5; e `npm run test:painel` e `npm run test:banco` na hospedagem, que esperam a 7.2.
- `.github/` e o retrato da R1 sem diferença contra a `main`; em `supabase/migrations`, só a `0023`.

## A resposta do Gabriel, literal (30/12/2026 16:16)

Os números são os da lista de 8 itens que o líder técnico mandou a ele às 15:58, e não os da entrega.

> 1. Mudar: a notícia sem foto não pode ficar com o espaço vazio antes da data. Usem um fundo simples com as cores da liga no lugar da foto, ou tirem o vão. O que for mais simples.
> 2. Mudar: o "Salvar" precisa aparecer sem rolar. Voltem ao protótipo, com o cartão do "Salvar" em cima e o da Imagem embaixo, ou levem a foto para a coluna da esquerda, depois do link.
> 3. Aprovo o globo e o globo riscado.
> 4. Aprovo as telas e os textos da foto, mas deixem um controle só para escolher o arquivo, sem a caixa do navegador embaixo do "Trocar a foto".
> 5. Aprovo as telas da lista, da notícia nova, de publicar e de arquivar.
> 6. Aceito que o texto da busca fique no endereço da página, como em qualquer site, até a aceite-da-r3. Tirem da tela o aviso "Não escreva nome de pessoa".
> 7. Concordo com o limite dos 6 segundos (5 minutos com falha) e com o painel não mostrar quem fez cada mudança. O das 50 notícias depende de um teste: meçam o carregamento da página de notícias com 50 notícias com foto, no celular com internet lenta. Se ficar pesado, coloquem as fotos carregando só ao rolar e um botão "Mostrar mais". Se ficar bom, mantém como está.
> 8. Confirmado: o "Password changed" está desligado no Supabase de teste.

## Emenda 1: gestor, literal (30/12/2026 16:22)

> Isto substitui o "pendente de confirmação" das 11:38. O que vale agora:
>
> | Item | Estado |
> | --- | --- |
> | Telas da `painel-de-noticias` e da `publicar-noticias`, e os globos | **Aprovados pelo Gabriel.** Registre literal na §7, no `REFERENCIA-VISUAL.md` §7 e nos relatórios |
> | Risco do texto da busca | **Aceito pelo Gabriel até a `aceite-da-r3`.** Linha na §6, com o texto literal. Diga ali que o aviso saiu da tela por decisão dele, na mesma mensagem |
> | "Password changed" | Confirmado: desligado em 30/12/2026. Libera a 7.2 |
> | 6 segundos, e não mostrar quem mudou | Aceitos |
> | As 50 notícias | Dependem da medida |
> | Telas e textos da foto | Aprovados, com as mudanças 1, 2 e 4 |
>
> ## 2. Emenda 1 da `imagem-das-noticias`
>
> O sha `d95690d` continua aprovado como ponto de partida, mas **não vai ao PR sozinho**. As mudanças entram como Emenda 1 desta change, na mesma branch, num commit novo, com as specs principais e o relatório arquivado atualizados. Não é uma quarta change do grupo. Este texto vale como o Portão 1 da emenda: não precisa de proposta à parte.
>
> **Se você já tiver começado por outro caminho que atenda ao que ele pediu, me diga antes de refazer.**
>
> 1. **A notícia sem foto.** Uma faixa de cor lisa no lugar da foto, com um token de cor que já existe, sem desenho nem texto, e invisível para o leitor de tela. Só onde os cartões ficam lado a lado. No celular, em coluna única, não há vão, e o cartão fica como hoje, para não alongar a página. Vale também na inicial. Escolho a faixa, e não tirar o vão, porque sem ela os cartões da mesma linha ficariam de alturas diferentes.
> 2. **O "Salvar".** A foto vai para a coluna da esquerda, depois do link, e "Salvar" volta ao alto da direita. Das duas opções dele, é a que resolve o computador e mantém, no celular e no teclado, a foto antes de "Salvar". Prova: em 1280 por 720, "Salvar" inteiro à vista ao abrir, sem foto, com foto e com recusa. Traga também a medida em 1024.
> 3. **Um controle só.** Com JavaScript, só "Escolher foto" ou "Trocar a foto", e o nome do arquivo escolhido como texto simples, depois da escolha. Sem JavaScript, só o campo do navegador, porque é ele que mostra o que foi escolhido. Nunca os dois. Alvo de 44 px, foco visível, nome certo para o leitor de tela, no Chromium e no WebKit.
> 4. **O aviso da busca** sai da tela, da spec e dos testes que o cobram. No README, uma frase para quem usa o painel: buscar pelo assunto, e não pelo nome de alguém.
> 5. **A medida das 50.** Os critérios, fixados antes de medir:
>    - 50 notícias, cada uma com uma foto **diferente e de peso realista**. As geradas têm 12 a 30 KB e enganariam: use imagens com detalhe, na casa de 150 a 300 KB depois do tratamento, e diga o peso médio;
>    - celular em 390, com a rede lenta e o processador do perfil móvel do Lighthouse, três rodadas, a mediana;
>    - **está bom** se o conteúdo principal aparece em até 2,5 s, as notas ficam nos mínimos da spec, o salto é 0 e, antes de rolar, a página baixa até 1 MB;
>    - traga também quanto se baixa rolando até o fim. Passando de 5 MB, é pesado, mesmo com o resto bom.
>
>    As fotos já carregam só ao chegar perto: confirme com o número de pedidos antes de rolar. **Se ficar pesado**, faça o "Mostrar mais": 12 por vez, funcionando sem JavaScript, com o foco na primeira notícia nova, o leitor de tela avisado, e o filtro de categoria respeitado. Diga então se o peso de cada foto também precisa cair, com número, e traga isso como Qn.
>
> **Passagens autorizadas:** `dev-frontend`, `dev-dados` se a medida pedir, `qa-acessibilidade`, `guardiao-visual`, `revisor` e `guardiao-appsec`, uma de cada, só no que mudou, e uma segunda se houver correção. Achado médio ou alto e terceira rodada param, como sempre.
>
> ## 3. Depois
>
> A conferência final inteira, uma vez; um commit novo; e o Portão 2 local, no sha novo. Aprovado, vêm a 7.2 e o PR do grupo. Na entrega, os prints do que mudou, lado a lado, para eu mandar ao Gabriel numa lista só, com o roteiro da migração `0023`.
>
> A Q11, da liga, continua aberta e segura só o merge.

## Q24: a medida das 50 notícias, a pergunta e a decisão do gestor, literais (30/12/2026 16:28)

A entrega traz "16:48" na primeira linha, mas foi gravada às 16:25: o líder técnico escreveu a hora sem consultar o relógio.

> Q24. Não paro por ela: sigo com os pontos 1 a 4 e o "Mostrar mais".
>
> **1. Decisões do gestor**
>
> Q24. O peso de cada foto cai agora, para a página abrir em 2,5 s no celular com internet lenta?
>
> - (a) Sim, nesta emenda: guardar a foto com até 800 px no lado maior, e baixar a qualidade por degraus até caber em 90 KB, com um piso de qualidade; o que não couber é aceito no piso. Custo: `tratar-foto.ts`, os testes dele, o D6 e a spec. Sem migração e sem dependência nova. Perde nitidez em tela muito densa.
> - (b) Não: fica como está, e a foto principal chega em cerca de 5 s nessa rede. Custo: o critério dos 2,5 s não se cumpre.
> - Recomendo (a), porque ainda não há foto nenhuma em produção: depois, as já guardadas teriam de ser enviadas de novo. Meço com imagens de detalhe antes de fixar os números, e digo o que saiu.
>
> **3. Evidência** (na minha máquina, build com o banco falso; Chromium em celular, 1,6 Mbps, 150 ms, processador 4 vezes mais lento; cada foto com endereço próprio e 223 KB)
>
> | O que | Critério | Medido | |
> | --- | --- | --- | --- |
> | Texto na tela | | 1,0 s, com 50 | |
> | Conteúdo principal, que é a primeira foto | até 2,5 s | 4,6 s, com 50 (3 rodadas iguais) | não cumpre |
> | Salto | 0 | 0 | cumpre |
> | Baixado antes de rolar | até 1 MB | 916 KB, com 3 das 50 fotos | cumpre |
> | Baixado rolando até o fim | até 5 MB | 11,2 MB, em 54 s | não cumpre |
>
> Então é pesado, e o "Mostrar mais" entra, 12 por vez. Doze fotos de 223 KB dão uns 2,7 MB (conta, não medida).
>
> **O botão não melhora a abertura.** Com 3 notícias, os mesmos 4,6 s. O que decide é o peso da foto. Com 12 notícias, em 390 por 844, mediana de 3:
>
> | Peso da foto | A primeira foto aparece em |
> | --- | --- |
> | 223 KB | 5,29 s |
> | 149 KB | 3,78 s |
> | 91 KB | 2,45 s |
>
> Dar prioridade à primeira foto (`fetchpriority`) não mudou nada: 5,28, 3,76 e 2,47 s.
>
> **5. Desvios e incompleto**
>
> - As fotos têm o mesmo conteúdo, com endereços diferentes e sem cache no navegador: cada uma foi baixada inteira. A medida das 50 usou 393 de largura (Pixel 5), e não 390.
> - A nota do Lighthouse no celular **não foi medida**: ele não abriu o navegador aqui. Tento de novo na conferência final.
> - Em rede de 400 kbps, a primeira foto leva 27,8 s, e o texto, 2,4 s. Uma rodada só.
> - Quantos KB uma foto real tem com 800 px: não medido ainda.

A resposta:

> **Q24: (a), com um ajuste e as provas abaixo**
>
> A foto cai de peso agora, porque ainda não há nenhuma em produção.
>
> **O ajuste: 800 px de largura, e não no lado maior.** O cartão corta a foto para preencher a largura. Uma foto em pé, de 3 por 4, com 800 px no lado maior, ficaria com 600 de largura e seria esticada. Então: largura até 800, altura até 1200, sem nunca aumentar uma foto menor.
>
> **O peso:** alvo de 90 KB, qualidade baixando por degraus até um piso. O que não couber no piso é aceito como está, e a pessoa não recebe recusa por isso.
>
> **Provas:**
>
> 1. Com pelo menos seis imagens de detalhe, deitadas e em pé, sem pessoa real: peso, dimensões e qualidade final de cada uma. Uma delas é um **cartaz com texto pequeno**, que é um uso provável da liga. Diga quantas passaram de 90 KB no piso e qual foi o maior peso.
> 2. O piso se escolhe olhando: um print do cartaz e um de foto, antes e depois, em 390 com densidade 3 e em 1280. Se o texto do cartaz ficar ruim no piso, suba o piso e aceite o peso maior.
> 3. O tempo do tratamento com os degraus, no pior caso, dentro do limite que a change já tem. A trava de uma foto por vez continua.
> 4. A abertura medida de novo, com 50 notícias e fotos **tratadas pelo código de verdade**: a primeira foto em até 2,5 s, na mediana de três. Os 2,45 s da sua tabela têm folga pequena. Se passar um pouco por causa de uma foto no piso, traga o número, e não corte mais a qualidade por conta própria.
>
> O limite do balde (1 MiB) não muda, e a `0023` também não. Atualize os números que dependem do peso da foto no `docs/SEGURANCA.md` e no "Antes de lançar" da R2: memória e cota.
>
> **"Mostrar mais": duas condições a mais**
>
> - **Não pode tirar a página da memória do site.** Se o botão usar um parâmetro no endereço e isso fizer a página ser montada a cada visita, ela passa a gastar o banco por pedido. Prefiro as 50 no HTML, com o botão só revelando. Sem JavaScript, podem aparecer todas, já que as fotos só carregam ao chegar perto.
> - **Salto 0**, também no instante em que o JavaScript assume e a lista passa a mostrar 12.
>
> **A nota do Lighthouse**
>
> Ela é um dos critérios, e continua **não medida**. Precisa sair na conferência final, na sua máquina ou, se não abrir lá, no CI do PR. Se ficar para o CI, diga isso na entrega, com essas palavras.
>
> **O resto**
>
> A sua medida está aceita, com as ressalvas que você declarou (mesmo conteúdo em endereços diferentes, e 393 em vez de 390). O número de 400 kbps fica registrado, sem virar critério. Siga até o Portão 2 local, no sha novo.

## O nome das branches: Gabriel, literal (30/12/2026 16:36, no chat do projeto)

> Os nomes das branches se perderam. Voltem ao ADR-0005 (GitHub Flow): uma branch por grupo, a partir da main, com prefixo e nome que digam o conteúdo (feat/, fix/, chore/, docs/), como feat/r3-noticias-no-painel. Nada de claude/project-thread-xxxx. Essa change pode seguir com o nome errado. mas para as proximas changes quero que corrija isso

Vale do quarto grupo em diante. A regra está no `PADROES-DE-CODIGO.md` §8; este grupo termina na branch que tem.

## Conferência final da Emenda 1, líder técnico (30/12/2026, 19:31 a 20:03, no código que vai no commit)

| Comando | Código | Contador | Antes da emenda |
| --- | --- | --- | --- |
| `npm audit` | 0 | 0 vulnerabilidades | 0 |
| `npm run verificar` e `npm run build` | 0 e 0 | | |
| `npm test -- --maxWorkers=6` | 0 | 5570 | 5532 |
| `npx playwright test --trace off` | 0 | 984 passaram, 28 pulados | 973 e 28 |
| `npm run test:painel:local` | 0 | 281 passaram, **6,6 min** no Playwright, 0 `ENOBUFS` | 275 em 8,1 |
| `npm run test:banco:local` | 0 | 836; 478 fatos | iguais |
| `npm run banco:rls` | 0 | 478 fatos | iguais |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | 100 em desempenho, acessibilidade e SEO, nas 9 páginas publicadas | iguais |
| `npm run prints:site`, sem e com a R2 | 0 e 0 | 12 e 16 | iguais |
| `npx --no-install openspec validate --all --strict` | 0 | 22 | 22 |

- **A suíte do painel, todas as rodadas de hoje:** 7,5 min, código 1; 10,0 min, no teto, código 1; 8,9 min, código 1, a corrida do teste; **7,9 min, 0; 6,6 min, 0**. As três primeiras, com a máquina ocupada ou sem saber se estava livre.
- **`test:desempenho`, 1ª vez:** 1, "NÃO VERIFICADO", porque o build apontava para o projeto de teste, e o script recusa. Com o build do banco falso, 0.
- **O desempenho no celular com 50 fotos** está na seção da medida, acima: o `test:desempenho` usa poucas notícias e o perfil de computador do repositório.
- **Não rodados:** `banco:tipos:check`, até a 7.5; `test:painel` e `test:banco` na hospedagem, até a 7.2.

## O PR do grupo (30/12/2026)

**Emenda 1 aprovada pelo gestor no sha `9a93f1257d584a6024aa4a78d75e118e9c5ad7f4`** (Portão 2 local, 20:15, na ponte), e **Q26 (a):** "As notas pequenas entram no commit de registro do PR do grupo. Como uma delas mexe num teste e o sha final precisa de veredito, autorizo aqui **uma passagem do `revisor` e uma do `guardiao-appsec`, só sobre o diff desse commit**, mesmo sendo a terceira. Achado que peça correção volta a mim."

**A 7.2, no projeto de teste:** `npm run test:painel`, código 0: 213 passaram, 68 pulados (só do banco local), 9,7 min; contas 0 antes e 0 depois, 307 criadas. `npm run test:banco`, código 0: 835 passaram, 1 pulado; contas 0 e 0, notícias 3 e 3, fotos 0 e 0.

**O PR 47** abriu no sha aprovado. **O CI (execução 52861084030) ficou vermelho** em "Banco e painel": 248 passaram, 1 falhou, 32 não rodaram, 5,1 min no Playwright. Os outros jobs, verdes; o banco local subiu na primeira.

### Q27 e Q28, propostas às 20:40 e decididas pelo gestor às 20:50, as duas (a)

- **Q27, o campo de data sem contorno de foco no motor do Safari para Linux.** O CI: `"data_noticia" com foco não tem contorno`, nas quatro telas. Numa página isolada com os nossos estilos (WebKit 2336 para Linux), depois de um clique o campo em foco não casa com `:focus-visible`, e o `:focus { outline: none }` do `global.css` apaga o contorno. **A causa exata da falha do CI não está provada:** ali o foco vem do Tab, e com o Tab a página isolada mostra o contorno; o motor do CI é o 2413. O que confirma é o CI verde no mesmo caso. Conserto: `.data:focus` no `Campo.module.css`, com os tokens de sempre.
- **Os outros controles, na mesma página:** texto, texto longo e a lista de escolha mantêm o contorno por Tab, por clique e pelo `focus()`. O campo de arquivo e a caixa o mantêm pelo Tab e o perdem só depois do mouse. A regra não foi ampliada.
- **Q28, o motivo da recusa fora da janela.** O teste da nota N4, mais severo, achou no motor do Safari "Descreva a foto." de 826 a 845 px, numa janela de 720. Conserto: `levar-ao-erro.ts`. A tela só se move se o campo ou o erro não couber inteiro, e de uma vez.

**O teste novo, "com um campo recusado, ele e o motivo ficam à vista",** nos dois motores, com o link, a foto e a descrição em 1280 × 720, 1280 × 600, 390 × 844 e 640 × 150. **Sem o conserto, vermelho nos dois:** no Chromium, o link também saía em 1280 × 720 (até 757 de 720 px). Com ele, 24 de 24 à vista.

**Uma cobrança mudou no teste do "Salvar":** com só o link recusado em 1280 × 720, ele pedia a tela parada. Parada, ela escondia o motivo. Agora pede "Salvar" inteiro e o motivo inteiro.

**As notas da Q26** estão no mesmo commit: a `aceite-da-r3` no PLANO, o cabeçalho e a §3 do `SEGURANCA.md`, a faixa na confirmação, na spec do painel, um comentário e o teste N4.

### Os revisores deste commit (30/12/2026), uma passagem de cada, em invocação nova

- **`revisor`: aprovado com ressalva, nenhum achado obrigatório.** A ressalva era o registro das suítes depois dos consertos, abaixo. A cobrança que mudou no teste do "Salvar", para ele, não é afrouxamento. Notas não aplicadas, para não mudar o que já foi revisto: a spec do painel, em "'Salvar' na primeira tela", ficaria mais clara com "sem a pessoa precisar rolar"; o cabeçalho de `salvar-e-o-controle-da-foto.ts` não cita o link; e "cabendo, nada se mexe" só é provado, fora do topo da página, pelo teste de unidade.
- **`guardiao-appsec`: APROVADO.** Bloqueante 0, alta 0, média 0, baixa 0, informativa 1: a obrigação 1 do terceiro grupo, no PLANO, ainda descreve como pendente a decisão sobre o texto da busca, já dada e já na §6 do `SEGURANCA.md`. Não aplicada.

### As suítes, depois dos consertos

| Comando | Código | Contador |
| --- | --- | --- |
| `npx playwright test --trace off` | 0 | 984 passaram, 28 pulados |
| `npm run test:painel:local` | 0 | 283 passaram, 0 sem rodar, 6,7 min; contas 0 e 0; 0 `ENOBUFS` |
| `npm test -- --maxWorkers=6` | 0 | 5576 |
| `npm run verificar` e `npm audit` | 0 e 0 | |

Não medido: um iPhone de verdade, com o teclado aberto.

## A segunda resposta do Gabriel, literal (30/12/2026 21:13, na thread do gestor)

> 1. Mudar: a notícia sem foto não fica com fundo liso. Usem uma ilustração no mesmo estilo das imagens de exemplo (degradê, sol e morros), nas cores da liga, desenhada em código, com duas ou três variações alternando entre as notícias.
> 2. Mudar: o formulário ficou desequilibrado. Voltem ao desenho do protótipo: campos na coluna da esquerda; na direita, o cartão do "Salvar" em cima e o da Imagem logo embaixo.
> 3, 4 e 5: aprovo.
> 6: sim, escrevam a regra das branches no CLAUDE.md.
>
> Não rodem a suíte de novo na máquina por causa dessas mudanças. Ajustem só os testes que conferem a cor da faixa e a posição do "Salvar", e deixem o CI do PR conferir o resto.

**Aprovados:** o controle único da foto (3), "Mostrar mais" (4) e a busca sem o aviso (5). **Autorizada:** a regra das branches no `CLAUDE.md` (6).

## Emenda 2: gestor, literal (30/12/2026 21:18). Vale como o Portão 1 dela

> Este texto vale como o Portão 1 da emenda. É um commit novo sobre o `5441f27`.
>
> **A ilustração**
>
> 1. Degradê, sol e morros, no estilo das imagens de exemplo dos prints, em SVG no código. Nenhum arquivo de imagem, nenhum pedido a mais e nenhuma dependência.
> 2. **Só cores da liga que já são tokens**, lilases, verdes e beges. Nenhum token existente muda. Se o degradê precisar de um token novo, ele nasce dos que já existem.
> 3. **Três variações**, com as cores e a posição do sol e dos morros diferentes. Quem escolhe é a posição da notícia na lista, para duas vizinhas na mesma linha nunca ficarem iguais. Nada sorteado: o servidor e o navegador têm de dar o mesmo desenho. Na confirmação, que mostra um cartão só, vale a primeira.
> 4. Decorativa: escondida do leitor de tela, sem texto e sem borboleta. Tons calmos, para o título continuar mandando.
> 5. Onde aparece, continua como está: em `/noticias`, na inicial e na confirmação, só onde os cartões ficam lado a lado. No celular, em coluna única, segue sem ela. Ele não pediu para mudar isso, e eu lhe digo.
> 6. Se usar `id` no SVG para o degradê, que não se repitam na página.
>
> **O formulário**
>
> 1. O desenho do protótipo: campos à esquerda; à direita, "Salvar" em cima e "Imagem" logo embaixo.
> 2. **A ordem no código é a mesma que se vê:** campos, "Salvar", "Imagem". Trocar só pelo CSS faria o Tab pular para baixo e voltar.
> 3. Por isso, no celular e em 1024, em coluna única, "Salvar" também vem antes de "Imagem", como no protótipo. Isto substitui o que eu tinha escolhido na Emenda 1.
> 4. O conserto da Q28 continua valendo: com recusa só na foto, o campo e o erro ficam à vista. Escreva na spec o que acontece com "Salvar" nesse caso, pelo que se vê de verdade.
>
> **Os testes: a palavra dele muda o que eu tinha pedido**
>
> - **Não rode a suíte do painel, o Playwright do site nem a de unidade inteiros na máquina.** Isto substitui o "antes do commit" das 20:50 para esta emenda.
> - Ajuste os testes que conferem a cor da faixa e a posição do "Salvar", e rode só esses arquivos, para não gastar uma rodada do CI à toa. Um teste que caia porque a ordem dos cartões mudou se ajusta à ordem nova. Nenhuma medida se afrouxa.
> - As três conferências de antes do commit (ambiente, segredo e link da Vercel) e o `npm run verificar` continuam: não são a suíte.
> - **O CI do PR confere o resto.** Vermelho, você traz a mim, como sempre.
>
> **Passagens autorizadas:** `dev-frontend`; `guardiao-visual`, só nas telas que mudam; e uma do `revisor` e uma do `guardiao-appsec`, só no diff desta emenda. Se um deles pedir correção, pare e traga a mim. Se a passagem do commit `5441f27` ainda não aconteceu, junte as duas numa só.

### O que mudou

- **A ilustração:** `IlustracaoDaNoticia`, um SVG com um sol e dois morros, o degradê no CSS e nenhum `id`. Três variações, só com tokens que já existem. Em cada linha de três, as três são diferentes, e a linha seguinte começa por outra.
- **O formulário:** os campos e, numa coluna, "Salvar" e "Imagem", nessa ordem no HTML. Nenhuma regra de CSS troca a ordem.
- **Com só a foto recusada,** a tela desce até ela e "Salvar" sai da vista, nos dois motores. Está assim na spec.
- **A notícia arquivada** segue com a foto em cima e a situação embaixo: ninguém pediu para mudar.
- Quem escreveu foi o líder técnico, e não o `dev-frontend`.

### Os testes ajustados, rodados na máquina, só eles

| O quê | Código | Contador |
| --- | --- | --- |
| `npx vitest run src/features/noticias/componentes` | 0 | 182 |
| a notícia sem foto, em quatro projetos do site, dois deles no motor do Safari | 0 | 4 |
| "Salvar" na primeira tela, nos dois motores | 0 | 2 |
| o motivo à vista, nos dois motores | passaram | 24 recusas de 24 |
| só pelo teclado, e o menu, no Chromium | passaram | 5 |

A primeira execução dos do painel terminou com código 1: 9 passaram e 1 falhou, por um defeito do teste. O Safari, de fábrica, pula os links no Tab, e "Cancelar" é um link. Só naquele motor, ele não conta na ordem. O caso passou na segunda, com código 0. A cor da terceira variação foi suavizada depois do teste da ilustração, com tokens das mesmas famílias.

**Os prints de antes e depois** estão em `prints/emenda-2/`.

### O CI do `5441f27` (execução 52868438727): vermelho por tempo

"Banco e painel": 279 passaram, 0 falharam, 4 não rodaram, no teto de 10 min. **A Q27 ficou confirmada:** o caso do campo de data passou no motor do Safari para Linux, com os outros 15.

A causa exata da Q27 continua não provada: o que o CI provou é que, com o conserto, o caso passa.

### guardiao-visual da Emenda 2 (30/12/2026): APROVADO, sem correção de código

Viu os oito prints e o código. Pontos para o Gabriel e para o registro, já no `REFERENCIA-VISUAL.md`:

1. Em 1280, a coluna da direita passa a dos campos em cerca de 295, 395 e 490 px, conforme a foto e os erros.
2. A confirmação mostra sempre a primeira variação da ilustração, que pode não ser a do site.
3. Com duas colunas, a mesma variação pode cair uma embaixo da outra. Na mesma linha, nunca.

Não viu: os prints do site em 390, as duas colunas em 1024 e a tela da arquivada.

## Q29: a pergunta, literal (30/12/2026 21:31)

> **Q29. A suíte do painel não cabe em 10 minutos no CI.** Execução 52868438727, "Banco e painel": 279 passaram, 0 falharam, 4 não rodaram, "Timed out waiting 600s". Os tempos somados dos casos que rodaram: 1.381 s no Chromium e 146 s no motor do Safari, com 4 processos ao mesmo tempo, e 193 s nos que rodam sozinhos, em fila. Dá perto de 9,6 min no melhor caso, sem contar a subida dos servidores. Não foi azar: outra execução pode passar raspando ou estourar de novo. Na máquina local, com 8 processos, leva 6,7 min.
>
> - (a) Dividir em dois jobs ao mesmo tempo, como já é o ponta a ponta: num, o Chromium e o motor do Safari; no outro, os que rodam sozinhos. Mesmos 283 casos, mesmo teto de 10 min em cada um, mesmos 4 processos. O "Verificacoes" passa a esperar os dois, e um teste de barreira fica vermelho se um projeto da suíte não estiver em nenhum dos dois, ou estiver nos dois · custo: mexe em `ci.yml`, `scripts/testar-painel.mjs`, `playwright.painel.config.ts` se preciso, e nas regras de `partes-do-ci`; mais um job por execução, com banco e compilação próprios. Estimo perto de 7 min e de 4 min no Playwright. O conjunto de regras da `main` não muda, porque ela só olha o "Verificacoes"
> - (b) Subir o teto para 15 min · custo: afrouxa um limite, e o job segue o mais lento
> - (c) Rodar de novo sem mudar nada · custo: pode passar hoje e voltar vermelho no próximo PR
> - Recomendo (a), porque é a única que resolve sem cortar caso nem afrouxar limite.

### A resposta do gestor, literal (30/12/2026 21:40)

> **Q29: recomendo a (a), e ela espera uma palavra do Gabriel**
>
> A divisão em dois jobs é a saída certa: não corta caso, não sobe o teto e não mexe na regra da `main`. A (b) afrouxa um limite, e a (c) deixa o vermelho para o próximo PR.
>
> Só que o `CLAUDE.md` põe "qualquer verificação do CI" no que não muda sem decisão escrita dele, e a divisão anterior, a de 24/12, teve o "autorizo" dele. Então peço a autorização junto com os prints.
>
> **Enquanto ele não responde, adiante tudo que não vai ao GitHub:**
>
> 1. Escreva a divisão na árvore, sem commit. Condições:
>    - os mesmos 283 casos: a soma dos dois jobs é conferida contra a suíte inteira, como já se faz no ponta a ponta;
>    - o mesmo teto de 10 min e os mesmos 4 processos em cada job;
>    - cada projeto da suíte em exatamente um dos dois, com o teste de barreira que você propôs;
>    - as políticas no banco local rodam uma vez só, num dos jobs;
>    - o "Verificacoes" espera os dois, e job pulado ou cancelado continua contando como vermelho;
>    - nenhum segredo e nenhum ambiente nos jobs do PR.
> 2. `npm run test:painel` e `npm run test:painel:local`, na máquina, continuam rodando a suíte inteira num comando só. Quem usa o README não muda nada.
> 3. Como os que rodam sozinhos dependem hoje dos outros dois projetos (`dependencies`), prove que o job deles não puxa os outros junto, com a contagem de casos. Basta listar os casos, sem rodar a suíte.
> 4. A passagem do `revisor` e a do `guardiao-appsec` cobrem a Emenda 2 e a divisão, de uma vez. Pode rodar já. Se um deles pedir correção, pare e traga a mim.
>
> **Com o "autorizo" dele, registrado por mim aqui ou escrito na sua thread:** as três conferências, um commit só, envio e CI. Se ele disser não, a divisão sai da árvore e voltamos à Q29.
>
> **O resto**
>
> - **A Q27 confirmada no CI:** ótimo. Registre como provada pelo CI, e a causa exata, como não provada.
> - **A tela da notícia arquivada:** fica como está. Anote no PLANO, na `painel-de-eventos`, para quando a moldura for dividida entre as duas seções.
> - **"Salvar" fora da vista com recusa só na foto:** aceito.

### A divisão, escrita na árvore e sem commit

- **As partes:** `juntos` (`painel-chromium` e `painel-webkit-390`), no job "Banco e painel", com as políticas; e `em-serie` (`painel-sozinho`), no job novo "Painel, em serie". A lista está em `scripts/testar-painel/partes.mjs`.
- **Na máquina nada muda:** sem parte, os dois comandos rodam a suíte inteira, num comando só.
- **A soma:** cada job entrega a contagem da parte e a lista da suíte inteira, só com nome de projeto e número. O "Verificacoes" exige as duas listas iguais, a soma igual à lista e nenhum pulado. A lista sai nos jobs porque só se faz com o site compilado.
- **A mais, e fora da soma:** a conferência do fim, que procura notícia, foto e pedido de link deixados pelos testes, está nos que rodam sozinhos. Com bancos separados, ela deixaria de ver o que a outra parte escreve. Por isso roda também no fim de `juntos`.
- **Um defeito meu, corrigido antes da revisão:** o Playwright esvazia a pasta de resultados a cada rodada, e a rodada a mais esconderia o que a principal tivesse gravado. Os restos agora se juntam depois de cada rodada.
- **`tests/barreiras/partes-do-painel.test.mjs`**, novo, estraga o `ci.yml` em memória, e cada caso dá vermelho. No `partes-do-ci.test.mjs`, um caso passou a dizer de qual job tira a contagem, porque o do painel agora tem a mesma linha. O que ele cobra é o mesmo.

### A prova da divisão, na máquina

| O quê | Código | Contador |
| --- | --- | --- |
| a lista da suíte inteira, com o site compilado | 0 | 283: 235 no Chromium, 16 no motor do Safari e 32 sozinhos |
| a parte `em-serie`, rodada de verdade no banco local | 0 | "Running 32 tests using 1 worker", 32 passaram em 3,1 min, e nenhum caso das outras |
| a soma, com 251 e 32 postos à mão | 0 | 283 de 283 |
| a soma, com um caso a menos | 1 | "a soma das partes é 282, e a suíte inteira tem 283" |
| `npx vitest run tests/barreiras` | 0 | 3.275 |
| `npm run verificar` | 0 | |

A parte `em-serie` rodou, embora bastasse listar: prova o caminho inteiro sem gastar uma execução do CI. **Não rodada na máquina:** a parte `juntos`, com a conferência do fim a mais. Quem a prova é o CI.

### revisor, Emenda 2 e divisão (30/12/2026), primeira passagem: APROVADO COM RESSALVA, nenhuma correção obrigatória

- **A1, processo:** o commit da divisão depende da palavra do Gabriel, que ainda não está registrada.
- **A2, média:** `banco-local.test.mjs` proíbe anexo só no job "Banco e painel"; os 32 casos do job novo ficaram sem essa trava. Hoje nada é anexado.
- **A3, baixa:** o `SEGURANCA.md` ainda diz "seis jobs" no começo do trecho.
- **A4, baixa:** a legenda do print 08 diz "como o cartão sai no site", e a variação pode ser outra.
- **Não verificou:** a parte `juntos`, que não rodou, e o comportamento no GitHub.

### guardiao-appsec, Emenda 2 e divisão (30/12/2026), primeira passagem, checklist inteiro: BLOQUEADO

Bloqueante 0, alta 1, média 0, baixa 0, informativa 2. Nenhuma falha no código nem no CI.

- **A1, AS-01, alta, confirmado:** os 8 prints de `prints/emenda-2/` não têm linha na §7 do `SEGURANCA.md`, e as contas não os incluem. Correção: a linha, com a origem, o método, a conta fictícia, as fotos geradas e o estado real do aval; 71 da change e 453 no total.
- **A2, AS-01, informativa:** o inventário de leituras do ambiente, na §5, não tem a de `contar-casos.mjs` e cita linhas deslocadas.
- **A3, AS-09, informativa:** a divisão espera a autorização do Gabriel.
- **Fora do checklist:** `salvar-e-o-controle-da-foto.ts:279` ainda espera o Tab ir do link à foto. O líder técnico leu e confirma: ficaria vermelho no CI.
- **Pedidos de comando:** P1, P2 e P3 com código 1 e saída vazia; P4 com contagem 1. Os quatro passam.

Nada foi corrigido: levado ao gestor como Q30, porque ele mandou parar se um dos dois pedisse correção. Status, índice, `HEAD`, referências, remoto, PR e conjunto de regras iguais antes e depois das duas passagens.

## A terceira resposta do Gabriel, literal (30/12/2026 21:44, no chat do projeto)

Os itens da lista eram: 1, a ilustração da notícia sem foto; 2, o formulário; 3, dividir os testes do painel no CI em dois grupos (Q29); 4, a resposta da liga sobre a autorização das fotos (Q11).

> Aprovo os itens 1, 2 e 3. O item 4 pode sair: eu já avisei a liga, está resolvido e não segura a ida à main.
>
> Sobre os testes: dividam em dois grupos, sem cortar nenhum, e mantenham um passo final chamado Verificacoes que só passa quando os dois grupos passarem. Assim a proteção da main continua valendo sem mexer no GitHub.

## Q30, decidida pelo gestor: (a) (30/12/2026 21:48)

> 1. **Q30: (a).** Corrija os quatro pontos e rode uma passagem nova de cada revisor, só no que mudou desde a anterior. Vi o diff da divisão do CI, e ela cumpre as condições que pus.
>    - Ponto 1: a linha dos 8 prints já nasce com o aval do Gabriel, literal, e não como pendente.
>    - Ponto 2: o teste segue a ordem nova (link, "Salvar", foto), nos dois motores, sem perder medida.
>    - Ponto 3: a trava de anexo cobra os dois jobs, com a prova de que fica vermelha se um deles anexar algo.
>    - O BLOQUEADO só sai com o veredito novo do guardião. Eu não o dispenso. Aprovados os dois: as três conferências, um commit só, envio e CI. Se um deles pedir outra correção, pare e traga a mim.
>    - A confirmação que mostra sempre a primeira ilustração: aceita. Eu digo ao Gabriel.

Sobre a Q11 e a tarefa 7.4, encerradas: o Gabriel avisou a liga e deu o assunto por resolvido.

### O que mudou

1. **§7 do `SEGURANCA.md`:** a linha dos 8 prints, com o aval literal; 71 da change e 453 no total. A da Emenda 1 deixou de dizer "à espera".
2. **O teste do controle único da foto:** depois do link, o Tab cai em "Salvar", e dali, em até três toques, na foto. O anel e o contraste se medem como antes.
3. **A trava de anexo:** a conferência das partes cobra os dois jobs, e o teste põe um anexo em cada um e vê o vermelho.
4. **Os números do `SEGURANCA.md`:** sete jobs, e o inventário das leituras do ambiente.
5. O `REFERENCIA-VISUAL.md`, o `DADOS-PESSOAIS.md` e a 7.4, com as respostas do Gabriel.

**O método dos prints da Emenda 2:** um teste temporário da suíte do painel, no banco local, no Chromium, no servidor que imita a prévia com a R2 ligada. Ele cria a conta e as notícias, com fotos geradas por programa, fotografa `/noticias`, a inicial, o formulário e a confirmação, e tudo se apaga no fim. O `sharp` monta as folhas, com o "como estava" recortado de `prints/emenda-1/`.

### Os testes das correções

| O quê | Código | Contador |
| --- | --- | --- |
| o controle único da foto, nos dois motores, com e sem JavaScript | 0 | 4 passaram; anel com 6,15:1 |
| `npx vitest run tests/barreiras` | 0 | 3.276 |
| binários do repositório, contados no disco | | 453, 71 deles desta change |

### A pergunta da Q30, literal (30/12/2026 21:45)

> **Q30. Corrijo os quatro pontos abaixo e rodo uma segunda passagem de cada revisor?**
>
> 1. **O que bloqueia (alto, meu esquecimento):** os 8 prints de `prints/emenda-2/` não têm linha na §7 do `SEGURANCA.md`. Entra a linha, com a origem, o método, a conta fictícia e o aval do Gabriel ainda pendente, e as contas passam a 71 da change e 453 no total.
> 2. **Um teste que ficaria vermelho no CI (meu esquecimento):** `salvar-e-o-controle-da-foto.ts:279` aperta Tab depois do link e espera a foto. Agora vem "Salvar" antes. Usado no Chromium e no motor do Safari. Ajusto à ordem nova, sem tirar medida, e rodo só esse caso, nos dois motores.
> 3. **Médio, do `revisor`, não obrigatório:** o teste que proíbe anexo olha só o job "Banco e painel". Os 32 casos do job novo ficaram sem essa trava. Hoje nada é anexado. O teste passa a cobrar os dois jobs.
> 4. **Baixos:** o `SEGURANCA.md` ainda diz "seis jobs" no começo do trecho, e o inventário de leituras do ambiente tem linhas deslocadas e falta uma nova.
>
> - (a) Corrigir os quatro e rodar uma passagem nova de cada um · custo: perto de 15 min, com as revisões
> - (b) Corrigir só o 1 e o 2, com a mesma passagem nova · custo: quase o mesmo tempo, e o job novo segue sem a trava de anexo
> - Recomendo (a), porque a passagem nova é obrigatória de qualquer jeito, e a trava do item 3 protege um repositório público.
>
> Seria a segunda passagem de cada um sobre este conteúdo, e não a terceira.

### revisor, segunda passagem (30/12/2026), invocação nova, só o que mudou: APROVADO COM RESSALVA, nenhuma correção obrigatória

Quatro notas baixas:

1. No inventário da §5 do `SEGURANCA.md` há referências vencidas de antes desta emenda: `iniciar-site.mjs:15` (hoje `:18`) e o `next start` dele (hoje `:27`, com `env:` na `:29`), e `playwright.painel.config.ts:113`.
2. A tabela da §2 do `DADOS-PESSOAIS.md` ainda diz "sem confirmação da liga", e a §1.6 já não diz.
3. No PLANO, a obrigação 4 do grupo não diz que a autorização das fotos foi encerrada, e a linha da change para na Emenda 1.
4. A pergunta da Q30 faltava neste relatório. Está acima.

### guardiao-appsec, segunda passagem (30/12/2026), invocação nova, checklist inteiro: APROVADO

Bloqueante 0, alta 0, média 0, baixa 0, informativa 2. **O bloqueio saiu.**

- **I1, AS-16:** a mesma diferença entre a §2 e a §1.6 do `DADOS-PESSOAIS.md`.
- **I2, AS-09:** a trava de anexo procura `upload-artifact`, só nos jobs de alteração proposta. Se um job da `main` rodar a suíte do painel, a trava precisa cobri-lo na mesma change.

As notas 1 a 3 e a I1 não foram corrigidas aqui: mexer nelas pediria a terceira passagem dos dois. Vão ao gestor na entrega do grupo, para a primeira change do grupo seguinte.

## O PR do grupo e as medidas da prévia (7.3, 30/12/2026)

**O CI do `c63ba27`, execução 52874156802, verde na primeira tentativa.** A suíte do painel: 251 casos em 4,7 min no "Banco e painel" (7 min 58 s o job) e 32 em 3,7 min no "Painel, em serie"
(5 min 59 s). O `Verificacoes`: `soma: 283 casos (283 passaram, 0 pulados) · suíte inteira: 283 · partes: 2 · projetos: 3`. Site: 525, 383, 54 e 22, com 28 pulados. Unidade 5.570; banco 836.
No log, passaram os 2 casos da `painel-de-noticias`, os 27 da `publicar-noticias` e os 24 desta. A Q27 fica provada pelo CI; a causa exata da falha de antes continua não provada.

**A prévia:** deployment 8973620293, sha `c63ba2764ea731b6f0e12d496a3f64e861f5f4ef`, um status, `success`, de `vercel[bot]`. Projeto de teste, com contas de editor, notícias e imagens geradas.

**P23,** em nove respostas: `/`, `/noticias`, `/eventos`, `/processo-seletivo` e `/painel/entrar` (200); `/painel`, `/painel/noticias` e `/painel/noticias/x.png` sem sessão (307 para `/painel/entrar`);
e a foto de código inventado (404).

- Em todas: CSP com nonce e sem `unsafe-inline`, `Strict-Transport-Security: max-age=63072000`, `nosniff`, `Permissions-Policy`, `noindex`, e nenhum `Set-Cookie` nem `Access-Control-Allow-Origin`
- No site, `Referrer-Policy: strict-origin-when-cross-origin`. No painel, `same-origin`, com `Cross-Origin-Opener-Policy: same-origin` e `X-Robots-Tag: noindex, nofollow`
- `Cache-Control: private, no-cache, no-store` nas páginas, e `private, no-store` no 404 da foto
- `/painel/noticias/x.png` com sessão: 404, com os cabeçalhos do painel

| O quê | Medido |
| --- | --- |
| Entrar e sair | cookie `__Host-liacup-painel`, `Secure`, `HttpOnly`, `Lax`; continuou depois de recarregar; no fim, 0 cookies e `/painel` em 307 |
| Criar · editar | 2,8 s · 2,0 s |
| Publicar, corrigir, tirar do ar, publicar de novo, arquivar, restaurar e publicar | cada passo, de 1,0 a 2,7 s, menos restaurar, que não foi cronometrado; o site certo na 1ª visita, na inicial e em `/noticias`, em 0,3 a 1,1 s |
| Foto: pôr · trocar · tirar | 1,9 s · 3,7 s · 3,7 s |
| A foto antiga deixa de abrir | trocada, 30,6 s; tirada, 53,7 s |
| `/_next/image` com a foto | 400 |
| Pedido de 4,2 MiB · de 4,6 MiB | 500, do Next · 413, da Vercel (`FUNCTION_PAYLOAD_TOO_LARGE`); nada gravado |
| Variações do pedido da foto (Q22) | `?` e `Authorization` passam pela cópia da Vercel; `Accept` e `Accept-Encoding`, não. 12 seguidos, com as quatro variações, e 30 juntos, só com o `?` diferente: nas respostas que vieram do servidor, o prazo só diminuiu, de 59 a 56 s |
| 20 códigos inventados (Q22) | 20 vezes 404 sem cópia, 0 byte de corpo, mediana 613 ms (516 a 887); 10 malformados, 277 ms |
| Foto dos quatro degraus (`gira-110`), envio inteiro (B1) | sozinha, 8,6 e 7,8 s; três juntas, 7,9 a 15,0 s; seis juntas, 7,5 a 23,4 s; oito juntas, 7,2 a 23,7 s; as 19 guardadas, com 95.804 bytes cada uma |
| Foto que para no primeiro degrau (`gira-200`), envio inteiro | sozinha, 7,1 e 6,8 s; três juntas, 6,9 a 10,3 s; seis juntas, 6,3 a 12,4 s; 35.706 bytes |
| A mais pesada aceita (`gira-20`), envio inteiro | sozinha, 9,4 e 9,0 s; três juntas, 8,1 a 14,2 s; guardada com 1.034.922 bytes |
| Violações da CSP na tela | 0 |

**Deduzido, e não lido:** as leituras no Supabase. O prazo que só diminui indica uma leitura só; os 0,34 s a mais do código inventado indicam uma consulta. O registro do Supabase não foi consultado.

**Não medido:** a memória da foto pesada na Vercel (Q19), que de fora não se vê. Na máquina, o pico foi de 817 MB, dos 2 GB, e nenhum envio derrubou a prévia. O Gabriel a lê no painel da Vercel antes de ligar o
`PAINEL_PUBLICADO`. Também não: quantos servidores atenderam, mais de oito fotos dos quatro degraus juntas, mais de três da mais pesada aceita, nem os bytes de cada consulta ao Supabase.

**Desvios:**

- Foram três execuções, por dois erros do líder técnico na escolha da amostra. **Na primeira,** a "mais pesada aceita" era a `gira-14`, que não foi guardada nem nela nem na segunda, que mediu a `gira-20`. O motivo mostrado na tela
  não foi lido, e os tempos da `gira-14` são a espera do próprio roteiro. **E a "dos quatro degraus" era a `gira-200`,** que para no primeiro: o guardião achou isso na terceira passagem, e a terceira execução mediu a `gira-110` (Q32)
- **A prova da amostra, na máquina,** com o `tratarFoto` do site e as qualidades contadas: `gira-110`, 4 degraus (80, 70, 60 e 50), 95.804 bytes; `gira-200`, 1 degrau (80), 35.706; `gira-20`, 2 (80 e 50), 1.034.922. Na prévia, os
  tamanhos guardados foram os mesmos
- **Na terceira execução,** cada envio respondeu 303, e depois de cada leva havia tantos arquivos quanto notícias, e `/noticias` abria. Nenhuma recusa pela fila aconteceu, e por isso a frase dela não foi vista na Vercel
- **O segredo da Vercel** foi pela quinta forma da §5, entregue ao roteiro pela entrada padrão. `curl` 8.7.1, conferido e não usado. O navegador não achava nenhum endereço além do host conferido. As buscas pelo valor, nos 6 commits, na árvore e no índice: código 1,
  vazias. A linha do `.env`, por contagem com `grep`: nome 1, aspas 0, `#` 0, vazio 0, fim 0
- Contas 0, fotos 0 e notícias 3, iguais antes e depois. As três entradas ficam na contagem até a limpeza de 24 horas
- A descrição do PR para na Emenda 1, e as duas respostas que ela diz pendentes já chegaram. O gestor aceitou como está

### Q31, a decisão do gestor, trechos literais (30/12/2026 22:18)

> # Q31: (a), um commit só de texto
>
> O conteúdo do `c63ba27` está conferido, e não tenho correção de código a pedir. **O Portão 2 do grupo ainda não está aprovado:** ele sai no sha novo, depois que eu conferir as condições abaixo. Não faça o merge no `c63ba27`.
>
> [...]
>
> - diff só de texto: `.md` e, se preciso, o `ambiente-decidido.txt`. Nada em `src`, `scripts`, `tests`, `supabase` nem `.github`;
> - **autorizo a terceira passagem, uma de cada revisor**, só sobre esse diff. Não dispenso: ele muda o `SEGURANCA.md`. Se um deles pedir correção, pare e traga a mim;
> - as três conferências antes do commit, com 0, 0 e 1;
> - CI verde e P23 igual na prévia do sha novo. As medidas de foto e de tempo não se repetem;
> - lado do GitHub relido.
>
> [...]
>
> O P23 do sha novo vai só na entrega, e não em outro commit. Senão isto não termina.

### revisor, terceira passagem (30/12/2026): APROVADO COM RESSALVA, nada obrigatório

Quatro baixas (a retirada da foto não foi medida num navegador; os 30 pedidos juntos só variaram o `?`; até quantas juntas cada foto foi medida; o motivo da recusa da `gira-14` não foi lido) e uma informativa (o README ainda pedia a
medida da prévia). Corrigidas.

### guardiao-appsec, terceira passagem (30/12/2026): APROVADO COM RESSALVAS, uma correção obrigatória

Bloqueante 0, alta 0, média 0, baixa 1, informativa 5. **A1, baixa, AS-14, obrigatória:** os tempos escritos como da foto dos quatro degraus eram de outra. Medida a certa e corrigido. Das informativas, corrigidas: a retirada da foto, o motivo
da recusa, os bytes das consultas no PLANO, a frase da §3 sobre `x.png` e a limpeza da chave e do token no alto da 7.5. O pedido de comando P1, a busca do valor do segredo na árvore: código 1, vazia.

### Q32, a decisão do gestor, trechos literais (30/12/2026 22:24)

> # Q32: (a), medir a foto certa
>
> 1. **Meça a `gira-110` na prévia do `c63ba27`:** sozinha duas vezes, e três, seis e oito juntas. Antes de medir, prove que é a foto certa: na máquina, com a contagem de degraus e o tamanho final. Na prévia, confira o tamanho guardado. Foi essa conferência que faltou.
>
> [...]
>
> 5. **Autorizo a quarta passagem, uma de cada revisor,** só no que mudou desde a terceira. Correção obrigatória, ou afirmação falsa no texto: pare e traga a mim. Nota baixa de redação não reabre o ciclo: liste na entrega, e ela vai para o próximo grupo.

### As notas baixas da segunda passagem (30/12/2026)

Foram corrigidas no `5c6b1aa`: as três referências da §5, a obrigação 4 e a linha da change no PLANO, a §2 do `DADOS-PESSOAIS.md`, e a trava de anexo, escrita no PLANO.
Na 7.5, o número de fatos está por extenso: 478.

### Quarta passagem, no `5c6b1aa` (30/12/2026)

Registrada depois do merge, pela `painel-de-eventos`; até aqui só estava na entrega das 22:39.

- **`guardiao-appsec`: APROVADO.** Bloqueante 0, alta 0, média 0, baixa 0, informativa 4. Riscos aceitos: nenhum.
- **`revisor`: APROVADO COM RESSALVA.** 4 baixas de redação, nada obrigatório. Corrigidas pela `painel-de-eventos`.
- Os dois: nenhuma afirmação falsa.

### P23 do `5c6b1aa` (30/12/2026)

Na prévia dele, as nove respostas são idênticas às do `c63ba27`, linha a linha. CI da execução 52878126685 verde na primeira tentativa: painel 251 + 32 = 283; site 984,
com 28 pulados; unidade 5.570; banco 836.
