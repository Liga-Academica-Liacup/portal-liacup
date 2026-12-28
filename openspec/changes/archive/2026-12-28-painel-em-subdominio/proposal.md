# Proposta · painel-em-subdominio

15 tarefas: é o limite, sem folga. O texto supõe a opção recomendada em cada Qn.

**Lugar no grupo:** é a segunda do segundo grupo, na branch `claude/project-thread-tpvf0x`, a partir do `3dd34eb`. **Não fecha o grupo e não
abre PR.** Termina no Portão 2 local. Quem fecha é a `painel-de-noticias`.

## Por quê

O painel vai morar em `painel.liacup.com.br`, separado do site público (Gabriel, 26/12/2026 17:05). Cada endereço cuida de uma coisa só: a
sessão da diretoria fica longe das páginas públicas, e as telas novas já nascem no lugar certo. O projeto da Vercel continua um só.

## Regras desta change

- **A. Nada muda para o visitante.** O site continua em construção em produção, o painel continua desligado, e nenhum endereço do painel
  aparece no site. Provado por teste e por prints.
- **B. Nenhuma escrita, conta ou dado pessoal em produção por agente.** Contas só no banco local e no projeto de teste.
- **C. Separar não é afrouxar.** Se a separação exigir afrouxar um teste ou uma verificação do CI, a change **para e vai ao gestor**.

## O que muda

| Quem pede | No endereço do site | Em `painel.liacup.com.br` |
| --- | --- | --- |
| `/painel` e o que vem abaixo | página não encontrada, com o painel ligado ou não | abre, com o painel ligado |
| Uma página do site, como `/sobre` | igual a hoje | página não encontrada, sem o menu do site |
| `/` | igual a hoje | leva a `/painel` |
| Qualquer endereço, com o painel desligado | igual a hoje | leva ao site (Q3) |

1. **A separação pelo endereço**, no interruptor e, de novo, em cada página e ação do painel. Os caminhos continuam `/painel/...`.
2. **O cookie da sessão** só no endereço do painel, com um nome que o navegador protege (Q2).
3. **Cabeçalhos próprios do painel**: política de conteúdo mais fechada, sem guarda e sem indexação, e regra de buscador própria.
4. **O e-mail da troca de senha** apontando para o endereço do painel, no banco local agora e nos dois projetos pelos passos de painel.
5. **Três acabamentos de tela:** o formulário da troca sai depois de "sem acesso"; o aviso que chega pelo endereço aparece uma vez; e "Criar
   uma senha nova" ganha "Voltar para a entrada". Nenhum texto novo.
6. **O `prints:site`** deixa de falhar com a R2 ligada. O conserto é no comando; o site não muda.
7. **Os três pontos de texto da Q9 (a)** da `atualizar-dependencias`, na primeira tarefa.
8. **O `roteiro-do-fechamento.md`**, com o domínio na Vercel e o CNAME no Registro.br.

## Critérios de aceite

1. Os endereços dos dois lados, contados, respondem como a tabela, com o painel ligado e desligado. O teste foi visto falhando antes.
2. O cookie vai ao endereço do painel e não vai ao do site, visto no navegador.
3. Uma ação do painel chamada pelo endereço do site não acontece, mesmo com a primeira trava retirada.
4. Os cabeçalhos do painel em toda resposta dele que passa pelo interruptor, e 0 violações da política de conteúdo.
5. As páginas públicas iguais: 0 pixels diferentes, e o retrato da R1 sem mudança.
6. `npm run prints:site` com código 0 e 16 prints com a R2 ligada, e 12 com ela desligada.
7. A suíte inteira com código 0 e nenhum caso a menos que na base.

## PEDE AO GABRIEL

- **No fim do grupo, depois do merge:** o CNAME no Registro.br e, se o gestor não o fizer, o domínio na Vercel, pelo roteiro.
- **No projeto de teste do Supabase:** a _Site URL_ em `http://painel.localhost:3000`, dele ou do gestor com permissão. Não segura a change.
- **Só se o gestor achar que muda o que a liga aprovou:** o aval aos prints dos três acabamentos.

## Questões para o Portão 1

**Q1 (gestor). Como provar nas prévias, que não têm subdomínio.**

- (a) O endereço do painel fixo no código, e a prévia reconhecida pela variável que a própria Vercel escreve (`VERCEL_ENV`): só nela o site e
  o painel ficam no mesmo endereço. Sem a variável, vale a separação · custo: a prévia prova só o painel junto do site. A separação se prova na
  máquina e no CI e, em produção, depois do DNS. E é preciso conferir que a variável está ligada no projeto.
- (b) Uma variável nossa com o endereço do painel em cada ambiente · custo: mais um valor para a diretoria manter, e um valor errado em
  produção juntaria os dois lados ou tiraria o painel do ar.
- Recomendo (a), porque nenhuma configuração nossa, certa ou errada, desfaz a separação em produção.

**Q2 (gestor). O cookie da sessão.** Hoje ele se chama `liacup-painel` e vale só para `/painel`.

- (a) O nome `__Host-liacup-painel`, valendo para o endereço inteiro do painel. O navegador recusa esse nome se o cookie tentar valer para o
  domínio todo, e outro endereço do domínio não consegue plantar uma sessão falsa · custo: na prévia, ele acompanha também as páginas públicas.
