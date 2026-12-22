# Design · pagina-eventos

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto supõe a opção recomendada em cada Qn.

**Lido no repositório em 21/12/2026, na `main` `2664489`:**

- **A camada** (`src/features/eventos/dados.ts`): `listarProximosEventos` e `listarEventosAnteriores`, uma consulta cada,
  com a fronteira calculada a cada chamada, fora do cache, e o parâmetro `agora` para os testes. `EventoPublico` tem `id`,
  `titulo`, `descricao`, `dataEvento`, `local` e `inscricaoUrl` (só `https`). Não muda.
- **A tabela `eventos`** (0002): sem tipo, hora de fim nem observação (Q1).
- **O interruptor** (`src/proxy.ts`, `enderecoForaDoAr`): vale para toda entrada com `"release": "R2"`. `/eventos` fica
  coberto só por entrar na lista; o `proxy.ts` só muda no comentário.
- **O banco falso do e2e** só entende `/rest/v1/noticias` e filtros `eq.`; os eventos usam `gte` e `lt` em `data_evento`.
- **O retrato da R1** não tem `/eventos`, e o teste acusa rota sem retrato (D8).
- **O inventário da §5** diz `escrever-no-banco.test.mjs:217` e `:224`; no arquivo, o `spawnSync` está na `:224` e o `env:`
  na `:231`.

**Não medido, e fica dito:** o tempo do e2e com os testes novos; o sinal de troca com internet de celular real; leitor de
tela real.

## Decisões

### D1. A página

- A rota só compõe: o topo (sobretítulo e título, sem abertura) e a leitura da aba escolhida. Uma consulta por visita, até
  o teto da camada (50), sem paginação. Sem `<Suspense>` e sem `loading.tsx`, como `/noticias`.
- Largura máxima de 1000 px, cartões empilhados, um por linha, 16 px de vão, em toda largura.
- Medidas do protótipo por token; token novo só se não houver degrau que sirva, com a origem no comentário.

### D2. As abas

- Dois links num `nav`: "Próximos" (`/eventos`) e "Anteriores" (`/eventos?lista=anteriores`). Valor desconhecido:
  "Próximos", sem erro. O canônico é sempre `/eventos`.
- Aparência do controle segmentado do protótipo (em 390 px, ocupando a largura), com `aria-current="page"` e sublinhado na
  escolhida (ADR-0006).
- **Adaptações de acessibilidade:** alvo de 44 px (o protótipo tem cerca de 36) e a escolhida em `--color-accent-600`, não no
  lilás, que com o texto creme mede 3,48:1 (ADR-0003).

### D3. A data e a hora

Funções puras em `regras.ts`, sempre no fuso de Brasília, em qualquer fuso do servidor.

- **Quadro:** dia com dois dígitos e mês abreviado em maiúsculas ("22", "AGO"). Se o ano não for o corrente em Brasília, ele
  acompanha o mês ("JAN 2027"). Vale nas duas abas.
- **Hora:** "19h00". Às 00h00 em ponto, a linha da hora não aparece. Alternativa descartada: mostrar "00h00", que seria falso
  em quase todo caso. O custo: um evento que comece mesmo à meia-noite fica sem hora.
- **Leitor de tela:** recebe a data por extenso, com o ano ("22 de agosto de 2026"), num elemento de tempo, e não "22 AGO".
- Limite: uma data gravada sem fuso vira meia-noite universal, que é 21h da véspera em Brasília. Isso se evita na gravação,
  no painel da R3; o PLANO registra.

### D4. O cartão

- Três colunas no computador (96 px, livre, 200 px) e uma no celular, com o quadro da data em cima. Título de nível 2,
  descrição inteira, local e hora. Descrição ou local ausentes não deixam linha vazia.
- Em "Próximos", com link: o padrão do `CartaoDaNoticia`, com a mesma camada do link sobre o cartão, os mesmos tokens de
  destaque e a linha "Inscrição prévia" (Q5 (a)). Em "Anteriores", nunca há link (Q4 (a)).
- Uma feature não importa de outra: o que os dois cartões tiverem em comum sobe para `src/componentes/`, se a extração não
  mudar o cartão de notícia; senão, repete-se, e o `dev-frontend` diz por quê.

### D5. Os estados

`EstadoDaLista` nas variantes `vazio` (nenhum próximo), `sem-resultado` (nenhum anterior) e `indisponivel`, com os textos
da Q3 em `conteudo.ts`, marcados como provisórios. As abas ficam nos três. O "Tentar de novo" é um link comum para o mesmo
endereço, com a aba.

### D6. O sinal na troca

- Um componente pequeno do navegador, em `src/componentes/padroes/`, dentro de cada link de aba e de filtro. Ele lê a
  espera da navegação com `useLinkStatus`, do `next/link` já instalado, e põe `aria-busy="true"` e a marca visual na opção
  escolhida.
- A marca não depende só da cor, não muda o tamanho da opção e, com movimento reduzido, não se move.
- `aria-current` só muda quando a página nova chega: até lá, a lista na tela ainda é a antiga.
- Sem JavaScript nada muda: o navegador mostra a própria espera. Limite: nem todo leitor de tela anuncia `aria-busy`.

