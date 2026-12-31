# Relatório · enderecos-do-painel

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e 3 deltas em `specs/` (`publicacao-do-site`, `entrada-no-painel` e
  `cabecalhos-de-seguranca`) · 7 requisitos (1 novo, 6 modificados) · 14 tarefas
- **Questões em aberto:** Q1, o que `/painel/...` responde no endereço do painel. Recomendação: (a), página não encontrada
- **Incompleto:** nada. O líder técnico fechou no design os pontos que dependiam do ensaio, e rodou a validação

## Líder técnico · ensaio de antes do Portão 1 (28/12/2026)

Numa cópia fora do repositório, já apagada, com o `dev-frontend`: `next start`, serviço de contas falso, Chromium. Nada foi escrito no repositório.

| O que | Resultado |
| --- | --- |
| Entrar, sair, pedir o link, trocar e "sem acesso", com e sem JavaScript | 18 de 18 passos no painel; 18 de 18 com `VERCEL_ENV=preview`; 0 erros no console |
| `/painel` na barra, em `href`, `Location` ou `x-action-redirect`, no painel | nenhum; na prévia, todos com ele |
| Entrar e trocar a senha com JavaScript, sem a marca do D1 | mostravam a página inicial do site; com a marca, o painel |
| A marca escrita à mão no lado do site | 404, 0 bytes |
| `/painel`, `/painel/entrar`, `/p%61inel`, `/painel.rsc`, `/sobre`, `/sitemap.xml`, `/_sem-pagina` | 404; `/painel/entrar` igual a `/nao-existe`, fora o caminho pedido, o nonce, a data, o etag e os cabeçalhos da reescrita |
| `/entrar/` e `//entrar` | 308 para `/entrar` |
| O cookie | os mesmos atributos nos dois modos; `/entrar` apaga, as telas da recuperação não tocam, `/` renova |
| Páginas públicas | os 5 scripts comuns iguais; nenhum script novo em 8 endereços |
| A origem que o código indica para a Vercel, simulada | 9 de 9 passos com JavaScript |

**Não medido no ensaio:** WebKit, Firefox, as suítes do repositório, o modelo do e-mail e a Vercel de verdade.

## Portão 2 local da `painel-em-subdominio` · aprovação do gestor, literal (28/12/2026 20:58, na ponte)

> **Portão 2 local aprovado pelo gestor no sha `d12860fb7c6e670b7c3d3c07bb7732ce94bed2b9`.** Conferi no disco e no GitHub: HEAD igual ao remoto da branch, árvore limpa, `d12860f` de Gabriel Andrade Almeida sem coautoria, `main` em `49378ac`, change arquivada. Vi os dois lado a lado e a não encontrada do painel. Os prints das telas do painel vão agora ao Gabriel, por mim: as telas da recuperação foram aprovadas por ele em 26/12, e três delas mudaram. A resposta dele vem como acréscimo, literal, e entra na §7 no PR do grupo.
>
> **Você não leu o acréscimo das 13:55** do `para-o-dev.md` anterior (`historico/2026-12-28-1340-painel-em-subdominio-q5-e-q6-decididas.md`), com a decisão do Gabriel sobre os endereços sem `/painel`. Ele entrou depois que você já tinha lido a ponte. Por isso o sha está aprovado como foi construído, e a decisão vai para a change abaixo.
>
> ## Decisões
>
> - **Q7 (a).** O "Voltar para a entrada" na tela "Esqueci minha senha" sem internet entra na change abaixo, com os dois textos da seção 5 (`src/features/entrada/tipos.ts:39` e o README de `src/app/(painel)`, que passa a dizer o endereço novo).
> - **Desvios aceitos:** a base do desempenho sem nova medida (100 nas 30 no final); `npm test` e `test:banco:local` juntos; o Edge depois da correção não medido; a exceção de 1,6 px do medidor só na não encontrada do painel; o `.env.example` com o comentário posto pelo Gabriel.
> - **Para a `painel-de-noticias`, que passa ao terceiro grupo:** o que as ações que gravam fazem com pedido sem `Origin`, com teste, como está no PLANO.

## Os endereços sem `/painel` · decisão do Gabriel, literal (28/12/2026 13:51, trazida pelo gestor na ponte)

> "Pra mim n fez sentido o painel.dominio/painel/entrar. Acho que como o subdomnio já é painel, nao precisa dele depois do /. acho que ficaria melhor painel.dominio/entrar apenas"

O que o gestor escreveu com ela, no acréscimo das 13:55, literal:

> - **Decisão de produto do Gabriel.** Em `painel.liacup.com.br`, os endereços ficam sem o prefixo: `/entrar`, `/` para o início do painel, e o mesmo para as outras telas e para o link do e-mail da recuperação. A pasta no código pode continuar a mesma, com o proxy reescrevendo por dentro; a forma é sua.
> - **No endereço do painel, `/painel/...` não existe mais:** dá o mesmo que um endereço que não existe, ou desvia para o endereço limpo. Proponha qual, sem revelar nada a quem está fora.
> - **Na prévia, que não tem subdomínio,** o painel continua em `/painel/...`, junto do site (Q1 (a)). Diga isso no README.

## Os prints das telas do painel, da `painel-em-subdominio` · aprovação do Gabriel, literal (28/12/2026 20:51, trazida pelo gestor na ponte)

> Pergunta do gestor, 28/12/2026, com os dois lado a lado (390 e 1280): "Você aprova essas três mudanças nas telas do painel?" (as três: "Voltar para a entrada" em "Criar uma senha nova"; "Pedir outro link" no lugar do formulário quando a conta não tem acesso; a não encontrada do painel sem o menu e o rodapé do site.)
>
> Resposta do Gabriel, 28/12/2026 20:51, literal: "aprovado"
>
> - Registre na §7, no PR do grupo, com os nomes dos prints de `prints/depois/` e o sha `d12860f`.

## Portão 1 · aprovação do gestor

Literal, 28/12/2026 23:50, na ponte:

