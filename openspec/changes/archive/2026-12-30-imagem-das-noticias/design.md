# Design · imagem-das-noticias

## Contexto

O motivo e as Qn estão na [proposta](proposal.md), e as medidas M1 a M6, no [relatório](relatorio.md). Como está no `dd47304`:

- `noticias.imagem_url` existe desde a `0002`, com a trava de `https`. A diretoria pode gravá-la, o público a lê, a leitura do site a pede, e nenhuma tela
  a usa nem a preenche;
- a ação de criar e a de salvar seguem a ordem guarda, origem, conferência, banco, e leem seis campos. Um arquivo no pedido vale como texto vazio;
- o `next.config.ts` não tem regra de imagem nem de tamanho de pedido. O armazenamento está desligado no banco local, e um teste o exige;
- a verificação de acesso não lê o armazenamento. A lista de exceções da guarda tem 7.

## Decisões

### D1. O banco (migração `0023`)

- **Balde `fotos-das-noticias`:** privado, 1 MiB por arquivo, só `image/webp`. O nome é um uuid sorteado pelo servidor.
- **Duas colunas em `noticias`:** `foto_arquivo uuid unique` e `foto_descricao text`, de 1 a 200 caracteres sem contar só espaços. Uma exige a outra. O
  público as lê, e a diretoria as grava. Um uuid não consegue apontar para fora.
- **`imagem_url`:** a escrita da diretoria é revogada, e a leitura fica. Apagar a coluna agora quebraria o código no ar entre a migração e o merge. A
  `painel-de-eventos`, que já traz migração, a apaga depois.
- **Regras em `storage.objects`**, só para esse balde e só com nome em forma de uuid:

| Quem | Pode | Condição |
| --- | --- | --- |
| Visitante | abrir | existe notícia publicada e não arquivada com aquele `foto_arquivo` |
| Conta sem papel | nada | |
| Diretoria | abrir, listar, enviar | `privado.abre_o_banco()` |
| Diretoria | apagar | o mesmo, **e nenhuma notícia usa o arquivo** |

- **A regra diz a operação**, com os **dois** nomes de leitura (`object.get_authenticated` e `object.get_authenticated_info`). Sem isso, um visitante assina um
  endereço de um ano que sobrevive à retirada (M2). Assinar fica recusado a todos. Não há regra de gravar por cima.
- **"Nenhuma notícia usa"** é novo e não foi medido: a 2.2 o prova. Combina com a ordem do D5, porque o arquivo antigo só se apaga depois de a notícia
  deixar de usá-lo.
- **A verificação de acesso** ganha o balde, com os limites, e as regras de `storage.objects`. As concessões que a plataforma dá a essa tabela não entram:
  não são nossas, e podem mudar sem aviso.

**Código e migração fora de ordem:**

| Caso | O que acontece |
| --- | --- |
| A migração chega antes do código | Nada quebra: o código no ar só lê `imagem_url`, que continua lá, e nunca a grava |
| O código chega antes | A leitura pede uma coluna que não existe, e o site diz "indisponível". Em produção a R2 está desligada, e ninguém veria; por isso a migração vem antes do merge |
| As prévias | Leem o projeto de teste, que recebe a `0023` na 2.2, antes do PR |

**O caminho de volta**, escrito num arquivo desta pasta (`voltar-a-0023.sql`), fora das migrações, e ensaiado no banco local:

1. o código de antes volta primeiro ao ar;
2. o SQL tira as regras, devolve a escrita de `imagem_url` e apaga as duas colunas. As descrições se perdem;
3. o balde não se apaga por SQL: o banco recusa. Fica vazio e fechado, porque sem regra ninguém o abre, ou sai pelo painel do Supabase, com o Gabriel.

### D2. As duas portas

| | Do site | Do painel |
| --- | --- | --- |
| Endereço | `/noticias/foto/<uuid>` | o mesmo no endereço do painel; `/painel/noticias/foto/<uuid>` na prévia |
| Lê como | visitante, sem sessão | a conta da pessoa |
| Primeira linha | a segunda trava da R2 | a guarda |
| Quando não há | 404, a mesma resposta para rascunho, arquivada, inventada e malformada | com sessão, 404; sem sessão, a entrada, sem dizer se existe |
| Serviço de contas sem resposta | não se aplica: não lê sessão | 404 vazio, sem desvio e sem mexer no cookie (Q12 (a), 30/12/2026) |
| Cópia | 60 segundos (Q4) | nenhuma |

