# Relatório — limpeza-do-ci-e-processo-2

Copiado de `openspec/changes/MODELO-relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/limpeza-do-ci-e-processo-2/proposal.md`, `design.md`, `tasks.md`,
  `specs/equipe-de-agentes/spec.md`, `specs/fundacao-e-ci/spec.md`, `specs/publicacao-do-site/spec.md`
  e este `relatorio.md` · 7 requisitos modificados (2, 4 e 1), com 9 cenários novos · **15 tarefas**,
  no limite, com o item 5 dentro.
- **Questões em aberto** (opções e custo na proposta):
  - Q1, quando o Achado 2 sai da §6: recomendo (a), aqui, com a recusa do GitHub registrada na change
    seguinte;
  - Q2, `.agents/`: recomendo (a), fica na `lancamento-r1`, como o Gabriel decidiu em 23/11/2026;
  - Q3, a versão das ações: recomendo (a), a mais nova, com as notas lidas antes;
  - Q4, medir a opção do `gh` antes da cópia: recomendo (a), uma linha no bloco 1;
  - Q5, o motivo do aceite do A1, que não está escrito: recomendo (b), pedir uma frase ao Gabriel;
  - Q6, o H3 do checklist também cita o `plan.md`: recomendo (a), corrigir aqui.
- **Inventário:** 52 linhas, e a E-1 é uma delas (não são 53). Por destino: 6 corrigidas na change
  anterior, 18 aqui, 24 fechadas, 3 na `lancamento-r1`, 1 à espera da Q2.
- **Estado diferente do registrado:** só números de linha do `SEGURANCA.md` (A-F-R3f, PP-3 e PP-4).
- **Incompleto:** não rodei `openspec validate` nem comando nenhum (sem terminal). Não conferi no disco
  as linhas já fechadas cujo motivo é histórico ou de artefato arquivado; para elas vale o registro
  anterior. As notas de versão de upload-artifact e download-artifact não foram lidas. Não está medido
  que o `gh` instalado tem a opção do merge, nem se o log do CI mostra o host do WebKit. As medições de
  17/12/2026 são do líder técnico, e não minhas.

## dev-frontend

- **Arquivos:** <a preencher>

## dev-dados

Não entra: sem banco.

## guardiao-visual

Não entra: nenhuma tela muda.

## qa-acessibilidade

- **Cobertura:** <a preencher>

## revisor

- **Veredito:** <a preencher>

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

- **Veredito:** <a preencher>

## Líder técnico — tabela única das ressalvas

**Rascunho do especificador, a confirmar linha a linha no apply (tarefa 1.1).** Origem e descrição de
cada linha: a tabela da `proposal.md` arquivada em
`openspec/changes/archive/2026-12-17-limpeza-do-ci-e-processo/`. "Corrigida antes" é na
`limpeza-do-ci-e-processo`; "corrigida aqui", nesta change, com a tarefa.