> **Portão 1 aprovado pelo gestor.** Conferi no disco: HEAD `d12860f`, só a pasta da change fora do Git; li a proposta, o design e as 14 tarefas.
>
> ## Decisões
>
> - **Q1 (a).** Com o painel no ar, `painel.liacup.com.br/painel/...` dá a página não encontrada, igual a qualquer endereço que não existe, sem regra própria. Com o painel desligado, continua o 307 ao site.
> - **A marca interna no pedido:** aprovada como está desenhada. Prove nos testes que, vinda de fora, ela dá 404 e não abre nada, e que ela nunca sai numa resposta.
> - **Limites declarados:** os endereços curtos sem prova na prévia (vão para a lista da `aceite-da-r3`, como primeira prova com o domínio e o painel ligado) e o `/painel` nos cabeçalhos internos e nos dados da página com o painel no ar. Os dois na §3 e no README.
> - **A tela "Recuperar a senha" sem internet:** mande os prints antes e depois na entrega em que ela estiver pronta; eu levo ao Gabriel e trago a resposta antes do seu Portão 2 local.
> - **O modelo "Reset Password" do projeto de teste:** eu colo no painel do Supabase, a partir do `supabase/modelos/troca-de-senha.html` do commit, quando você avisar que o arquivo está no commit. Não segura a change.
>
> Siga até o Portão 2 local. Depois dele, o PR único do grupo, pelo `roteiro-do-fechamento.md`.

## O print da "Recuperar a senha" sem internet · aprovação do Gabriel, literal (29/12/2026 01:26, trazida pelo gestor na ponte)

> Pergunta do gestor, 29/12/2026, com `lado-a-lado-recuperar-sem-internet-390.png` e `lado-a-lado-recuperar-sem-internet-1280.png`: "Você aprova o botão "Voltar para a entrada" na tela "Recuperar a senha" sem internet?"
>
> Resposta do Gabriel, 29/12/2026 01:26, literal: "APROVO"
>
> - Registre na §7, no PR do grupo, com os nomes dos dois prints. Nada mais espera por ele antes do seu Portão 2 local.

## dev-frontend

Tarefa 3.1, em 29/12/2026.

- **Feito:** o contexto `src/lib/utils/LadoDoPainel.tsx`, preenchido pelo `layout.tsx` do painel, com `'painel'` como padrão; os links das quatro telas
  e dos três `error.tsx`; "Voltar para a entrada" no `recuperar-senha/error.tsx` (D7), com o foco no link que recarrega; o comentário de `tipos.ts` e o
  README de `src/app/(painel)`
- **As formas, para a 4.1:** no servidor, `enderecosDoPainel(lado).pedido`; no cliente, `enderecosDoPainel(useLadoDoPainel()).entrada`
- **Tokens novos:** nenhum · **texto de tela novo:** nenhum · **CSS:** nenhum

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm test` | 0 | 4494 de 4494 · 106 arquivos (antes: 4474) |
| `npm run build` | 0 | sem contador |
| `npm run verificar` | 0 | sem contador |
| `git diff d12860f -- src/features/entrada/conteudo.ts` | 0 | depois do achado A5 do `revisor`, mostra só dois comentários; nenhum texto de tela mudou |
| `git grep -n "usePathname"`, nas duas pastas | 1 | sem saída |

- **Uma execução anterior do `npm test` deu código 1:** 6 casos de `tests/barreiras/` passaram do limite de 5 s, com uma compilação ao lado. Sozinha, passou
- **No navegador** (`next start`, Chromium, 390 de largura, serviço de contas falso), no painel e na prévia simulada, com e sem JavaScript: 138
  conferências, 0 ruins, 34 links tocados. O link que o servidor escreve é igual ao da tela depois da hidratação. 0 erros no console, fora os 14
  "Failed to fetch" dos envios que a prova cortou. Entrar, sair e trocar chegam à página do painel; "Voltar para a entrada" à vista não encerra a sessão
- **No `npm run dev`,** que avisa diferença de hidratação: `http://painel.localhost:3000/entrar` abre; 8 aberturas nos dois lados, 0 erros e 0 avisos
- **Páginas públicas:** 10 endereços, com os mesmos arquivos de antes, fora o CSS das fontes, em que só mudou o nome de dois arquivos que o Google
  entregou diferentes numa das compilações. Nenhuma importa o contexto
- **RP-12:** 21 regras retiradas, uma a uma, e as 21 vermelhas; cada arquivo voltou igual, pelo sha256
- **Valores esperados mudados:** só os da lista do D8. Pela regra da Q5 (a): nenhum
- **Para a 4.1:** a barreira do link para a entrada está verde, mas conta 0 links para a entrada: ela não reconhece a forma nova. Dentro das pastas do
  painel, ainda exige o `prefetch={false}`, pela regra do destino que não se lê
- **`ENDERECO_DA_ENTRADA`, `ENDERECO_DO_PEDIDO` e `ENDERECO_DA_TROCA`:** sem uso em `src/`, e mantidas para o `qa`
- **Melhorias propostas:** nenhuma · **Incompleto:** nada
- **Não medido:** as suítes do Playwright (4.2), o WebKit, as outras larguras e a Vercel

## dev-dados

Tarefas 2.1 e 2.2, em 29/12/2026.

