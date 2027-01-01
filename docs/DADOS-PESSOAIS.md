# Dado pessoal no Portal LIACUP

**Feature de origem**: F02 — camada de dados · **Requisitos**: FR-019, FR-020, FR-025 a FR-027

Este documento existe para uma pergunta que a liga vai receber mais cedo ou mais tarde, de alguém que
escreveu pelo formulário: **o que vocês guardam de mim, por quê, e por quanto tempo?** A resposta
precisa estar escrita antes de a pergunta chegar.

Ele descreve o que o **banco de dados** guarda (seções 1 a 5) e os **nomes que o site publica**
(seção 6), que não ficam no banco (seção 6.3). A política de privacidade publicada no site é da
**F24**, e vai se apoiar neste texto.

---

## 1. O que o banco de dados guarda

De quem escreve para a liga, duas coisas, e as duas vêm do formulário de contato. De quem tenta entrar no
painel, um resumo que dura um dia (seção 1.4). De quem escreve no painel, qual conta criou cada conteúdo (seção 1.5). O nome das pessoas da liga não fica no banco: ver a seção 6.3.

### 1.1 A mensagem

| Campo | Para quê |
| --- | --- |
| Nome | Saber a quem responder |
| E-mail | Ter como responder |
| Assunto | Encaminhar para a pessoa certa da diretoria |
| Texto | A mensagem em si |
| Situação | Se já foi lida, respondida ou arquivada |
| Recebida em | **Onde o prazo de retenção começa a contar** |

**Não há campo de endereço de IP na tabela de mensagens** — nem em claro, nem resumido. Isso mantém
verdadeira, ao pé da letra, a frase do ADR-0001 §3.

### 1.2 A fonte da notícia não é dado pessoal, e tem de continuar assim

O campo `fonte` de uma notícia é público. Ele diz o **setor ou o veículo** que publicou ("Comunicação da UnB"),
e **nunca o nome de uma pessoa**. O banco não consegue conferir se um texto é nome de gente: quem barra é o
aviso no campo do painel, "Setor ou veículo, como Comunicação da UnB. Nunca o nome de uma pessoa.", e quem escreve.
**Se um nome entrou por engano,** no título, no resumo ou na fonte, há dois caminhos no painel:

- **Corrigir:** abra a notícia pelo lápis, tire o nome e salve.
- **Tirar do ar:** na lista, use _Tirar do ar_. A notícia sai do site e volta a ser rascunho. É o caminho quando a notícia inteira não
  devia estar lá.

**Depois, confira no site:** abra a página inicial e a de Notícias, recarregue as duas, e repita alguns segundos depois. Se o nome
continuar, o banco pode estar fora: confira a situação da notícia no painel e repita mais tarde. O portal não promete um prazo. Quem já
estava com a página aberta, os buscadores e quem copiou continuam com o que têm: pedir a retirada a um buscador é outro passo.

**O nome sai do site, e não do banco:** a notícia tirada do ar ou arquivada continua guardada, com o texto que tinha. Para o nome sair
dali também, corrija o texto.

**A busca da lista de notícias** leva o texto digitado em endereço. O Gabriel aceitou isso até a `aceite-da-r3`, e a tela não avisa
(30/12/2026, `SEGURANCA.md` §6). **A dos eventos funciona igual,** e a pergunta sobre ela ainda vai a ele. Se alguém buscar um nome, ele pode ficar em três lugares:

| Onde | Quem lê | Por quanto tempo |
| --- | --- | --- |
| No histórico do navegador | Quem usa aquele aparelho | Até alguém apagar o histórico |
| No registro da Vercel, a hospedagem | Quem entra no painel da Vercel | 1 hora, e até 12 horas na parte de observação |
| No registro do Supabase, o banco | Quem entra no painel do Supabase | 1 dia |

Os prazos dos dois serviços são os da documentação deles para o plano gratuito, lida em 30/12/2026. Não foi conferido nos painéis o que cada
registro guarda. Se um nome foi buscado, apague o histórico daquele aparelho.

### 1.3 O controle de origem

Guarda um **resumo irreversível** do endereço de quem enviou, e o momento. Serve para uma coisa só:
responder "esta mensagem veio da mesma origem da anterior?", que é o que permite conter alguém
enchendo o formulário automaticamente.

**Fica numa tabela separada, de propósito.** Assim ele não é lido junto com a mensagem por acidente,
e tem prazo próprio — muito mais curto.

