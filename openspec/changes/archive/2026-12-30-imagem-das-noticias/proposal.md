# Proposta · imagem-das-noticias

**Nada do Gabriel impede a implementação.** 15 tarefas, mais o que só acontece no fim do grupo. O texto supõe as opções recomendadas nas Qn.

**Lugar no grupo:** a terceira do terceiro grupo, na branch `claude/project-thread-sfc6yb`, a partir do `dd47304`. **Fecha o grupo**, com o PR único, que
só abre depois do Portão 2 local desta change.

## Por quê

A diretoria já publica sozinha, mas só texto. O protótipo aprovado mostra foto em todo cartão de notícia. Ao fim desta change, quem é da diretoria põe,
troca e tira a foto de uma notícia, com descrição obrigatória, e ela aparece no cartão do site quando a notícia está publicada.

## Regras desta change

- **A. Nada muda para quem visita hoje.** O site, o painel e a R2 continuam desligados em produção.
- **B. Nenhuma escrita em produção por agente.** A migração vai a produção pela mão do Gabriel.
- **C. Nenhuma foto de pessoa real** em teste, print ou prévia: só imagens geradas por programa.
- **D. Nenhum plano pago.** Se um caminho exigir, a change para.
- **E. Valor esperado de teste** só muda pela lista do design (D11), sem tirar conferência.

## O que muda

1. **O cartão "Imagem" no formulário**, com a foto, a prévia, a descrição e "Tirar a foto". Funciona com teclado, leitor de tela e sem JavaScript.
2. **A foto no cartão do site**, na inicial, em `/noticias` e na confirmação de publicar.
3. **O tratamento no servidor:** só JPG, PNG e WebP de verdade; a foto é redesenhada, reduzida e guardada sem localização, aparelho nem data.
4. **Um balde privado e duas colunas**, numa migração só, a `0023`.
5. **Duas portas para a foto**, as duas no endereço do próprio portal: a do site, que só abre foto de notícia publicada, e a do painel, com sessão.
6. **A herança** da `publicar-noticias`, os oito itens (design, D10).

## Os nove pontos do briefing

| Ponto | Resposta | Onde |
| --- | --- | --- |
| 1. Onde mora, quem alcança | Balde privado. Visitante só abre foto de publicada; conta sem papel, nenhuma; diretoria, todas. Medido no banco local (M1). Custo: cada foto passa pelo servidor do portal | D1, D2 |
| 2. O que acontece com o arquivo | Mudar a situação não mexe nele. Trocar ou tirar apaga o antigo, depois de gravar. Uma cópia dura cerca de 2 minutos, no pior caso (Q4) | D5, D6 |
| 3. Dados escondidos | Saem no servidor, porque só os pontos da foto são regravados. A biblioteca é a Q2 | D3 |
| 4. Limites | Tabela abaixo | D4 |
| 5. `imagem_url` | Fica sem uso, e ninguém mais a grava. A foto vira um identificador, que não consegue apontar para fora | D1 |
| 6. Política de conteúdo | Não muda | D2, D7 |
| 7. No site | O protótipo mostra foto no cartão. O cartão sem foto é a Q9 | D8 |
| 8. No painel | Recusa explicada, com o texto digitado no lugar. Um caso perde o texto, e a tela avisa antes (Q3) | D7 |
| 9. Autorização | Uma frase provisória junto do campo, sem campo novo. **Retirada pelo Gabriel em 30/12/2026 12:54** (`relatorio.md`) | D9 |

**Os limites:**

| O que | Número | Motivo |
| --- | --- | --- |
| Pedido inteiro | 4 MB | A Vercel corta em 4,5 MB, antes de o portal ver o pedido |
| Arquivo, sem JavaScript | 3,5 MB | Sobra lugar para os textos |
| Arquivo, com JavaScript | o que o aparelho conseguir abrir | O navegador reduz antes de enviar: 6.773 KB viraram 840 KB (M6) |
| Pontos da foto | 50 milhões | Cabe a foto de 48 milhões, e a bomba de 256 milhões é recusada em 1 ms (M4) |
| Foto guardada | 1.200 px no lado maior, WebP, até 1 MiB | Três vezes a largura do cartão no celular, abaixo dos 1.600 px do ADR-0001 |
| Descrição | 200 caracteres | O mesmo do título: é lida de uma vez pelo leitor de tela |

**No plano gratuito do Supabase**, 1 GB guarda cerca de 950 fotos no teto de 1 MiB, ou 3.300 com os 300 KB que o ADR-0001 estima. É conta: o peso de uma
foto de verdade não foi medido.

## Critérios de aceite

