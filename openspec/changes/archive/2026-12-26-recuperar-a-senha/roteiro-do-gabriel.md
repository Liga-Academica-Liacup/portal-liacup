# Roteiro do Gabriel · o fechamento do grupo

São **duas mensagens**, em dois momentos. A primeira vai antes do PR; a segunda, depois do Portão 2 do grupo e antes do merge. O líder
técnico manda cada uma na hora dela. Os nomes dos menus podem estar um pouco diferentes na tela.

**Nenhum valor de chave, sal ou token vai para a conversa, para a ponte ou para captura de tela.** Os comandos são do **Git Bash**, na pasta
do portal, um de cada vez.

> **Sem o registro da prova, ninguém entra no painel.** A prova é o que mostra ao banco que quem conta as tentativas é o nosso site. Sal
> novo na Vercel, sem a prova dele registrada, deixa a tela dizendo "Não foi possível entrar agora".

---

## Primeira mensagem · antes do PR

### 0. A área de transferência, antes de copiar qualquer coisa

No Windows, em _Configurações › Sistema › Área de transferência_: desligue o **histórico** e o **compartilhamento entre dispositivos**, se
estiverem ligados. Com o histórico ligado, o Windows guarda o que você copiou, mesmo depois de copiar outra coisa por cima. **Deixe desligado até o
fim da segunda mensagem.**

### 1. A conta dos agentes: cancelada

Por decisão do Gabriel (26/12/2026 18:03), não haverá conta dos agentes, e a `main` não exige aprovação. O token de sempre continua.

### 2. O sal das prévias, com a prova

Feche as sessões do Claude Code. Use a **mesma janela** do Git Bash até o fim deste item.

1. Sorteie o sal. Não mostra nada. É `node.exe`, porque no Git Bash o `node` dentro de `$( )` falha com "stdout is not a tty":

   ```bash
   export SAL_DO_RESUMO_DE_ORIGEM="$(node.exe -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))")"
   ```

   Confira só o tamanho. **Esperado:** `tamanho: 43`. Se der outro número, pare e avise.

   ```bash
   echo "tamanho: ${#SAL_DO_RESUMO_DE_ORIGEM}"
   ```

2. Ponha-o na área de transferência. Não mostra nada:

   ```bash
   printf %s "$SAL_DO_RESUMO_DE_ORIGEM" | clip
   ```

3. Na **Vercel**, projeto do portal, _Settings › Environment Variables_:
   - `SAL_DO_RESUMO_DE_ORIGEM`: cole o valor, marque como _Sensitive_, e escolha **só _Preview_**;
   - `PAINEL_PUBLICADO` = `true`, **só _Preview_**;
   - `PAINEL_PUBLICADO` = `false`, _Preview_, **só na branch `release/1.0.0`**;
   - confira que `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` de _Preview_ são do projeto de **teste**;
   - em _Production_, **nada** ainda.

   E no **Supabase de teste**, em _Authentication › Sign In / Providers › Email_: tamanho do código (_Email OTP Length_) em **10**. Hoje são 8.
   Quanto menor, mais fácil é, para quem sabe o e-mail de uma conta, adivinhar o link da troca.
4. Registre a prova no projeto de teste:

   ```bash
   npm run banco:prova -- registrar --projeto teste --rotulo previas
   ```

   **Esperado:** `registrado: previas. O banco guardou só o resumo da prova.`, a lista com `previas`, e
   `=== EXECUTADA — registrar, TESTE ===`. A saída não tem segredo: pode copiar.

5. Limpe a janela e a área de transferência:

   ```bash
   unset SAL_DO_RESUMO_DE_ORIGEM; printf %s "limpo" | clip
   ```

### 3. O que responder

Reabra a sessão, cole a saída do passo 4 e responda, se for verdade:

**"as variáveis das prévias estão na Vercel, o código do Supabase de teste tem
10 dígitos, e em produção não mudei nada"**

### 4. À parte, sem pressa

A pergunta sobre os avisos novos das dependências (LB-27), que o gestor manda. Não segura o PR.

---

## Segunda mensagem · depois do Portão 2 do grupo, antes do merge

Leva uns 20 minutos, **de uma vez só**. Se parar no meio, avise: o merge precisa vir logo depois. O site em produção continua com a página em
construção o tempo todo, e o painel continua desligado.

### 1. Preparar

1. Avise na conversa e **feche todas as sessões do Claude Code**.
2. No GitHub Desktop, se estiver aberto, feche. No Git Bash, confira que está na branch do PR. O líder técnico diz qual é:

   ```bash
   git status --short --branch
   ```

3. Confira que o histórico da área de transferência continua desligado, como no item 0 da primeira mensagem.

4. No Supabase, crie o token do dia, só do projeto de **produção**, como o README ensina em "O token da CLI do Supabase", e cole-o aqui:

   ```bash
   read -rsp 'Cole o token de PRODUCAO e tecle Enter: ' SUPABASE_ACCESS_TOKEN; echo; export SUPABASE_ACCESS_TOKEN
   ```