**Por que resumo e não o endereço.** O resumo usa um **sal secreto**, guardado como variável de
ambiente e trocável a qualquer momento. Sem o sal, ou com sal público, o resumo seria reversível: o
espaço de endereços IPv4 inteiro tem cerca de 4,3 bilhões de valores, e uma máquina comum percorre
isso em minutos montando a tabela inversa completa. Não existe resumo forte o bastante para um
espaço desse tamanho — **o que protege é o segredo**. Trocar o sal invalida todos os resumos
anteriores de uma vez, que é exatamente o que se espera de uma rotação.

### 1.4 As tentativas no painel: entrar, pedir o link e trocar a senha

Desde a change `entrar-no-painel`, a mesma tabela do controle de origem guarda, a cada tentativa de entrar no
painel, **três resumos irreversíveis** e o momento: o do e-mail digitado, o do endereço de quem tenta e o dos dois
juntos. Eles usam o mesmo sal secreto da seção 1.3. Servem para uma coisa só: contar quantas vezes alguém
tentou, e fazer esperar quem insiste. **O e-mail, o endereço e a senha não ficam nessa tabela.**

Desde a change `recuperar-a-senha`, a mesma tabela guarda também as tentativas de **pedir o link** de troca, com os mesmos três
resumos, e as de **trocar a senha**, só com o resumo do endereço. O código do link e a senha nova não ficam nela. O e-mail digitado
segue para o serviço de contas, que só manda o link se a conta existir.

Quem tenta recebe só "pode" ou "espere", e ninguém lê a tabela pelo site, nem a diretoria. Resumo com sal ainda é
dado pessoal, porque quem tem o sal consegue conferir um e-mail contra ele. Por isso ele tem prazo e está aqui.

O painel ainda não está no ar, e em produção nada disto é guardado.

### 1.5 Quem criou cada conteúdo

Cada notícia e cada evento criados no painel ficam ligados à **conta de quem os criou**, por um código, sem nome e sem e-mail. É o próprio
banco que grava, e quem escreve não consegue mudar. Vale para todas as coleções de conteúdo, desde a migração `0018`; as
telas que criam conteúdo hoje são a das notícias (change `painel-de-noticias`) e a dos eventos (change `painel-de-eventos`).

Serve para uma coisa só: saber, dentro da diretoria, que conta criou um conteúdo, se for preciso. Quem visita o site não
recebe esse código, e nenhuma tela o mostra, nem a do painel. Quando a conta é **apagada de vez**, a ligação se apaga
sozinha, e o conteúdo continua. Conta só banida, ou só marcada como apagada, continua ligada ao que criou: quem tira
alguém da diretoria apaga a conta de vez no painel do Supabase.

O painel ainda não está no ar, e em produção não há conta: nada disto é guardado hoje.

### 1.6 A foto de uma notícia

Desde a change `imagem-das-noticias`, uma notícia pode ter uma foto, e **a foto em que uma pessoa aparece é dado pessoal dela**. O portal guarda
uma cópia menor, feita na hora do envio, **sem o lugar, a data nem o aparelho** que a foto original traz, e a descrição, que diz o que se vê e pede para não
escrever nomes. O arquivo original não é guardado.

Só a foto de notícia publicada abre para quem visita. A de rascunho e a de notícia arquivada continuam guardadas, e só a diretoria as abre.

**A regra abaixo é proposta, sem revisão jurídica** (Q11 da `imagem-das-noticias`; o Gabriel avisou a liga e deu o assunto por resolvido, 30/12/2026 21:44): só se publica foto com a
autorização de quem aparece nela, e ela fica guardada enquanto a notícia existir. O portal **não tem como saber se a
autorização existe**, e a tela não fala dela (decisão do Gabriel, 30/12/2026 12:54): quem lembra é o README. Quem guarda a autorização, e onde, ainda é decisão da liga.

**Se uma pessoa pedir para sair da foto:** abra a notícia no painel, marque _Tirar a foto_ e salve. Se ela estiver arquivada, restaure antes: ela volta como rascunho, sem
ir ao site. O arquivo é apagado de vez, e em cerca de 2 minutos deixa de abrir no site. **Se o Supabase falhar bem na hora
de apagar,** a foto sai do site do mesmo jeito, mas o arquivo sobra, fechado, e só a diretoria o abre. A tela não avisa: sai a linha "foto nao apagada" no registro do
servidor. Ele se apaga sozinho quando alguém salvar outra foto, 24 horas depois ou mais. Por isso há uma conferência, uma vez por mês e no mesmo dia
em que alguém pedir para sair de uma foto, com o passo a passo no README ("Conferir se sobrou foto apagada"). O prazo é proposta, como o resto (Q11). O portal não alcança a cópia que alguém salvou nem a que um buscador
guardou.

