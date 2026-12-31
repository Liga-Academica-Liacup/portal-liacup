# Relatório — publicar-eventos

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e 8 specs · 18 requisitos (4 novos, 14 alterados), 120 cenários · 15 tarefas
- **Questões em aberto:** Q1 e Q2, na proposta
- **Incompleto:** nada. O líder técnico rodou a validação e a formatação, e acrescentou que o job "Tipos do banco" compara com produção

## Onde está o relato de cada agente

Cada agente passou mais de uma vez, e cada passagem tem a própria seção, abaixo, na ordem em que aconteceu.

- **dev-dados:** "2.1 e 2.2", "2.3 e 2.4" e "a Q3 aplicada".
- **dev-frontend:** "3.1", "3.2 a 3.4", "a Q5" e "a Q8".
- **qa-acessibilidade:** "A base", "4.1", "a Q7, os vermelhos e a 4.2" e "a Q8".
- **guardiao-visual:** "a 4.2".
- **revisor** e **guardiao-appsec:** uma seção por passagem, no fim.
- **Arquivos fora do escopo, por agente:** nenhum. As conferências das passagens até a 4.1 foram feitas, e o registro delas não está em cada seção; da 4.1 em diante, fecham a seção.

## Portão 1, as Qn, literais (31/12/2026)

**Q1. A observação na inicial.** O protótipo só a mostra em `/eventos`; o PLANO e a sua decisão 1 falam das duas páginas.

- (a) A inicial mostra o tipo, o fim e "Inscrição prévia"; a observação fica só em `/eventos` · custo: quem só vê a inicial não lê, por exemplo, "Aberto ao público", e o
  PLANO fica atendido em parte nesse ponto.
- (b) A observação também na inicial, numa linha embaixo do local · custo: uma linha que o protótipo não tem, cartões mais altos no bloco escuro, até 120 caracteres em
  cada um, e um ponto a mais para o aval do Gabriel.
- Recomendo (a), porque é o que o protótipo aprovado mostra, e "Ver agenda completa" leva a ela.

**Q2. O tipo comprido na inicial, em 1280.** Com 60 caracteres, a etiqueta numa linha só toma quase metade do cartão e espreme o título (terceira linha do desenho).

- (a) A coluna das etiquetas ganha uma largura máxima, e o tipo comprido quebra em duas ou três linhas · custo: um token novo, e uma etiqueta mais alta nesses casos. Os
  tipos curtos, como "Roda de conversa", ficam iguais ao desenho.
- (b) Sem limite, como no desenho · custo: o título quebra antes da hora.
- (c) Baixar o limite do tipo, de 60 para perto de 30 · custo: outra migração, porque a `0024` já não se edita, e um tipo cortado também em `/eventos`, onde cabe.
- Recomendo (a). Nada some, e o título continua sendo o maior texto do cartão.


## A aprovação do gestor, literal (31/12/2026 06:14)

> Change: publicar-eventos · Etapa: Portão 1 aprovado · Data: 2026-12-31 06:14
>
> # Portão 1: aprovado, com três ajustes
>
> Li a proposta, o design e as tarefas, e vi os dois desenhos. As specs eu não li uma a uma. **Pode implementar**, com os ajustes da seção 2 no texto antes do código.
>
> # 1. As respostas
>
> - **Q1: (a).** Na inicial, o tipo, o fim e "Inscrição prévia"; a observação só em `/eventos`. É o que o protótipo aprovado mostra. A minha decisão das 05:56 ("o site mostra os três") passa a valer só para `/eventos`: acerte o PLANO na 1.1, para ele não ficar atendido em parte.
> - **Q2: (a).** A coluna das etiquetas com largura máxima, por um token novo, e o tipo comprido quebrando dentro dela. Nenhum token existente muda.
>
> # 2. Os três ajustes
>
> 1. **O horário não se parte.** No desenho da inicial em 1280, com o local comprido, "19h00 –" fica numa linha e "21h00" na outra. O intervalo inteiro vai junto, na inicial e em `/eventos`, e a medida das nove janelas confere. Se nem sozinho na linha ele couber, traga.
> 2. **Salvar com a data errada num evento que já está no site.** A frase de "Anteriores" só existe na confirmação, e quem corrige um evento publicado não passa por ela: um erro no ano tira o evento de "Próximos" sem aviso. Não peço tela nova. Entra nos limites declarados e no README ("depois de mudar a data, confira no site"), e a 4.1 ganha um passo: mudar a data de um publicado de amanhã para ontem o leva de um lado ao outro nas duas páginas.
> 3. **O evento fixo que muda de data (D8).** Só no banco local, e com uma trava que recusa rodar em qualquer outro. A devolução da data vale também quando o caso é interrompido: se o banco é refeito antes de cada execução, aponte onde; se não, crie.
>
> Nenhum dos três pede nova rodada comigo. Se o ajuste passar das 15 tarefas, ele entra numa que já existe.
>
> # 3. O tempo dos testes
>
> A conta está dentro do limite, e aceito seguir. Dois cuidados:
>
> - **Na 4.1, o número medido vem com o que sobra para a `edital-como-arquivo`.** Se a estimativa no CI passar de 7 min numa parte, a proposta dela já traz a saída no Portão 1, com a conta. Dividir em mais partes mexe no CI e é do Gabriel: melhor pedir a ele junto com o resto do que parar no meio.
> - **Tirar os dois casos do WebKit não está aprovado.** Se precisar, venha com o que deixaria de ser visto.
>
> # 4. O que confirmo
>
> - A ordem em produção, `0024` e depois `0025`, as duas antes do merge, com a contagem de `imagem_url` antes. "Só a `0025`" não se faz, e o roteiro do Gabriel diz isso.
> - As três frases novas ficam, como provisórias, para o aval dele.
> - Se estourar, saem primeiro as pendências. A `0025` só sai com a minha palavra.
> - Restaurar grava as duas marcas, e a prova com o evento arquivado e ainda marcado como publicado não sai de jeito nenhum.
>
> # 5. Onde eu espero você
>
> Os prints na ponte **antes** da revisão do diff, como está na 4.2. Depois, o Portão 2 local.

