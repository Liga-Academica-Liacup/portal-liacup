# Tarefas — tipos-do-banco-graphql-public

- [x] 1.1 **Líder técnico:** gerar os tipos do projeto de teste e manter a linha `14.18`. Verifica-se:
      `git diff --numstat main -- src/lib/supabase/tipos.ts` responde `28 0`.
- [x] 1.2 **Líder técnico:** registrar no `relatorio.md` a falha literal, a medida da causa, a resposta do Gabriel e a
      hipótese. Verifica-se: as quatro estão lá.
- [x] 1.3 **Líder técnico:** `npm run verificar`, `npm test`, `openspec validate --all --strict` e
      `git diff --exit-code main -- src/app public`. Verifica-se: código 0 nos quatro.
- [x] 1.4 **`revisor` e `guardiao-appsec`:** uma passagem cada, sobre o diff inteiro, o guardião pelo checklist inteiro.
      Verifica-se: os vereditos no `relatorio.md`, sem BLOQUEADO.