1. Uma pessoa com conta põe, troca e tira a foto pelo painel, com e sem JavaScript, e a vê no site depois de publicar.
2. O endereço da foto de um rascunho, de uma arquivada e de um identificador inventado dão ao visitante a mesma resposta, 404.
3. A foto de teste com localização, aparelho e data sai sem nenhum dos três.
4. Arquivo com nome de foto e outro conteúdo, foto cortada e bomba de pontos são recusados, com o texto digitado no lugar.
5. 0 violações do axe, 0 rolagem nas nove janelas, alvos de 44 px, e nada muda de lugar quando a foto chega.
6. A migração volta atrás no banco local, pelo caminho escrito.
7. A suíte da máquina com código 0 e nenhum caso a menos que na base.

## Questões para o Portão 1

**Q1. Cabe numa change?** Decide: gestor. É a maior das três: migração, tratamento de imagem, duas portas, duas telas e a herança.

- (a) Inteira, com 15 tarefas. Se ao fim da seção 2 não couber, sai a limpeza de arquivos sem dono (Q6), para a `painel-de-eventos` · custo: sem folga.
- (b) Dividir: esta fica com a herança, o banco e o painel, e uma quarta leva a foto ao site · custo: o grupo passa de três changes, ou fecha com uma foto
  que ninguém vê.
- Recomendo (a), porque a foto sem o site não entrega o resultado pedido.

**Q2. A biblioteca que redesenha a foto.** Decide: gestor. É dependência nova em qualquer opção; as duas primeiras já vêm instaladas com o Next.

- (a) `sharp` 0.35.6, com versão fixa · custo: uma dependência direta, a sexta. Aceita SVG e AVIF, então o portal confere o formato antes.
- (b) `@next/safe-image-optimization` 0.0.5 · custo: versão muito nova, aceitou uma foto cortada ao meio, e a primeira levou 810 ms.
- (c) O módulo experimental do Next · custo: devolve o arquivo original quando falha, com os dados escondidos.
- Recomendo (a), porque foi a única que recusou a foto cortada. No `package-lock.json`, ela não tem script de instalação.

**Q3. O tamanho do pedido.** Decide: gestor. Hoje é 1 MB, e o número vale para todas as ações, inclusive a de entrar.

- (a) Subir para 4 MB · custo: quem não tem sessão também pode mandar 4 MB à ação de entrar. O portal já recebe até 10 MB antes disso (M5).
- (b) Manter 1 MB · custo: sem JavaScript, foto acima de cerca de 900 KB derruba a página, e o texto digitado se perde.
- (c) Envio separado da foto, numa porta própria · custo: mais uma porta para guardar e dois passos para a pessoa.
- Recomendo (a), porque o caso que perde o texto fica mais raro. Ele **não some**: acima de 4 MB, sem JavaScript, a página é de erro, e acima de 4,5 MB é da
  Vercel. A tela avisa junto do campo.

**Q4. A cópia da foto pública.** Decide: gestor.

- (a) 60 segundos, no navegador e na Vercel · custo: a foto retirada pode abrir por cerca de 2 minutos, somando as duas, para quem tem o endereço.
- (b) Nenhuma · custo: cada foto vista sai do Supabase. Os 5 GB do mês dão cerca de 17.000 fotos de 300 KB, e recarregar muitas vezes gasta a cota.
- Recomendo (a), porque sem a cota o site inteiro fica sem banco. Quem já salvou ou abriu a foto continua com ela nas duas.

**Q5. A imagem com movimento.** Decide: gestor.

- (a) Recusar, com uma frase própria · custo: a pessoa escolhe outra.
- (b) Guardar só o primeiro quadro · custo: a foto que vai ao ar não é a que ela enviou.
- Recomendo (a), porque nada muda sem a pessoa saber.

**Q6. O arquivo que sobra sem notícia.** Acontece se o envio dá certo e a gravação fica sem resposta. Nenhum visitante o abre. Decide: gestor.

- (a) A cada foto salva, o portal apaga até 20 arquivos com mais de 24 horas que nenhuma notícia usa, com a conta da pessoa · custo: um pedido a mais ao
  salvar.
- (b) Um comando para o Gabriel · custo: mais um passo dele, com a chave de serviço, e a foto de uma pessoa fica guardada até ele lembrar.
- Recomendo (a). O banco recusa apagar um arquivo que alguma notícia usa: a regra é nova, e a 2.2 a prova.

**Q7. A oitava exceção da guarda.** Decide: gestor. A porta pública da foto não pode pedir sessão.

- (a) Exceção nomeada, só para a leitura · custo: uma linha a mais na lista de 7. O banco decide como visitante, sem nenhuma chave especial.
- (b) Endereço público do Supabase · custo: outra origem na política de conteúdo, e a foto de rascunho abriria por endereço.
- Recomendo (a).