## A base (1.2, 31/12/2026, código do `de029fa`)

- **Imagens:** 109 telas e estados, 639 imagens em 390, 1024 e 1280, em `C:\Projetos\liacup-ponte\base-publicar-eventos\`, com o roteiro. Duas rodadas do mesmo código: 639 iguais, 0 pixels,
  código 0. Com um pixel plantado: 1 diferente, código 1.
- **O "!":** nas notícias, só dois prints têm erro de duas linhas, `nova-com-erros` em 390 e `nova-foto-recusada` em 1280. São os únicos em que ele pode mudar.
- **Números,** da rodada de 31/12/2026 às 05:20 a 05:48 no mesmo código, não repetidos: `verificar` 0; `npm test` 0, 5.993 em 149 arquivos; build 0; painel 0, 312 + 4 (6 min 17 s) e 36 (3 min 56 s).
  Das 04:30 às 04:59: e2e 0, 984 e 28 pulados; banco local 0, 888 casos e 487 fatos.
- **Sem imagem na base:** WebKit, sem JavaScript, a página em construção, a `/vitrine`, a senha nova e os erros da entrada.

## dev-dados, 2.1 e 2.2 (31/12/2026), só no banco local

- **Comandos:** `verificar` 0; `npm test` 0, 6.019 em 150 (base 5.993 em 149); `test:banco:local` 0, 911 casos e 25 migrações (base 888); lista nominal, 486 fatos (base 487).
- **A `0025`, com um valor plantado:** "imagem_url ainda tem valor em 1 noticia(s): a coluna fica. Nada mudou.", sem o valor. Coluna, valor, esquema e lista de migrações como estavam.
- **A volta,** ensaiada: esquema igual, fora a posição da coluna, e a `0025` entrou de novo.
- **O portal do `b6c9734` sem a coluna:** 102 de 102 nos testes dele de leitura pública, notícias e foto, numa cópia fora do projeto, sem `.env`, já apagada.
- **Vermelhos vistos, 2.1:** a migração sem a recusa; a barreira sem entender a coluna que sai (7); a lista nominal antiga; a volta sem o `https`.
- **Situação dos eventos:** 12 combinações por coleção, 5 valem e 7 dão "conflito"; sem papel ou sem sessão, nada muda. **Vermelhos vistos, 2.2:** 10 no banco local (as seis condições de partida, a
  versão, arquivar e restaurar sem apagar a marca, o `arquivar` antigo aceitando eventos) e 3 em memória.
- **Fora do quadro do D10:** a tabela dos textos dos eventos cresceu com as frases do D9; acrescentada ao D10. Nenhum valor esperado das notícias mudou.
- **Barreira:** um comando recusado, um script que chamava a leitura do histórico por dentro. Nada rodou; ele leu direto no terminal.

## dev-dados, 2.3 e 2.4 (31/12/2026), só no banco local

- **Feito:** a leitura pública com tipo, fim e observação; as quatro ações; "Revisar e publicar"; o site avisado depois de salvar e de mudar a situação.
- **Vermelhos vistos:** 61 mutações em memória, 57 pelos testes e 4 (a guarda na segunda instrução) pela barreira; 7 no banco local. Num banco sem a `0025`, o caso da coluna antiga: ler é aceito, e
  gravar dá `42501` no lugar de `PGRST204`.
- **Parou nos valores esperados fora do D10,** sem editar nenhum: 23 falhas no `npm test` e 1 no banco.

**Q3. As tarefas 2.3 e 2.4 mudam sete valores esperados que faltaram no D10. Posso acrescentá-los ao quadro e trocá-los?**

| Arquivo | De | Para | Por quê |
| --- | --- | --- | --- |
| `eventos/dados-do-painel.test.ts` | a lista não pede `alterado_em` | pede | os botões da lista precisam da versão que a pessoa viu |
| idem | o item da lista não traz `versao` | traz | idem |
| idem | "um evento" sem `cartao` e `lado` | com os dois | a confirmação mostra o cartão do site e avisa se o dia já passou |
| idem | `lerQuandoDaVersao` lê as duas datas | lê também `publicado` | num publicado, "Revisar e publicar" não leva à confirmação |
| `eventos/acoes.test.ts` | `revisar-e-publicar` é o exemplo de campo recusado | um destino inventado | esse valor passou a ser o do botão |
| idem | nenhuma ação avisa o site | nenhuma, fora a alteração que chegou ao banco | salvar passou a avisar o site (decisão 4) |
| `tests/banco/leitura-publica.test.ts` | 6 campos públicos | 9, com o tipo, o fim e a observação | D1 |

- (a) Acrescentar os sete ao D10 e trocar · custo: nenhum de tempo; o quadro cresce.
- (b) Manter os valores antigos · custo: as ações e a leitura aprovadas no Portão 1 não cabem neles.
- Recomendo (a), porque os sete saem do D1, do D3, do D4 e da decisão 4, já aprovados; o erro foi meu, no quadro. Em dois deles eu peço a forma mais rígida que a proposta: a versão conferida
  item a item, e o cartão conferido pelo conteúdo, e não só "existe um".


## A resposta da Q3, literal (gestor, 31/12/2026 07:20)

> Change: publicar-eventos · Etapa: Q3 decidida · Data: 2026-12-31 07:20
>
> (O Portão 1 das 06:14, com os três ajustes, continua valendo. Cópia em `historico/`.)
>
> # Q3: (a)
>
> Li as quatro ações, o diff de `acoes.ts`, de `dados-do-painel.ts`, de `dados.ts` e do `ciclo-de-vida.ts`, e a `0025`. Os sete saem mesmo do que já estava aprovado. Acrescente ao D10 e troque. Parar sem trocar nenhum foi o certo.
>
> **A forma mais rígida nos dois casos: sim.** A versão conferida item a item, com valores diferentes entre os itens, e o cartão conferido pelo conteúdo inteiro.
>
> **Nos outros, para não afrouxar:**
>
> 1. **O campo recusado:** `revisar-e-publicar` sai da lista de recusas e ganha o caso dele, aceito. No lugar entram destinos inventados: um endereço de fora, o nome de outro passo (`publicar`), o valor certo com maiúscula ou espaço, e o campo vazio. Todos recusam tudo, sem gravar.
> 2. **O aviso ao site:** o caso continua dizendo quem **não** avisa, um a um: criar, com e sem "Revisar e publicar"; sem conta; sem origem; malformado; campo inválido; versão antiga; e recusa do banco. E diz o que avisa: a gravação confirmada, na hora e depois; a sem confirmação, só por trás. Só o assunto `eventos`, nunca `noticias`.
> 3. **Os nove campos públicos:** a lista exata, com os nomes. `autor_id`, `publicado`, `arquivado` e a versão continuam fora, ditos no teste.
> 4. **`publicado` em `lerQuandoDaVersao`:** um caso com o publicado e o destino certo, que grava e vai à lista, e não à confirmação.
>
> **Vermelho visto** para cada troca: com o código do `de029fa`, o valor novo falha.
>
> # Um ponto do código, para conferir na 3.3
>
> `lerEventoDoPainel` guarda a resposta por `id` **e** `agora`. Se a página da confirmação passar um `new Date()` e o título da aba outro, são dois pedidos ao banco, e não um, como o comentário promete. Nas telas, chame sem `agora`, ou com o mesmo objeto, e conte os pedidos no teste.
>
> Siga. Outro valor fora do D10 continua parando e vindo a mim, junto num pedido só, se der.

## dev-frontend, 3.1 (31/12/2026)

- **As peças comuns,** em `src/componentes/padroes`: `AvisoDoEnvio`, `FormularioDaSituacao`, `AcoesDaSituacao` e `QuadroDaConfirmacao`, de 37 a 84 linhas. Nas notícias ficam as frases, as ações e o
  cartão, com os mesmos nomes e propriedades.
- **Comandos:** `verificar` 0; build 0; `npm test` 1, 6.220 casos, as mesmas 23 falhas da Q3, pelo nome.
- **Imagens:** 639 de 639 iguais à base, 0 pixels, código 0. São as notícias, os eventos e o site.
- **Vermelho visto:** a regra de uma feature não importar outra, com um import plantado, e a de `padroes` não importar de feature.
- **Um teste das notícias mudou:** `ConfirmacaoDoPasso.test.tsx` lê o CSS pelo caminho, e o arquivo mudou de pasta. Só o caminho; nenhum valor esperado.
- **A mais, numa cópia fora do projeto:** 111 testes do painel passaram e 1 falhou, o de `imagem_url: null`, que está no D10 e é da 4.1; os 9 da publicação em série passaram.

## dev-dados, a Q3 aplicada (31/12/2026)

- **Comandos:** `verificar` 0; `npm test` 0, 6.230 em 152 arquivos; `test:banco:local` 0, 919 casos, 486 fatos. Nenhum outro valor fora do D10.
- **Vermelhos vistos com o código do `de029fa`:** a lista, "um evento", `lerQuandoDaVersao`, o destino aceito, o aviso ao site e os nove campos.
- **Exceção:** as recusas de destino inventado e os "não avisa" não falham com o código antigo, que recusava todo destino e nunca avisava. Foram vistos vermelhos por mutação do código novo: destino de
  fora aceito, 16; aviso em toda falha, 23; aviso logo depois da guarda, 103; aviso a `noticias`, 38; a versão do primeiro item em todos, 1; `autor_id` na leitura pública, 1.
- **Textos iguais nas duas seções** foram para `src/lib/utils/textos-do-painel.ts`, sem mudar frase nem teste das notícias.

## dev-frontend, 3.2 a 3.4 (31/12/2026)

- **Comandos:** `verificar` 0; `npm test` 0, 6.370 em 155 arquivos; build 0. **Defeitos plantados:** 21 de 21 vermelhos, e `src/` igual por sha256 depois.
- **Imagens:** 639 comparadas, 476 iguais e 163 diferentes, previstas: 150 da lista e do formulário dos eventos, 9 do site com os três campos, 4 do "!" nas notícias. O site sem os três campos deu 0.
- **O intervalo:** 126 medidas nas nove janelas, nenhum partido nem cortado, com o local de 200 caracteres. **A confirmação** faz um pedido só ao banco.
- **Token novo:** `--largura-maxima-das-etiquetas-da-agenda`, 180 px. Nenhum existente mudou.
- **As suítes de navegador ficam vermelhas até a 4.1:** faltam as quatro ações, as três colunas do banco falso e as telas novas nos testes.

**Q4. Dois valores dos testes do painel mudam com as telas aprovadas e faltaram no D10. Posso acrescentá-los e trocá-los?**

| Teste | De | Para | Por quê |
| --- | --- | --- | --- |
| `dois-enderecos.painel.ts`, linha 118 | `/eventos/<id>/publicar` sem conta: 404 | leva à entrada, como nas notícias | a página passou a existir (D4), e a guarda vem antes de tudo |
| `eventos.painel.ts`, o caso do teclado | "Salvar" e, depois, "Cancelar" | "Salvar", "Revisar e publicar" e "Cancelar" | o botão novo (D3) |

- (a) Trocar os dois · custo: o quadro cresce de novo.
- (b) Manter · custo: as telas aprovadas não passam.
- Recomendo (a), porque os dois só descrevem o que o Portão 1 aprovou. Um passo inventado, e um endereço abaixo de `/publicar`, continuam em 404, conferidos ao lado.

**Q5. Na lista do painel, um local de 200 letras sem nenhum espaço estoura a tabela em 1024 e 1280.** Pelo código, já era assim na change anterior. Com texto normal não acontece.

- (a) Corrigir agora: a palavra quebra dentro da coluna · custo: uma linha de estilo e uma medida a mais.
- (b) Deixar escrito como limite · custo: a lista fica torta com um endereço comprido colado no local.
- Recomendo (a), porque colar um link no campo "Local" é um engano fácil.

**Q6. A largura da confirmação do evento.** A das notícias tem 430 px, a largura do cartão delas. O cartão do evento tem três colunas e ficaria espremido.

- (a) A confirmação do evento usa a largura da página, como o cartão no site · custo: ela fica mais larga que a das notícias.
- (b) Os mesmos 430 px · custo: em 1280, o cartão da confirmação não seria igual ao do site, que é o que ela promete mostrar.
- Recomendo (a), que é como está. Os prints dela vão com os da 4.2.


## A resposta da Q4, da Q5 e da Q6, literal (gestor, 31/12/2026 08:42)

> Change: publicar-eventos · Etapa: Q4 a Q6 decididas · Data: 2026-12-31 08:42
>
> (O Portão 1 das 06:14 e a Q3 das 07:20 continuam valendo. Cópia em `historico/`.)
>
> # As respostas
>
> - **Q4: (a).** Os dois valores entram no D10 e mudam. O passo inventado e o endereço abaixo de `/publicar` continuam em 404. No caso do teclado, a ordem inteira é conferida, e o Enter continua usando o "Salvar".
> - **Q5: (a).** A palavra comprida quebra dentro da coluna. Meça o mesmo engano, um texto sem nenhum espaço no tamanho máximo, **também onde ele chega ao site:** título, tipo, local e observação, no cartão de `/eventos`, na linha da inicial, na confirmação e na tela do arquivado, nas nove janelas. Rolagem 0 em todos. A lista de notícias usa a mesma tabela: 0 pixels diferentes nela com os textos de hoje.
> - **Q6: (a).** A confirmação do evento usa a largura do cartão no site, porque é isso que ela promete mostrar. A das notícias fica nos 430 px.
>
> # O que vi nos prints de agora
>
> `/eventos` e a inicial com os três campos, a lista e o evento novo, em 1280. Estão bons: os ícones são os das notícias, e o cartão e a linha seguem o desenho aprovado no Portão 1.
>
> **A etiqueta de três linhas:** decido na folha da 4.2. Mande o tipo de 60 caracteres em 1280 e em 390, ampliado. Se o texto encostar na curva, um raio que já exista nos tokens resolve, só na etiqueta que quebra: a de uma linha não muda.
>
> # O que espero na 4.2
>
> - As três confirmações do evento, a de publicar um evento que já passou, com link, e a do passo que não vale, em 390 e 1280.
> - As folhas em `pt-BR`, já pensando no Gabriel.
> - O tempo medido de cada parte, com o que sobra para a `edital-como-arquivo`.
>
> Siga com a 4.1.

## qa-acessibilidade, 4.1 (31/12/2026)

**Veredito:** pronta, com um valor fora do D10 parado à espera do gestor (Q7). Nenhum defeito novo em `src/`.

| Comando | Código | Contadores | Base |
| --- | --- | --- | --- |
| `npm run verificar` | 0 | | |
| `npm test` | 0 | 6.370 em 155 | igual |
| painel, juntos, na árvore | **1** | 332 passaram, 2 falharam (só a Q7); os 4 da segunda etapa não rodaram | 312 + 4 |
| painel, juntos, em cópia fora do projeto com a Q7 (a) aplicada | 0 | 334 + 4 | 312 + 4 |
| painel, em série | 0 | 46 | 36 |
| e2e | 0 | 985 e 28 pulados | 984 e 28 |

**Tempo.** Medido na máquina: juntos 7 min 00 s na cópia, em série 4 min 55 s (limite 8,5). CI só estimado: juntos 6,6 a 6,8 min; em série 5,2 a 5,6, ou até 7,4 com o custo por caso do D11
(limite 8). Sobra para a `edital-como-arquivo`: juntos 1,5 min na máquina e perto de 1,2 no CI; em série 3,6 e de 0,6 a 2,8.

**Provado:** o caminho inteiro em 8 execuções (Chromium e WebKit, com e sem JavaScript, painel e prévia), com a troca de data nos dois sentidos; 2 eventos arquivados ainda marcados como publicados,
restaurados, 0 no site; os "últimos" da inicial, com a trava que recusa outro banco e a data do evento fixo devolvida; duas pessoas, versão antiga, fora da partida, banco fora, sem internet, contas fora e
pedidos diretos às quatro ações. No e2e, 21 páginas em 7 larguras: 0 alvos abaixo de 44 px, 0 violações do axe, 0 rolagem.

**RP-12:** vistos vermelhos: sem expiração (três formas), restaurar que mantém o publicado, sem `Origin`, site vazio (só a testemunha o pega), sem a trava, sem devolver a data, sem versão, sem partida, sem
guarda, aviso vindo do pedido, ordem dos botões, aviso de conta fora, observação ausente, e os 19 casos do destino, do limite, do aviso e do 404.
**Não vistos em vermelho:** os 4 do WebKit; a parte "malformado"; "tela errada" na prévia; "Sair" na confirmação; o aviso que não existe em nenhuma seção; contas fora sem JavaScript; as quatro ações na
renovação que falha; a contagem de 16 no painel desligado.

**Valores mudados:** ações conhecidas 12 para 16; ações que gravam 8 para 12; a linha gravada sem `imagem_url`; o aviso inventado; o teclado e `/publicar` (Q4); "Sair" 3 para 4 telas; contas fora 3 e 2 para
5 e 4 envios; o banco falso do e2e com os três campos.

**Conferência de escopo:** só `tests/`. HEAD `de029fa`, índice vazio, 257 commits alcançáveis, remoto e conjunto `21128245` iguais aos de antes, ambiente 0, 0 contêineres.

## A Q7, literal (31/12/2026)

Q7. `/eventos/<id>/arquivar` sem conta também passa de 404 para a entrada. Pode mudar esse valor?

- (a) Mudar para "leva à entrada", ao lado do `/publicar` da Q4 · custo: mais um valor esperado mudado.
- (b) Deixar em 404 · custo: o teste contradiz o D4, em que a confirmação de arquivar é uma tela, e 2 casos ficam vermelhos.
- Recomendo (a), porque é o mesmo motivo da Q4, que só citou `/publicar`.

## A resposta da Q7, literal (gestor, 31/12/2026 09:58)

> Change: publicar-eventos · Etapa: Q7 decidida · Data: 2026-12-31 09:58
>
> (As decisões das 06:14, 07:20 e 08:42 continuam valendo. Cópia em `historico/`.)
>
> # Q7: (a)
>
> É o mesmo motivo da Q4. Mude o valor da linha 122 e ponha ao lado `/tirar-do-ar`, que falta: as três confirmações sem conta levam à entrada. `/publicar/abaixo` e um passo inventado continuam em 404.
>
> Se aparecer outro valor **por esse mesmo motivo**, uma das três telas novas que antes não existia, mude, escreva no D10 e me conte na entrega. Não precisa parar.
>
> # Os casos não vistos em vermelho
>
> O RP-12 pede que todo teste novo falhe antes. Obrigado por listar. Separo assim:
>
> - **Quero ver vermelhos antes da revisão do diff,** porque são de segurança: as quatro ações dos eventos na renovação que falha; o pedido malformado; o serviço de contas fora, sem JavaScript; e a contagem de 16 com o painel desligado. Um defeito plantado para cada um, em memória ou em cópia fora do projeto.
> - **Também, e são baratos:** o aviso que não existe em nenhuma seção, "Sair" na confirmação e a "tela errada" na prévia.
> - **Os quatro casos do WebKit:** basta um vermelho em um deles, com o mesmo defeito que já reprovou no Chromium. Os outros três ficam ditos como "não visto, mesmo código".
>
> # O tempo
>
> Dentro do limite. As duas colunas da tabela vão como estão para a proposta da `edital-como-arquivo`, que traz a saída no Portão 1, como você escreveu.
>
> Siga com a Q5 e a 4.2. Espero os prints antes da revisão do diff.

## dev-frontend, a Q5 (31/12/2026)

**Veredito:** pronta. Só a coluna "Local" da lista do painel estourava; nos outros lugares a rolagem já era 0.

- `TabelaDoPainel` ganhou a aparência `palavra-comprida` (`overflow-wrap: anywhere`), usada pelo "Local" só quando há 16 letras ou mais sem espaço. Se valesse na coluna toda, palavra comum também se
  partiria. A lista das notícias não a usa, e nenhum token mudou.
- **Rolagem, com a letra mais larga, sem espaço, no tamanho máximo:** lista em 1024, 2.221 px para 0; em 1280, 2.233 para 0; em 769, 2.476 para 0. Nas outras janelas, `/eventos`, inicial,
  confirmações, arquivado e edição: 0 antes e depois.
- **Imagens:** 639 iguais às de depois da 3.4, 0 pixels diferentes. **RP-12:** 6 casos novos, 3 vermelhos antes da correção.
- `npm run verificar` 0; `npm test` 0 (6.376 em 155); `npm run build` 0.
- **A etiqueta de 60 caracteres encosta na curva** na inicial, em 1280. Com 60 letras largas sem espaço, a primeira letra da primeira e da última linha sai da etiqueta. O gestor decide na 4.2.
- **Não medido:** o WebKit; as suítes do painel e de ponta a ponta depois da correção; a lista das notícias com palavra comprida.

**Conferência de escopo:** só `src/`. HEAD `de029fa`, índice vazio, 257 commits alcançáveis, remoto e conjunto `21128245` iguais aos de antes, ambiente 0, 0 contêineres.

## qa-acessibilidade: a Q7, os vermelhos e a 4.2 (31/12/2026)

**Veredito:** tudo verde. Um defeito visual para o gestor decidir (a etiqueta do tipo) e um caso não visto em vermelho.

| Comando             | Código | Contadores            | Tempo       |
| ------------------- | ------ | --------------------- | ----------- |
| `npm run verificar` | 0      |                       | 1 min 42 s  |
| `npm test`          | 0      | 6.376 em 155 arquivos | 51 s        |
| painel, `juntos`    | 0      | 337 + 4               | 7 min 06 s  |
| painel, `em-serie`  | 0      | 46                    | 4 min 59 s  |
| e2e                 | 0      | 987, e 28 pulados     | 15 min 20 s |

**Tempo no CI, estimado e não medido:** `juntos`, 6,7 a 6,9 min; `em-serie`, 5,2 a 5,7, ou até 7,5 pelo pior custo do D11.

**Q7:** as três confirmações sem conta levam à entrada, também com código malformado; `/publicar/abaixo`, `/apagar` e `/restaurar` seguem em 404. Nenhum outro valor mudou por esse motivo. Duas contagens
mudaram porque a medida cresceu: dicas dos ícones, de 3 para 8; estados da lista, de 2 para 3.

**Vermelhos, com um defeito plantado em cópia fora do projeto:** a renovação que falha, nas quatro ações; o pedido malformado; contas fora, sem JavaScript; as 16 ações com o painel desligado; o aviso que
não existe; "Sair" na confirmação; a tela errada na prévia; o WebKit, com e sem JavaScript; e a rolagem. O "Sair" só ficou vermelho, com e sem JavaScript, no terceiro defeito: no segundo, o botão levava à
entrada, que apaga a sessão sozinha, e o caso com JavaScript passou.
**Não visto em vermelho:** o caso novo do e2e no WebKit, porque o do Chromium falhou antes e ele não rodou.

**Medidas nas nove janelas:** axe, rolagem e alvos com 0 falhas, menor alvo 44 px, no Chromium e no WebKit. Texto sem espaço no tamanho máximo: rolagem 0 nos dois. Intervalo de horas: 0 partidos.
Contraste: etiqueta, 9,73:1; observação, 6,15:1. Imagens: as 639 iguais às de depois da Q5; lista das notícias e outras páginas públicas com 0 pixels diferentes da base. Um primeiro giro foi descartado, porque
outro navegador rodava ao mesmo tempo; repetido sozinho, deu 0.

**Defeito visual:** a etiqueta do tipo que quebra em três linhas ou mais. Na inicial, em 1280, com palavras comuns, o texto passa 1,4 px da curva; com letras largas, 8,4 px, e letras somem no fundo. Em 390,
só com letras largas, 1,4 px. Com `--radius-md` só na que quebra, nada passa da curva.

**Não medido:** o foco no tamanho máximo do site; no WebKit, o Tab até os links, e as confirmações de tirar do ar e de arquivar um publicado nas nove janelas; o tempo real no CI.

**Recusa da barreira:** o agente tentou exportar a base com um comando do Git fora da lista; foi recusado, e ele não o refez por outro caminho.

**Conferência de escopo:** só `tests/` (os documentos e o `ambiente-decidido.txt` mudados no período são do líder técnico). HEAD `de029fa`, índice vazio, 257 commits alcançáveis, remoto e conjunto
`21128245` iguais aos de antes, ambiente 0, 0 contêineres.

## guardiao-visual, a 4.2 (31/12/2026)

**Veredito:** fiel ao protótipo, com um defeito, a etiqueta do tipo que quebra em três linhas ou mais, e um ponto a decidir, a quebra do título na confirmação em 1280.

- **As três dúvidas têm decisão escrita.** "Ver registro" e "Ver material" são, no protótipo, exemplos do campo da observação, e lá também são texto (D1). A ordem da lista está na spec `painel-de-eventos` e na
  `REFERENCIA-VISUAL.md` §7. A largura da etiqueta em 390 foi pedida pelo Gabriel em 22/12/2026.
- **As outras diferenças** estão no D1, no D4, na Q1 ou na Q6, ou já existiam na base. Cada uma está escrita na folha.
- **Etiqueta:** com `--radius-md`, todo o texto fica dentro nos oito casos, e a de uma linha não muda.
- **Confirmação em 1280:** o cartão tem 880 px, e o do site, 1000. "Roda de conversa: cuidar de quem cuida" ocupa duas linhas na confirmação e uma no site.
- **Leves:** "do ar." sozinho na segunda linha, em 1280; o ícone longe do título de duas linhas, em 390, que já era assim.
- **Folhas:** textos a acertar em 02 e em 08 a 13. O `qa-acessibilidade` corrige, e acrescenta a folha 14, com "Revisar e publicar" e os avisos da lista.
- **Não conferido:** mouse, foco e dica dos ícones; outras larguras, WebKit e celular real; "Últimos eventos" da inicial.

**Folhas acertadas pelo `qa-acessibilidade`:** 12 refeitas e a 14 nova, 20 no total. Na 14, a data e a hora saem no formato americano, porque o navegador do teste as mostra assim; a folha avisa. Só a ponte mudou.
HEAD `de029fa`, índice vazio, 257 commits alcançáveis, remoto e conjunto iguais, ambiente 0, 0 contêineres. `npm test` 0 (6.376 em 155) e `npm run verificar` 0, repetidos com os documentos da 5.1.

## A Q8 e a Q9, literais (31/12/2026)

**Q8. O texto encosta na curva da etiqueta que quebra em três linhas ou mais. Uso o canto de 16 px?** (folhas `13`) Na inicial, em 1280, o tipo de 60 caracteres com palavras comuns passa 1,4 px da curva. Com letras largas sem espaço, passa 8,4 px, e letras somem no roxo.

- (a) Usar `--radius-md`, que já existe · custo: uma linha em `Etiqueta.module.css`, que é a peça de todas as etiquetas do site. A de uma linha fica igual, porque é mais baixa que duas vezes o canto; a de duas ou mais fica menos redonda, também fora dos eventos. Confiro nas 639 imagens.
- (b) Deixar como está · custo: um tipo comprido sai com letra cortada.
- Recomendo (a), porque na prova o texto coube nos oito casos.

**Q9. Na confirmação, em 1280, o cartão tem 880 px, e no site tem 1000. Um título comprido pode ocupar uma linha a mais. Fica assim?** (folha `02`; esta Q9 não é a da busca, da `painel-de-eventos`)

- (a) Fica · custo: a quebra de linha não é sempre a do site; conteúdo e composição são.
- (b) Tirar o quadro em volta para o cartão crescer · custo: chega no máximo a 950 px, ainda sem igualar, e a tela deixa de ser irmã da das notícias.
- Recomendo (a), porque o menu do painel não deixa espaço para os 1000.

## A resposta da Q8 e da Q9, literal (gestor, 31/12/2026 11:46)

> Change: publicar-eventos · Etapa: prints vistos, Q8 e Q9 decididas · Data: 2026-12-31 11:46
>
> (As decisões das 06:14, 07:20, 08:42 e 09:58 continuam valendo. Cópia em `historico/`.)
>
> # Os prints: podem seguir
>
> Vi 16 das 20 folhas: de `01` a `08`, a `10`, a `13` e a `14` inteiras, e a `09` e a `12` no computador. As telas estão boas, e as diferenças do protótipo estão escritas em palavras que o Gabriel entende. O aval das telas é dele, no fim do grupo.
>
> # As respostas
>
> - **Q8: (a).** `--radius-md` na etiqueta, sem mudar nenhum token. A condição é a que você já escreveu: nas 639 imagens, só pode mudar etiqueta que ocupa duas linhas ou mais. Liste quais mudaram e onde, porque a peça é de todo o site. Se alguma de uma linha mudar, pare e me conte.
> - **Q9: (a).** Fica. A nota embaixo da folha `02` diz isso bem.
>
> # Nas folhas que vão ao Gabriel
>
> 1. **A `13` é refeita depois da Q8,** só com o resultado, sem a coluna de prova. Se não couber na sessão, ela fica fora do que ele recebe.
> 2. **A `14`:** não corte os campos. A nota sobre o formato americano basta.
> 3. Refaça só as folhas que a Q8 mudar.
>
> # Antes da revisão do diff
>
> Aplique a Q8, meça o que ela toca e complete a linha da etiqueta nos documentos. Aí chame o `revisor` e o `guardiao-appsec`. O que ficou sem ser visto em vermelho ou sem medida, na sua seção 5, está aceito como limite declarado: vai com essas palavras para o `relatorio.md` e para a entrega do Portão 2 local.
>
> Pode seguir até a entrega do Portão 2 local sem esperar por mim, a não ser por BLOQUEADO que mude o que foi aprovado, terceira rodada, ou valor esperado fora do D10.

## dev-frontend e qa-acessibilidade, a Q8 (31/12/2026)

**Veredito:** pronta. Nenhuma etiqueta de uma linha mudou, e o texto não passa da curva em nenhuma.

- **O que mudou em `src/`:** `border-radius: var(--radius-md)` em `Etiqueta.module.css`; e só comentários em `Etiqueta.tsx`, em `tokens.css` e, pelo líder técnico, em `FaixaDaInicial.module.css`, cujo selo tem
  CSS próprio e segue com `--radius-pill`.
- **As 639 imagens:** 0 diferentes das de depois da 4.2, porque nenhuma tem etiqueta que quebre. Fora delas, medidas nas nove janelas: situação, categorias das notícias, "Inscrição prévia", tipos curtos e as curtas
  da vitrine ocupam 1 linha, com 23 px (a de contorno, 25). **Só quebram** o texto longo da vitrine interna (2 linhas em 320, 360 e 390) e o tipo de 60 caracteres (até 4 linhas em `/eventos`, até 5 na inicial).
- **Teste novo**, dentro do caso do texto no tamanho máximo: 72 etiquetas por navegador. Vermelho com `--radius-pill`, no Chromium e no WebKit, 15 falhas em cada; verde com `--radius-md`. Somou 0,4 s no Chromium e
  até 3,7 no WebKit. Com isso, **o caso do e2e no WebKit foi visto em vermelho.**
- `npm run verificar` 0; `npm test` 0 (6.376 em 155); `npm run build` 0; e2e, projeto `eventos-estados`, 0 (40). A suíte do painel e o resto do e2e ficam para a 6.1.
- **Folha `13`** refeita só com o resultado; nenhuma outra mudou.

**Conferência de escopo:** `src/` e `tests/`. HEAD `de029fa`, índice vazio, 257 commits alcançáveis, remoto e conjunto `21128245` iguais aos de antes, ambiente 0, 0 contêineres.

## Limites declarados da 4.2, aceitos pelo gestor (31/12/2026 11:46)

- Na folha `14`, os campos de data e hora saem no formato americano, porque o navegador do teste os mostra assim.
- No WebKit: o Tab até os links, e as confirmações de tirar do ar e de arquivar um publicado nas nove janelas, não foram medidos.
- O tempo real no CI, e celular de verdade, não foram medidos.

## Líder técnico, a 5.1 (31/12/2026)

`SEGURANCA.md` (3.33), `DADOS-PESSOAIS.md` §1.7, `REFERENCIA-VISUAL.md` §7, `README.md` e `PLANO-DE-DESENVOLVIMENTO.md` escritos. Os seis limites do design estão na §3. `npm run formatar:check` 0; `npm test` 0
(6.376 em 155); a busca das frases antigas sai com 1, vazia.

## revisor, primeira passagem (31/12/2026)

**Veredito:** APROVADO COM RESSALVAS. Nenhum achado bloqueante, alto ou médio; seis baixos. Leu o diff inteiro (7.366 linhas) e os 44 arquivos novos.

| # | Achado | Correção, pelo líder técnico |
| --- | --- | --- |
| 1 | `telas-dos-eventos.painel.ts:33`: o título do caso diz "pode demorar", e a tela já não diz | "vai para lá" |
| 2 | `Etiqueta.module.css` e `Etiqueta.tsx`: o comentário diz duas linhas ou mais; a Q8 diz três | "três" |
| 3 | `pedidos-diretos.ts`: ação fora da tabela passava por rascunho, em silêncio | só as quatro da entrada passam, pelo nome; o resto lança erro |
| 4 | D10 sem as contagens que cresceram, e sem o caso da edição como imagem, que usa menos contas | os dois escritos no D10 |
| 5 | O começo deste relatório ainda tinha o modelo por preencher | trocado pela lista de onde está cada relato |
| 6 | `PADROES-DE-CODIGO.md` sem as peças comuns novas | acrescentadas. O arquivo não estava na 5.1: vai dito na entrega |

**Não conferiu, por ser só leitura:** a execução, os tempos, as imagens, o banco, o estado do repositório, e se os vermelhos aconteceram. Não leu o `EQUIPE-DE-AGENTES.md`, a §5 do `SEGURANCA.md`, as specs vigentes
inteiras nem `acoes-e-rotas-com-guarda.test.mjs`.

Pela regra, o `revisor` roda de novo, e o `guardiao-appsec` audita já o corrigido.

## revisor, segunda passagem, em contexto limpo (31/12/2026)

**Veredito:** APROVADO COM RESSALVAS. Nenhum achado bloqueante, grave ou médio; seis leves. Leu o diff inteiro (7.397 linhas), os arquivos novos e as 8 specs, e não achou requisito sem código nem nada além do aprovado.

1. `caminho-da-publicacao-dos-eventos.ts:241`, `:284` e `:300`: depois de cada passo pela tela, o segundo evento recebe a mesma ação, com JavaScript, e só então o site é visitado. Se só o envio sem JavaScript
   deixasse de atualizar o site, essa visita continuaria verde. A função é a mesma, e os testes de unidade e o caso dos "últimos" a cobrem com uma ação por leitura.
2. `src/features/eventos/conteudo.ts:58`: o comentário diz que "Inscrição prévia" fica no lugar da observação; hoje cada uma tem a própria linha.
3. `QuadroDaConfirmacao.module.css:20`: o comentário fala da largura toda da página; o cartão tem 880 px, contra 1000 (Q9).
4. D10, a linha "as outras" para "os outros": a frase já estava certa no `de029fa`, conferido pelo líder técnico. A troca não é desta change.
5. `apoio-das-noticias.ts:13-14`: dois `import type` do mesmo módulo.
6. `dois-enderecos.painel.ts`: uma linha em branco a mais.

**Não conferiu:** a execução, os contadores, a `0025` no banco, as medidas de tela, o tempo no CI, os vermelhos, e a coluna em produção.

## guardiao-appsec, checklist inteiro (31/12/2026)

**Veredito: APROVADO COM RESSALVAS.** Bloqueante 0 · alta 0 · média 0 · baixa 2 · informativa 1. Leitura do diff inteiro e dos arquivos novos. AS-02, AS-03, AS-04, AS-05, AS-06 e AS-11: sem achado. AS-16: os três
abaixo. AS-01, AS-07, AS-08, AS-09, AS-10, AS-12 e AS-17: sem achado. AS-13 e AS-14 não se aplicam.

- **Achado 1 · AS-16 · baixa · confirmado** (herdado da `painel-de-eventos`). O nome buscado na lista de eventos fica no endereço, e pode ficar no histórico do navegador e nos registros da Vercel e do Supabase. O
  aceite de 30/12/2026 fala só das notícias, então este risco **não está aceito**. Critério: antes do PR do grupo, o aceite literal do Gabriel, com data e prazo, que nomeie os eventos; ou a busca não vai no endereço,
  com teste.
- **Achado 2 · AS-16 · baixa · confirmado.** O nome de quem fala fica em "Anteriores" sem prazo, e a finalidade, a base legal e o prazo ainda são proposta. Critério: a decisão escrita do Gabriel na §2 do
  `DADOS-PESSOAIS.md` antes do PR do grupo e do primeiro evento com nome em produção; se houver prazo, o documento diz quem tira o nome e quando.
- **Achado 3 · AS-16 com AS-02 · informativa · confirmado.** `SEGURANCA.md:563` diz que, sem a confirmação do banco, a mudança leva "até a segunda visita". Se o banco gravar mais de 6 segundos depois, a versão antiga
  pode ficar 5 minutos ou mais. O limite completo está nas notícias e vale aqui por remissão. Critério: a linha dos eventos diz a condição ou aponta para lá.

**Pedidos de comando, todos da lista fechada, rodados pelo líder técnico:** P1, P2 e P3 (AS-01), as três buscas de formato de segredo neste relatório: saída vazia, código 1 nas três. P4 (AS-08), `npm audit --audit-level=high`:
"found 0 vulnerabilities", código 0.

**Riscos aceitos pelo Gabriel:** nenhum nesta change.
**Não verificado:** os cabeçalhos na prévia (AS-15), que só existe no fim do grupo; o resultado das suítes; a coluna `imagem_url` em produção.

## O destino das ressalvas (líder técnico, 31/12/2026)

Os achados 1 e 2 do guardião já estão no `PLANO-DE-DESENVOLVIMENTO.md`, com o Gabriel, antes do PR do grupo. Os seis do `revisor` e o achado 3 não mudam o que o portal faz. Corrigi-los agora pediria a terceira rodada do
`revisor`, que é do gestor. Ficam escritos aqui e vão para a primeira tarefa da `edital-como-arquivo`, na mesma branch e no mesmo PR, se o gestor não decidir outra coisa.

**Depois da correção 3 do `revisor`:** painel, parte `juntos`, código 0, 337 + 4, 7 min 19 s. RP-12, em cópia fora do projeto: sem a linha `restaurarNoticia` na tabela, a suíte para no carregamento com "a ação
"restaurarNoticia" grava, e a tabela não a conhece: acrescente-a".

## Líder técnico: a 6.1 (31/12/2026)

De um `npm ci` limpo, um comando de cada vez, no código que o `revisor` e o guardião leram:

| Comando | Código | Contadores | Na base |
| --- | --- | --- | --- |
| `npm audit` | 0 | 0 vulnerabilidades | 0 |
| `npm run verificar` | 0 | | |
| `npm test` | 0 | 6.376 em 155 arquivos | 5.993 em 149 |
| `npm run build` | 0 | | |
| `npx playwright test` | 0 | 987, e 28 pulados, em 15,6 min | 984 e 28 |
| `npm run test:painel:local`, inteira | 0 | 383 (337 e 46), em 9,9 min; 0 contas no fim | 348 (312 e 36) |
| `npm run test:banco:local` | 0 | 919 casos, 486 fatos | 888 e 487 |
| `npm run banco:rls`, antes da `0025` | 1 | só a leitura de `noticias.imagem_url` sobrava, como esperado | |
| `npm run banco:migrar -- --projeto teste` | 0 | só a `0025` na lista | |
| `npm run banco:rls`, depois | 0 | os 486 fatos iguais aos da lista nominal | 487 |
| `npm run test:desempenho`, com a R2 | 0 | 100 em desempenho e acessibilidade nas três páginas | |
| `npm run prints:site`, sem e com a R2 | 0 e 0 | 12 e 16 prints | |
| `openspec validate --all --strict` | 0 | 24 | |

- **A contagem da coluna no projeto de teste não foi lida à parte:** nenhum comando do projeto a lê sem passar a chave ao terminal. Quem contou foi a própria `0025`, com a tabela travada, e ela só segue com zero. Em
  produção, a leitura à parte continua no roteiro do Gabriel.
- `npm run banco:tipos:check` não se confere nesta máquina: ele lê a produção, que o acesso dos agentes não alcança. Fica para o CI, depois das migrações.
- A `0025` não se edita mais. Produção não foi tocada.