- **Na porta do painel, a guarda sempre interrompe** (Q12 (a)). O destino do 404 vale só para o serviço de contas sem resposta, e só ali: nas páginas e
  ações, a guarda segue apagando o cookie. Sem isso, a foto que carrega durante uma falha curta tiraria a sessão de quem está escrevendo, e "Salvar" perderia
  o texto. A barreira da AS-11 reprova qualquer outro arquivo que use esse destino. Para o cookie ficar mesmo intacto, o interruptor também mudou
  (`renovar-sessao.ts`): na porta da foto, só grava o token que se renovou, sem estender as 12 horas; e, em todo o painel, só a recusa do serviço de contas apaga a
  sessão, e não o limite de pedidos (429) nem a chave errada (401).
- **Sem extensão de imagem no endereço**, de propósito: o interruptor não roda nos endereços terminados em `.png` ou `.webp`. Com extensão, a porta recusa
  por conta própria.
- **Nas duas:** tipo fixo `image/webp`, `nosniff`, no máximo 5 segundos de espera, e 404 e falha sem cópia nenhuma. Nada do armazenamento passa à
  resposta: nem cabeçalho nem mensagem.
- **O envio pede validade zero** à cópia do próprio Supabase. Se ela a respeita, a prova é na hospedagem (Q8).
- **O otimizador** (M3): `images.localPatterns` só com `/logo-liacup-256.png` e `/icone-email-gmail.png`, os dois arquivos que o site usa. O teste pede a
  foto por ele, no site e no painel, e recebe recusa. A foto já sai no tamanho final, e o cartão não o usa.

### D3. O tratamento (Q2 (a), Q5 (a))

> A Emenda 1 mudou parte disto: vale o D16.

No servidor, dentro da ação, **depois** da guarda e da origem. Nesta ordem:

1. o peso do arquivo;
2. os primeiros bytes, contra as três assinaturas: JPG, PNG e WebP. O nome e o tipo declarados não são lidos;
3. as dimensões, antes de abrir a foto inteira: mais de 50 milhões de pontos é recusado;
4. o movimento: PNG e WebP com mais de um quadro são recusados;
5. abrir com erro em qualquer parte faltando, aplicar a orientação, reduzir para 1.200 px no lado maior sem ampliar, e gravar em WebP, sem copiar nenhum
   dado do original.

Se passar de 1 MiB, tenta uma qualidade menor uma vez; se ainda passar, recusa. **Falhou, nada é guardado, e nunca o original.** O arquivo não vai a
registro nem a disco do portal. A perda de cor de fotos com perfil próprio não foi medida: a 2.3 confere que elas saem em sRGB.

### D4. O tamanho do pedido (Q3 (a))

`experimental.serverActions.bodySizeLimit` em 4 MB, sem mexer no `agentUpgrade` (AS-17). O que a pessoa vê:

| Caso | Com JavaScript | Sem JavaScript |
| --- | --- | --- |
| Foto grande de celular | reduzida para 1.600 px antes de enviar | acima de 3,5 MB, a recusa no campo, com o texto no lugar |
| Pedido acima de 4 MB | não acontece com a foto reduzida; se acontecer, o aviso da falha, com o texto no lugar | página de erro, e o texto se perde |
| Pedido acima de 4,5 MB | o mesmo | página da Vercel, que o portal não controla |
| Foto que o navegador não abre | a frase de "não conseguimos abrir", antes de enviar | a frase do servidor |

### D5. Pôr, trocar e tirar

- A conferência dos campos e da foto acontece junta, e a tela mostra todos os erros de uma vez. A exceção é a foto que o próprio navegador recusa: o erro dela aparece antes de enviar, sem os dos outros campos. Só depois vem o envio.
- **Ordem ao trocar:** lê o arquivo atual da notícia, envia o novo, grava a notícia com a versão no mesmo comando, e apaga o antigo.
- O identificador vem só do servidor. Um campo do pedido que o traga é ignorado.
- "Tirar a foto" é uma caixa do formulário, para funcionar sem JavaScript. Vale ao salvar. Com uma foto nova escolhida junto, a nova vence.

| O que falhou | A foto nova | A foto antiga | A pessoa lê |
| --- | --- | --- | --- |
| O envio | não existe | fica | que nada foi salvo, com o texto no lugar |
| A gravação, com motivo certo (`conflito`, `recusada`, `invalida`) | é apagada | fica | o aviso de hoje |
| A gravação, sem resposta (`indisponivel`) | **fica** | **fica** | que pode ter sido salva |
| Apagar uma das duas | | sobra sem dono | nada: uma linha fixa no registro, sem identificador |