**Q8. A prova na hospedagem antes do Portão 2 local.** Decide: gestor. Há um relato de regra que funciona na máquina e recusa tudo na hospedagem (M2).

- (a) Aplicar a `0023` no projeto de teste e rodar ali só o arquivo novo da foto, que cria contas inventadas, não troca senha e as apaga · custo: roda uma
  parte do `test:banco` antes da leitura do Gabriel.
- (b) Esperar a leitura · custo: se a regra falhar, a migração muda depois do Portão 2 local.
- Recomendo (a), se a 2.2 confirmar no código que nada ali troca senha. Senão, vale a (b).

**Q9. O cartão sem foto.** Decide: Gabriel, no fim, porque o protótipo não o mostra. Até lá, o gestor.

- (a) Como a liga já aprovou, sem área de imagem · custo: ao lado de um com foto, ele estica e fica com um vazio de cerca de 180 px antes da data.
- (b) Uma faixa da cor da marca no lugar da foto · custo: um desenho novo, que ninguém aprovou.
- Recomendo (a), porque não inventa nada. Os prints mostram os dois lado a lado.

**Q10. O lugar do cartão "Imagem".** Decide: Gabriel, no fim. Até lá, o gestor.

- (a) Acima de "Salvar", com a descrição junto da foto · custo: duas diferenças do protótipo, que o põe abaixo e deixa a descrição entre os campos.
- (b) Como no protótipo · custo: no celular e no teclado, a pessoa passa por "Salvar" antes de saber que há foto.
- Recomendo (a).

**Q11. A base legal e o prazo da foto de uma pessoa.** Decide: a liga, pelo gestor, com o Gabriel. Não segura a implementação.

- (a) Escrever no `DADOS-PESSOAIS.md` a autorização de quem aparece, e o prazo "enquanto a notícia existir", como provisórios e sem revisão jurídica ·
  custo: a foto da arquivada fica guardada sem data para sair.
- (b) Deixar em branco até a resposta · custo: o portal guarda um dado pessoal sem regra escrita.
- Recomendo (a). Quem pedir para sair é atendido tirando a foto, que é apagada de vez.

## O que fica para o Gabriel, no fim

Q9, Q10 e Q11; os textos (design, D9); as telas, com os prints; e a migração em produção. Junto, o que o grupo já espera dele (tarefas, seção 7).

## Para o gestor saber

- **Uma correção à direção técnica:** quando o banco não responde ao salvar, ele pode ter gravado. A foto nova **não** se apaga nesse caso, para uma
  notícia do ar não ficar sem ela.
- **Tirar a foto apaga o arquivo de vez**, e não há volta. É a primeira coisa que o painel apaga. A tela diz antes.
- **O otimizador de imagem do Next** guardava a foto retirada por 4 horas (M3), mesmo sem o site usá-lo. Passa a aceitar só a logo e o ícone do e-mail.
- **O CI passa a baixar 1,43 GB** do serviço de armazenamento. O tempo a mais não foi medido.
- **O teste que exige o armazenamento desligado** passa a exigi-lo ligado; os outros quatro serviços continuam desligados.
- **O aviso de 70% do espaço**, do ADR-0001, fica fora. Proponho a change da galeria, que é onde o espaço aperta.
- **Quem é da diretoria e fala direto com o Supabase** pode guardar um arquivo sem o tratamento, só com o tipo WebP declarado. É limite declarado na §3.

## Fora de escopo

Mais de uma foto; corte ou giro na tela; foto em eventos, galeria ou equipe; foto no compartilhamento; histórico de fotos; apagar a coluna `imagem_url`, que
vai à `painel-de-eventos`; ligar o painel, a R2 ou o site.

## Capacidades

- **`foto-das-noticias`**, nova: 5. **`painel-de-noticias`:** 2 novos e 4 modificados. **`pagina-noticias`:** 1 modificado.
- **`leitura-de-noticias-e-eventos`** e **`escrita-de-conteudo`:** 2 modificados cada. **`camada-de-dados`:** 2 novos e 1 modificado. **`fundacao-e-ci`:** 1
  modificado.

## Impacto

- **Código:** `src/features/noticias/`, `src/app/`, `src/lib/`, `next.config.ts`, `supabase/`, `scripts/verificar-rls/` e `tests/`.
- **Uma dependência, uma migração, nenhuma variável nova.** O `.github` não muda.
- **Guardião:** a Conferência proporcional dá o **checklist inteiro**: o diff toca `supabase/`, `src/lib/supabase/`, `package.json` e rotas.
