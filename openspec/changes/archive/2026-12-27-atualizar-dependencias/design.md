# Design · atualizar-dependencias

## D1. A ordem e as medidas

| Momento | Pacotes | Navegador | Prints | Lighthouse |
| --- | --- | --- | --- | --- |
| Base | os do `49378ac` | o de hoje | P0, tirados duas vezes | 0.15.1; e 0.18.0, na cópia (D4) |
| Etapas 1 e 2 | críticos, site e testes | o de hoje | P1, contra P0: 0 pixels | — |
| Etapa 3 | mais Playwright e axe | o novo | P2, contra P1: a diferença é do navegador | 0.15.1, contra a base |
| Etapa 4 | mais `@lhci/cli` | o novo | — | 0.18.0, contra a base da cópia |

A base é o `49378ac` rodado nesta máquina: é o que o PR 45 aprovou. Os prints arquivados não servem, porque são montagens lado a lado.

Registro com versão mais nova na hora da troca não muda o alvo: valem as versões da proposta. Se uma delas tiver saído do registro, ou ganhado
aviso novo, a change para e reporta.

## D2. Como instalar

O npm 10.9.7 quebra ao subir o `vitest` ("Cannot read properties of null (reading 'edgesOut')"), no `npm install` e no `npm audit fix`. O que
funcionou no ensaio, a cada etapa:

1. versões exatas no `package.json`, sem `^`;
2. `npm install --legacy-peer-deps`, **só para gerar o lockfile**;
3. `npm install` normal, que não pode mudar nada;
4. `npm ci`, sem a opção, com código 0. É o que o CI roda.

Nada de `.npmrc`, que esconderia o conflito de todos daqui para a frente. O diff do lockfile se confere pelo endereço de origem (só
`registry.npmjs.org`), pelos scripts de instalação (nenhum novo) e pelos pacotes de Linux do CI (presentes).

## D3. Os prints

- **O que:** `npm run prints:site`, com a R2 desligada (6 páginas) e ligada (8), em 390 e 1280: 12 e 16 prints. A R2 ligada pede o build do e2e,
  que aponta para o banco falso. E a raiz com o site **não publicado**, nas duas larguras, que o comando não cobre e é o que o visitante vê
  hoje: 2 prints. São **30 por momento**.
- **Onde:** fora do repositório. O `prints:site` apaga a própria pasta no começo, então cada leva é copiada antes da seguinte. O comparador
  também fica fora.
- **Comparação:** pixel a pixel, com a contagem por print. A base tirada duas vezes dá 0 contra ela mesma; se não der, o ruído se resolve antes
  de seguir. O comparador é visto acusando uma diferença plantada (RP-12).
- **O painel** não entra na comparação: está desligado em produção, e a suíte dele o cobre.

## D4. O Lighthouse

A nota da versão 12 não se compara com a da 13. A base da 13 sai de uma **cópia do `49378ac` fora do repositório**, só com o `@lhci/cli` trocado:
assim, o site é o antigo e a régua é a nova. A cópia não leva o `.env`.

"Sem queda" é a mediana das 3 execuções de cada página, em desempenho, acessibilidade e SEO, igual ou maior que a da base. Se cair, mede-se de
novo uma vez, a base e o depois. Se a queda continuar, vai ao gestor com os números, mesmo acima do limiar. O limiar não muda.

O `@lhci/cli` 0.18.0 pede Node 22.19 ou mais; o OpenSpec, 22.20; e o `jsdom`, 22.22.2, que é o mínimo de fato. O `.nvmrc` diz 22, e a máquina tem o 22.22.2. O log do CI mostra a versão de lá, no PR do grupo.

## D5. A exceção da `skills` (Q2)

`"overrides": { "skills": "1.12.2" }`. Como o `package.json` não aceita comentário, o motivo e a condição de saída ficam no README, junto da
versão do OpenSpec, e no PLANO: **sai quando o openspec pedir a `skills` 1.12.2 ou mais nova**.

A instalação global não lê o `overrides` do projeto e fica com a `skills` 1.10.1. Os `/opsx:*` não a usam; `init` e a instalação de skills, sim.
O README passa a dizer isso.

## D6. O que está preso ao texto da versão de hoje

| Onde | Depende de | Quem acusa |
| --- | --- | --- |
| `src/lib/utils/hashes-da-404-do-next.ts` | Os 5 estilos da 404 do Next 16.4.6 | O teste de ponta a ponta |
| `tests/e2e/fora-do-interruptor.ts` | A frase de recusa de cada motor no Playwright 1.62.1 | O próprio teste |
| `scripts/arquivo-de-variaveis/funcoes.mjs` | A leitura do `.env` pelo Next 16.4.6 | `arquivo-de-variaveis.test.mjs` |
| `scripts/verificar-tipos-do-banco/` e `verificar-rls.mjs` | Mensagens e arquivo da ferramenta 2.115.0 | Só rodando a ferramenta (tarefa 2.3) |

Qualquer um que falhe é a regra C: para e vai ao gestor. Os que passarem ficam com o comentário como está, citando a versão em que a medida foi
feita: mexer neles poria `src/` e `scripts/` no diff. O relatório lista quais são.

O `scripts/validar-specs.mjs` desliga a telemetria e a checagem de versão por três variáveis. A tarefa 2.1 confere, no código da 2.4.2, que as
três continuam valendo.

## D7. Os tipos do banco

O `banco:tipos:check` lê a produção, que o token dos agentes não alcança. Aqui se comparam duas gerações do **projeto de teste**, só leitura: uma
com a ferramenta 2.115.0, antes da troca, e outra com a 2.122.1. O esquema é o mesmo, então qualquer diferença é da ferramenta. Se houver, o CI da
`main` ficaria vermelho depois do merge: vai ao gestor com o diff, e o arquivo versionado não muda.

## D8. Requisitos permanentes

| RP | Como |
| --- | --- |
| RP-01 | 24 diretas antes e depois |
| RP-04, RP-05, RP-07 | A suíte de ponta a ponta, sem teste novo |
| RP-06 | D4 |
| RP-08, RP-14 | D3: nenhuma diferença esperada; a que houver vai ao gestor |
| RP-11 | As suítes do banco, com a ferramenta nova |
| RP-12 | O comparador visto acusando. Nenhuma verificação permanente nova |
| RP-13 | Prints, relatórios e cópias fora do repositório; as skills geradas, pela Q5 |
| RP-02, RP-03, RP-09, RP-10 | Nenhum estilo, token, cor nem segredo muda |

## Riscos

| Risco | O que se faz |
| --- | --- |
| O navegador novo desenhar o texto com outros pixels | P2 contra P1 isola a causa. Visível, vai ao gestor |
| As fontes, baixadas a cada build, mudarem entre a base e o depois | Aparece em P1. Refaz-se a base no mesmo dia antes de culpar um pacote |
| Teste com tempo esgotado, como no ensaio, com o lint ao lado | A suíte roda sozinha. Falha que some se registra com os dois resultados |
| A `supabase` nova baixar outras imagens do banco local | A tarefa 2.3 roda a suíte inteira nele |
| Precisar voltar atrás | Desfazer é voltar o `package.json` e o lockfile. Não há migração nem dado |
