# Relatório — papeis-da-diretoria-no-banco

Cada agente escreve a própria seção. Número quando houver número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** em `openspec/changes/papeis-da-diretoria-no-banco/`: `proposal.md`, `design.md` (com a
  lista de 14 passos do Gabriel), `tasks.md`, `specs/camada-de-dados/spec.md` (3 requisitos novos, 13
  cenários) e `specs/equipe-de-agentes/spec.md` (1 novo e 1 modificado, 9 cenários) · 5 requisitos, 22
  cenários · 15 tarefas, no limite.
- **Questões em aberto:** Q1 a Q7, na proposta, todas com a recomendação (a). Q2 e Q3 são do Gabriel.
- **Contradições achadas:**
  - a spec `camada-de-dados` diz que conteúdo do site "SHALL ser arquivado em vez de removido", e as
    tabelas `ligantes` e `docentes` são tratadas como conteúdo no código. A proposta trata o nome de pessoa
    como dado pessoal, que a mesma spec manda remover em definitivo;
  - a §3 do `DADOS-PESSOAIS.md` chama a purga de única operação que remove de verdade (corrigida no D6);
  - o PLANO fala em "10 achados de banco", e a §6 do `SEGURANCA.md` tem 11.
- **Incompleto:** os 11 achados LB não são atendidos aqui (Q1). As páginas de documentação foram lidas
  por agente de leitura a pedido do líder técnico, duas delas em parte por resumo; o que depende disso está
  dito no `design.md`.

## Líder técnico — antes da proposta, 18/12/2026

**A homologação.** A `release/1.0.0` foi atualizada pelo Gabriel, no terminal dele, pela nota "Transição"
do `CLAUDE.md`: `a62e34557c94f15b5e9023f77420641e3d43a1b5`, com os pais
`132e5c5aef6a63796588ecf3e34a3c6875745f49` e `7f981f20f49eb0f4e4403313d5ba9d52442fa7db`. A diferença dela
para a `main` (`git diff --stat`) saiu vazia.

**O P23 dela**, nas seis rotas, medido duas vezes com o mesmo resultado: na sessão anterior (registro na
ponte, `historico/2026-12-18-2200-homologacao-atualizada-e-p23.md`) e nesta. `curl 8.7.1`. Linha do `.env`
contada antes do uso, com `grep -c`: nome 1, aspas duplas 0, aspas simples 0, `#` 0, vazio ou espaço depois
do `=` 0, espaço no fim 0, as duas últimas depois de tirar o `\r`. Nesta sessão, a busca do valor do segredo
em `a62e345` e na árvore: código 1 e saída vazia nas duas.

```
deployments?sha=a62e34557c94f15b5e9023f77420641e3d43a1b5  ->  8678737291 · Preview · vercel[bot] · o mesmo sha
deployments/8678737291/statuses  ->  success	https://portal-liacup-5co275eyy-liacup1.vercel.app	vercel[bot]	2026-12-19T00:56:29Z
```

`/`, `/sobre`, `/equipe`, `/projetos`, `/processo-seletivo` e `/contato`: `HTTP/1.1 200 OK`, sem `Location`,
com o `X-Matched-Path` da própria rota, `X-Robots-Tag: noindex` e os cinco cabeçalhos de segurança.

**O link compartilhável acompanha a branch.** O líder técnico pediu ao Gabriel que o abrisse numa janela
anônima e conferisse a Equipe nova. Resposta literal, em 18/12/2026, 22:02: "conferi, ta atualizado". O
link não está em arquivo nenhum.

**O resto do item 1 do briefing** (os quatro prints do foco, o P23 do topo `8f49ad3`, a entrega final da
`preparar-lancamento-2` e a primeira execução agendada do `Banco acordado`, de 19/12, 09:23 UTC) é a tarefa
1.1, depois do Portão 1.

## Líder técnico — conferência de escopo

- **Depois do `especificador`:** `git status` só com os cinco arquivos dele; índice vazio; HEAD
  `7f981f20f49eb0f4e4403313d5ba9d52442fa7db` e 175 linhas em `git rev-list --all`, iguais às de antes; a
  branch ainda não existia no remoto; `main` remota `7f981f2…` e conjunto `21128245`
  (`active · 0 · never · deletion,non_fast_forward,pull_request,required_status_checks`), iguais às de
  antes. Com a leitura que distingue campo ausente de lista vazia, a dispensa veio e é 0.
- **Arquivos fora do escopo, por agente:** nenhum.
- **Retoques do líder técnico nos artefatos:** a suíte `npm run test:banco` entrou na tarefa 3.3 e nos
  riscos do design; o passo 12 cita também o "Git Credential Manager".