- **Migrações:** nenhuma · **tabelas:** nenhuma · **modelo do e-mail:** o link vai a `{{ .SiteURL }}/nova-senha?codigo=…`
- **Feito:** a reescrita e a marca em `src/proxy.ts`; a sessão pelo caminho de dentro; `enderecosDoPainel(lado)` e `caminhoDeDentro` em
  `src/lib/utils/painel-publicado.ts`, que também serve ao navegador; a guarda recebe `'entrada'` ou `'entradaComAviso'`; as três ações que desviam

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm test` | 0 | 4474 de 4474 · 106 arquivos (base: 4447) · exceções da AS-11: 7 |
| `npm run verificar` | 0 | sem contador |
| `npm run test:banco:local` | 0 | 684 passados · 958 células, 678 de recusa e 280 de permissão · 469 fatos do `banco:rls`, no banco local |
| `npm run build` | 0 | sem contador |
| `git grep -n "painel/nova-senha" -- supabase` | 1 | sem saída |

- **RP-12:** 31 regras retiradas, uma a uma, e as 31 vermelhas; cada arquivo voltou igual, pelo sha256
- **A marca, no `next start`:** 110 respostas nos três lados, com o painel ligado, e nos dois endereços com ele desligado, metade com a marca escrita de
  fora: ela não aparece em nenhuma. No site, 404 com 0 bytes; no painel e na prévia, o status não muda. `/entrar/` recebe antes o 308 do Next, também com ela
- **Valores esperados mudados:** só os da lista do D8. Pela regra da Q5 (a): nenhum
- **Incompleto:** as telas ainda escrevem `/painel/...`, e no endereço do painel esses links dão 404 até a 3.1. Por elas, ficaram três constantes em
  `painel-publicado.ts` (`ENDERECO_DA_ENTRADA`, `ENDERECO_DO_PEDIDO`, `ENDERECO_DA_TROCA`), que saem depois da 3.1 e da 4.2
- **Não medido:** as suítes do Playwright; o caminho inteiro no navegador, com a ação que desvia; a Vercel
- **Depois da 3.1:** as três constantes foram apagadas; `src/lib/utils`, `src/lib/supabase` e `src/features/entrada`: 674 de 674, e o eslint do arquivo com 0

## guardiao-visual

### 1.3 · os prints de antes

Em 28/12/2026, com o código do `d12860f`; Chromium 161.0.8219.4, 390 × 844 e 1280 × 800, escala 1, movimento reduzido.

- **Prints:** 2, em `prints/antes/`: `recuperar-sem-internet-390.png` e `recuperar-sem-internet-1280.png`
- **Como:** cópia compilada do site, painel ligado, serviço de contas falso, em `http://painel.localhost:3191/painel/recuperar-senha`. A rede do
  navegador é cortada depois de abrir a tela, e o pedido é enviado com JavaScript. O serviço falso recebeu 0 pedidos
- **O que se vê:** o cartão do painel, "Não foi possível pedir o link agora. Tente de novo em alguns minutos." e um link só, "Recuperar a senha", que
  tem o foco. Não há "Voltar para a entrada". Rolagem lateral 0