| n | Ressalva | Assunto | Destino | Motivo ou onde |
| --- | --- | --- | --- | --- |
| 1 | A-R1 | Gancho velho na `main` local | Fechada | A `main` local já tem a barreira nova |
| 2 | A-R2 | Link compartilhável fora da busca de segredo | Corrigida aqui | 2.1, 3.1 |
| 3 | A-R3/G-R1 | O sha256 do pacote | Fechada | Decidida na própria change, Q18 (a) |
| 4 | A-R4/G-R3, A-F-I1 | `heads/…` e `refs/heads/…` no gancho | Fechada | O conjunto `21128245` recusa envio à `main` por qualquer grafia; ressalva baixa, só fecha na barreira |
| 5 | A-R5 | Critério do A4 fora da 4.3 | Fechada | Está literal no relatório arquivado |
| 6 | A-R6 | Frase da Q15 e linhas longas | Corrigida aqui | A frase da Q15 saiu na change anterior; as linhas longas, 1.4 |
| 7 | A-R7 | Origem do piso dos cinco formatos | Corrigida aqui | 1.4 |
| 8 | A-R8 | `.env.example` e apóstrofo recusados | Fechada | Recusa a mais, falha fechada; há outra forma para os dois |
| 9 | A-G-R2, A-F-G2 | Branch sem o gancho falha aberto | Fechada | A §5 declara o limite e proíbe a troca; risco baixo |
| 10 | A-G-R4 | O título do PR fora da busca | Corrigida aqui | 1.4 |
| 11 | A-F-G3, A-F-G3b | Texto lido pelo `gh` é dado | Corrigida antes | `CLAUDE.md`, regra 9, e §5 |
| 12 | A-F-G4 | Atribuição de `GH_*` sozinha | Fechada | Medido em 17/12/2026: a variável não chega à chamada seguinte, no Bash nem no PowerShell |
| 13 | A-F-I3 | Merge não preso ao sha | Corrigida antes | Em texto; a trava entra aqui, 1.2 e grupo 4 |
| 14 | A-F-R6 | `-B` e `-C` pelas regras de negação | Fechada | O gancho recusa, e a conferência do ambiente para com ele desligado |
| 15 | A-F-R3a | Premissa da medição de maiúsculas | Corrigida antes | §5 |
| 16 | A-F-R3b | `README.md:440` | Corrigida aqui | 1.4 |
| 17 | A-F-R3c | O `sha256sum` mandado ao líder técnico | Fechada | Decidido pela Q18 (a) |
| 18 | A-F-R3d | Leituras não registradas | Fechada | Registradas depois, no mesmo relatório |
| 19 | A-F-R3e | `failure` do CI #27 a #29 | Fechada | Corrigidos pela `banco-acordado-e-tipos` |
| 20 | A-F-R3f | Datas da conferência das linhas na §5 | Corrigida aqui | 1.4 (hoje em 596-597) |
| 21 | A-F-R3g | Cabeçalho da 3.9 sem a Q17 | Fechada | Artefato arquivado |
| 22 | A-F-R3h | `ambiente-decidido.txt` sem a Q7 (a) | Fechada | A linha cita a Q6 (a), que decide o conteúdo |
| 23 | A-F-R3i | Recuo e largura na §3 e na §5 | Fechada | Cosmético |
| 24 | A-F-G3a | Escrita do lado do GitHub fora das leituras | Corrigida antes | `CLAUDE.md`, regra 10, e §5 |
| 25 | A-F-G3c | Base do PR não conferida | Corrigida antes | `CLAUDE.md`, regra 8, e §5 |
| 26 | A-F-G3d | "Só na raiz" depende do formato do `cwd` | Fechada | Comparação por igualdade: formato diferente recusa |
| 27 | A-Q23, P-G-I1 | O host da prévia | Corrigida antes | §5, host do deployment |
| 28 | P-rev1 | Cinco hashes da 404 | Fechada | Aprovado no Portão 2 |
| 29 | P-rev2 | "Aprovado" antes do Portão 2 | Fechada | O Portão 2 aprovou; a linha é verdadeira |
| 30 | P-rev3 | Arquivo de teste com 297 linhas | Fechada | O limite de 150 é de componente |
| 31 | P-rev4 | Comentário fixa "as 3 recusas" | `lancamento-r1` | Qa (a): está em `src/` (`politica-de-conteudo.ts:111`) |
| 32 | P-rev5 | Detector aceita toda linha com "script" | Corrigida aqui | 3.2 |
| 33 | P-E1-A1 | Último `verificar` registrado deu 1 | Fechada | Rodado depois, código 0 |
| 34 | P-E1-A2 | O h1 só pela cor | Fechada | Nomeado no Portão 2, prints vistos pelo Gabriel |
| 35 | P-E1-A3 | `Icone.test.tsx` compara o que já difere | `lancamento-r1` | Qa (a): está em `src/` |
| 36 | P-E1-A4 | Arte da 404 solta em `src/app/` | `lancamento-r1` | Qa (a): está em `src/` |
| 37 | C-R1-3 | Chave no nome troca o lugar do achado | Corrigida aqui | 2.1, 3.1 |
| 38 | C-R1-4 | `uses:` em mapa de várias linhas | Corrigida aqui | 2.2, 3.1 |
| 39 | C-R1-7 | `.lighthouseci/` fora do anexo | Corrigida aqui | 2.2; não visto em execução vermelha |
| 40 | C-R1-11 | Validação sem conferir falha nem versão | Corrigida aqui | 2.2, 3.1 |
| 41 | C-R1-12 | Porta 3002 dos prints | Corrigida aqui | 2.2, 3.1 |
| 42 | C-R3-1, PP-6 | Comentário do `ci.yml:17` como fato | Fechada | Verdadeiro desde o passo 5, confirmado pelo Gabriel |
| 43 | C-E-A2 | `.agents/` fora do AS-17 | À espera da Q2 | O Codex a lê; a linha 12 do PLANO já a põe na `lancamento-r1` |
| 44 | PP-1 | `PLANO:113`, "Implementado na branch" | Corrigida aqui | 1.4 |
| 45 | PP-2 | A linha do A1 em "Saíram da lista" | Fechada | Verdadeira desde o passo 5 |
| 46 | PP-3 | Frase das formas de sim ou não | Corrigida aqui | 1.4 (hoje em 628-630) |
| 47 | PP-4 | "Visto pelo Gabriel" na linha da Q12 (b) | Corrigida aqui | 1.4 (hoje em 954) |
| 48 | PP-5 | Cenário do UTF-16 sem o limite | Corrigida aqui | Spec delta `fundacao-e-ci` |
| 49 | PP-7 | Interruptor numa amostra de quatro rotas | Corrigida aqui | 3.2, spec delta `publicacao-do-site` |
| 50 | PP-8 | Regra geral dos prints | Fechada | Q2 (a) da change anterior: não coube sem inflar |
| 51 | S-1 | Purpose da spec `seo` | Fechada | Já cita a `preparar-lancamento` |
| 52 | E-1 | RP-01 e abertura dos padrões citam o `plan.md` | Corrigida aqui | 1.4 |