- **Publicar, tirar do ar, arquivar e restaurar não tocam no arquivo.** A regra do banco fecha e abre a leitura na hora.
- **Os sem dono** (Q6 (a)): ao salvar uma foto, depois da resposta, com a conta da pessoa, o portal apaga até 20 com mais de 24 horas que nenhuma notícia
  usa. As 24 horas protegem o envio em curso. Se falhar, uma linha fixa no registro, e a próxima foto salva tenta de novo.

### D6. Por quanto tempo a foto retirada ainda se vê

| Cópia | Tempo |
| --- | --- |
| O cartão nas listas do site | some na visita seguinte, como o texto (`publicar-noticias`) |
| O endereço da foto, na Vercel e no navegador | até 60 segundos em cada uma, cerca de 2 minutos somadas. É conta, não medida |
| A do Supabase | não medida; a Q8 confere |
| Página aberta, foto salva, buscadores | sem prazo |

### D7. No painel

> A Emenda 1 mudou parte disto: vale o D16.

- O cartão "Imagem" fica na coluna da direita, no mesmo formulário, acima de "Salvar" (Q10 (a)). "Salvar" continua o primeiro botão de envio, e o Enter só
  salva.
- **A prévia:** a foto guardada vem pela porta do painel. A escolhida agora, com JavaScript, é desenhada num `canvas`, sem `blob:`, que a política recusa
  (M6). O desenho tem nome para o leitor de tela. Sem JavaScript, aparece só o nome do arquivo, e a prévia vem ao salvar.
- **O mesmo `canvas`** faz a cópia reduzida, em JPEG, que vai no envio. A limpeza que conta é a do servidor.
- **Depois de uma recusa sem JavaScript**, o navegador não devolve o arquivo: a tela pede para escolher de novo. Com JavaScript, a escolha continua.
- A área de arrastar do protótipo não entra: no celular não há o que arrastar. Vai à lista de diferenças.
- **O foco depois de "Restaurar"**, na prévia: vai ao aviso da lista, como nas outras ações.

### D8. No site

> A Emenda 1 mudou parte disto: vale o D16.

- **Com foto:** faixa de 180 px no alto, sem margem, e 16 por 10 no celular, com o `--filtro-foto-esmaecida` que já existe. O texto fica com o espaço de
  hoje. A foto cobre a faixa, cortada no centro.
- O espaço é reservado pelo estilo, com a cor da superfície por baixo. As fotos fora da tela só carregam ao chegar perto.
- A descrição é o texto alternativo. O link do título continua cobrindo o cartão, também sobre a foto.
- **Sem foto:** o cartão de hoje (Q9 (a)). Na mesma linha ele estica, porque o resumo ocupa a altura que sobra.
- O endereço da foto depende do lado: o cartão o recebe pronto. A confirmação usa a porta do painel.
- As colunas lidas mudam, e por isso os nomes das três listas guardadas mudam também: a resposta antiga viria no formato velho.

### D9. Os textos

> A Emenda 1 mudou parte disto: vale o D16.

Todos **provisórios**, no arquivo de conteúdo da feature. A frase "Só use foto com a autorização de quem aparece nela." saiu da tela por decisão do Gabriel
(30/12/2026 12:54). A pergunta sobre a autorização continua no documento de insumos, com o gestor.

| Onde | Textos |
| --- | --- |
| Protótipo, sem mudança | "Imagem" · "Descrição da imagem" |
| O campo | "Escolher foto" · "Trocar a foto" · "JPG, PNG ou WebP. Se houver foto, a descrição é obrigatória." |
| Só sem JavaScript | "A foto pode ter até 3,5 MB. Com um arquivo maior que isso, a página pode perder o que você escreveu." |
| Ensina a descrição | "Conte o que se vê, para quem não vê a foto: as pessoas, o lugar e o que acontece. Não escreva nomes. Exemplo: Estudantes conversam em roda numa sala de aula." |
| Tirar | "Tirar a foto" · "Ao salvar, ela é apagada e não dá para recuperar." |
| Prévia | "Prévia da foto escolhida" |
| Recusas da foto | "Este arquivo não é uma foto JPG, PNG ou WebP." · "Não conseguimos abrir esta foto. Escolha outra." · "Esta foto é grande demais. Escolha uma menor." · "Esta imagem tem movimento. Escolha uma foto parada." |
| Recusas da descrição | "Descreva a foto." · "Escolha a foto ou apague a descrição." · "Use até 200 caracteres." |
| Depois de uma recusa sem JavaScript | "Escolha a foto de novo: o navegador não a guardou." |
| O envio falhou | "Não foi possível guardar a foto agora, e nada foi salvo. Tente de novo em alguns minutos." |