- **Determinismo:** duas tomadas, no mesmo build, com navegação nova: 2 comparados, 0 pixels diferentes
- **Conferência:** os 2 abertos: sem credencial, código, e-mail nem dado real
- **Roteiro, para o depois:** `tirar-sem-internet.mjs` (com `--caminho=/recuperar-senha`) e `comparar.mjs`, em
  `C:\Users\gabri\AppData\Local\Temp\claude\s\883217514730\scratchpad\visual-enderecos\`, pasta temporária
- **Limite:** o envio é pelo mouse, e por isso o contorno do foco não aparece. **Não coberto:** o WebKit e as outras larguras

### 4.3 · os prints de depois

Em 29/12/2026, com o código das telas pronto, numa cópia compilada fora do `.next`; Chromium 161.0.8219.4, escala 1. **Uma diferença, a pedida
na Q7 (a); nenhum defeito visual.**

| Grupo | Prints | Contra | Resultado |
| --- | --- | --- | --- |
| Públicos, com a data fixa em 26/12/2026 | 30 | `publicos-sha256.txt` da irmã | 30 sha256 iguais |
| Painel, as 8 telas, em `/`, `/entrar` e `/nova-senha` | 8 | `prints/depois/` da irmã | 0 pixels diferentes |
| Painel, a não encontrada e "sem acesso" pelo teclado | 4 | idem | 0 pixels diferentes |
| "Recuperar a senha" sem internet, em `/recuperar-senha` | 2 | `prints/antes/` | 82.458 (390) e 98.133 (1280) pixels diferentes |

- **A diferença:** entrou "Voltar para a entrada" abaixo de "Recuperar a senha"; o cartão, que é centrado, cresceu para cima e para baixo. Texto,
  cores e botão iguais. Caso: **melhoria de UI ou UX, precisa do aval do Gabriel**. Motivo: dá saída a quem ficou sem o formulário
- **Para o Gabriel:** `prints/lado-a-lado-recuperar-sem-internet-390.png` e `-1280.png`. Os de depois, em `prints/depois/`
- **Foco e rolagem:** o foco continua em "Recuperar a senha"; rolagem lateral 0. O serviço falso recebeu 0 pedidos
- **Determinismo:** duas tomadas das telas do painel e da sem internet, no mesmo build: 0 pixels diferentes. Os públicos e o "sem acesso" pelo
  teclado, uma tomada
- **Conferência:** abertos os 2 de depois e os 2 lado a lado: sem credencial, código, e-mail nem dado real. As cópias iguais não foram versionadas
- **Não medido:** o WebKit, as outras larguras, a prévia em `/painel/...`, e o contorno do foco nesta tela, porque o envio é pelo mouse

## qa-acessibilidade

### 1.2 · a base

De 28/12/2026 23:55 a 29/12/2026 00:07, com o código do `d12860f`. As três suítes rodaram agora, uma de cada vez, porque a máquina tinha cerca de 1,9 GB
de memória livre, e passaram na primeira execução. Os outros comandos **não rodaram nesta passagem**: vêm da 6.1 da irmã
(`archive/2026-12-28-painel-em-subdominio/relatorio.md`, 28/12/2026, 17:10 a 17:53).

| Comando | Código | Contadores | Origem |
| --- | --- | --- | --- |
| `npm test` | 0 | 4447 de 4447 · 106 arquivos | medido agora, 51 s |
| `npx playwright test` | 0 | 967 passados, 28 pulados, 0 falhos, 995 no total | medido agora, 504 s |
| `npm run test:painel:local` | 0 | 106 passados, 0 pulados · contas 0 antes, 89 criadas, 0 depois | medido agora, 146 s |
| `npm audit` | 0 | 0 vulnerabilidades | 6.1 da irmã |
| `npm run verificar` | 0 | sem contador na tabela de lá | 6.1 da irmã |
| `npx --no-install openspec validate --all --strict` | 0 | 21 passaram, 0 falharam | 6.1 da irmã |
| `npm run build` | 0 | sem contador na tabela de lá | 6.1 da irmã |
| `npm run test:painel` | 0 | 103 passados, 3 pulados · contas 0 antes, 66 criadas, 0 depois | 6.1 da irmã |
| `npm run test:banco:local` | 0 | 684 passados, 0 pulados · 469 fatos | 6.1 da irmã |
| `npm run test:banco` | 0 | 683 passados, 1 pulado · 958 células (280 e 678) | 6.1 da irmã |
| `npm run banco:rls` | 0 | 469 fatos | 6.1 da irmã |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | 30 execuções, 6 de 6, 1 de 1 e 3 de 3 páginas · desempenho 100 nas 30 | 6.1 da irmã |
| `npm run prints:site`, sem a R2 | 0 | 6 páginas, 12 prints | 6.1 da irmã |
| `R2_PUBLICADA=true npm run prints:site` | 0 | 8 páginas, 16 prints | 6.1 da irmã |

- **As três medidas agora** têm os mesmos contadores da 6.1 da irmã
- **Casos por projeto, passados e pulados:** `largura-360` 129 e 2 · `390` 128 e 3 · `430`, `480`, `768` e `1024` 126 e 5 em cada · `1280` 138 e 3 ·
  `webkit-390` e `webkit-1280` 9 e 0 em cada · `noticias-estados` 5 · `eventos-estados` 37 · `banco-com-falha` 8. Painel: `painel-chromium` 98 ·
  `painel-webkit-390` 3 · `painel-sozinho` 5
- **Listas de nomes, fora do repositório:** `nomes-unidade.txt` (4447 linhas), `nomes-playwright.txt` (995) e `nomes-painel-local.txt` (106), em
  `C:\Users\gabri\AppData\Local\Temp\claude\s\883217514730\scratchpad\base-enderecos\`, com as saídas inteiras. As duas do Playwright trazem o número da
  linha, que muda quando o teste é editado: comparar sem ele. Na de unidade, 278 linhas repetem um nome: comparar também a quantidade
- **O banco local não ficou de pé.** O `test:painel:local` sobe o próprio banco e o apaga no fim, e o projeto não tem script que o deixe ligado. O
  `test:banco:local` faz o mesmo, e os dois apagam no começo um banco que encontrem: as próximas tarefas não precisam dele ligado antes
- **Verificação nova demonstrada falhando:** nenhuma verificação nova
- **Defeitos:** nenhum · **sem cobertura nesta passagem:** os 11 comandos copiados
- **Conferência:** `git diff d12860f --stat -- src tests scripts` sem saída

### 4.1 e 4.2 · as barreiras de código e as duas suítes

Em 29/12/2026. Só `tests/` foi escrito; `src/` e `supabase/` com o mesmo sha256 antes e depois, em 384 arquivos.

| Comando | Código | Contadores (base) |
| --- | --- | --- |
| `npm run verificar` | 0 | sem contador |
| `npm test` | 0 | 4536 de 4536 · 106 arquivos (4447) |
| `npx playwright test --trace off` | 0 | 968 passados, 28 pulados, 996 no total (967, 28 e 995) |
| `npm run test:painel:local` | 0 | 114 passados, 0 pulados · contas 0 antes, 96 criadas, 0 depois (106) |
| `npm run test:painel` | 0 | 111 passados, 3 pulados · contas 0 antes, 73 criadas, 0 depois · 0 links pedidos para e-mail com conta (103 e 3) |

- **Nomes comparados com a base:** no Playwright e no painel local, 0 sumiram. Em `npm test`, 4 sumiram: são casos de `src/` renomeados pelo `dev-dados`, das
  quatro primeiras linhas do D8. Em `proxy-dos-dois-lados.test.ts`, "a raiz leva a /painel, sem a busca" e "o painel e o robots.txt passam" viraram "cada tela
  mostra a página de dentro…", e "o resto é não encontrado" virou "o resto, escrito com /painel ou não…"; em `proxy.test.ts`, "publicado e ligado: passa…" virou
  "…mostra a página de dentro…". Pulados do Playwright: os mesmos 28
- **4.1:** a barreira do link conta 22 `<Link>`, 1 para a entrada (a base: 22 e 1), 0 problemas; menos de 1 agora reprova. 36 formas novas, plantadas dentro e
  fora do painel, e os 11 casos de antes continuam. A da guarda ganhou 4 argumentos que rodam código
- **Separação, painel no ar (1 servidor de cada):** no site, 54 endereços (19 curtos) em 9 nomes, 972 respostas comparadas; no painel, 33 endereços em 3 nomes,
  198 respostas, 8 cabeçalhos em cada uma; 10 com o prefixo iguais a um que não existe; 12 caminhos que tentam sair, 0 saem; na prévia, 12 endereços em 4
  nomes, 48 respostas
- **Desligado (4 servidores):** no painel, 61 endereços e 2196 respostas; no site, 54 e 432. `/entrar/` dá 308 e depois 307; ao todo, 96 pares de desvios
- **Ações:** 704 chamadas no site com o painel no ar, 80 com o site não publicado, 352 e 864 com ele desligado: 0 com efeito
- **A marca, de fora:** ligado, 792 respostas com ela e 264 sem, nos 3 lados, e 24 ações no site; desligado, 2904 e 968. No site, sempre 404 com 0 bytes; nos
  outros lados, igual ao pedido sem ela. Não saiu em nenhuma, nem em 55 respostas vistas pelo navegador. `/entrar/` recebe antes o 308
- **Caminho inteiro, com o e-mail lido no banco local:** Chromium no painel e na prévia, WebKit no painel, com e sem JavaScript: 6 percursos, 12 telas e 15 links
  em cada um, 0 fora da forma. Depois de entrar e de trocar, confere-se a página do painel, sem o rodapé do site. 0 violações da política de conteúdo, em 163
  pedidos
- **A tela da Q7 (a):** medida nas nove janelas, com os outros 5 estados do pedido: axe 0, rolagem 0, 135 alvos com menor lado de 44 px, 36 campos com 16 px ou
  mais, 54 focos, 0 falhas

**Valores esperados mudados**

| Teste | De | Para | Regra e spec |
| --- | --- | --- | --- |
| `apoio.ts`, `apoio-da-recuperacao.ts` | os quatro com `/painel` | os curtos; os da prévia em `NA_PREVIA` | D8 · publicacao-do-site |
| `dois-enderecos.painel.ts`, no painel | `/` → `307 /painel`; `/painel` → `307 /painel/entrar`; as telas com o prefixo → 200 | `/` → `307 /entrar`; os curtos → 200; `/painel...` → 404 | D8 · publicacao-do-site |
| `recuperar.painel.ts` | link em `/painel/nova-senha`; "foi para /painel" (3) | `/nova-senha`; "foi para /" | D8 · entrada-no-painel |
| `telas-da-recuperacao.painel.ts` | "sem internet" sem saída; chega a `/painel` | com "Voltar para a entrada"; chega a `/` | D8 · entrada-no-painel |
| `link-para-a-entrada-do-painel.test.mjs` | `/painel/entrar` e duas constantes | também `/entrar`, a função e o contexto | D8 · entrada-no-painel |
| `credencial-do-prototipo.painel.ts` | `**/painel` | o caminho inteiro, igual a `/` | D8, o cuidado com `/` |
| `respostas.painel.ts` | 5 endereços, mínimo de 20 respostas | 6, com `/painel/entrar` (404), mínimo de 24 | Q5 (a) · cabecalhos-de-seguranca |
| `painel-desligado.spec.ts`, o destino de uma ação | não contém `painel` | nem `painel`, nem `entrar`, nem `;` (o desvio de uma ação) | Q5 (a) · publicacao-do-site |

As listas de endereços só cresceram em `tests/dois-enderecos.ts`, `painel-desligado*.spec.ts`, `sessao`, `outros-servidores` e `servico-fora`. **Em `guarda` isso não
era verdade:** a lista da ação de sair tinha trocado `/painel` por `/entrar` (A2 do `revisor`).

**Depois da revisão (A2 e A4):** `guarda` voltou a ter `/painel`, e são cinco endereços, 30 chamadas e 0 com efeito, com o número no nome do teste;
`caminho-inteiro.ts` exige um mínimo de desvios: 5 no Chromium, 4 no WebKit com JavaScript, e 0 no WebKit sem JavaScript, por natureza, dito no código e na
saída. Sem a leitura do cabeçalho, 5 de 6 vermelhos (o verde é o do 0); de volta, 7 de 7. Só estes casos rodaram, no banco local; os números da tabela de cima
são de antes desta correção.

**RP-12, em cópias com defeito, já apagadas.** Vermelhos:

- o comportamento do `d12860f`: 8 de 10; os 2 verdes são os da prévia, que não mudou. Como o agente não usa o Git, a cópia foi **remontada**: `proxy.ts` e
  `renovar-sessao.ts` de uma cópia de 28/12 13:53, endereços sempre com `/painel`, e sem a saída da Q7 (a). Não é o commit, byte a byte
- sem a reescrita: 6 de 8 · link antigo em "Voltar para a entrada": 23 de 25 · `/painel/entrar` aberto no painel: 2 de 8
- **sem a marca, com a inicial do site no lugar do painel:** 6 de 10, com "a página não é a do painel" ao entrar e ao trocar; os 4 verdes são percursos sem
  JavaScript e os da prévia. Marca ignorada no site: 3 de 3, com "200, 67305 bytes, e não 404, 0 bytes"
- a marca saindo na resposta, a prévia com os curtos, regra em `/entrar` no site e a Q7 (a) sem saída, juntos: 6 de 10, cada defeito com a sua mensagem
- desligado: a marca ignorada e saindo na resposta, e regra em `/entrar`: 4 de 11; a entrada aberta: 4 de 11
- barreiras, numa cópia de `src/`: sem o `prefetch={false}`; `/entrar` fora do painel; e a guarda com o endereço calculado. De volta, 106 de 106

- **Defeitos em `src/`:** nenhum
- **Limites:** no WebKit, os cookies e os desvios passam pelo apoio, que troca o desvio por uma página que leva ao destino; a prévia não foi percorrida no
  WebKit; o e-mail não é lido no projeto de teste. **Sem cobertura:** a Vercel, o Firefox e um leitor de tela de verdade
- **Repetido:** o caso novo da marca levou 19,3 s, do prazo de 30 s, na suíte local; ganhou `test.slow()`, e o `test:painel:local` e o `verificar` rodaram de novo, com 0.
  O `test:painel` é de antes dessa linha. Nenhum caso falhou por tempo

## revisor

**1ª passagem, 29/12/2026: APROVADO COM RESSALVA**, 7 achados baixos, nenhum de comportamento e nenhum teste afrouxado. Todos corrigidos:

- **A1**, o 404 de `/painel/...` sem dizer "com o painel no ar", na §3 e no README do painel: dito
- **A2**, a lista da `guarda.painel.ts` trocou um endereço: `/painel` voltou, e são cinco
- **A3**, a conferência de escopo e a 5.1 sem registro: escritas, abaixo
- **A4**, os desvios do caminho inteiro contados sem mínimo: exigidos
- **A5**, dois comentários com o endereço antigo em `conteudo.ts`: trocados
- **A6**, a árvore do `PADROES-DE-CODIGO.md` sem o contexto: dita
- **A7**, uma vírgula no PLANO: posta

**2ª passagem, numa invocação nova, depois das correções: APROVADO COM RESSALVA**, nenhum defeito em `src/`, `supabase/` ou `tests/`. Dois registros, feitos aqui:

- **A1**, o `docs/PADROES-DE-CODIGO.md:36` mudou sem estar no "Impacto" da proposta nem na 5.1: declarado na 5.1, abaixo, e como desvio na entrega
- **A2**, a comparação de nomes da 4.2 é de antes da correção: no painel local, "em quatro endereços" virou "em cinco endereços". Um nome da base mudou, e
  nenhum caso se perdeu

Três observações que não seguram, para a passagem de documentos do PR do grupo (7.1), porque mexer agora pediria uma terceira rodada:

- **A3**, a `painel-de-noticias` pode querer `/noticias` no endereço do painel, e a spec e o `ENDERECOS_SO_DO_SITE` pedem 404 ali: anotar no PLANO que ela
  modifica o requisito
- **A4**, dizer na §3 que a marca também não foi provada na Vercel. Se ela não atravessar a hospedagem, a falha é de tela, e não de acesso
- **A5**, no README de `src/app/(painel)`, "Ele fica fora do ar" vira "O painel fica fora do ar"

## guardiao-appsec

**1ª passagem, 29/12/2026, checklist inteiro: APROVADO** · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 3. AS-02, AS-05 e AS-11 sem achado; AS-12
sem achado, com o A1 informativo; AS-15 sem achado no código e não verificado na prévia, que só existe com o PR. AS-01 à espera de sete buscas neste
arquivo, que ele não abre para não herdar as passagens anteriores.

- **A1 · informativa:** a reescrita leva a busca, e o Next a repete em `x-middleware-rewrite`. Abrir `/nova-senha?codigo=…` devolve o código também nesse
  cabeçalho de resposta, só a quem o mandou, com `no-store`. A §3 diz que ali só aparece o nome da pasta: precisa dizer isto também
- **A2 · informativa:** uma ação enviada a uma tela que não a conhece é repassada pelo Next ao caminho de dentro, que no endereço do painel não existe. Ela não
  acontece. Hoje cada tela conhece as suas; declarar na §3 ou fixar em teste antes de a `painel-de-noticias` usar uma ação em mais de uma tela
- **A3 · informativa:** a §3 diz que os limites foram "aceitos pelo gestor". Eles foram declarados, na proposta que ele aprovou; risco só o Gabriel aceita

**2ª invocação, só a decisão do AS-01: fechado, sem achado.** As sete buscas, rodadas pelo líder técnico, deram código 1 e saída vazia, e ele as repetiu. Elas
rodaram de novo depois deste registro.

As três informativas vão à passagem de documentos do PR do grupo (7.1), com as do revisor, e lá o `revisor` e o `guardiao-appsec` leem esse diff.

## Portão 2 local · aprovação do gestor, literal (29/12/2026 02:20, na ponte)

> **Portão 2 local aprovado pelo gestor no sha `64a8578046ca2c96117d154222b880b8e8312415`.**
>
> - **Desvios aceitos:** a linha do `PADROES-DE-CODIGO.md`; a base dos testes novos remontada a partir de uma cópia; a 6.1 que vale é a segunda.
> - **Os seis acertos de texto** vão no commit de documentos do PR, e o `revisor` e o `guardiao-appsec` leem só esse diff. Inclua a frase da §3: os
>   limites foram declarados, e não aceitos pelo gestor.
> - **O 404 de `/noticias` no endereço do painel** é o ponto de partida da `painel-de-noticias`. Ela abre o terceiro grupo, depois do merge.

## O PR do grupo (tarefa 7.1)

**[PR 46](https://github.com/Liga-Academica-Liacup/portal-liacup/pull/46)**, aberto em 29/12/2026 no `64a8578`, base `main`, com as três changes.

**O CI, execução 52455353885, verde de primeira.** Os seis jobs e o `Verificacoes`; os três que só rodam na `main`, pulados.

- **Ponta a ponta:** 520, 380, 50 e 18, que somam 968, com 15 e 13 pulados, 28. É a conta da máquina. `test:painel:local`: 114. Banco: 684
- **`npm test`:** 4509 no CI e 4536 na máquina. A diferença de 27 já existia na `main` (4211 e 4238): são casos do `git-de-escrita.test.mjs` que só
  existem no Windows, onde maiúscula e barra invertida não mudam a pasta
- **Obrigação 2:** Node 22.24.0; Lighthouse 13 com 100 em desempenho e acessibilidade nas 30 execuções; os navegadores, na §7 do `SEGURANCA.md`
- **Obrigação 3:** a LB-16 e a LB-27 passadas às que saíram, com `npm audit` em 0, lido de novo em 29/12/2026 na máquina; no CI, a saída do
  `npm ci` diz o mesmo

**A prévia do `64a8578`** (deployment 8922522194, status `success` de `vercel[bot]`, `portal-liacup-r43okzv7g-liacup1.vercel.app`):

- **A `VERCEL_ENV` chega** (Q1 (a) da `painel-em-subdominio`, obrigações 6 e 7): `/sobre` e `/painel/entrar` respondem no mesmo endereço, o que só
  acontece com ela em `preview`. `/entrar` dá 404 ali
- **P23, as páginas do site** (`/`, `/noticias`, `/eventos`, `/processo-seletivo`: 200): CSP com nonce e sem `unsafe-inline`,
  `Strict-Transport-Security: max-age=63072000`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`,
  `X-Robots-Tag: noindex` e `Cache-Control: private, no-cache, no-store`