- (b) Como hoje · custo: a proteção contra o cookie plantado não existe.
- Recomendo (a), porque a regra é do navegador, e o custo só existe na prévia.

**Q3 (gestor). O que `painel.liacup.com.br` mostra com o painel desligado, ou com o site não publicado.**

- (a) Leva qualquer endereço ao site, por um desvio temporário, como um atalho · custo: quem digitar o endereço antes da hora cai na página em
  construção, sem explicação.
- (b) A página de não encontrada · custo: parece defeito, e com o site não publicado ela seria a página do framework, em inglês.
- Recomendo (a), porque não diz nada sobre o painel e não parece quebrado.

**Q4 (gestor). A rotina dos avisos de segurança dos pacotes**, para antes da entrega final. Aqui só se decide a forma.

- (a) Um fluxo agendado no GitHub, separado do CI, uma vez por semana, com o `npm audit`. Fica vermelho com aviso alto ou crítico, e o GitHub
  manda o e-mail a quem mexeu na agenda por último. Feito numa change curta, com o que fazer escrito no README · custo: essa change; e o
  GitHub desliga a agenda depois de 60 dias sem atividade no repositório, então a passagem de gestão precisa conferir se ela está ligada.
- (b) `npm audit` no CI, só avisando · custo: não roda quando não há alteração, que é o caso que falta cobrir.
- (c) Conferência manual, uma vez por mês, com nome e data · custo: depende de alguém lembrar, numa diretoria que muda todo ano.
- Recomendo (a), porque é a única que avisa sozinha.

## Para o gestor saber

- **O DNS e o domínio podem esperar o merge do grupo, e vão depois dele**: primeiro a Vercel, que dá o valor do CNAME, e depois o
  Registro.br. Assim, o CNAME nunca aponta para um projeto que não tem o endereço.
- **O nome do painel fica público.** O DNS e os registros de certificado mostram que `painel.liacup.com.br` existe. Esconde-se o que há nele.
- **O `prints:site` tira 28 dos 30 prints.** São 6 páginas com a R2 desligada (12) e 8 com ela ligada (16). Os 2 da página em construção nunca
  foram dele, que só abre o site publicado: saem pela ferramenta do `guardiao-visual`, como antes.
- **O desvio e o "Voltar ao site" vão a `https://liacup.com.br`**, o endereço oficial que o código já usa. Hoje ele passa por mais um desvio, até
  o `www`. Com o `www` fixo, os dois ficariam velhos quando a `lancamento-r1` inverter os endereços.
- **Alguns testes mudam de valor esperado, e isso não é afrouxar:** o nome e o alcance do cookie, a origem do painel nos testes e o endereço
  do link do e-mail. A lista está no design, D9. Fora dela, vale a regra C.
- **Não ensaiado:** a página de não encontrada do painel, o cookie com a sessão de verdade, a política sem imagem embutida e a suíte inteira em
  `painel.localhost`. Na máquina, a parte trabalhosa é a dos testes que pedem fora do navegador (design, D9).

## Passa à `painel-de-noticias`

As cinco obrigações do fim do segundo grupo, que já estão no PLANO, com a 5 confirmada (o DNS e o domínio, **depois** do merge), e mais três:
o painel junto do site conferido na prévia, com os cabeçalhos novos; a variável da Vercel conferida no painel dela, pelo gestor; e, depois do
DNS, `painel.liacup.com.br` conferido em produção.

## Fora de escopo

Ligar o painel ou publicar o site; qualquer conta em produção; o Resend; a verificação em duas etapas; as telas de notícias e de eventos; a
rotina da Q4; a inversão entre `www` e `liacup.com.br`; subdomínio nas prévias; qualquer texto novo; e a troca das skills do OpenSpec.

## Se não couber

Coube em 15 sem juntar trabalho de donos diferentes, mas sem folga. Se o Portão 1 acrescentar tarefa, saem para uma change própria,
`acabamentos-do-painel`, os três acabamentos e o `prints:site`. A separação fica com 14, e as tarefas de tela e de prints, menores.

## Capacidades

- **`publicacao-do-site`:** 2 requisitos novos e 1 modificado.
- **`entrada-no-painel`:** 2 novos e 2 modificados.
- **`cabecalhos-de-seguranca`:** 1 novo. **`seo`:** 1 novo e 1 modificado. **`fundacao-e-ci`:** 1 modificado.

## Impacto

- **Código:** `src/proxy.ts`, `src/lib/utils/`, `src/lib/supabase/`, `src/app/` (a página de não encontrada, os robôs, o mapa e o painel),
  `src/features/entrada/`, `supabase/config.toml`, `scripts/prints-do-site.mjs`, um comentário do `next.config.ts` e `tests/`.
- **Nenhuma dependência nova, nenhuma migração, nenhuma mudança no CI.**
- **Documentos:** README, um comentário do `.env.example`, `SEGURANCA.md`, PLANO, `REFERENCIA-VISUAL.md` e o `roteiro-do-resend.md` arquivado.
- **Guardião:** checklist inteiro, porque o diff toca a lista do gatilho.