### D10. A herança, item por item

| Item do PLANO | O que se faz | Tarefa |
| --- | --- | --- |
| a. Só `mudarSituacaoDaNoticia` grava `publicado` | O campo sai do contrato das notícias. `criar` e `alterarComVersao` o recusam, com zero pedidos ao banco | 1.2 |
| b. A ausência no site prova que a lista carregou | Uma função dos testes exige outra notícia à vista antes de dizer que uma não está | 1.3 |
| c. "Com link" com a regra do site | A lista do painel passa o endereço por `endereco-seguro.ts` | 1.2 |
| d. A falha dentro do `after` | A linha fixa sai no registro, só com o domínio e o tipo | 1.2 |
| e. O foco depois de "Restaurar" | D7 | 3.2 |
| f. Endereço só de pontos, ou com usuário ou senha | `endereco-seguro.ts` recusa os dois, ao gravar e na leitura, em notícias e eventos | 1.2 |
| g. A §3 e a spec dizerem o que vale só pelo portal | A §3 na tarefa; a spec, no delta de `painel-de-noticias` | 1.1 |
| h. O cabeçalho do `vigiar-enderecos.ts` | Cita também o `caminho-da-publicacao.ts` | 1.3 |

**Vem junto, da `painel-de-eventos`:** o teste do contrato passa a somar todas as concessões e a descontar o que foi revogado, porque a `0023` já as muda.

### D11. As provas

**Os valores esperados que mudam, e só eles:**

| Teste | De | Para | Spec |
| --- | --- | --- | --- |
| `banco-local.test.mjs` | cinco serviços desligados, com o armazenamento | quatro desligados, e o armazenamento ligado | `camada-de-dados` |
| `contrato-de-escrita.test.ts`, fora do contrato | `arquivado`, `corpo`, `imagem_url` | `arquivado`, `corpo`, `publicado` | `escrita-de-conteudo` |
| idem, limites de tamanho das notícias | 3 | 4, com a descrição | `escrita-de-conteudo` |
| `ciclo-de-vida.test.ts` e os que passam `publicado` ao contrato | aceito | recusado, sem pedido | `escrita-de-conteudo` |
| `enderecos.test.ts`, `noticias.imagem_url` pela diretoria | aceita `https` | 42501; pela chave de serviço, a trava de `https` continua | `camada-de-dados` |
| A lista nominal e os fatos do verificador | 469 | o número novo, com o balde e as regras | `camada-de-dados` |
| `dados.test.ts`, `dados-do-painel.test.ts` e `leitura-publica.test.ts` | `imagem_url` e `imagemUrl` | a foto e a descrição | `leitura-de-noticias-e-eventos` |
| `CartaoDaNoticia.test.tsx`, `imagemUrl` não vira imagem | nenhuma imagem | sem foto, nenhuma; com foto, uma, com a descrição | `pagina-noticias` |
| `pedidos-das-noticias.painel.ts`, pedido grande demais | 1 MB | 4 MB | `painel-de-noticias` |
| `acoes-e-rotas-com-guarda.test.mjs` | 7 exceções | 8 | `fundacao-e-ci` |
| `tests/e2e/banco-falso/servidor.mjs` e os testes que o leem | três notícias com `imagem_url` vazia | as colunas novas, uma delas com foto gerada, e a resposta do armazenamento | `pagina-noticias` |

**Os que a proposta não previu**, acrescentados pelo líder técnico em 30/12/2026, porque são o efeito direto da `0023` e não afrouxam nada:
`producao-sem-exemplo.test.mjs`, de 22 para 23 migrações; e `migracoes-de-acesso.test.mjs`, em que as colunas que a diretoria grava em `noticias` deixam de
ter `imagem_url`. Também: `noticias.painel.ts`, "texto de mais de 1 MB", de 1 MB para 4 MB, pela Q3; e `textos-do-painel.test.ts`, que só **ganha** os textos do D9,
se a tela precisar deles ali; e `telas-com-sessao.test.tsx`, a lista exata das rotas embaixo de uma notícia no painel, que ganha a porta da foto; e `FormularioDaNoticia.test.tsx`, a lista exata dos campos, que ganha `foto` e `foto_descricao`. Vão ditos ao gestor na entrega.

