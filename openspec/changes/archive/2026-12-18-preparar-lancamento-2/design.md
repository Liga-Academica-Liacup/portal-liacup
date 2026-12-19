# Design · preparar-lancamento-2

## Contexto

O motivo está na proposta. Medido em 18/12/2026 no site compilado da `main` (`20ac1b4`):

| Faixa | Caixa do link | Letra · linha | O anel hoje |
| --- | --- | --- | --- |
| Topo de `/processo-seletivo` | 99,92 × 44 px | 18 px · 28,8 px | cruza as linhas vizinhas em 390 px; rente à de baixo em 1280 px |
| Inicial | 88,83 × 44 px | 16 px · 25,6 px | cruza as linhas vizinhas em 390 e em 1280 px |

As maquetes foram feitas por injeção de estilo no navegador, sem mudar código.

## Objetivos e não objetivos

- **Objetivo:** anel legível sem perder o alvo; um cartão por pessoa sem mudar o arquivo de conteúdo;
  os nomes da diretoria com finalidade, base e prazo escritos.
- **Não objetivo:** mudar o botão da faixa da inicial, a cor do anel, o conteúdo da liga ou a
  apresentação dos docentes.

## Decisões

### D1. O anel

Nas duas faixas, na regra `.link:focus-visible`, mais o respiro do `.link` em repouso (Q15 (a), abaixo):

- a caixa do link, o preenchimento e os 44 px do alvo **não mudam**;
- o contorno do próprio link deixa de aparecer, e um pseudo-elemento decorativo, sem texto, desenha o
  anel: altura de uma linha de texto (`--line-height-apresentacao`, 1,6 em), cerca de 4 px de folga de
  cada lado (`--focus-ring-width` mais `--focus-ring-offset`) e traço de 2 px em `--color-bg`, **por
  fora** dessa altura em cima e embaixo, e por dentro da folga nos lados (Q11 (a));
- só tokens que já existem: token novo contrariaria o critério da diferença do `tokens.css`;
- o traço precisa continuar visível no modo de cores forçadas do sistema: desenhar com borda ou
  contorno, e não com sombra.

Alternativas descartadas: `outline-offset` negativo, sozinho, encolhe também na horizontal e cortaria o
`@liacup.unb`; reduzir a caixa do link tira os 44 px, contra a decisão do Gabriel de 17/12/2026.

Contraste, medido no apply (18/12/2026, tarefa 3.1), `--color-bg` `#f5ead8` contra: no topo de
`/processo-seletivo`, 9,05:1 na faixa `#4e3260` e 6,47:1 no círculo `#68457b`; na inicial, 4,84:1 no
cartão `#82558f` e 6,06:1 no círculo `#6f487f`. O CSS e a primeira versão deste
documento diziam 9,11:1 no topo, errado.

**Q11 (a), gestor, 18/12/2026:** a primeira versão punha o traço todo por dentro, e a base do
anel tocava o próprio `@liacup.unb` (de 1 a 3 pixels na inicial, nas sete larguras, e 1 no topo de
`/processo-seletivo`, em 360 px). Em cima e embaixo, o traço de 2 px passou para **fora** do limite: 0
pixels sobre letra nas 14 medidas. Dos lados, nada mudou.

**Q15 (a), gestor, 18/12/2026:** o CI, no Linux, mostrou o lado do anel encostado na palavra vizinha, na
inicial, em 390, 430 e 480 px: o anel avança 4 px, e o espaço entre as palavras tem cerca de 4 px. O
`.link` das duas faixas ganhou 1 px fixo de cada lado, em repouso e no foco
(`margin-inline: calc(var(--focus-ring-offset) / 2)`), para o foco não mover nada. O custo: em 390 px, o
aviso da inicial passa de 3 para 4 linhas, aprovado pelo Gabriel. Descartados: 2 px, que muda mais
quebras, e o anel com 3 px de cada lado, que toca o próprio link.

### D2. O teste do anel

Três capturas da mesma faixa, na mesma posição de rolagem e sem animação:

1. sem foco; 2. sem foco e com o texto transparente; 3. com foco no link, alcançado por Tab.