O painel ainda não está no ar, e em produção não há foto nenhuma.

### 1.7 O nome de quem fala num evento

O evento tem cinco textos livres: título, tipo, descrição, local e observação. **A descrição pode ter o nome de quem vai falar**, e esse nome é dado
pessoal, que vai ao site quando o evento é publicado. O portal não tem como saber se há um nome ali.

**A regra abaixo é proposta, sem revisão jurídica:** a liga pede a autorização da pessoa antes de escrever o nome dela. Telefone, e-mail pessoal e dado de
paciente nunca entram. A tela avisa do telefone e do dado de paciente, no campo da descrição.

**Se a pessoa pedir para sair:** abra o evento no painel, tire o nome e salve, ou tire o evento do ar pelo globo riscado da lista. Num evento arquivado,
restaure antes: ele volta como rascunho, sem ir ao site. Depois confira no site, recarregando a página, em `/eventos`, nas abas "Próximos" e "Anteriores", e na
página inicial. Se o nome ainda aparecer, recarregue de novo alguns segundos depois.

**O evento que já aconteceu continua no site,** em "Anteriores", com o nome, até alguém o tirar. Nada sai dali sozinho. Tirar do ar ou arquivar tira o nome do
site, e não do banco: para sair dali também, corrija o texto. O portal não alcança quem já copiou nem os buscadores.

O painel ainda não está no ar, e por ele nenhum nome entrou em produção.

### 1.8 O edital em PDF

O edital do processo seletivo vai ao site como arquivo, do jeito que foi enviado. **Ele pode trazer o nome de quem assina ou da comissão**, e as propriedades do arquivo podem trazer o nome de
quem o escreveu e o do programa. O portal confere se é um PDF simples, e não lê o que está escrito nele.

**A regra abaixo é proposta, sem revisão jurídica, à espera do Gabriel:** podem ir o nome de quem responde pelo processo e o e-mail da liga. **Nunca** telefone, e-mail pessoal, CPF nem lista de pessoas inscritas. A tela avisa ao escolher o arquivo, e o README diz como limpar as propriedades.

**Se a pessoa pedir para sair:** tire o edital do ar, ou envie e publique outro sem o nome dela. O arquivo antigo é apagado do portal, e não há volta. Pelo endereço antigo, ele ainda pode abrir por
cerca de 2 minutos. **O arquivo que está à espera também está guardado:** se o nome estiver nele, use _Descartar_. **Sempre que um arquivo com dado de alguém tiver sido enviado, diga a tela o que disser,** quem cuida do Supabase confere no mesmo dia se ele ficou guardado, e o apaga, pelo README ("Edital pelo painel"). O portal não alcança a cópia de quem já baixou nem a de um buscador.

O painel ainda não está no ar, e em produção não há edital nenhum.

---

## 2. Finalidade, base legal e prazo

| Item | Valor |
| --- | --- |
| **Finalidade declarada** | Receber e responder contatos de quem procura a liga |
| **Base legal** | Legítimo interesse na comunicação institucional |
| **Finalidade das tentativas no painel** | Conter quem tenta adivinhar a senha de alguém da diretoria ou encher a caixa dela de links |
| **Base legal das tentativas** | Legítimo interesse em proteger as contas do painel. **Esta escolha não passou por revisão jurídica** |
| **Finalidade da autoria do conteúdo** | Saber que conta da diretoria criou cada conteúdo |
| **Base legal da autoria** | Legítimo interesse em cuidar do que o portal publica. **Esta escolha não passou por revisão jurídica** |
| **Prazo da autoria** | Até a conta ser apagada de vez |
| **Finalidade da foto de uma notícia** | Mostrar o que a notícia conta. **Proposta, sem revisão jurídica.** O Gabriel avisou a liga e deu o assunto por resolvido (30/12/2026 21:44) |
| **Base legal da foto** | Autorização de quem aparece nela. **Proposta, sem revisão jurídica.** O Gabriel avisou a liga e deu o assunto por resolvido (30/12/2026 21:44) |
| **Prazo da foto** | Enquanto a notícia existir, ou até alguém pedir para sair. **Proposta, sem revisão jurídica.** O Gabriel avisou a liga e deu o assunto por resolvido (30/12/2026 21:44) |
| **Finalidade do nome de quem fala num evento** | Dizer ao público quem conduz a atividade. **Proposta, sem revisão jurídica**, à espera do Gabriel |
| **Base legal do nome de quem fala** | Autorização da pessoa, pedida pela liga antes de escrever o nome. **Proposta, sem revisão jurídica**, à espera do Gabriel |
| **Prazo do nome de quem fala** | Enquanto o evento existir, também em "Anteriores", ou até a pessoa pedir para sair. **Proposta, sem revisão jurídica**, à espera do Gabriel |
| **Finalidade dos nomes no edital** | Publicar a regra do processo seletivo e quem responde por ela. **Proposta, sem revisão jurídica**, à espera do Gabriel |
| **Base legal dos nomes no edital** | Legítimo interesse em dar publicidade ao processo e a quem responde por ele. **Proposta, sem revisão jurídica**, à espera do Gabriel |
| **Prazo dos nomes no edital** | Enquanto for o edital do site, ou até alguém pedir para sair. **Proposta, sem revisão jurídica**, à espera do Gabriel |
| **Prazo das mensagens** | **24 meses** a partir do recebimento |
| **Prazo do controle de origem** | **24 horas** a partir do registro, também para as tentativas no painel |
| **Purga** | Procedimento manual documentado, **executado e verificado** na F02 |
| **Automação da purga** | **F25** — adiamento registrado, ver seção 4 |

