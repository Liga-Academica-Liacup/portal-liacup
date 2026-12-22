# Proposta · pagina-eventos (R2-4)

14 tarefas, dentro do limite: a change não se divide. Se a sessão não couber, vale a divisão do briefing (os e2e mais
fortes e os acertos de texto do item 6, tarefas 3.7 e parte da 4.1, numa change curta logo depois).

## Por quê

O PLANO §7, R2, pede a página de eventos, "Próximos e anteriores". A camada de leitura já existe e já divide os eventos
pelo dia de Brasília; falta a tela. A `pagina-noticias` deixou pendências no mesmo padrão, que entram aqui.

## Regras desta change

- **A. A R1 continua igual.** `/eventos` entra pela marca "R2" na lista única: com a R2 desligada, fica fora do menu, do
  rodapé, do mapa do site e do ar, e nunca aparece na homologação da R1.
- **B. Nenhuma escrita em produção, nenhuma conta, nenhum dado pessoal, nenhum evento real.** Sem migração (Q1). Dados de
  exemplo só no banco local, nos testes e no projeto de teste.

## O que muda

1. **O registro** (tarefa 1.1): a entrega final da `pagina-noticias`, a conferência do gestor e os passos 3 a 5 do Gabriel.
2. **A página `/eventos`**, pela composição do protótipo: sobretítulo, título "Agenda da Liga", as abas "Próximos" e
   "Anteriores" como links com endereço próprio, e um cartão por evento, com data e hora de Brasília, título, descrição e
   local. Chega pronta do servidor, com JavaScript ou sem.
3. **O cartão com destino** (o link de inscrição) segue o padrão que o Gabriel aprovou nas notícias; sem destino, parado.
4. **Os estados** nenhum próximo, nenhum anterior e indisponível, pelo padrão que já existe (Q3).
5. **As pendências da `pagina-noticias`:**
   - uma segunda trava: com a R2 desligada, `/noticias` e `/eventos` respondem 404 por si, sem ler o banco (Q9 (b));
   - na spec `seo`, "página da lista" passa a querer dizer "página no ar" (Q11 (b));
   - o sinal na troca de aba e de filtro, nas duas páginas;
   - os três e2e mais fortes;
   - os acertos de texto: o comentário dos tokens, a "rodada 5" da §7 do `SEGURANCA.md` e o inventário da §5, que esta
     change toca (design D11).
6. **Dados de exemplo:** o evento próximo ganha um link de inscrição; o anterior fica sem.

## Decidido no design, para o gestor contestar se quiser

- **Evento gravado às 00h00 de Brasília não mostra hora** (D3): é o que o banco guarda quando não há horário, e "00h00"
  informaria uma hora falsa.
- **O ano aparece no quadro da data só quando não é o ano corrente** (D3): o protótipo não o mostra, e sem ele um evento de
  outro ano seria lido como deste. É uma diferença visual a classificar.
- **O `CarregandoNoticias` fica** até a `inicio-com-agenda-e-noticias`, que o usa ou o remove (D9).

## Critérios de aceite

1. Lado a lado do `guardiao-visual` em 390 e 1280 px contra o print da página Eventos, com cada diferença classificada;
   prints das duas abas, dos estados e do cartão (parado, mouse, foco, sem link), para o Gabriel.
2. E2e nas 7 larguras, com a R2 ligada e desligada, nos dois modos do `SITE_PUBLICADO`, com e sem JavaScript; axe 0;
   Lighthouse com desempenho ≥ 90, acessibilidade 100 e SEO 100 em `/eventos`.
