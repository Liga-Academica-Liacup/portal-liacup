# Proposta · atualizar-dependencias

15 tarefas: é o limite, sem folga. O texto supõe a opção recomendada em cada Qn.

**Aprovada no Portão 1 em 26/12/2026**, com a opção (a) na Q1, na Q2, na Q3 e na Q5. A Q4 o gestor levou ao Gabriel.

**Lugar no grupo:** é a primeira do segundo grupo, na branch `claude/project-thread-tpvf0x`, a partir do `49378ac`. **Não fecha o grupo e não
abre PR.** Termina no Portão 2 local.

## Por quê

O `npm audit` acusa 41 avisos: 3 críticos, 23 altos, 13 moderados e 2 baixos. Os críticos (`cross-spawn`, `@fission-ai/openspec` e `vite`) só
rodam no desenvolvimento. Em produção há 1, alto: o `source-map-js`. O Gabriel aceitou os 41 só até o fim desta change (LB-27).

## Regras desta change

- **A. Nada muda para o visitante.** O site continua em construção em produção, e o painel, desligado. Provado por comparação de prints.
- **B. Nenhuma escrita, conta ou dado pessoal em produção por agente.**
- **C. Atualizar não é consertar.** Se uma versão nova exigir mudar código de `src/`, teste, limiar ou verificação do CI, a change **para e vai
  ao gestor**. Os tipos do banco também: se a ferramenta nova os gerar diferentes, vai o diff, e o arquivo não muda.

## O que muda

Primeiro os críticos, depois os altos. As versões foram ensaiadas em 26/12/2026, numa cópia fora do repositório.

| Etapa | Pacote | De | Para |
| --- | --- | --- | --- |
| 1. Críticos | `vitest` | 4.1.11 | 4.1.12 |
| | `@vitejs/plugin-react` | 6.1.0 | 6.4.0 |
| | `@fission-ai/openspec`, com a exceção da Q2 | 2.1.0 | 2.4.2 |
| | `vite` e `cross-spawn`, só no lockfile | 8.2.2 e 7.0.6 | 8.4.6 e 7.1.2 |
| 2. Site e testes | `next` e `eslint-config-next` | 16.4.6 | 16.5.3 |
| | `react` e `react-dom` | 19.2.8 | 19.3.1 |
| | `@types/react`, `@types/react-dom` | 19.2.18, 19.2.4 | 19.3.4, 19.3.0 |
| | `@types/node` | 26.2.0 | 26.6.12 |
| | `@testing-library/react` | 16.3.2 | 16.3.3 |
| | `prettier` | 3.9.6 | 3.10.3 |
| | `supabase` (a ferramenta de linha de comando) | ^2.115.0 | 2.122.1, agora fixa |
| | `source-map-js` e `undici`, só no lockfile | 1.2.1 e 8.10.0 | 1.3.0 e 8.14.1 |
| 3. Navegador | `@playwright/test` | 1.62.1 | 1.66.1 |
| | `@axe-core/playwright` | 4.13.0 | 4.14.1 |
| 4. Desempenho | `@lhci/cli` (Q1) | 0.15.1 | 0.18.0 |

O `@supabase/ssr` 0.12.7 e o `supabase-js` 2.121.0 já são os últimos. **Nenhuma dependência direta entra nem sai:** são 24 (5 + 19).

| Avisos no ensaio | Total | Críticos | Altos | Em produção |
| --- | --- | --- | --- | --- |
| Hoje | 41 | 3 | 23 | 1 |
| Sem o `@lhci/cli` e sem a exceção | 21 | 0 | 16 | 0 |
| Mais o `@lhci/cli` 0.18.0 | 3 | 0 | 3 | 0 |
| Mais a exceção da `skills` | **0** | 0 | 0 | 0 |

**A ordem serve para saber a causa de uma diferença.** Os prints saem antes, depois das etapas 1 e 2 com o navegador de hoje, e depois da etapa
3. Diferença na primeira comparação é do site; na segunda, do navegador.