- **P23, o painel** (`/painel/entrar`, `/painel/recuperar-senha`, `/painel/nova-senha`: 200; `/painel` sem sessão: 307 para `/painel/entrar`): os mesmos,
  com `Referrer-Policy: same-origin`, `Cross-Origin-Opener-Policy: same-origin`, `X-Robots-Tag: noindex, nofollow` e a CSP sem `data:` em imagem
- Nas nove respostas lidas pelo `curl` (as quatro do site, as quatro do painel e `/entrar`), nenhum `Set-Cookie` nem `Access-Control-Allow-Origin`
- **Entrar e sair**, com uma conta de editor criada só no projeto de teste e apagada no fim: entrou em `/painel`, continuou depois de recarregar, saiu em
  `/painel/entrar` com 0 cookies da sessão, e `/painel` voltou a dar 307. O cookie: `__Host-liacup-painel`, `Secure`, `HttpOnly`, `SameSite=Lax`,
  `Path=/`, preso ao endereço. "Esqueci minha senha", "Voltar para a entrada" e "Pedir outro link" chegaram às telas certas. 0 violações da CSP
- **O segredo da Vercel** foi pela quinta forma da §5, só ao host conferido. A busca pelo valor, nos 4 commits da branch, na árvore e no índice: código 1 e
  saída vazia. Uma primeira execução leu `/login` depois do 307 de `/painel`