Os dois prazos são muito diferentes porque os dois dados são muito diferentes. A mensagem é uma
conversa que a liga pode precisar retomar; o resumo de origem é um controle operacional que perde a
utilidade no dia seguinte.

---

## 3. Como o dado é apagado

Um comando só, com os dois prazos dentro:

```bash
npm run purgar:dado-pessoal
```

O procedimento em linguagem de quem opera o portal está no [README](../README.md), seção **"Apagar
dado pessoal"**. Dois mecanismos de purga são, na prática, um que ninguém executa.

**A remoção é definitiva e não tem como desfazer.** É deliberado: guardar "apagado, mas ainda ali"
não é apagar, e a pessoa que pediu para sair do banco não saiu.

Vale notar o contraste com o resto do portal. Para o conteúdo — notícias, eventos, projetos —
**apagar arquiva**, e a remoção definitiva é recusada até para a diretoria, por duas camadas
independentes no banco. Só **duas** operações removem linha do banco de verdade, e as duas são de dado pessoal: a purga
desta seção e a retirada dos nomes do banco (seção 6.3). **Com arquivo é diferente:** a foto de uma notícia, quando é trocada ou tirada, e o edital, quando é trocado, tirado do ar ou descartado,
são apagados de vez, pelo painel (seções 1.6 e 1.8). A purga e a retirada dos nomes rodam com a credencial de serviço, fora do
alcance de qualquer tela, e a de produção só no terminal do Gabriel, na hora de usar. O `npm run banco:semear` também apaga, mas só as próprias linhas de exemplo, pelos
identificadores fixos delas, e é recusado em produção: não é caminho para remover dado pessoal.

---

## 4. O que ainda não é automático, e está escrito assim

O **ADR-0001, risco R6, promete purga automática**. A F02 entrega o procedimento **manual**, e isso é
um **adiamento registrado**, não uma escolha livre: montar um agendador só para isto, antes de
existir o agendador que a F25 vai criar de todo jeito, é trabalho jogado fora.

O adiamento está registrado em três lugares, para não evaporar:

1. na spec da F02 e neste documento;
2. na linha da **F25** do plano de desenvolvimento, que é a **dona nominal** da automação;
3. no fato de o procedimento manual ter sido **executado** na F02, com dados envelhecidos de
   propósito — 5 registros removidos, 2 dentro do prazo preservados.

**Enquanto a F25 não chega, o prazo depende de alguém rodar o comando.** Isto é o que está
efetivamente no ar hoje, e é assim que deve ser lido.

**A exceção são as tentativas no painel:** cada tentativa nova apaga, na mesma tabela, tudo o que passou
de 24 horas. Se ninguém mais tentar, o que sobrou espera a tentativa seguinte ou o comando da seção 3.

---

## 5. O que o portal não faz

- **Não usa rastreadores nem medição de audiência.** O analytics está registrado como adiado no
  plano de desenvolvimento, e nada foi instalado.
- **Não guarda endereço de IP em claro**, em nenhuma tabela.
- **Não registra dado pessoal em log de erro.** Os logs levam a mensagem técnica da falha e nada
  mais — quem investiga um erro não precisa saber quem estava do outro lado.
- **Não compartilha dado com terceiros**, com uma exceção necessária e nomeada: o envio de e-mail
  passa pelo serviço do ADR-0002, que vê o e-mail de destino porque é o que entrega a mensagem.