### 2. Contar antes

Passe a chave de produção para a janela, conte e tire a chave. O primeiro e o último comando não mostram nada:

```bash
export SUPABASE_SERVICE_ROLE_KEY="$(sed -n 's/^SUPABASE_SERVICE_ROLE_KEY=//p' .env | grep -oE 'sb_secret_[A-Za-z0-9_-]+')"
```

```bash
node scripts/nomes-no-banco.mjs
```

```bash
unset SUPABASE_SERVICE_ROLE_KEY
```

**Esperado, e só aqui:** PRODUCAO com números, menos a linha `prova_da_contagem`, que sai `NAO MEDIDO`, porque a tabela ainda não existe lá. Por causa
dela, o comando termina como `NAO EXECUTADA`. **Se outra linha sair como `NAO MEDIDO`, pare e avise.**

- `contas`, `ligantes` e `docentes` têm de dar **0**.
- `eventos` em **0**: siga. Com qualquer outro número, rode isto no _SQL Editor_ de produção, que só lê, e siga se der **0**:

  ```sql
  select count(*) from public.eventos
  where length(descricao) not between 1 and 2000 or length(local) not between 1 and 200;
  ```

### 3. As cinco migrações

```bash
npm run banco:migrar -- --projeto producao
```

**Esperado:** aplica **cinco**, da `0018` à `0022`, nesta ordem, e termina com `=== EXECUTADO — migrar, PRODUCAO ===`. Se ele mostrar outra lista ou der erro, **pare e avise,
sem rodar de novo**.

### 4. Conferir o banco

```bash
npm run banco:rls:producao
```

```bash
npm run banco:tipos:check
```

**Esperado:** no fim, o primeiro diz `=== VERIFICADO — PRODUCAO`, seguido do endereço consultado, e o segundo, `=== VERIFICADO — tipos do banco ===`.
Se um deles disser `FALHA`, `NAO VERIFICADO`, `DIVERGENTE` ou outra coisa, **pare e avise**, sem seguir para o passo 5.

### 5. O sal de produção, com a prova

Primeiro, tire o token da janela e ponha a chave de novo. Não mostram nada:

```bash
unset SUPABASE_ACCESS_TOKEN
```

```bash
export SUPABASE_SERVICE_ROLE_KEY="$(sed -n 's/^SUPABASE_SERVICE_ROLE_KEY=//p' .env | grep -oE 'sb_secret_[A-Za-z0-9_-]+')"
```

O sal é **novo**, diferente do das prévias (`node.exe`, pelo mesmo motivo):

```bash
export SAL_DO_RESUMO_DE_ORIGEM="$(node.exe -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))")"
```

Confira só o tamanho. **Esperado:** `tamanho: 43`. Se der outro número, pare e avise.

```bash
echo "tamanho: ${#SAL_DO_RESUMO_DE_ORIGEM}"
```

```bash
printf %s "$SAL_DO_RESUMO_DE_ORIGEM" | clip
```

Na Vercel, crie `SAL_DO_RESUMO_DE_ORIGEM` colando o valor, como _Sensitive_, **só _Production_**. **Não crie `PAINEL_PUBLICADO` em produção.** Depois:

```bash
npm run banco:prova -- registrar --projeto producao --rotulo producao
```

**Esperado:** `registrado: producao`, a lista só com `producao`, e `=== EXECUTADA — registrar, PRODUCAO ===`.

Se disser "Já existe um registro", **pare e avise**: o que está lá é de outro sal, e com ele ninguém entraria.

### 6. Contar depois e limpar

```bash
node scripts/nomes-no-banco.mjs
```

**Esperado:** agora `EXECUTADA`; em PRODUCAO, todas as linhas iguais às do item 2, e `prova_da_contagem` com **1**.

```bash
unset SAL_DO_RESUMO_DE_ORIGEM SUPABASE_SERVICE_ROLE_KEY SUPABASE_ACCESS_TOKEN; printf %s "limpo" | clip
```

Apague o token do dia no painel do Supabase e feche a janela. Agora pode religar o histórico da área de transferência, se quiser.

### 7. Responder

Reabra a sessão, cole as saídas dos itens 2 a 6 e responda, se for verdade:

**"as cinco migrações e a prova estão em produção, e o token do dia está apagado"**

O líder técnico faz o merge em seguida.

---

## Depois, um dia: trocar o sal

A ordem importa, para ninguém ficar trancado: sorteie o novo; **registre a prova dele com um rótulo novo** (`producao-2`); troque o valor na Vercel e
peça uma nova implantação; entre no painel; e só então apague o registro antigo.

Registrar e apagar em produção pedem **a chave de produção no terminal**, como nos itens 2 e 5; sem ela, o comando diz `NAO EXECUTADA` e nada muda.
Se `registrar` disser "Já existe um registro", o rótulo já foi usado por outro sal: escolha outro nome.

```bash
npm run banco:prova -- apagar --projeto producao --rotulo producao
```