- **Desvio, nessa primeira execução:** o roteiro barrava outro host em cada pedido e em cada resposta que ele mesmo buscava, mas o navegador segue um 307 por
  conta própria, sem passar por ali. Seguiu sem a chave, a prévia o mandou à entrada da Vercel, e ele carregou essa página. O roteiro só imprimiu o
  caminho; que o host era o da Vercel é dedução. A chave só vai nos pedidos que o roteiro busca, todos ao host conferido. Na segunda execução, ele lê esse 307
  sem o seguir
- **Desvio:** `/entrar` foi lido pela forma do `curl` com o segredo, e a §5 só aceita página que existe. Era para provar o 404 dele na prévia, no mesmo host
- **Registros da §5** (o guardião os pediu; a versão do `curl` e as saídas da API são de antes do uso, e as contagens, **só de depois**): `curl` 8.7.1.
  Deployment: id 8922522194, sha `64a8578046ca2c96117d154222b880b8e8312415`, `Preview`, de `vercel[bot]`; um status, `success`, também dele. A linha no
  `.env`, contada com `awk` depois de tirar o `\r`: nome 1, aspas 0, `#` 0, vazio ou espaço depois do `=` 0, espaço ou tab no fim 0. Nenhum código lê a
  variável pelo nome: código 1. `main` local e remota: `49378acbc2d54c9bdf9d0156fea6a8c20e5e1936`
