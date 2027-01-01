# Proposta · encurtar-os-testes

13 tarefas, de um limite de 15. O texto supõe as opções recomendadas nas Qn.

**Lugar no grupo:** quarta de seis changes do quarto grupo, na branch `feat/r3-eventos-e-edital`, a partir do `0b920a7`. **Não fecha o grupo.**

## Por quê

O Gabriel, em 31/12/2026: "Vamos otimizar o que da pra otimizar, esse tempo de execução tá complicado".

O job mais longo do CI é o "Ponta a ponta, em serie". Perto de 175 segundos dele são espera parada, num caso só, por uma animação que não muda nada na tela. E quem confere
uma change na máquina não tem um jeito oficial de rodar só alguns arquivos do painel: o que se usa hoje sai com código 1, que se explica toda vez e pode esconder um
erro de verdade.

## Regras desta change

- **A.** Nenhum caso sai nem muda de nome, e nenhum limite sobe.
- **B.** Nenhuma verificação afrouxa, e a régua mede o mesmo.
- **C.** `.github/` e os comandos do CI não mudam.
- **D.** Nada muda para quem visita o site.

## O que foi medido

Tempos do CI: execução 52878126685, do PR 47, que levou 12m37. Os outros: na máquina, em 31/12/2026.

| Onde | Medido |
| --- | --- |
| CI, "Ponta a ponta, em serie" | 713 s, dos quais 591 do comando, com 54 casos |
| O caso de `/noticias` com foto, nas 9 janelas | cerca de 209 s no CI e 3,7 min na máquina |
| Dentro dele, 18 esperas pela animação | de 9,6 a 9,8 s cada, perto de 175 s |
| Os três casos dos textos do evento, que entraram depois do PR 47 | 105 s na máquina |
| CI, "Painel, em serie" | 366 s, dos quais 302 da suíte |
| Painel, parte em série, na máquina | 49 casos, perto de 252 s |

**A conta, que não é medida:** o comando em série iria de 591 a perto de 696 s com os casos novos, e fica perto de 520 com esta change. O job inteiro tem mais uns
120 s de preparação: perto de 640 s, e continua sendo, provavelmente, o mais longo. O número certo só sai no PR do grupo.

## O que muda

1. **A espera de 10 segundos sai.** A lista de notícias só liga a animação quando há notícia escondida, ou seja, com mais de 12. Com 12 ou menos, ela corria sem efeito nenhum.
2. **Um jeito oficial de rodar só alguns arquivos do painel:** `npm run test:painel:local -- --arquivo=a-edital.painel.ts`, uma ou mais vezes. Sai com 0 quando tudo passa,
   e a última linha diz que foi só uma parte, e quais arquivos.
3. **A parte em série do painel, medida por etapa.** Só muda o que a medida mostrar que é espera ou preparação (Q3).
4. **Dois casos do edital no motor do iPhone** deixam de falhar quando rodam depois dos outros do edital no mesmo site. O conserto é no apoio do teste.
5. **Três acertos de texto** no `SEGURANCA.md`, pedidos na última passagem do revisor e do guardião no edital.

## Critérios de aceite

1. A lista dos casos das duas suítes, pelo nome e por projeto, é igual antes e depois. Casos novos: zero.
2. Com 12 notícias, a animação não liga; com 13, liga. Os casos do "Mostrar mais" passam sem mudança.
3. O caso das 9 janelas perde as 18 esperas de perto de 10 s, com as mesmas medidas.
4. O comando com `--arquivo` sai com 0 quando tudo passa, com 1 quando algo falha e com 2 quando o pedido não vale. A saída nunca se confunde com a da suíte inteira.
5. O CI fica vermelho se alguém puser `--arquivo` nele.
6. Os dois casos do edital no motor do iPhone passam depois dos outros do edital, no mesmo site.
7. O tempo de cada arquivo mexido, antes e depois, na mesma máquina. Se o ganho for pouco, o relatório diz.
8. `git diff 0b920a7 --stat -- .github package.json package-lock.json` sai vazio.