Os pixels de letra são os que mudam entre 1 e 2; os do anel, os que mudam entre 1 e 3. **A interseção
tem de ser vazia.** O teste também exige os dois conjuntos não vazios, e imprime o tamanho deles (RP-12).
Sem a captura 2, a suavização das letras e a borda do círculo decorativo seriam confundidas com letra.

**Mudado no apply (18/12/2026):** os pixels do anel saem de duas capturas **sem texto**, com e sem foco,
e não de 1 e 3. Na inicial, anel e letra têm a mesma cor, e o traço sobre a letra não contaria.

O contraste compara a cor do anel com a superfície e com o círculo, mínimo 3:1; o alvo, com 44 × 44 px.
Roda nas duas faixas e nas sete larguras. O teste do anel que já existe na inicial
(`tests/e2e/pagina-inicial.spec.ts`, 1216 em diante) lê o contorno do próprio elemento: para o link,
passa a ler o desenho novo; para o botão, fica como está.

### D3. A Equipe

- **O conteúdo não muda de forma.** O `conteudo.ts` continua com os seis cargos, na ordem do documento,
  cada um com quem o ocupa. Trocar a diretoria continua sendo trocar uma linha de texto.
- **Uma função pura no `regras.ts`** agrupa os cargos por ocupante, na ordem do primeiro cargo de cada
  pessoa (Q1 (a)). O componente desenha um cartão por grupo.
- **O cartão:**

| Linha | Elemento | Aparência |
| --- | --- | --- |
| Nome | título de nível 3 | fonte de título, 18 px (`--font-size-nome-do-cargo`), `--color-accent-800` |
| Cargo | parágrafo | fonte do texto, 13 px (`--font-size-cargo`), `--color-accent-700` |
| Descrição | parágrafo | fonte do texto, 13 px, `--color-neutral-700`, 5,53:1 (Q5 (a)) |

- **Quem ocupa dois cargos** (ajuste do Gabriel, 18/12/2026, 18:47): uma linha de cargo só, os nomes
  ligados por "e", do segundo em diante com a primeira letra minúscula; e uma descrição só, ligada por
  ". ". A junção é da função pura, e o `conteudo.ts` continua com os textos do documento. No cartão do
  Christian: "Vice-presidente e diretor(a) financeiro(a)" e "Substitui e supervisiona junto à presidência; também coordena o processo seletivo. Tesouraria, balanços semestrais e captação de recursos".
  A primeira versão repetia o par cargo e descrição.
- O nome `--font-size-nome-do-cargo` fica impreciso, mas token não se renomeia (RP-03).
- A grade não muda: 4 colunas acima de 1024 px e 2 até 1024 px (Q2 (a)). Alturas na maquete, antes do
  ajuste do cartão: em 390 px, 248 px no do Christian e 150 px no da Eloah; em 1280 px, 167 px contra 89
  a 110 px.
- A lista continua com o papel de lista explícito, por causa do Safari.

### D4. Os tokens

- `--font-size-nome-do-fundador` (linha 412) sai: exceção do Gabriel ao RP-03, de 17/12/2026. O título do
  grupo, na linha 409, ainda cita "nomes dos fundadores"; fica, porque o critério é só a linha removida.
- Q4 (b), com a frase do Gabriel: sai também o bloco da `respostas-da-liga` (o comentário de cabeçalho, o
  do token e a linha 508). Sem a frase, vale a (a), com o destino no relatório.

### D5. `docs/DADOS-PESSOAIS.md`

- **O que hoje ficaria falso:** a §1 ("Só duas coisas, e as duas vêm do formulário de contato") e a
  abertura, que diz descrever só o banco. As duas passam a separar o que o banco guarda do que o site
  publica.
- **A entrada nova**, com os campos da §2 do próprio documento:

| Campo | Conteúdo | Fonte |
| --- | --- | --- |
| Dado | nome completo e cargo das cinco pessoas da diretoria, na página Equipe | conteúdo, §4.3 |
| Finalidade | identificar quem responde pela liga | Q7 |
| Base legal | legítimo interesse, sem revisão jurídica | Q7 (a) |
| Autorização | a liga, pelo Christian, em 07/12/2026, com os primeiros nomes; os completos, do Estatuto, por decisão do Gabriel | Q8 (a) |
| Prazo | o mandato, de 1 ano (Estatuto, Art. 11º, § 4º); o mês do fim, "a confirmar pela liga (LIG-05 da solicitação de insumos)" | briefing |
| Quem retira | a pessoa que a liga indicar no LIG-05 pede, e até a resposta, a presidência; quem mantém o repositório troca | Q6 (a), ajustada |

- **O limite declarado:** o nome retirado do site continua no histórico público do Git.
- **As docentes:** uma linha diz que os nomes delas também estão no site, com a entrada pendente (Q9 (a)).
- **README:** um passo curto, "Trocar a diretoria", com os dois lugares que mudam juntos: o §4.3 do
  documento de conteúdo, que pede decisão escrita do Gabriel, e o `conteudo.ts`. Diz também quando mudam
  a spec e os testes, e que o nome está também no `supabase/seed.sql`.
- **O banco** (achado A1 do guardião, 18/12/2026): o `supabase/seed.sql` traz os nomes, para
  as tabelas `ligantes` e `docentes`, desde a F02. Não foi medido em qual projeto, teste ou produção, eles
  estão hoje. O documento diz isso; os dados não mudam nesta change, e a retirada é da
  `papeis-da-diretoria-no-banco` (Q13 (a), gestor, 18/12/2026).

### D6. Os outros documentos

- **`REFERENCIA-VISUAL.md` §7:** a linha "Sobre e Equipe, círculo da foto" passa a dizer o cartão por
  pessoa, com a decisão de 12/12/2026 no lugar da Q6 (a) e da Q10 (b); a da faixa da inicial troca o
  trecho do anel que cruza as letras (Q12 (c)) pelo desenho novo, nas duas faixas. **A frase "O anel de
  foco do botão e do link é `--color-bg`" fica igual:** um teste a lê.
- **PLANO:** a linha 14-2 sem a nota de privacidade e com a Equipe; a 12 deixa de dizer que a nota vem na
  14-2, e diz que ela depende do LIG-11.
- **`SEGURANCA.md`:** versão 3.13; na §6, a linha do Achado 2 cita a recusa registrada e deixa de dizer
  que o achado pode voltar por falta dela; na §7, as linhas dos prints e o total.

### D7. Os prints

O `guardiao-visual` grava em `openspec/changes/preparar-lancamento-2/prints/`; o líder técnico copia para
`C:\Projetos\liacup-ponte\preparar-lancamento-2-prints\`. Pela Q10 (a), só entram no commit depois da
aprovação do Gabriel, com a linha da §7 dizendo quem aprovou e quando. As maquetes do Portão 1 ficam só
na ponte.

### D8. Escopos

| Quem | Escreve |
| --- | --- |
| Líder técnico | os documentos, `relatorio.md`, `ambiente-decidido.txt` e a ponte |
| `dev-frontend` | `src/`, com o teste de unidade da Equipe |
| `qa-acessibilidade` | `tests/e2e/` |
| `guardiao-visual` | os prints da change |
| `revisor`, `guardiao-appsec` | nada |

## Riscos e contrapartidas

- **O anel muito perto da letra ao lado** → o teste por pixel nas sete larguras.
- **Comparação por pixel instável** → mesma rolagem, sem animação, três capturas na mesma carga.
- **Um nome novo mais longo quebra em três linhas** → aceito: o cartão cresce, sem rolagem horizontal.
- **A base legal escolhida estar errada** → o documento diz que não houve revisão jurídica.

## Plano de implantação

Testes vistos falhando, código, documentos, prints, conferência, parada da Q10 (a), archive, commit, PR,
CI, P23, Portão 2 e merge preso ao sha. Nada muda em produção: o site continua em construção. A volta é
reverter o merge por um PR.

## Questões em aberto

Nenhuma. A Q1 a Q10 foram decididas no Portão 1 e a Q11 a Q16 em 18/12/2026; estão literais no
`relatorio.md`.
