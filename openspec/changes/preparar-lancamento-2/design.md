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

Nas duas faixas, só na regra `.link:focus-visible`:

- a caixa do link, o preenchimento e os 44 px do alvo **não mudam**;
- o contorno do próprio link deixa de aparecer, e um pseudo-elemento decorativo, sem texto, desenha o
  anel: altura de uma linha de texto (`--line-height-apresentacao`, 1,6 em), cerca de 4 px de folga de
  cada lado (`--focus-ring-width` mais `--focus-ring-offset`) e traço de 2 px **por dentro** desse
  limite, em `--color-bg`;
- só tokens que já existem: token novo contrariaria o critério da diferença do `tokens.css`;
- o traço precisa continuar visível no modo de cores forçadas do sistema: desenhar com borda ou
  contorno, e não com sombra.

Alternativas descartadas: `outline-offset` negativo, sozinho, encolhe também na horizontal e cortaria o
`@liacup.unb`; reduzir a caixa do link tira os 44 px, contra a decisão do Gabriel de 17/12/2026.

Contraste, pelos valores já registrados: 9,11:1 no topo de `/processo-seletivo` e 4,84:1 no cartão da
inicial. **Remedir no apply**, inclusive sobre os círculos decorativos (RP-09).

**Não medido:** a maquete só cobriu 390 e 1280 px. Se em outra largura o anel encostar na letra do lado,
o `dev-frontend` para e o caso volta como Qn.

### D2. O teste do anel

Três capturas da mesma faixa, na mesma posição de rolagem e sem animação:

1. sem foco; 2. sem foco e com o texto transparente; 3. com foco no link, alcançado por Tab.

Os pixels de letra são os que mudam entre 1 e 2; os do anel, os que mudam entre 1 e 3. **A interseção
tem de ser vazia.** O teste também exige os dois conjuntos não vazios, e imprime o tamanho deles (RP-12).
Sem a captura 2, a suavização das letras e a borda do círculo decorativo seriam confundidas com letra.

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

- No cartão do Christian, o par cargo e descrição se repete, com um espaço maior entre os dois pares.
- O nome `--font-size-nome-do-cargo` fica impreciso, mas token não se renomeia (RP-03).
- A grade não muda: 4 colunas acima de 1024 px e 2 até 1024 px (Q2 (a)). Alturas na maquete: em 390 px,
  248 px no do Christian e 150 px no da Eloah; em 1280 px, 167 px contra 89 a 110 px.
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
| Quem retira | a nova presidência pede, quem mantém o repositório troca | Q6 (a) |

- **O limite declarado:** o nome retirado do site continua no histórico público do Git.
- **As docentes:** uma linha diz que os nomes delas também estão no site, com a entrada pendente (Q9 (a)).
- **README:** um passo curto, "Trocar a diretoria", com os dois lugares que mudam juntos: o §4.3 do
  documento de conteúdo, que pede decisão escrita do Gabriel, e o `conteudo.ts`. Se mudar o número de
  pessoas, muda também o teste de unidade que conta cinco.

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

Q1 a Q10 da proposta. As tarefas e as specs seguem as recomendações.