## Questões para o Portão 1

**Q1. O banco falso por teste entra?** O endereço do banco é gravado no site na compilação: um banco por teste pede um site por teste. E o CI roda esse comando um caso de cada vez.

- (a) Não agora: sem mudar o CI, não ganha nada lá; fica escrito como opção para o Gabriel · custo: o job continua um caso de cada vez.
- (b) Entra, com um site por teste, e o gestor leva ao Gabriel a mudança do CI · custo: mais servidores e cópias do build, e uma verificação do CI mudada.
- Recomendo (a), porque o ganho depende de uma mudança que é do Gabriel. Ela difere do ponto 2 do briefing, que o punha dentro.

**Q2. Onde tirar a espera de 10 s?**

- (a) Na lista: a animação só liga quando há notícia escondida, ou seja, com mais de 12; a régua não muda · custo: uma linha de código do site, sem mudança na tela.
- (b) Na régua: ela deixa de esperar por essa animação · custo: a régua passa a ter uma exceção.
- Recomendo (a), porque conserta a causa e deixa a régua inteira.

**Q3. Na parte em série do painel, sem ganho garantido:**

- (a) Medir cada etapa primeiro, mudar só o que a medida mostrar que é espera ou preparação, e dizer o número; se a conta do CI continuar perto de 8 min, o gestor leva ao
  Gabriel uma terceira parte no CI · custo: pode render pouco.
- (b) Não mexer, e levar já ao Gabriel a terceira parte · custo: muda o CI.
- Recomendo (a), porque não mexe no CI e troca suposição por número. Nos quatro caminhos lidos, quase tudo o que passa pela tela é o que se prova: "dados direto no banco",
  do ponto 2 do briefing, tem pouco a dar ali.

## Fora de escopo

| O que fica fora | Por quê |
| --- | --- |
| Trocar por teste sem navegador os casos de serviço fora | Perde-se a falha vista na tela. Corta prova, e isso é do Gabriel |
| Uma entrada só para vários casos | Um caso passa a depender do outro. Corta prova, e isso é do Gabriel |
| Não refazer o banco entre as partes | Fora por decisão do gestor |
| Mudar o CI, e a instalação do navegador que parou 19 min | São do Gabriel; a segunda vai a ele como opção separada |
| `tempos-e-contagem`, com três casos de 10,4 s | Cada rodada tem piso de 1 s, e são 10. A amostra é a prova |
| O banco lento de 3 s, o sinal de espera e os 10 s do "Mostrar mais" | A espera é o que se prova |

**Próximos candidatos, sem data:** a parte `juntos` do painel; os quatro casos de eventos do `navegadores.painel.ts` (177 s); e a espera de 60 s do `portas-da-foto`.

## Segurança

- **O guardião confere o checklist inteiro.** Pela §5 do `SEGURANCA.md`, decide a lista de arquivos, e esta change toca `scripts/`, o próprio `SEGURANCA.md` e a spec `fundacao-e-ci`.
- **O comando novo mantém as recusas de produção:** `--arquivo` só existe no banco local, criado na hora, e o endereço que não é o da máquina é recusado antes de qualquer pedido.
- A medida por etapa grava só o nome da etapa e o tempo. Nada do que se digita, e nenhum rastro.

## Capacidades

- **Muda:** `fundacao-e-ci`, com um requisito novo, o de rodar só alguns arquivos do painel.
- **Não mudam:** `pagina-noticias`, porque o que a pessoa vê é igual e "A lista aparece de 12 em 12" continua valendo; e `equipe-de-agentes`, cuja regra dos testes por change já existe.

## Impacto

- **Site:** uma condição na lista de notícias.
- **Testes e comando:** o comando da suíte do painel, o apoio dos testes dela e a última conferência.
- **Banco, dependências e CI:** nenhuma mudança.
- **Documentos:** `SEGURANCA.md`, README, `EQUIPE-DE-AGENTES.md` §2 e PLANO.