**Autorizado pelo gestor em 30/12/2026 (Q13 (a)):** `noticias.painel.ts`, "só pelo teclado: da lista à notícia nova". Entre o link externo e "Salvar", de nenhuma
parada para duas, pelo nome e na ordem da tela: a foto e a descrição. Se o Gabriel escolher a (b) na Q10, este teste muda junto.

**Efeito do achado baixo da mesma parada:** `acoes-da-foto.test.ts`, escrito nesta change. Quando a leitura da foto guardada cai, os casos "só a descrição", "trocar" e
"tirar" esperam `indisponivel`, e não `recusada`, que contrariava a spec `painel-de-noticias`, "O banco não responde".

**Efeito da Q19 e da Q20, aceito pelo gestor em 30/12/2026 14:55**, nos testes escritos nesta change: `tratar-foto.test.ts`, "a espera conta no tempo", de `nao-abre` para `sem-vez`; e
`tests/banco/portas-da-foto.test.ts`, "tirada do ar", em que o 404 vem depois do prazo de 60 segundos, e não na hora.

**Efeito da Q19 na suíte do painel, aceito pelo gestor em 30/12/2026 15:22**, também em testes desta change:

| O que se esperava | De | Para |
| --- | --- | --- |
| A cópia permitida pela porta do site | 60 exatos | de 1 a 60, e nunca mais que o que resta |
| Foto trocada, tirada, fora do ar ou arquivada | 404 em até 20 s | ainda abre até o prazo; 404 aos 60 s da leitura, com folga de 1 s |
| A retirada, sem cópia, no relógio de verdade | 404 logo | entre 50 e 62 s da leitura |
| A retirada, para quem já a viu | entre 50 e 62 s de quando a viu | entre 50 e 62 s da leitura |

O retrato da R1 não muda. Fora da lista, vale a regra E da proposta: teste apagado, limite afrouxado ou caso pulado param a change.

**A foto de teste com localização** é gerada por programa, com localização, aparelho, data e orientação escritos nela. O teste confere primeiro que os
quatro estão na entrada: sem isso, passaria por não ter o que tirar.

### D12. Quem escreve o quê

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `supabase/`, `src/lib/`, `next.config.ts`, `package.json`, as duas rotas, `scripts/verificar-rls/` e, na feature, `dados.ts`, `regras.ts`, `tipos.ts` e as ações, com os testes, `tests/banco/`, `tests/politicas/` e `tests/barreiras/` |
| `dev-frontend` | as telas, `src/componentes/` e o resto da feature, com os testes |
| `qa-acessibilidade` | o resto de `tests/` |
| `guardiao-visual` | os prints da change |
| Líder técnico | documentos, `ambiente-decidido.txt`, `relatorio.md`, o Git e a `0023` no projeto de teste |
| `revisor`, `guardiao-appsec` | nada |

### D13. O globo para publicar, e o globo riscado para tirar do ar

Entrou depois do Portão 1, por decisão do gestor de 30/12/2026 11:38, a partir da sugestão do Gabriel, pendente de confirmação. Motivo: a seta que sobe é o
desenho comum de enviar arquivo, e o envio da foto nasce nesta change.

- Só os desenhos `publicar` e `tirar-do-ar` de `Icone.tsx` mudam. Nome falado, dica, texto, cor, tamanho e alvo de 44 px ficam iguais.
- O segundo é o primeiro mais um risco, como o olho e o olho riscado. O risco precisa aparecer no tamanho real, também sem cor.
- Traço próprio, no jeito dos outros. Nenhuma dependência nova.
- "Escolher foto" não tem ícone, e o link externo tem o dele. O globo não tem outro uso no portal.
- Se o Gabriel preferir os de antes, os dois desenhos voltam, e nada mais muda.

### D14. O conflito antes do erro da foto, e o tempo máximo do tratamento

Entrou por decisão do gestor de 30/12/2026 13:35 (Q16 (a)), pelos achados do `revisor` e do guardião.

- **O conflito:** a leitura da foto guardada confere também a versão que a pessoa abriu. Se ela mudou, a resposta é `conflito`, antes dos erros da foto. Os erros dos outros
  campos continuam primeiro. A conferência da gravação, no mesmo comando, não muda: é ela que garante.
- **O tempo máximo** cobre a espera na fila e o tratamento, com nada guardado. Acabou na fila, vale "Não foi possível guardar a foto agora, e nada foi salvo. Tente de novo em alguns minutos."; acabou no
  tratamento, "Não conseguimos abrir esta foto. Escolha outra." (Q20).
