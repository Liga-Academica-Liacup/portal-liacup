# ADR-0006 — Fonte visual, estados interativos e validação humana

- **Status:** Aprovado
- **Data:** 1º de setembro de 2026
- **Decisor:** Gabriel
- **Relacionado a:** ADR-0003 (tokens e acessibilidade) · ADR-0004 (controles e fidelidade)

## Contexto

As F01 e F03 passaram nas verificações automáticas, mas o resultado renderizado divergiu
materialmente do protótipo aprovado. Comparar propriedades CSS calculadas, contraste, geometria e
acessibilidade continua necessário, porém não valida por si só composição, hierarquia, identidade
visual ou acabamento.

## Decisão

As fontes de verdade têm papéis distintos:

| Fonte | Governa |
| --- | --- |
| Protótipo completo aprovado | composição, hierarquia, distribuição visual e identidade das áreas da página |
| `liacup.css` e ADR-0003 | paleta, tokens e primitivas do design system |
| `docs/conteudo-institucional.md` | fatos, textos, contatos e endereço institucionais |
| Decisão explícita do Gabriel | conflito entre versões do protótipo ou entre as fontes acima |

Todo controle interativo passa a exigir, quando aplicável, estados de repouso, hover, pressionado,
`focus-visible`, desabilitado e página atual. O retorno visual de hover, pressão e foco é imediato:
não depende de rede, de navegação concluída nem do término de animação. Animação nunca é necessária
para entender a mudança de estado e deve respeitar a redução de movimento.

Uma feature visual só fecha depois de comparação humana registrada com a referência aprovada, nas
larguras e estados aplicáveis. A automação mede estrutura, geometria, acessibilidade e propriedades;
a validação humana mede composição, hierarquia e acabamento. Uma não substitui a outra.

## Consequências

F01 e F03 ficam reabertas até nova implementação, validação visual e aprovação nominal do Gabriel.
F04 permanece bloqueada até esse fechamento. O RP-14 formaliza esse portão permanente.

Este ADR restringe a expressão “`liacup.css` é a fonte da verdade”, presente no ADR-0003, ao contexto
de paleta, tokens e primitivas. Também amplia o método do ADR-0004: a comparação tabular de CSS é
necessária, mas insuficiente. Não revoga nenhuma decisão já aprovada sobre acessibilidade, contraste,
alvo de toque, tipografia ou estado desabilitado.

## Emenda de 17 de dezembro de 2026 · quem aprova a comparação

Pelo acordo de autonomia do Gabriel (`C:\Projetos\liacup-ponte\acordo-de-autonomia.md`, 16/12/2026),
que vale sobre documento antigo no que diz quem aprova, e pela Q11 (a) da `preparar-lancamento`
(gestor, 16/12/2026), com a Q3 (a) do Portão 1 da `limpeza-do-ci-e-processo` (gestor, 17/12/2026):
a "aprovação nominal" da comparação humana é **do Gabriel** quando a página tem gabarito do
protótipo, tem texto da liga ou foi pedida por ele, registrada antes do fechamento; nas outras
páginas, **do gestor no Portão 2**. Melhoria de interface continua sendo decisão do Gabriel
(constitution, princípio 4). O corpo, o decisor e as consequências acima não mudam; o RP-14, o I6 do
checklist e o item 3 da definição de pronto do plano dizem o mesmo.