### D7. A segunda trava

As páginas `/noticias` e `/eventos` perguntam a `estaNaLista` se estão no ar, antes de qualquer leitura, e chamam
`notFound()` se não. O teste é de unidade, porque no e2e o interruptor responde primeiro: a página chamada com a R2
desligada dá "não encontrada", e a leitura não é chamada. Nenhum `process.env` novo.

### D8. Os testes

| O que                                                                            | Onde                         | Vermelho antes                    |
| -------------------------------------------------------------------------------- | ---------------------------- | --------------------------------- |
| data, hora, ano, aba do endereço, cartão, estados, segunda trava, sinal          | unidade                      | contra o código de hoje           |
| `/eventos` nas 7 larguras, o cartão nos estados de interação, a troca com sinal  | e2e, R2 ligada               | página ausente; sinal removido    |
| os três estados, o banco lento e a página sem JavaScript                         | e2e, em série                | texto ou modo trocado, na máquina |
| regra A com `/eventos`                                                           | e2e, R2 desligada            | marca "R2" removida, na máquina   |
| o evento do dia                                                                  | unidade e banco (já existem) e e2e | fronteira trocada, na máquina |

- **O banco falso** aprende `/rest/v1/eventos`, com `gte` e `lt`, contagem por tabela e datas relativas ao relógio: hoje às
  00h00 (sem hora na tela, em próximos), daqui a 30 dias com link, ontem às 22h00 (que já é hoje no horário universal, em
  anteriores) com link gravado, para provar a Q4, e 30 dias atrás.
- **Regra A:** o retrato não se regrava, porque a R1 não muda. `/eventos`, `/eventos/x` e `/eventos.rsc` se comparam ao vivo
  com o endereço inexistente.
- **Os três e2e mais fortes**, nas duas páginas: (1) banco lento: a consulta contada e a resposta em pelo menos o atraso do
  modo, com axe e alvos medidos; (2) "Tentar de novo": uma consulta a mais no banco depois do clique e o número exato de
  cartões; (3) sem JavaScript: status 200 e nenhum texto do banco em cada caso.
- Contadores: com a R2 ligada, 8 páginas; desligada, 6.

### D9. O `CarregandoNoticias`

Fica, com o comentário dizendo que a `inicio-com-agenda-e-noticias` o usa ou o remove. Remover agora e refazer na change
seguinte custaria mais do que uma change com código usado só em teste. O `EstadoDaLista` e o `Fantasma` ficam de qualquer
jeito (Q13 (a) da `pagina-noticias`). Não se cria um carregando de eventos.

### D10. O lugar no menu e no rodapé

Com a R2 ligada, "Eventos" vem logo depois de "Notícias", no menu e na coluna "Portal". Título da aba "Eventos · LIACUP".

### D11. Os documentos

- `SEGURANCA.md`: §3 R2, a segunda rota que lê o banco e a segunda trava; §5, as linhas de `regra-a-r1-identica.spec.ts`, que
  a D8 desloca, e, por tocar o inventário, as do `escrever-no-banco.test.mjs`; §7, "rodada 5" passa a "rodadas 5 e 6" na
  linha dos 16 PNG, mais as linhas dos prints desta change e o total.
- `tokens.css:585-587`: o comentário passa a dizer que o traço da vitrine foi de 12em para 8em. Nenhum valor muda.
- PLANO §7: o que entrou, os textos à espera da liga e, na R3, as três colunas (Q1) e a gravação da data com fuso (D3).
- README: a seção da `R2_PUBLICADA` passa a citar as duas páginas.

### D12. Quem entra

| Quem                         | Escreve                                                     |
| ---------------------------- | ----------------------------------------------------------- |
| `dev-dados`                  | `supabase/dados-de-exemplo.sql`                             |
| `dev-frontend`               | `src/` e o README                                           |
| `qa-acessibilidade`          | `tests/` e, se precisar, o `playwright.config.ts`           |
| `guardiao-visual`            | `openspec/changes/pagina-eventos/prints/`                   |
| Líder técnico                | documentos, `relatorio.md`, a ponte e o projeto de **teste** |
| `revisor`, `guardiao-appsec` | nada; o guardião com o checklist inteiro                    |

## Riscos e contrapartidas

- [O teste do evento do dia rodar na virada da meia-noite] → o banco falso calcula as datas a cada consulta; sobra o
  instante entre a conta do site e a dele. Se falhar aí, registra-se com a hora, e não se afrouxa o teste.
- [Extrair o que é comum aos dois cartões mudar o de notícia] → os e2e do cartão de notícia continuam sem mudança.
- [Os textos provisórios irem ao ar] → só com a R2 ligada em produção, que espera a liga.
- [O job `Verificacoes` ficar mais lento] → o tempo é medido na 4.3 e comparado com o da `main` (19m59s no merge anterior).

## Plano de implantação

Merge com a R2 desligada em produção e na homologação: para o visitante nada muda. Para voltar atrás, reverter o merge.
