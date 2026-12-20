# ADR-0007 — O papel da diretoria mora em `app_metadata`

- **Status:** Aprovado
- **Data:** 20 de dezembro de 2026
- **Decisor:** o gestor, na Q3 (a) do Portão 1 da `papeis-da-diretoria-no-banco-2` (20/12/2026)
- **Relacionado a:** ADR-0001 (stack e hospedagem), "Modelo de dados — primeiro esboço" · migração
  `supabase/migrations/0014_papel_da_diretoria.sql`
- **Origem:** a Q9 (a) do Portão 2 da `papeis-da-diretoria-no-banco-2`, que pediu um ADR novo em vez
  de editar o ADR-0001. Escrito na `papeis-da-diretoria-no-banco-3`.

---

## 1. O problema

O esboço do ADR-0001 previa uma tabela `perfis`, com o usuário e o papel. O próprio ADR dizia que o
esboço não estava fechado. Na `papeis-da-diretoria-no-banco-2`, o banco passou a exigir um papel da
diretoria, e foi preciso decidir onde o papel fica guardado.

Quem ler só o ADR-0001 vai procurar uma tabela `perfis` que não existe.

---

## 2. Decisão

**O papel fica nos metadados da conta que só a chave de serviço escreve (`app_metadata`, chave
`papel`), e o banco o lê a cada consulta.**

- Uma função no esquema `privado`, que a API não expõe, lê o papel da conta que fez a consulta. As
  políticas chamam essa função.
- Abrem o banco os papéis `administrador` e `editor`. O `colaborador` é recusado até uma change dizer
  o que ele pode (Q4 (a) da mesma change).
- O papel nunca vai em `user_metadata`, que a própria conta edita.
- A tabela `perfis` não é criada.

---

## 3. Por quê

As três opções da Q3, literais, como a proposta da `papeis-da-diretoria-no-banco-2` as escreveu:

| Opção | Custo |
| --- | --- |
| (a) Nos metadados da conta que só a chave de serviço escreve, lidos pelo banco a cada consulta, por uma função que a API não expõe | não há histórico de quem deu o papel |
| (b) Tabela `perfis`, como no esboço do ADR-0001 | mais uma tabela com políticas próprias, e os tipos mudam: o CI da `main` fica vermelho entre o merge e a migração |
| (c) Só no token da sessão | papel retirado continua valendo por até 1 h |

Ficou a (a), porque a retirada do papel vale na consulta seguinte e nenhum esquema público muda.

---

## 4. Consequências

- Não há registro, no banco, de quem deu ou tirou um papel. Se a liga precisar desse histórico, ele
  vira change, com decisão própria.
- Dar ou tirar um papel exige a chave de serviço. Em 20/12/2026, produção não tem nenhuma conta. Como
  a diretoria dá um papel sem ter a chave fica para o painel (R3).
- O ADR-0001 não muda. Esta decisão substitui só a linha da tabela `perfis` do esboço dele.
