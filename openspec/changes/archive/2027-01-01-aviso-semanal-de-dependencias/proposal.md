# Proposta · aviso-semanal-de-dependencias

8 tarefas, de um limite de 8. O texto supõe a opção recomendada na Q1.

**Lugar no grupo:** sexta e última do quarto grupo, na branch `feat/r3-eventos-e-edital`, a partir do `d63d079`. **Fecha o grupo.** O PR único não se abre nesta change antes das
respostas do Gabriel.

## Por quê

O `npm audit` só roda quando alguém trabalha numa change. Se o projeto ficar parado, uma falha de segurança publicada num pacote não chega a ninguém. A diretoria muda todo ano, e
quem mantém o site não é da área de tecnologia: o aviso tem de vir sozinho, e dizer em português o que fazer.

## O que muda no site

**Nada.** Nenhuma página, rota, texto de tela, banco, pacote ou configuração de publicação muda.

## O que muda

1. **Um fluxo semanal no GitHub, separado do CI.** Toda segunda-feira às 10:37 UTC (07:37 em Brasília; o GitHub pode atrasar), e pelo botão manual. Só na `main`, nunca em alteração
   proposta nem em envio. Sem segredo, sem ambiente, só com leitura do conteúdo, e sem instalar pacote.
2. **Três resultados, e só o primeiro é verde:**

   | Resultado | Cor | Código | Quando |
   | --- | --- | --- | --- |
   | `SEM AVISO` | Verde | 0 | Nenhum aviso alto ou crítico. Os menores aparecem contados |
   | `COM AVISO` | Vermelha | 1 | Pelo menos um aviso alto ou crítico |
   | `NAO CONFERIDO` | Vermelha | 2 | O serviço do npm não respondeu, ou a resposta não se lê |

3. **A saída diz** cada pacote, a gravidade, se ele chega ao site ou é só de desenvolvimento, e se há versão corrigida.
4. **O README diz o que fazer** quando fica vermelho, a quem pedir ajuda, e que o site não sai do ar por isso.
5. **O teste que procura frase solta nas telas do painel** passa a ver as que hoje escapam. Medido nas 126 telas: 0 frases soltas. Não há o que consertar.
6. **Quatro sugestões de uma linha** da `estado-das-inscricoes` (design, D6).
7. **A pasta do Gabriel,** com tudo o que ele confere de uma vez: no máximo 12 imagens, os textos provisórios e o roteiro das quatro migrações.

## Critérios de aceite

1. Com o serviço do npm fora do ar, o resultado é `NAO CONFERIDO`, com código 2. Nunca `COM AVISO`, e nunca verde.
2. Um aviso moderado, sozinho, não deixa vermelho. Um alto deixa, e a saída diz onde o pacote chega.
3. Nenhum título nem mensagem vindos do npm aparecem na saída.
4. O fluxo só tem os dois gatilhos, não cita segredo nem ambiente e não instala pacote. Um teste cobra isso.
5. `git diff d63d079 --stat -- .github` mostra um arquivo só, o novo. `package.json` e `package-lock.json` não mudam.
6. O teste das frases fica vermelho com cada uma das formas que hoje escapam, e verde com as telas de hoje.
7. Uma pessoa sem formação em tecnologia acha no README o que fazer em cada um dos dois vermelhos.

## Questão para o Portão 1

**Q1. Trocar agora as skills do OpenSpec, da 2.1.0 para as da 2.4.2?** O pacote está pronto e comparado, fora do repositório (design, D7).

- (a) Atualizar agora: o `guardiao-appsec` audita o pacote, e o Gabriel o copia para `.claude/skills/`, sem segurar o PR · custo: a auditoria, um passo do Gabriel, e uma skill nova
  que ensina a mudar o `openspec/config.yaml`, onde estão os dez princípios, sem passar pelo portão.
- (b) Ficar com as de hoje, e rever na próxima troca de versão do OpenSpec · custo: a demonstração de que ninguém editou as skills à mão continua a pedir a 2.1.0, numa
  cópia fora do repositório.
- Recomendo (b), porque as de hoje funcionam com a 2.4.2, e o que entra traz mais atrito com os portões do que ganho.

Com a (b), ninguém audita o pacote. Com a (a), a auditoria entra na tarefa 7, e as tarefas continuam oito.

## Fora de escopo

| O que fica fora | Por quê |
| --- | --- |
| Mudar o `ci.yml` ou o `banco-acordado.yml` | Decisão do briefing |
| Atualizar pacote, ou abrir alteração proposta sozinho | O fluxo só avisa. Quem corrige é uma change |
| Avisar por outro canal, como e-mail próprio | Pediria segredo. O aviso é o do GitHub |
| Conferir as ações do GitHub, o Node e a instalação global do OpenSpec | O `npm audit` não os vê. Limite declarado abaixo |
| Copiar o pacote das skills | É do Gabriel, e só com a Q1 (a) |
| As sugestões com mais de uma linha, e o Purpose da `pagina-processo-seletivo` | O briefing pede só as de uma linha; e o Purpose é spec em vigor, que o delta não alcança |
| O formulário que perde o que foi digitado quando a gravação não acontece | Vai para a `aceite-da-r3`. Aqui, só a linha no PLANO |
| Abrir o PR | Espera as respostas do Gabriel |

## Limites conhecidos

- O aviso só vê **falha já publicada**, e só em **pacote que está no `package-lock.json`**.
- Ele não vê as ações do GitHub, o Node nem a instalação global do OpenSpec.
- Em repositório público, **60 dias sem atividade** desligam a agenda, sem deixar nada vermelho.
- **O e-mail do GitHub** vai a quem mexeu no fluxo por último, hoje a conta do Gabriel. Ele é igual nos dois vermelhos: quem distingue é a saída.
- **O fluxo só roda de verdade depois do merge.** Até lá, a prova é o comando na máquina e o teste que lê o arquivo do fluxo.

Os 60 dias e o e-mail ficam também na passagem de bastão da R5.

## Segurança

- **O guardião confere o checklist inteiro.** Pela §5 do `SEGURANCA.md`, decide a lista de arquivos, e esta change toca `.github/`, `scripts/` e a spec `fundacao-e-ci`.
- Nenhum segredo entra, nenhuma ação nova e nenhum pacote novo. O pedido vai só ao registro oficial do npm, com a lista de pacotes, que já é pública no repositório.
- O texto que vem do npm é tratado como dado: o que não couber no formato fixo não é impresso.

## Capacidades

- **Muda:** `fundacao-e-ci`, com dois requisitos novos, o aviso semanal e a saída dele, e um mudado, o das permissões mínimas.
- **Não muda:** nenhum requisito em vigor fala do teste das frases do painel, e por isso ele não pede delta.

## Impacto

- **CI, banco, pacotes e site:** nenhuma mudança.
- **Arquivos novos:** o fluxo, o comando, as funções dele e o teste.
- **Agentes:** `guardiao-visual` não entra, porque nenhuma tela muda. As imagens da pasta do Gabriel são de telas já conferidas nas changes delas.
- **Documentos:** README, `SEGURANCA.md`, `DADOS-PESSOAIS.md`, `PADROES-DE-CODIGO.md` e PLANO.