- **Não recebe nem guarda nada de quem se inscreve no processo seletivo.** O botão "Fazer inscrição"
  leva ao formulário da liga no Google, e é lá que as respostas ficam. Quem quiser ver, corrigir ou
  apagar a própria inscrição fala com a liga, e quem atende procura no formulário, não no portal. O
  prazo e a base legal desse formulário são decisão da liga, e não estão neste documento. Vale o mesmo
  para a cópia que alguém da liga baixe de lá, como uma planilha: ela também guarda dado pessoal.

---

## 6. Os nomes que o site publica

### 6.1 A diretoria, na página Equipe

| Item | Valor |
| --- | --- |
| **Dado** | Nome completo e cargo das cinco pessoas da diretoria, como na seção 4.3 do `conteudo-institucional.md`. Sem foto, curso, semestre nem contato |
| **Finalidade declarada** | Identificar quem responde pela liga |
| **Base legal** | Legítimo interesse em identificar quem responde pela liga. **Esta escolha não passou por revisão jurídica** |
| **Autorização** | Da liga, pelo Christian, em 07/12/2026, registrada na seção 4.3 do `conteudo-institucional.md` |
| **Prazo** | O mandato da diretoria, de 1 ano (Estatuto, Art. 11º, § 4º). O mês em que ele termina está **a confirmar pela liga (LIG-05 da solicitação de insumos)** |
| **Quem pede a troca** | A pessoa que a liga indicar no LIG-05. Até a resposta, a presidência |
| **Quem troca** | Quem mantém o repositório, por uma change. O passo está no [README](../README.md), seção **"Trocar a diretoria"** |

**O que a autorização cobre.** Em 07/12/2026 a liga mandou os **primeiros nomes** e os cargos. Os nomes
completos vieram da seção 4.2 do `conteudo-institucional.md`, por decisão do Gabriel, no mesmo dia. A
liga confirma os nomes completos ao revisar a página Equipe, antes do lançamento; até lá, essa
confirmação está pendente.

**A troca não é automática.** Enquanto o painel não existe, o nome só sai quando alguém pede e alguém
troca. O comando da seção 3 não alcança estes nomes: ele só apaga mensagens e registros de envio.

**Tirar o nome do site não o tira do histórico.** O código do portal é público, e o Git guarda as
versões antigas. O nome de quem saiu da diretoria deixa de aparecer na página, mas continua legível no
histórico do repositório e nos documentos dele.

### 6.2 As docentes orientadoras, nas páginas Sobre e Equipe

O site também publica o nome, o cargo e a formação das duas docentes orientadoras (seção 4.1 do
`conteudo-institucional.md`). **A entrada delas está pendente:** o mandato de 1 ano não vale para elas,
e falta decidir o prazo e quem pede a retirada. Fica para a change `lancamento-r1`.

### 6.3 O banco não guarda estes nomes

Da F02 até 19/12/2026, o `supabase/seed.sql` trazia o nome completo das cinco pessoas, como fundadoras, e
o das duas docentes, nas tabelas `ligantes` e `docentes`. A change `papeis-da-diretoria-no-banco` os tirou
do arquivo e do banco: no projeto de teste, 7 linhas foram apagadas; o de produção já tinha 0. Nome de
pessoa é dado pessoal, e por isso saiu em definitivo, em vez de ser arquivado.

**As duas tabelas têm de ficar com 0 linhas** enquanto nenhuma página as ler. Elas continuam existindo, com
a política e a concessão de leitura (`supabase/migrations/0009_politicas_conteudo.sql`, linhas 35 a 37, e
`0012_concessoes_de_tabela.sql`, linha 43): uma linha publicada ali seria lida por quem tem a chave pública,
mesmo sem página. Um teste fica vermelho se o `supabase/dados-de-exemplo.sql` (o `seed.sql` até a `leitura-de-noticias-e-eventos`) voltar a preenchê-las, e
`node scripts/nomes-no-banco.mjs`, que o Gabriel roda com a chave de produção no terminal dele, conta as linhas dos dois projetos, sem mostrar nome nenhum.

**Quem pede a retirada do próprio nome** precisa dela nos lugares do passo "Trocar a diretoria" do
[README](../README.md), que traz também a conferência do banco. Se a contagem não der 0, a retirada é pelo
mesmo comando, que apaga as duas tabelas inteiras, **sem volta**, e só quando a quantidade informada é
exatamente a achada. O nome continua no histórico público do repositório (seção 6.1).

### 6.4 O que falta decidir

Como a própria pessoa pede a retirada do nome dela, e em quanto tempo. Fica para a change
`lancamento-r1`, com a entrada das docentes, e fecha com o LIG-11 da solicitação de insumos aprovado pela
liga: a nota de privacidade proposta ali já dá o caminho, escrever para o e-mail da liga.