**Soma:** corrigida antes 6 (11, 13, 15, 24, 25, 27) · corrigida aqui 18 (2, 6, 7, 10, 16, 20, 32, 37 a
41, 44, 46 a 49, 52) · fechada 24 · `lancamento-r1` 3 (31, 35, 36) · à espera da Q2 1 (43) · total 52.

**Fora das 52**, da passagem final da change anterior:

| Item | Destino |
| --- | --- |
| A1 (a change e o motivo na §6) | Aqui, 1.3, com a Q5 |
| A2 (o escopo desta change e o merge) | Aqui, proposta, 1.3 e grupo 4 |
| A3 (a detecção depois de a produção mudar) | Aqui, 1.3 |
| A4 (o diagrama do `EQUIPE-DE-AGENTES.md`) | Aqui, 1.2 |
| Desvio C (contagens da linha do `.env`) | Aqui, 1.3, texto da §5 |
| Desvio D (a hora da Q9) | Só registro: não há texto vivo que o repita |
| Desvio E (D6 do `design.md` arquivado) | O arquivado não é editado; a spec e a regra 9 já estão certas; a §5, 1.3 |
| Item 7 (o host do WebKit no CI) | Aqui, 5.1 |

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos desta change no `design.md`, D9.

- **Arquivos fora do escopo, por agente:** <a preencher>

## Líder técnico — medições e leituras do Portão 1

Antes e depois da passagem do `especificador`, iguais: `HEAD` e `main` remota
`6e43374d69ea4c181316218274d93f1c091f96b9`; `rev-list --all` 163; índice vazio; branch da change sem
cópia no remoto; sem PR; conferência do ambiente com código 0 (21 comparados, 20 iguais, 1 aceito por
decisão). `git status` só com a pasta da change. O conjunto `21128245`, lido antes e depois:
`active 0 never deletion,non_fast_forward,pull_request,required_status_checks`.

As medições de 17/12/2026 citadas na proposta (`GH_*`, `.agents/`, versões das ações) são do líder
técnico, feitas antes da proposta. `GH_*`: variável de teste sem valor secreto, definida numa chamada
e vazia na seguinte, no Bash e no PowerShell. `.agents/`: `diff -rq .agents/skills .claude/skills` só
com `.openspec-target` a mais. Ações: `using:` lido no `action.yml` de cada sha.

Uma recusa da barreira nesta etapa, duas vezes, por comando de leitura que citava a configuração do
Claude Code; não contornada: a leitura foi feita pela ferramenta de leitura.