- **As três buscas pelo valor, repetidas depois das contagens:** `64a8578` 1, `d12860f` 1, `3dd34eb` 1, `5ff1450` 1, árvore 1, índice 1, todas com a saída vazia

**Os seis acertos de texto:** §3 do `SEGURANCA.md` (o código do link no cabeçalho da resposta; a ação enviada a uma tela que não a conhece; "declarados", e
não "aceitos"; a marca sem prova na Vercel), PLANO (o 404 de `/noticias`) e o README de `src/app/(painel)`.

**`revisor`, 3ª leitura, só do diff de documentos: APROVADO COM RESSALVA.** As seis observações atendidas; 3 achados baixos e 4 informativos, todos de texto e
todos corrigidos:

- **R1 e R2:** as linhas da LB-27 e da LB-16 tinham perdido o caminho dos aceites de antes e das versões
- **R3:** a §3 dizia que os quatro limites estavam na proposta; dois são do guardião, de 29/12
- **R4 a R7:** o teste da ação na linha da `painel-de-noticias`; as duas condições da falha da marca; quais são as nove respostas; e o que acontece se o PR não
  for incorporado

**`guardiao-appsec`, leitura só do diff de documentos, depois das correções R1 a R7: APROVADO COM RESSALVAS** · bloqueante 0 · alta 0 · média 0 · baixa 1 ·
informativa 3. Corrigidas:

- **Achado 1 · AS-01 · baixa:** faltavam os registros que a §5 pede no uso do segredo da Vercel. Estão acima
- **Achado 2 · AS-01 · informativa:** a rota `/entrar` e o desvio da primeira execução. Estão acima, como desvios
- **Achado 3 · AS-11 · informativa:** a frase da ação repassada não citava a marca. Cita
- **Achado 4 · AS-01 · informativa:** o aviso de não copiar os cabeçalhos do link, no texto que a diretoria lê. Na lista da `aceite-da-r3`

Os pedidos dele: P1, `npm audit --audit-level=high`, 0 vulnerabilidades, código 0; P2, `npm audit --omit=dev`, 0, código 0; P3, no log da execução, os 18
endereços de navegador são de `https://cdn.playwright.dev/`, com WebKit 27.2 (`2413`), Chromium 161.0.8219.4 (`1260`) e FFmpeg (`1013`).

**Estas últimas correções não foram relidas pelos dois:** seria a quarta rodada do `revisor` na change. Vai ao gestor no Portão 2 do grupo.

**Do gestor, ainda sem registro:** a execução da agenda da Vercel (obrigação 1) e as variáveis de sistema no painel dela (6), que a prévia já prova.

**Registrado depois**, pela `painel-de-noticias`, a primeira do terceiro grupo (29/12/2026). Fonte: as entregas das 02:43 e das 16:17 e a resposta do gestor
das 15:32, na ponte.

**As medidas do sha final, `860683ec9650d02ed4c71c707201463a3f729ce0`** (CI, execução 52457541087, verde): `npm test` 4509; specs 20 de 20; banco 684;
painel 114; ponta a ponta 520 + 380 + 50 + 18 = 968, com 28 pulados; 100 em desempenho e acessibilidade nas 30 execuções; os três jobs só da `main`,
pulados. A prévia dele, `portal-liacup-exxwuptud-liacup1.vercel.app`: oito rotas do P23 com os cabeçalhos de cada lado; a conta de teste entrou,
continuou ao recarregar, saiu com 0 cookies e foi apagada. A busca do valor do segredo da Vercel nos 5 commits, na árvore e no índice: código 1, saída vazia.

**A agenda da Vercel (obrigação 1), vista pelo gestor em 29/12/2026:** três horários ativos (`/` às 11h, `/noticias` às 17h e `/eventos` às 23h UTC),
marcados como legado, com a coluna de execuções vazia. **Não verificada**; ele a leva ao Gabriel com o lançamento da R2.

