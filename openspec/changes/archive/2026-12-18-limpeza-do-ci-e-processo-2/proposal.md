# Proposta · limpeza-do-ci-e-processo-2 (R1-15-2)

## Por quê

A `limpeza-do-ci-e-processo` inventariou 52 ressalvas e deixou 17 por corrigir, mais a parte final
de uma que ela começou. E o Gabriel aceitou um risco com prazo nesta change: hoje um commit que
chega à branch entre a leitura do PR e o merge entra na `main` sem o Portão 2, e só se descobre
quando a produção já mudou.

**Nada aqui muda o que o visitante vê.** Sem tela, sem conteúdo, sem banco, sem `SITE_PUBLICADO`.

## O que muda

1. **O registro** da entrega final da `limpeza-do-ci-e-processo` (17/12, 23:26), literal.
2. **O merge preso ao sha aprovado.** A única forma aceita passa a ser
   `gh pr merge --merge --delete-branch --match-head-commit <sha de 40 caracteres>`. O GitHub recusa
   se o topo do PR for outro; a barreira recusa a forma antiga. Pacote de `.claude/` com **um**
   arquivo mudado, no fim, copiado pelo Gabriel.
3. **As ressalvas finais da change anterior:** A1 a A4 do guardião e os desvios C, D e E do `revisor`.
4. **As ressalvas do inventário:** a busca de segredo passa a pegar o link compartilhável; a
   verificação das ações, a validação das specs e os prints deixam de dar verde falso em três casos; o
   e2e do interruptor segue a lista única (de 4 para 6 rotas); o detector do console fica mais
   estreito; o anexo de falha do CI passa a incluir o `.lighthouseci/`; e os textos velhos.
5. **O host do WebKit no CI**, lido no log (item 7 da change anterior).
6. **As quatro ações do CI no Node.js 24**, presas por sha, no `ci.yml` e no `banco-acordado.yml`.

**Dieta: 15 tarefas, no limite, com o item 6 dentro.** Se o Portão 1 ou o apply acrescentar uma
tarefa, o item 6 (tarefa 2.3) sai para a `lancamento-r1`.

## O inventário, por destino

A tabela única está no `relatorio.md`. **As 52 linhas já incluem a E-1:** são 52, e não 53.

| Destino | Linhas |
| --- | --- |
| Corrigida na change anterior | 6 |
| Corrigida aqui (17, mais o resto da A-R6) | 18 |
| Fechada com motivo (23, mais a PP-8, pela Q2 (a) anterior) | 24 |
| `lancamento-r1` (as três de `src/`, Qa (a)) | 3 |
| À espera da Q2 (`.agents/`) | 1 |

**O que mudou no disco desde o inventário** (`8450b52` para `6e43374`): só números de linha, no
`SEGURANCA.md` (A-F-R3f, de 580-581 para 596-597; PP-3, de 611-614 para 628-630; PP-4, de 908 para
954). A A-F-G4 (`GH_*`) fecha com motivo: medido em 17/12, a variável não chega à chamada seguinte, no
Bash nem no PowerShell. Nada dela entra no pacote.

## Critérios de aceite

1. A tabela única com as 52 linhas, nenhuma sem destino.
2. A barreira recusa o merge sem o sha e a forma antiga, cada recusa vista (RP-12); o sha256 do pacote
   conferido pelo gestor antes da cópia.
3. O merge desta change pela forma nova, com a recusa do sha errado registrada na entrega final.
4. CI do PR e da `main` sem o aviso do Node.js 20. Três dos quatro jobs só rodam no push à `main`:
   neles, isso só se vê depois do merge.
5. `npm run verificar`, `npm test`, `npx playwright test` e `openspec validate --all --strict` com
   código 0. `git diff --exit-code main -- src public` com código 0.

## Questões para o gestor (Portão 1)

**Q1. Quando o "Achado 2" sai da §6.** A prova de que o GitHub recusa o sha errado só existe no merge,
depois de o diff fechar.

- (a) Sai aqui, com a barreira e o texto auditados pelo guardião. A linha em "Saíram da lista" diz que
  a recusa do GitHub se registra na primeira tarefa da change que vier logo depois, e que o risco
  volta à tabela se ela não acontecer · custo: por uma change, a saída se apoia em parte numa prova que
  está só na ponte.
- (b) Fica na tabela até a change seguinte · custo: o prazo aceito é esta change; vencido, o achado
  volta a bloquear, e o critério do A2 pede nova decisão do Gabriel.
- Recomendo (a), pelo precedente do LB-02 na `completar-ci-do-novo-fluxo` (linha 6 do PLANO).

**Q2. A pasta `.agents/`.** A medição pedida na Qb achou uma ferramenta que a lê: o Codex, instalado e
em uso nesta máquina. Não há sinal de uso dele neste repositório, mas, aberto aqui, tem a pasta como
fonte de skills. As 6 skills são hoje iguais às de `.claude/skills`. E a linha 12 do PLANO já a pôs na
`lancamento-r1`, **por decisão do Gabriel** (Q7 (b) da `completar-ci-do-novo-fluxo`, 23/11/2026).

- (a) Fica na `lancamento-r1`, como o Gabriel decidiu, com a medição anotada na tabela · custo: até lá,
  uma skill alterada ali não é acusada pela conferência do ambiente.
