# Design · edital-como-arquivo

## Contexto

A página do processo seletivo é da R1 e hoje não lê o banco. O painel tem notícias e eventos, e a foto das notícias já resolveu o caminho de um arquivo: envio
conferido, armazenamento fechado, porta pública e limpeza. O edital aproveita esse caminho e difere em quatro pontos: é um só, é apagado ao sair, é maior e desce como
anexo.

## D1. Um edital de cada vez, numa linha só (Q1)

- **Dois lugares:** o do site e o da espera. Cada um guarda o número, o arquivo (nome sorteado) e o tamanho em bytes, os três preenchidos ou os três vazios.
- **Publicar** é uma gravação: copia o lugar da espera para o do site e esvazia o da espera, com a versão conferida no mesmo comando.
- **O edital não é uma coleção.** Não tem `publicado`, `arquivado` nem `autor_id`, e não entra na lista das 11 coleções nem no contrato delas. Tem a própria escrita, com os
  mesmos motivos de falha. Consequência: não fica registrado quem publicou.

## D2. O banco: `0026`

- **`public.edital`:** `id` de valor único; `numero`, `arquivo`, `tamanho`; `espera_numero`, `espera_arquivo`, `espera_tamanho`; e `alterado_em`, pelo gatilho que já
  existe. A própria migração cria a linha, vazia.
- **Restrições,** em `alter table`, por causa do leitor da barreira (D10): cada trio inteiro ou vazio; os dois arquivos diferentes; o número só na forma `02/2026`; o
  tamanho de 1 a 3.670.016.
- **Quem pode:** ninguém insere nem apaga linha; quem visita lê só o trio do site; a diretoria lê tudo e altera os seis campos; a chave de serviço lê, para a contagem.
- **O armazenamento `editais`:** privado, só `application/pdf`, até 3.670.016 bytes. Regras por operação, como na `0023`: quem visita abre só o arquivo que está no
  site; a diretoria abre, lista e envia, e só apaga o que nenhum dos dois trios usa. Ninguém grava por cima.
- **A volta:** `voltar-a-0026.sql`, na pasta da change. Pede antes o código de antes no ar e o armazenamento esvaziado no painel do Supabase; com arquivo, recusa. Não consegue apagar
  o `editais`, que fica vazio e fechado, como na `0023`. Para voltar as três: `0026`, `0025`, `0024`.

## D3. O envio

A ordem no servidor:

1. a guarda, na primeira instrução;
2. a origem, o número e o peso;
3. a conferência do PDF (D4);
4. o envio ao armazenamento, com nome sorteado;
5. a gravação no lugar da espera, com a versão;
6. só então, o apagar do arquivo que estava à espera.

| O que falha | O que fica |
| --- | --- |
| Ler a linha, ou enviar o arquivo | Nada gravado; o de antes continua |
| A gravação, com motivo certo (versão antiga, recusa) | O arquivo novo é apagado; o de antes continua |
| A gravação sem resposta | Os dois arquivos ficam, e a tela manda conferir |
| Apagar o antigo | Sobra um arquivo sem dono, que o site não oferece; ao publicar, tirar do ar e descartar, a tela diz |

A mesma tabela vale para publicar, tirar do ar e descartar: primeiro a gravação, depois o apagar. O arquivo sem dono com mais de 24 horas sai
na próxima mudança do edital que der certo: enviar, publicar, tirar do ar ou descartar (Q7). A limpeza roda depois da resposta e lê os dois lugares nessa hora. **Se ninguém
mudar o edital, ele fica.** Na foto, só o envio limpa.

O nome e o tipo que o navegador declara não são lidos. Com JavaScript, o arquivo grande demais é avisado antes de sair do aparelho; sem ele, vale o limite de 4 MB do
pedido inteiro, já declarado na foto. "Enviar" não usa a saída que segura a tela com o serviço de contas fora: perde-se só o número e a escolha do arquivo.

## D4. A conferência do PDF

Só no servidor, sem dependência nova. Recusa, na ordem:

1. vazio, ou acima de 3.670.016 bytes;
2. que não começa exatamente com `%PDF-`: outro tipo com o nome `.pdf`, ou um arquivo de dois tipos;
3. cortado: sem o fim do PDF nos últimos 1.024 bytes, ou com a posição do índice (`startxref`) fora do arquivo ou apontando para o que não é índice;
4. com `/Encrypt`, também o que abre sem pedir senha: ali os textos estão cifrados, e o passo 5 não valeria;
5. com `/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`, `/EmbeddedFiles`, `/RichMedia`, `/SubmitForm`, `/ImportData` ou `/XFA`, também com o nome em código (`#4a`) e
   dentro das partes comprimidas que guardam objetos (`ObjStm`). A parte que não abre, ou que usa outra compressão, é recusada. Teto, medido na 2.2: 1.000
   partes e 16 MiB abertos no total. O nome proibido é o nome inteiro: `/JS` recusa, e `/JSOutraCoisa`, não.
   Também é recusada a parte que diz guardar objetos, pelo tipo ou por `/N` e `/First` juntos, e não tem o conteúdo logo depois da descrição.

**O custo** cresce com o peso do arquivo e com os bytes abertos, e não com o número de partes vezes o peso: a descrição que várias partes dividem é lida uma vez só.
Um teste permanente conta as leituras por byte, sem relógio.

**Na dúvida sobre onde um texto, um comentário ou um objeto começa ou acaba, desconfia:** dali até o fim do arquivo nada mais é pulado nem esquecido, e nenhuma parte que guarda objetos é aceita. São
sinais: um texto que não acaba ou com um objeto dentro; um código `<...>` malformado; um `>` sem par; uma parte que não acaba; e `obj`, `endobj`, `endstream` ou o começo de uma parte num comentário ou no meio
de uma descrição. O custo: um PDF comum com um desses sinais e partes de objetos é recusado, e, sem elas, um nome proibido pode aparecer por acaso numa imagem.

**Onde não procura:** no conteúdo comprimido das páginas e das imagens. Ali os bytes são quase ao acaso, e `/JS` apareceria por engano em cerca de 1 a cada 5 arquivos de
3,5 MB (3,67 milhões de posições sobre 16,8 milhões).

**O que é aceito:** `/OpenAction` sozinho, que muitos programas usam só para a primeira página; links comuns; e o PDF assinado, com campo de assinatura
e várias versões dentro, se passar nas regras.

**Provas:** PDFs gerados no teste; um feito pelo Chromium da suíte, com texto, link e imagem; um do LibreOffice ou do Word, se já houver na máquina,
sem instalar nem baixar nada; e, antes do PR, o Edital 02/2026 verdadeiro, pedido ao gestor. Ele não segura a construção.

## D5. O download

- **No site:** `/processo-seletivo/edital/<arquivo>`. Arquivo novo, endereço novo. Só leitura, sempre como visitante. A primeira instrução é a trava: site publicado e
  painel ligado; sem isso, 404, como um endereço que não existe.
- **A resposta:** `application/pdf`, anexo com o nome `edital-liacup-02-2026.pdf`, montado só do número, e `nosniff`. Nenhum cabeçalho do armazenamento passa.
- **Antigo, inventado, malformado ou à espera:** a mesma resposta, um desvio temporário e sem cópia para `/processo-seletivo`. Quem guardou o link não cai numa tela vazia, e a
  resposta não diz se há um à espera.
- **Banco ou armazenamento fora:** 503, sem cópia, com a frase do D9.
- **No painel:** `/processo-seletivo/arquivo/<arquivo>`, com a guarda na primeira instrução e sem cópia, só para os dois arquivos da linha; outro arquivo leva à
  tela do edital, que mostra como ele está. Também desce como anexo, e por isso os
  botões do painel dizem "Baixar o PDF".

## D6. Memória e cota

A foto guarda os bytes por 60 segundos. Com isso, um edital no teto pedido sem parar leria 1.440 vezes por dia, perto de 5 GB: a cota do mês do Supabase num dia. Aqui:

- **os bytes ficam na memória** do servidor enquanto aquele for o edital do site (um arquivo, até 3,5 MB);
- **a cada 60 segundos, só se houver pedido,** o servidor pergunta ao banco qual é o edital do site. Se mudou, larga os bytes;
- **pedido de outro arquivo pergunta na hora,** sem esperar os 60 segundos. Sem isso, logo depois de publicar, o botão novo devolveria a pessoa à página por até um
  minuto. É uma pergunta por vez em cada servidor, para endereço inventado não multiplicar pedidos. O malformado nem pergunta;
- a resposta boa pode ser copiada por 60 segundos pela Vercel. Somadas, as duas cópias dão os **até cerca de 2 minutos** do arquivo antigo.

Cotas lidas em 31/12/2026: Supabase gratuito, 5 GB de saída por mês, mais 5 GB pela rede de cópias, e 1 GB de arquivos (<https://supabase.com/pricing>); Vercel Hobby, 100
GB por mês, e, passando, o projeto pode ser pausado (<https://vercel.com/docs/plans/hobby>); resposta de até 4,5 MB
(<https://vercel.com/docs/errors/function_response_payload_too_large>).

## D7. A página do site (Q2, Q3)

- **Só com o painel ligado** ela pergunta ao banco, pela camada pública comum: uma pergunta por vez, resposta guardada com nome próprio, espera de até 1,5 s, como na
  inicial. Publicar e tirar do ar avisam o site, com a regra e o limite dos 6 segundos das notícias.
- **O bloco** vem depois do aviso: o botão de contorno do protótipo e a linha ao lado; em 390, embaixo. O nome acessível contém o texto visível, o número, o tipo e o
  tamanho.
- **Diferenças do protótipo, a declarar na `REFERENCIA-VISUAL.md` §7:** falta "Fazer inscrição"; e há a linha com o número e o tamanho. O texto do botão é o dele.

## D8. O painel

- **O menu** ganha "Processo seletivo", o nome do protótipo, depois de "Eventos".
- **A tela** tem três partes: "Enviar um edital", "No site" e, só quando há um, "À espera". O protótipo tem ali uma lista de itens (Edital, Cronograma, Perguntas, Link);
  a nossa difere porque só o edital existe. É uma diferença a declarar.
- **Na confirmação de publicar, um botão só para conferir:** o da amostra, que baixa o que está à espera, pela porta do painel. Com um edital no site, um link junto da
  frase baixa o que vai ser apagado: é a última chance de guardar.
- **As três confirmações** usam o quadro comum. As telas de confirmação das coleções supõem um identificador e o passo "arquivar", que o edital não tem: ele ganha a
  própria composição, e as existentes não mudam.
- **As quatro ações:** enviar, publicar, tirar do ar e descartar. Cada uma começa pela guarda e confere a origem e a versão. A que não vale para o estado de agora não faz nada e
  avisa.
- **`/processo-seletivo` no endereço do painel** hoje é 404, porque a página é do site. Passa a ser a tela do painel com sessão e, sem ela, leva à entrada. No endereço
  do site, nada muda, e `/processo-seletivo/publicar` não existe ali. Com o painel desligado, nada muda.
- **Todo desvio de uma ação para a tela do edital chama `refresh()`, do `next/cache`.** A tela tira o `?aviso=` do endereço, mas o Next continua a guardá-la com ele. No
  segundo aviso igual, ele vê o mesmo parâmetro num endereço diferente, conclui que nada mudou e reaproveita a tela velha. O `refresh` só renova a tela de quem pediu;
  `revalidatePath` também resolve, mas marca a página como vencida no servidor e joga fora todas as que o navegador tinha adiantado.

## D9. Os textos, provisórios, à espera do Gabriel

| Onde | Texto |
| --- | --- |
| Site, botão | Baixar o edital (PDF) |
| Site, linha ao lado | Edital 02/2026, para consulta · 1,2 MB |
| Site, nome acessível | Baixar o edital (PDF): Edital 02/2026, 1,2 MB |
| Site, banco fora | Não foi possível conferir agora se há um edital para baixar. |
| Download, 503 | Não foi possível baixar o edital agora. Tente de novo em alguns minutos. |
| Painel, título e subtítulo | Processo seletivo · O edital que o site oferece para baixar. |
| Enviar, título | Enviar um edital |
| Enviar, número e ajuda | Número do edital · Dois números, a barra e o ano, como 02/2026. |
| Enviar, arquivo | Escolher o PDF |
| Enviar, ajuda do arquivo | Até 3,5 MB, sem senha. O arquivo vai para o site como está: confira se ele não traz telefone, e-mail pessoal ou documento de alguém. O nome de quem fez o arquivo pode ir junto, nas propriedades dele. |
| Enviar, botão e nota | Enviar e revisar · Nada vai ao site agora: a próxima tela mostra como fica. |
| Enviar, com um à espera | O arquivo novo entra no lugar do que está à espera. |
| No site, vazio | Nenhum edital no site. |
| No site | Edital 02/2026 · PDF, 1,2 MB · Baixar o PDF · Tirar do ar |
| À espera | Edital 03/2026 · PDF, 900 KB. Ainda não está no site. · Revisar e publicar · Descartar |
| Publicar | Publicar este edital? · Você vai publicar **Edital 03/2026** |
| Publicar, efeito | Ele passa a aparecer na página do processo seletivo, para qualquer pessoa, assim. Toque no botão para conferir o arquivo: |
| Publicar, amostra | O botão e a linha do site, com os dados do que está à espera |
| Publicar, com outro no site | Ele entra no lugar do Edital 02/2026, que é apagado do portal. Guarde uma cópia, se precisar dele. · Baixar o Edital 02/2026 |
| Publicar, inscrições | A página continua dizendo que as inscrições estão fechadas. Este passo não abre inscrição. |
| Publicar, botões | Cancelar · Publicar |
| Tirar do ar | Tirar este edital do ar? · Você vai tirar do ar **Edital 02/2026** |
| Tirar do ar, efeito | Ele sai da página do processo seletivo, e o arquivo é apagado do portal. Não há volta: guarde uma cópia, se precisar dele. |
| Tirar do ar, limite | Pelo endereço antigo, o arquivo ainda pode abrir por cerca de 2 minutos. Quem já baixou continua com a cópia. |
| Tirar do ar, botões | Baixar o PDF · Cancelar · Tirar do ar |
| Descartar | Descartar este edital? · Você vai descartar **Edital 03/2026** |
| Descartar, efeito | O arquivo é apagado do portal, e não há volta. Ele não chegou ao site, e o site não muda. |
| Descartar, botões | Cancelar · Descartar |
| Avisos depois de agir | Edital publicado. · Edital fora do ar. O arquivo foi apagado. · Edital descartado. |
| Publicado, e o anterior não foi apagado | Edital publicado. O arquivo do anterior ainda não foi apagado. O site não o oferece mais, e o portal tenta de novo na próxima mudança do edital, a partir de amanhã. Se ele traz dado de alguém, avise quem cuida do portal. |
| Fora do ar, e o arquivo não foi apagado | Edital fora do ar. O arquivo ainda não foi apagado. O site não o oferece mais, e o portal tenta de novo na próxima mudança do edital, a partir de amanhã. Se ele traz dado de alguém, avise quem cuida do portal. |
| Descartado, e o arquivo não foi apagado | Edital descartado. O arquivo ainda não foi apagado. Ele não chegou ao site, e o portal tenta de novo na próxima mudança do edital, a partir de amanhã. Se ele traz dado de alguém, avise quem cuida do portal. |
| Não aconteceu | Não foi possível fazer isso agora. Tente de novo em alguns minutos. |
| Sem confirmação | Não recebemos a confirmação. Confira a situação do edital antes de tentar de novo. |
| Versão antiga | O edital mudou depois que você abriu a tela, e este pedido não fez nada. Confira como está agora. |
| Não vale agora | Este passo não vale agora. Confira como está o edital. |
| Há erro nos campos | Confira os campos destacados antes de enviar. |
| Erro: número | Informe o número assim: 02/2026. |
| Erro: sem arquivo | Escolha o PDF do edital. |
| Erro: vazio | Este arquivo está vazio. Escolha outro. |
| Erro: peso | Este arquivo passa de 3,5 MB. Salve o PDF de novo com qualidade menor, ou a partir do texto em vez do documento escaneado. |
| Erro: outro tipo | Este arquivo não é um PDF, mesmo que o nome termine em .pdf. |
| Erro: cortado | Este PDF está incompleto. Baixe ou salve o arquivo de novo e envie outra vez. |
| Erro: senha | Este PDF tem senha ou proteção. Salve uma cópia sem ela e envie outra vez. |
| Erro: programa | Este PDF tem um programa, um formulário ou um arquivo dentro. Salve uma cópia simples, só com as páginas, e envie outra vez. |

As frases que já existem no painel usam a peça comum quando forem iguais. "O arquivo foi apagado" só aparece se o apagar deu certo; se não, vale o aviso próprio de cada passo (Q7). Publicar sem anterior não tem o que apagar: "Edital publicado."

## D10. Valores esperados que mudam em teste existente

| Onde | De | Para |
| --- | --- | --- |
| `migracoes-de-acesso`: tabelas | 14 | 15; as coleções com `autor_id` continuam 11 |
| `migracoes-de-acesso`: tabelas com escrita por coluna | coleções + `mensagens` | + `edital` |
| `migracoes-de-acesso`: armazenamento | só a `0023` | + um caso da `0026`, no mesmo molde |
| `producao-sem-exemplo`: migrações | 25 | 26 |
| `nomes-no-banco`: tabelas; as que não se apagam | 14; 12 | 15; 13 |
| `nomes-no-banco`: contagens por projeto; nos dois (3 lugares). Pelo mesmo motivo, visto na 2.1 | 17; 34 | 18; 36 |
| `verificar-rls` e `-esquemas`: tabelas; políticas | 14; 47 | 15; 50 |
| `verificar-rls-esquemas`: baldes; regras dos arquivos | 1; 4 | 2; 8 |
| Lista nominal: fatos | 486 | 506, medido na 2.1 |
| `acoes-e-rotas-com-guarda`: exceções; ações nomeadas com a saída que não interrompe | 8; 4 | 9; 4 |
| Ações conhecidas com o painel desligado; ações que gravam | 16; 12 | 20; 16 |
| Menu do painel; telas com "Sair" | 3 destinos | 4 destinos, mais as 4 telas novas |
| `caminho-inteiro`: links escritos nas telas. Pelo mesmo motivo da linha do menu, visto na 4.1 | 23 | 25: 1 destino a mais, em 2 telas |
| Renovação da sessão que falha: a porta do edital no painel, que é nova. Visto na 4.1 | não existia; a da foto dá 404 e guarda a sessão | a entrada, com o cookie apagado, pela guarda das telas (D5) |
| `textos-do-painel`: nomes de seção que uma feature pode repetir. Pelo mesmo motivo, visto na 3.2 | 2 | 3, com "Processo seletivo" |
| Aviso geral do erro, só na tela do edital (3 testes). Decisão do gestor, 31/12/2026 19:07 | "antes de salvar." | "antes de enviar." |
| Aviso com o apagar fora, em `acoes`, `TelaDoEdital` e `edital-do-painel`: publicar; tirar do ar; descartar (Q7) | "Edital publicado."; "Edital fora do ar."; "Edital descartado." | os três avisos novos do D9 |
| `acoes`: quem pede a limpeza (Q7) | só o envio que deu certo | os quatro passos, só com a gravação confirmada |
| `dois-enderecos`: `/processo-seletivo` no endereço do painel | 404 | a tela, ou a entrada sem sessão |
| `dois-enderecos`: a porta pública no endereço do painel, e a do painel no endereço do site | não existiam | 404, as duas |

**O que as barreiras supõem hoje.** Nenhuma exige `publicado` ou `arquivado` de toda tabela, mas a lista nominal gera os fatos a partir das coleções, e os do armazenamento são fixos na foto: o
edital ganha linhas próprias, como `mensagens`. O leitor de colunas toma por coluna toda linha recuada do `create table`: por isso as restrições vão em `alter table`.

**Não mudam:** o retrato da R1 e o caso que proíbe "Baixar o edital" na página, que rodam com o painel desligado; e o limite do pedido.

## D11. O tempo dos testes

- **Juntos:** 7 min 19 s na máquina, com 337 casos. Mais cerca de 22 casos, de 0,5 a 0,7 min: 7,8 a 8,0. No CI, perto de 6,9 a 7,1 hoje (calculado); 7,3 a 7,8 depois.
- **Em série:** 4 min 59 s, com 46 casos. Mais 0,3 a 0,5: 5,3 a 5,5. No CI, 5,2 a 5,7 hoje, e 7,5 na conta mais dura; 5,5 a 6,2 depois, e até 8,0 na mais dura.
- **A nota 1** soma perto de 0,1 (estimativa) aos em série: com ela, a conta dura pode passar um pouco de 8.

Como se chega a isso, sem mexer no CI:

1. Só `/processo-seletivo` lê o edital. O caminho inteiro no Chromium roda com os que rodam juntos, num arquivo só, um caso depois do outro, porque a linha é uma só.
2. A conferência do PDF, as recusas e as falhas ficam nos testes sem navegador e nos do banco. No painel, uma recusa por família.
3. No Chromium, os 4 caminhos: endereço do painel e prévia, com e sem JavaScript. No WebKit, 2: endereço do painel com JavaScript, e prévia sem. **Os outros dois não
   são feitos no WebKit.**

Olhado e descartado: rodar notícias e eventos ao mesmo tempo. Os dois visitam a inicial, e uma leitura em curso pode guardar a versão de antes. Se uma parte passar de 8,5 na
máquina ou de 8 no CI, para e vai ao gestor. O teto do Playwright é 10 min, e por isso passar de 8 não deixa o CI vermelho.

## D12. Dado pessoal

`DADOS-PESSOAIS.md` ganha a §1.8 e linhas na §2, **propostas, sem revisão jurídica, à espera do Gabriel:**

- **O que pode vir:** o nome de quem assina ou da comissão, e o autor nas propriedades. O e-mail institucional da liga pode. **Não entram:** telefone, e-mail pessoal,
  CPF e lista de pessoas inscritas.
- **Finalidade:** publicar a regra do processo e quem responde por ela. **Base legal:** a propor na 5.1. **Prazo:** enquanto for o edital do site.
- **Como tirar:** tirar do ar ou trocar. **O que não se alcança:** a cópia de quem baixou e a de buscadores.

A §3, que hoje fala em só duas operações que removem de verdade, passa a citar também o arquivo do edital e o da foto.

## D13. Quem escreve o quê

- **`dev-dados`:** `supabase/`, a leitura, a escrita, a conferência do PDF, as portas e as ações em `src/`, e, por exceção declarada, a lista nominal e a contagem em
  `scripts/` e as barreiras delas em `tests/barreiras/`.
- **`dev-frontend`:** a página do site e as telas do painel. **`qa-acessibilidade`:** o resto de `tests/`. **Líder técnico:** `docs/`, README e `relatorio.md`.

## Riscos e limites declarados

- **Edital de um processo novo com a página dizendo "fechadas".** A confirmação e o README avisam. O conserto é a `estado-das-inscricoes`.
- **Desligar o painel tira o edital do site** (Q3).
- **Retificação:** com o mesmo número, a página não diz que o arquivo mudou.
- **Até cerca de 2 minutos** do arquivo antigo; e, se o banco gravar mais de 6 segundos depois de a tela desistir, a versão antiga da página por 5 minutos ou mais, como nas
  notícias.
- **Trocar bem na hora de uma pergunta em curso:** o botão novo pode devolver a pessoa à página uma vez. Tocar de novo resolve.
- **A recusa por engano:** um PDF comum com arquivo anexado, por exemplo, é recusado. A frase diz como sair.
- **A cota da Vercel** pode ser gasta por quem insistir, como com qualquer arquivo do site.

## Plano de implantação

1. No projeto de teste, a `0026` só depois da revisão. Depois disso, ela não se edita.
2. Em produção, o Gabriel roda `0024`, `0025` e `0026`, nesta ordem, entre o Portão 2 do grupo e o merge.
3. Para voltar: primeiro o código de antes; depois, o arquivo do D2.