**Uma opção no `next.config.ts`** (Q8 (a), gestor, 27/12/2026, depois do Portão 1): `experimental: { agentUpgrade: false }`. Sem ela, o Next 16.5.3
grava um `AGENTS.md`, com instruções a agentes, a cada `next dev`. É a única linha de configuração do site que a change muda.

**Documentos:** a LB-27, o README, o PLANO, `node.exe` nos roteiros com a conferência do tamanho do sal, e o merge e as saídas de
produção no `relatorio.md` da `recuperar-a-senha`.

## Critérios de aceite

1. `npm audit` e `npm audit --omit=dev` com 0 avisos, e `npm ci`, sem opção nenhuma, com código 0.
2. Prints com **0 pixels diferentes** na primeira comparação: as páginas públicas com a R2 desligada e ligada, e a página em construção, em 390
   e 1280. Na segunda, toda diferença explicada. **Diferença visível, em qualquer uma, para a change** e vai ao gestor com antes e depois.
3. Lighthouse sem queda, comparado só dentro da mesma versão dele, e os limiares de hoje cumpridos.
4. A suíte inteira com código 0, e nenhum caso a menos que na base.
5. Os tipos do banco gerados pela ferramenta nova iguais aos gerados pela antiga.
6. O diff sem nenhum arquivo de `src/`, `tests/`, `scripts/` nem `lighthouserc.json`; no `ci.yml`, só um comentário.

## PEDE AO GABRIEL

Só a parte dele na Q4: que o aceite da LB-27 valha até o merge do grupo. Quem pergunta é o gestor.

## Questões para o Portão 1

**Q1 (gestor). O `@lhci/cli` 0.18.0.** O npm o trata como versão maior, e ele leva o Lighthouse de 12.6.1 a 13.9.0.

- (a) Subir, medindo a base com as duas versões · custo: a nota passa a ser do Lighthouse 13, que não se compara com as antigas.
- (b) Ficar na 0.15.1 · custo: 21 avisos continuam, 16 deles altos (contando os 3 da Q2), só de desenvolvimento, e a meta não se cumpre.
- Recomendo (a), porque é o que tira a maior parte dos altos, e a base dupla mantém a comparação honesta.

**Q2 (gestor). O `tar` do OpenSpec.** O openspec 2.4.2 prende a `skills` na 1.10.1, que pede um `tar` com aviso.

- (a) Uma exceção no `package.json` (`overrides`) que leva a `skills` à 1.12.2, a retirar quando o openspec a adotar · custo: uma exceção para
  lembrar, com o motivo escrito.
- (b) Voltar o openspec à 2.0.0, como o npm sugere · custo: versão maior para trás, não ensaiada.
- (c) Deixar os 3 altos · custo: precisa de aceite do Gabriel.
- Recomendo (a), porque zera sem risco aceito, e a parte trocada só é usada em comandos que o projeto não roda no dia a dia.

**Q3 (gestor). As versões maiores.** Nenhuma é necessária para zerar: ESLint 10, TypeScript 7, Vitest 5, jsdom 31, `jest-dom` 8 e supabase 3.

- (a) Nenhuma agora, e o ESLint 10 registrado no PLANO, para quando os dois plugins que usamos o aceitarem · custo: o ESLint 9.39.5 já aparece
  como sem suporte do autor.
- (b) Uma change só para elas · custo: mais uma change, e o ESLint 10 ficaria de fora dela, porque os plugins só aceitam até o 9.
- Recomendo (a), porque nenhuma fecha aviso hoje.

**Q4 (gestor, com parte do Gabriel). O fechamento do grupo e o aceite da LB-27.** O aceite vale até o fim desta change, mas a produção só muda no
merge do grupo.