- **A fila,** uma foto por vez em cada servidor, entrou porque duas fotos juntas já passavam de metade dos 2 GB: 1.349 MB, medido. Sem dependência nova.

### D15. A memória curta da porta pública

Entrou por decisão do gestor de 30/12/2026 14:42 (Q19), pelo achado médio do guardião. A cópia da Vercel não protege a cota do Supabase: `?`, `Accept` e `Accept-Encoding` a separam, e o
pedido com `Authorization` não a usa (documentação da Vercel, lida pelo gestor em 30/12/2026).

- A porta do site guarda na memória do servidor os bytes da foto aberta, pelo identificador conferido, por até 60 segundos. Qualquer variação do pedido cai na mesma foto.
- `s-maxage` e `max-age` são o que **resta** daquela leitura. O prazo prometido, cerca de 2 minutos, não cresce.
- Pedidos juntos esperam a mesma leitura. 404 e falha nunca se guardam. A porta do painel não lê nem escreve ali. A trava da R2 vem antes.
- Teto de 60 fotos, saindo a mais antiga (Q21 (a)): a lista do site mostra até 50, e um teste exige folga de 10. Até 60 MiB por servidor. Sem dependência nova, sem disco e sem a cópia compartilhada do Next.
- **Alternativas recusadas:** recusar o `?`, que não fecha os cabeçalhos; e guardar os bytes por mais tempo, conferindo a cada pedido, que fica como candidata no PLANO.

### D16. A Emenda 1 (Gabriel, 30/12/2026 16:16; gestor, 16:22 e 16:28)

Muda o que está acima, e vale sobre o D3, o D7, o D8 e o D9 no que divergir. Os números estão no `relatorio.md`.

- **O tratamento (Q24 (a)):** até 800 px de largura e 1200 de altura, com a foto em pé, sem ampliar. Busca 90 KB nas qualidades 80, 70, 60 e 50. No piso, aceita o que der, dentro de 1 MiB. O balde e a
  `0023` não mudam.
- **O cartão sem foto:** faixa lisa em `--color-accent-300` (Q25 (b)), fora do leitor de tela, só acima de 768 px.
- **O formulário:** no HTML, campos, foto, salvar. No computador, "Salvar" fica no alto da direita.
- **O campo de arquivo:** com JavaScript, o botão e o nome escolhido; sem ele, o campo do navegador. Quem decide é o CSS, por `scripting`.
- **A lista de 12 em 12:** as 50 vêm no HTML, e o botão só revela. O endereço não muda, e a página continua saindo da memória do site. Sem JavaScript, todas; se ele não chega, todas em 10 segundos.
- **A busca do painel** perde o aviso "Não escreva nome de pessoa". O README ensina a buscar pelo assunto.
- **Textos novos:** "Mostrar mais" e, só no leitor de tela, "Mostrando 24 notícias.", com o número da hora.

## Riscos e contrapartidas

- **A regra funcionar na máquina e recusar tudo na hospedagem:** os dois nomes de operação, e a prova no projeto de teste (Q8). Se falhar, para e vai ao
  gestor, antes de produção.
- **Uma foto com defeito escolhido para atacar a biblioteca:** só conta da diretoria chega a ela, o formato é conferido antes, e a versão é fixa.
- **Muitas fotos grandes juntas:** a pior foto aceita leva o processo a 702 MB (medido na máquina, em 30/12/2026), e o servidor tem 2 GB. Por isso há uma
  fila, uma foto por vez em cada servidor, e um tempo máximo de 20 segundos (D14). A guarda vem antes, e só a diretoria chega ali.
- **Limites declarados**, que vão à §3 do `SEGURANCA.md`:
  - quem é da diretoria e fala direto com o Supabase pode guardar um arquivo sem o tratamento, ou apontar a notícia para um arquivo que não existe;
  - as cópias do D6;
  - sem JavaScript, o pedido acima de 4 MB perde o texto;
  - o portal não sabe se há autorização, e a tela não fala dela;
  - a descrição é texto livre, e alguém pode escrever um nome apesar do aviso.

## Plano de implantação

1. Portão 2 local, sem PR. Depois, as obrigações do grupo (tarefas, seção 7) e o PR único.
2. A `0023` em produção, pelo Gabriel, antes do merge. Depois dele, o painel, a R2 e o site continuam desligados.
3. **Voltar atrás:** antes da migração, desfazer o commit. Depois, o caminho do D1.