- (b) Fechar com motivo aqui · custo: contraria a decisão do Gabriel (teria de ir a ele), e o motivo
  "nenhuma ferramenta a lê" não se sustenta.
- (c) A conferência do ambiente passa a compará-la aqui · custo: uma tarefa a mais (16), e o item 6
  sai.
- Recomendo (a), porque respeita a decisão que já existe.

**Q3. Qual versão das ações.** As duas opções são Node.js 24; os shas estão no `design.md`, D7.

- (a) A mais nova: checkout v7.0.1, setup-node v7.2.0, upload-artifact v7.0.2, download-artifact v8.0.2
  · custo: salto maior, e as notas de versão das duas últimas ainda não foram lidas.
- (b) A major anterior: v6.1.0, v6.5.0, v6.0.0 e v7.0.0 · custo: salto menor, mas a troca se repete
  antes, e as notas também não foram lidas.
- Recomendo (a), com as notas das quatro lidas antes da edição. Se uma delas mostrar quebra para o
  nosso uso, aquela ação fica na (b), e a entrega diz qual.

**Q4. Medir a opção do `gh` antes da cópia.** Você dispensou o `--help`. Mas, se o `gh` instalado não
tiver a opção e a cópia já estiver feita, a barreira recusa as duas formas e nenhum merge sai sem uma
segunda cópia. A §6 também pede "a opção medida antes".

- (a) Uma linha a mais no bloco do diff, que o Gabriel já roda antes da cópia:
  `gh pr merge --help | grep -c -F match-head-commit`. Se der 0, nada é copiado · custo: uma linha.
- (b) Só no merge, como no briefing · custo: se faltar a opção, outra cópia do Gabriel ou a
  atualização do `gh`, com o PR parado.
- Recomendo (a). O RP-12 no merge continua igual.

**Q5. O motivo do aceite do A1.** O Gabriel respondeu "sim aceito". **Não há motivo escrito por ele.**
O que existe é a recomendação do gestor (17/12, 22:15) e o prazo da pergunta.

- (a) A linha da §6 diz isso: a resposta literal, "motivo não escrito pelo Gabriel", e a recomendação
  atribuída ao gestor · custo: a §5 pede motivo no aceite, e o guardião pode manter a ressalva.
- (b) Pedir ao Gabriel uma frase com o motivo, na mesma mensagem da cópia · custo: uma frase dele.
- Recomendo (b); se ela não vier até o archive, vale a (a).

**Q6. O `docs/checklist-validacao.md` (H3) também cita o `plan.md`**, pelo mesmo caso da E-1, e não
está no briefing.

- (a) Corrigir aqui, na tarefa da E-1 · custo: uma linha.
- (b) Deixar · custo: o checklist contradiz o RP-01 corrigido.
- Recomendo (a).

## Conflitos encontrados

- **Qb contra a decisão do Gabriel** na linha 12 do PLANO (Q2).
- **"A opção medida antes" (§6) contra "o Gabriel não precisa rodar o `--help`"** (Q4).
- **O acordo de autonomia, seção 3,** escreve `gh pr merge --merge`. A forma nova é mais estreita e não
  o contraria, mas o texto do acordo é do gestor e fica a atualizar por ele.
- **O desvio D** (a hora da Q9 na ponte) não tem texto vivo a corrigir: fica só no relatório.

## Fora de escopo

- Tela, conteúdo, banco (R2) e `SITE_PUBLICADO`.
- As três ressalvas em `src/` (`lancamento-r1`) e a regra geral dos prints.
- A troca da conta do `gh`: aqui só se escreve que a `papeis-da-diretoria-no-banco` a faz.
- `.claude/settings*.json`, `barrar-git-de-escrita.mjs` e as ressalvas baixas que só fecham na
  barreira.
- Editar artefato arquivado, inclusive o D6 do `design.md` anterior, e ADR.

## Capacidades

### Modificadas

- `equipe-de-agentes` (2 requisitos): a incorporação só roda presa ao commit aprovado, e a hospedagem
  recusa se o topo for outro.
- `fundacao-e-ci` (4 requisitos): ação em mapa de várias linhas; o link compartilhável, a chave no nome
  e o limite do UTF-16 na busca; a falha e a versão na validação das specs; a porta ocupada nos prints.
- `publicacao-do-site` (1 requisito): as rotas do interruptor vêm da lista única.

## Impacto

- **Código:** `scripts/` (busca de segredo, ações presas, validação das specs, prints),
  `.github/workflows/` (os dois fluxos), `tests/barreiras/` e `tests/e2e/`. Nenhuma dependência nova.
- **Barreira:** `.claude/ganchos/decisao-do-git.mjs`, só pela cópia do Gabriel.
- **Documentos:** `CLAUDE.md`, `README.md`, `docs/SEGURANCA.md`, `docs/EQUIPE-DE-AGENTES.md`,
  `docs/PLANO-DE-DESENVOLVIMENTO.md`, `docs/PADROES-DE-CODIGO.md` e, pela Q6 (a),
  `docs/checklist-validacao.md`.
- **Do Gabriel:** dois blocos no terminal (o diff com o sha256, e a cópia), o aceite escrito da mudança
  no gancho e, pela Q5 (b), uma frase.
- **Guardião:** checklist inteiro. **RP-14:** não se aplica, nenhuma tela muda.