## Portão 2 do grupo · aprovação do gestor, literal (29/12/2026 15:32, na ponte)

> **Portão 2 do grupo aprovado pelo gestor no sha `860683ec9650d02ed4c71c707201463a3f729ce0`.**
>
> - **Q1 (a).** Li o diff `64a8578..860683e` inteiro: só texto, em quatro arquivos (PLANO, `SEGURANCA.md`, o `relatorio.md` da `enderecos-do-painel` e o
>   README de `src/app/(painel)`). Está certo, e a aprovação vale sem a quarta rodada.

## O merge e o depois (tarefa 7.2)

- **O merge:** PR 46 incorporado em 29/12/2026 15:50 por `g-andradd`, com o `headRefOid` `860683e` lido antes e depois, igual ao aprovado, e a base `main`.
  Commit de merge `7626ceee46730acedd8a57000907cbb58c01a0ae`, com a mesma árvore do sha aprovado (`55be439`). A branch foi apagada no remoto
- **O CI da `main`, execução 52589900217:** vermelho na 1ª tentativa, no job Banco e painel, e por causa dele no `Verificacoes`. O erro, literal:
  `failed to bind host port 0.0.0.0:54324/tcp: address already in use`. O Gabriel rodou de novo o que tinha falhado, e a 2ª tentativa ficou verde em
  todos os jobs, com 684, 114, 4509, 968 e 28 pulados
- **Obrigação 4:** "Tipos do banco" verde na `main`, com a ferramenta nova, e também "Build para a barreira da chave" e "Chave fora do pacote"
- **Produção:** publicação 8939323225, `success`, no sha do merge. O `www` em "Portal em construção"; o painel desligado, com 307 para a página inicial e sem
  cookie
- **Q2 (a) do gestor, 29/12/2026 16:55:** as portas do banco de teste saem da faixa de saída do Linux, na `painel-de-noticias`, tarefa 1.1
- **Obrigação 5: não feito, à espera do domínio.** A Parte 1, na Vercel, foi feita pelo gestor em 29/12/2026 16:52: `painel.liacup.com.br` em Production, como
  _Invalid Configuration_ até o CNAME existir. A Parte 2, no Registro.br, foi adiada pelo Gabriel em 29/12/2026 16:51, literal: "N tenho acesso. A conta ta no
  pc do meu irmao, ele nao consegue me mandar agr. vamos deixaer isso pro futuro. Quando eu conseguir o acesso eu te aviso e fazemos". As respostas e o
  certificado de `painel.liacup.com.br` passam à lista da `aceite-da-r3`, no PLANO

**O segundo grupo está fechado**, fora o domínio.

## Líder técnico — conferência de escopo

Depois de cada passagem: índice vazio, HEAD `d12860f`, 245 commits alcançáveis, `main` remota `49378ac`, a branch remota em `d12860f` e a conferência do
ambiente com 0. O conjunto `21128245` foi lido ativo e sem dispensa.

- **`especificador`, `guardiao-visual` (1.3 e 4.3), `dev-dados`, `dev-frontend`, `qa-acessibilidade`, `revisor` e `guardiao-appsec`:** nenhum arquivo fora do escopo
- **O que o líder técnico escreveu com um agente trabalhando:** os documentos e os dois roteiros da 5.1, durante a passagem do `dev-dados`, que os notou
- **O `qa` e o `guardiao-visual` leram o estado do repositório** uma vez, só leitura, que a barreira permite, contra a instrução do líder técnico

### 6.1 · a conferência final, de um `npm ci` limpo, um comando de cada vez, depois das correções da revisão

| Comando | Código | Contadores | Base, em `d12860f` |
| --- | --- | --- | --- |
| `npm ci` e `npm audit` | 0 e 0 | 0 vulnerabilidades | 0 |
| `npm run verificar` | 0 | tipos, lint, formatação e estilos | 0 |
| `openspec validate --all --strict` | 0 | 21 de 21 | 21 |
| `npm test` | 0 | 106 arquivos, 4536 de 4536 | 4447 |
| `npm run build` | 0 | sem contador | 0 |
| `npx playwright test --trace off` | 0 | 968 passaram, 28 pulados, 996 casos | 967 e 28, 995 |
| `npm run test:painel:local` | 0 | 114 de 114 · contas 0 e 0, 96 criadas | 106 |
| `npm run test:painel` | 0 | 111 passaram, 3 pulados · contas 0 e 0, 73 criadas | 103 e 3 |
| `npm run test:banco:local` | 0 | 684 de 684 · 469 fatos | 684 · 469 |
| `npm run test:banco` | 0 | 683 passaram, 1 pulado | 683 e 1 |
| `npm run banco:rls` | 0 | 469 fatos, iguais aos da lista | 469 |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | 100 nas 30 execuções; 6 de 6, 1 de 1 e 3 de 3 páginas | 100 |
| `npm run prints:site`, sem e com a R2 | 0 e 0 | 12 e 16 prints | 12 e 16 |

Antes do `test:desempenho` e do `prints:site`, o build deles é o de `node scripts/construir-com-banco-falso.mjs` (0). A diferença contra `d12860f` em
`.github`, `package.json`, `package-lock.json` e `supabase/migrations` é vazia. Uma primeira execução parou no começo, pelo líder técnico, para a
revisão ser corrigida antes; só esta vale.

### 5.1 · os documentos

Feita pelo líder técnico em 29/12/2026: README, `SEGURANCA.md` 3.27 (§3 e §7, 308 arquivos), `REFERENCIA-VISUAL.md` §7, PLANO, `src/lib/supabase/README.md`,
`PADROES-DE-CODIGO.md` §1 (o contexto em `lib/utils`, pedido pelo revisor, fora do "Impacto" da proposta) e os roteiros do fechamento e do Resend. Nenhuma "Aprovação pendente" na §7.