- (a) Manter o grupo de três (`atualizar-dependencias`, `painel-em-subdominio`, `painel-de-noticias`), e o gestor pede ao Gabriel que o aceite
  valha até o merge do grupo · custo: o `source-map-js` antigo fica em produção mais alguns dias, sem cenário concreto conhecido.
- (b) Um PR só desta change · custo: um PR e um CI a mais, e o grupo recomeça.
- Recomendo (a), porque o aviso de produção não tem cenário conhecido. Se o Gabriel não estender, vale a (b).

O CNAME do subdomínio **não obriga a fechar antes**: o painel está desligado em produção, e o passo do Gabriel no DNS e no domínio da Vercel
pode vir junto do merge do grupo. A `painel-em-subdominio` confirma isso na proposta dela.

**Q5 (gestor). Os arquivos que o OpenSpec gera.** As seis skills `openspec-*` de `.claude/skills/` são geradas por ele, e o README só aceita
versioná-las porque gerar de novo não muda nada. Com a versão nova, isso não foi medido.

- (a) Gerar numa cópia fora do repositório e comparar. Iguais, registra-se; diferentes, o diff vai ao gestor, e nada em `.claude/` muda aqui ·
  custo: uma conferência a mais, que roda na cópia um comando de que o projeto não precisa no dia a dia.
- (b) Não comparar, e escrever no README que a prova vale só para a 2.1.0 · custo: uma exceção sem prova na versão em uso.
- Recomendo (a), porque é barata, e também exercita a exceção da Q2.

## Para o gestor saber

- **O ensaio não cobriu tudo.** Validação das specs (20 de 20), formatação, tipos e lint passaram. No Vitest, 4231 de 4238: 3 falhas eram da
  cópia, sem `.env.example` e sem `.git`, e as outras 4 passaram com os três arquivos delas rodados sozinhos. **Não medido:** build, ponta a
  ponta, prints, Lighthouse, painel, banco e tipos do banco. Também não: os avisos ao fim de cada etapa, nesta ordem.
- **Quatro pontos do código dependem do texto exato da versão de hoje** (design, D6). São os candidatos a disparar a regra C.
- **Os tipos do banco só são conferidos no CI da `main`**, depois do merge. Por isso a comparação do critério 5 é feita aqui.
- **A exceção da Q2 não alcança o OpenSpec global da máquina**, instalado fora do projeto e fora do `npm audit` daqui.
- **Os navegadores novos são baixados** do endereço de sempre, e a §7 do `SEGURANCA.md` ganha a versão nova.
- **A LB-16** (`vite` e `vitest` vulneráveis, aceita até a `lancamento-r1`) pode ficar resolvida aqui. O guardião diz.
- **A agenda da Vercel** só se vê no painel dela: fica para o PR do grupo, e quem a confere é o gestor. Vai para o PLANO.

## Fora de escopo

As versões maiores da Q3; qualquer mudança em código, teste ou limiar; os comentários de `LeituraDosEventos.tsx` e `AgendaDaInicial.tsx`, que
esta change não toca; o `dev-dados.md` e o resto de `.claude/`; o subdomínio e as telas do painel; e qualquer passo em produção.

## Capacidades

Nenhuma nova nem modificada (`skip_specs: true`): nenhum comportamento observável muda, e nenhum requisito fixa versão de pacote. Precedentes:
`atualizar-next` e `tipos-do-banco-graphql-public`.

## Impacto

- **Pacotes:** `package.json` e `package-lock.json`. No ensaio, 53 pacotes entram, 113 saem e 209 mudam de versão, todos do registro oficial do
  npm e sem script de instalação novo.
- **Configuração:** `next.config.ts` (Q8) e um comentário do `.gitignore`.
- **Documentos:** `SEGURANCA.md`, PLANO, README, um comentário do `ci.yml`, e o roteiro e o relatório arquivados da `recuperar-a-senha`.
- **Guardião:** checklist inteiro, porque o diff traz `package.json` (`SEGURANCA.md` §5, passo 1 da conferência proporcional).