3. Com a R2 desligada: `/eventos` fora do menu, do rodapé, do mapa e do ar, e as seis rotas da R1 idênticas, por teste.
4. O evento do dia nos dois lados da meia-noite de Brasília, por teste.
5. `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco`, `npm run test:banco:local`,
   `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com código 0.
6. P23 e a prévia da branch conferidos com a R2 ligada.

## PEDE AO GABRIEL

Nenhum passo em painel nem em produção. Antes do merge, ver os prints: as diferenças do protótipo, o sinal de troca e o
rótulo novo "Ver os próximos eventos" (os outros três ele já aprovou).

## Questões para o Portão 1

**Q1. O tipo, a hora de fim e a observação do cartão.** O protótipo mostra uma etiqueta ("Roda de conversa"), o horário de
início e fim ("19h00 – 21h00") e uma observação ("Aberto ao público"). A tabela `eventos` não tem nenhum dos três.

- (a) Sem os três até a R3: o cartão mostra só a hora de início · custo: três diferenças visuais a classificar; a migração
  entra com o painel, que é quem vai preencher os campos, e o PLANO registra a pendência.
- (b) Migração agora, com as três colunas · custo: um passo do Gabriel em produção; concessão, tipos, verificador e células
  de banco, o que passa de 15 tarefas e divide a change; a lista de tipos precisaria da liga.
- Recomendo (a), porque não há evento real antes do painel e é o cartão que o briefing descreve.

**Q2. A descrição de `/eventos` para o buscador.** O protótipo não tem abertura. A spec `seo` pede de 70 a 160 caracteres,
tirados do documento de conteúdo.

- (a) A frase do §2.0, da revisão da liga: "Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e
  discussões de artigos." (95 caracteres) · custo: ela não diz "agenda" nem
  "LIACUP"; o título da aba, "Eventos · LIACUP", diz.
- (b) Uma frase nova, provisória · custo: mais uma exceção pelo nome na spec e mais um texto para a liga aprovar.
- Recomendo (a), porque é texto da liga, cabe e dispensa exceção.

**Q3. Os textos e as abas nos estados.** Do protótipo, a confirmar com a liga: "Eventos" e "Agenda da Liga". Proponho,
todos provisórios:

| Estado          | Título                                           | Apoio                                                        | Ações                                         |
| --------------- | ------------------------------------------------ | ------------------------------------------------------------ | --------------------------------------------- |
| nenhum próximo  | "Nosso próximo encontro está sendo preparado."   | "Enquanto isso, acompanhe a Liga no Instagram @liacup.unb."  | "Acompanhar no Instagram"                     |
| nenhum anterior | "Nenhum evento anterior por aqui ainda."         | "Os encontros da Liga que já aconteceram vão aparecer aqui." | "Ver os próximos eventos"                     |
| indisponível    | "Não conseguimos carregar os eventos agora."     | "Tente de novo em alguns minutos."                           | "Tentar de novo" e "Acompanhar no Instagram"  |

O primeiro é a frase do §2.0 dividida no ponto, sem mudar palavra. O nome das abas para o leitor de tela: "Escolher entre
próximos e anteriores".

- (a) Esses textos, com as abas na tela nos três estados · custo: difere das notícias, que escondem o filtro no vazio e no
  indisponível.
- (b) Os mesmos textos, com as abas escondidas só no indisponível · custo: com uma aba fora e a outra ainda guardada no
  cache, quem visita não chega à que funciona.
- (c) Os mesmos textos, com as abas escondidas nos três, como nas notícias · custo: sem próximos, os anteriores ficam sem
  caminho.
- Recomendo (a), porque uma aba vazia ou fora não diz nada sobre a outra.

**Q4. O link de inscrição num evento anterior.** O briefing diz "com destino, o cartão inteiro clicável", sem separar as
abas.

- (a) Em "Anteriores", o cartão nunca tem link, mesmo com endereço gravado · custo: exceção à letra do item 4 do briefing.
  O evento do dia segue em "Próximos", com link, até a meia-noite.
- (b) O link vale nas duas abas · custo: leva a uma inscrição que já passou.
- Recomendo (a), porque o convite para se inscrever em algo que já aconteceu frustra quem clica.

**Q5. Dizer na tela que o link é de inscrição.** Sem a observação (Q1 (a)), nada no cartão avisa que clicar leva à
inscrição: o título só diz "(abre em nova aba)" ao leitor de tela.

- (a) No cartão com link, a linha "Inscrição prévia", que é a observação do protótipo, no lugar dela · custo: rótulo
  provisório; se um evento só tiver inscrição opcional, "prévia" pode soar obrigatória.
- (b) Só o ícone de link ao lado do título, como nas notícias · custo: quem visita descobre o destino depois de clicar.
- Recomendo (a), porque aproxima do protótipo e não pede coluna.

## Fora de escopo

A inicial com a agenda e as notícias (próxima change), o painel (R3), o aviso definitivo de banco indisponível
(`banco-sempre-acordado`), qualquer evento real, migração, imagem no cartão, paginação e `.claude/`.

## Capacidades

- **Nova:** `pagina-eventos` (8 requisitos).
- **Modificadas:** `publicacao-do-site` (1 modificado: o interruptor da R2 cobre as duas páginas), `seo` (1 novo, a
  definição de página da lista, e 1 modificado, o mapa do site), `pagina-noticias` (1 novo: o sinal na troca).

## Impacto

- **Código:** `src/features/eventos/`, `src/features/noticias/`, `src/componentes/padroes/`, `src/app/(site)/`, a lista
  única, `supabase/dados-de-exemplo.sql`, `tests/`. Nenhuma dependência nova.
- **Documentos:** `SEGURANCA.md` (§3, §5 e §7), `README.md`, PLANO.
- **Guardião:** checklist inteiro (`supabase/`, `SEGURANCA.md` e a spec `publicacao-do-site` estão na lista do gatilho).
