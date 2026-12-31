# Proposta · edital-como-arquivo

14 tarefas, de um limite de 15. O texto supõe as opções recomendadas nas Qn.

**Lugar no grupo:** terceira change do quarto grupo, na branch `feat/r3-eventos-e-edital`, a partir do `14217cf`. **Não fecha o grupo** (mudou em
31/12/2026, pela palavra do Gabriel: "quero mais entregas por PR"): o PR único vem depois da sexta change.

## Por quê

O edital é o documento que decide quem entra na liga, e hoje o portal não tem onde oferecê-lo. Esta change deixa a diretoria pôr o PDF no site pelo painel, trocar e
tirar, e quem visita `/processo-seletivo` passa a baixá-lo, sabendo antes o número, o tipo e o tamanho.

## Regras desta change

- **A. Em produção nada muda agora.** O site continua em construção, e o painel, desligado.
- **B. Nenhuma escrita, conta ou dado pessoal em produção por agente.** O Edital 02/2026 verdadeiro só entra numa conferência, e fica fora do Git.
- **C. Sem edital, ou com o painel desligado, a página é a de hoje,** com 0 pixels diferentes. O retrato da R1 não muda.
- **D. Um edital de cada vez.** O portal guarda no máximo dois arquivos: o que está no site e um à espera. O original é da liga.

## O que quem visita vê

| Caso | Na faixa do topo de `/processo-seletivo` |
| --- | --- |
| Sem edital | Igual a hoje |
| Com edital e inscrições fechadas, o único estado que existe | O selo, o título e o aviso de hoje; depois do aviso, "Baixar o edital (PDF)" e "Edital 02/2026, para consulta · 1,2 MB" |
| Banco fora, sem resposta guardada | O de hoje, e "Não foi possível conferir agora se há um edital para baixar." |

"Inscrições fechadas" vem antes, e "para consulta", ao lado do botão. Não aparecem "vigente", "aberto" nem data. O arquivo desce como anexo, com o nome
`edital-liacup-02-2026.pdf`, montado pelo portal.

## O que a diretoria faz

| Tela | Em `painel.liacup.com.br` | Na prévia |
| --- | --- | --- |
| Processo seletivo | `/processo-seletivo` | `/painel/processo-seletivo` |
| Confirmar a publicação | `/processo-seletivo/publicar` | `/painel/processo-seletivo/publicar` |
| Confirmar a retirada | `/processo-seletivo/tirar-do-ar` | `/painel/processo-seletivo/tirar-do-ar` |
| Confirmar o descarte | `/processo-seletivo/descartar` | `/painel/processo-seletivo/descartar` |

1. **Enviar:** o número, que é o único texto, e o PDF. O arquivo fica à espera, e nada vai ao site.
2. **Publicar:** a confirmação mostra como fica, e o botão da amostra baixa o PDF, para conferir. Ela diz qual edital sai e oferece baixá-lo, para guardar. A troca é uma gravação só: nunca há dois no site, nem um instante sem nenhum.
3. **Tirar do ar e descartar:** a confirmação diz que o arquivo é apagado e que não há volta.

## Trocar e tirar: quem ainda alcança o antigo

O arquivo antigo é apagado do portal. Pelo endereço antigo, ele ainda pode abrir por até cerca de 2 minutos, que é a soma das duas cópias de 60 segundos. Depois, o
endereço antigo leva a `/processo-seletivo`, onde está o edital que vale. Quem já baixou continua com a cópia, e um buscador pode ter a dele.

## O arquivo

- **É recusado, cada caso com a própria frase:** vazio ou acima de 3,5 MB; o que não é PDF por dentro; cortado; com senha ou proteção; com programa, arquivo anexado,
  envio de formulário ou ordem de abrir outro programa.
- **A conferência não alcança:** se o conteúdo é mesmo o edital; um PDF feito de propósito para enganá-la; para onde vai um link; uma página quebrada no meio. Ela não é
  antivírus. O que protege além dela: só a diretoria envia, e o arquivo desce como anexo.
- **Autor e programa** ficam nos dados internos, e a tela avisa (Q4).
- **Dado pessoal:** pode trazer o nome de quem assina. Telefone, e-mail pessoal, CPF e lista de pessoas inscritas não entram; a tela avisa, e ninguém confere por ela.

## Peso e cota

- **3,5 MB,** porque o pedido ao portal vai até 4 MB, e a resposta da Vercel, até 4,5 MB. Edital de texto costuma ter bem menos (estimativa, sem medida).
- **No Supabase,** baixar não gasta a cada pedido: cada servidor lê o arquivo uma vez e guarda enquanto ele for o do site.
- **Na Vercel,** 100 GB por mês dão perto de 80 mil downloads de 1,2 MB, ou 28 mil no teto. Quem insistir de propósito gasta essa cota: limite declarado.

## Critérios de aceite

1. Uma pessoa com conta envia, publica, troca, descarta e tira o edital pelas telas, com e sem JavaScript, no computador e no celular.
2. O site muda na visita seguinte a publicar e a tirar do ar, e o botão da página nova nunca entrega o arquivo antigo.
3. Cada tipo de arquivo recusado mostra a frase dele, e nada é gravado.
4. Pedido sem sessão, sem papel, sem origem, com versão antiga ou que não vale para o estado de agora não muda nada.
5. O arquivo à espera não abre para quem visita, nem com o endereço certo.
6. Sem edital, e com o painel desligado, a página do site tem 0 pixels diferentes da base.
7. A `0026` tem o caminho de volta ensaiado.
8. Telas novas com 0 violações do axe, 0 rolagem nas nove janelas e alvos de 44 px.
9. O Edital 02/2026 verdadeiro passa na conferência antes do PR.
10. A suíte inteira com código 0 e nenhum caso a menos que na base. **Mudou em 31/12/2026, por ordem do Gabriel:** cumpre-se no CI do PR do grupo, e a rodada na
    máquina fica para a `aceite-da-r3`. No Portão 2 local vale só o que foi tocado.

## Questões para o Portão 1

Os desenhos estão em `C:\Projetos\liacup-ponte\previa-edital-como-arquivo\`, em 390 e 1280.

**Q1. O que acontece com o edital antigo?**

- (a) É apagado ao trocar e ao tirar, com aviso antes · custo: quem quiser o antigo de volta precisa ter guardado o arquivo.
- (b) Fica guardado como arquivado, com restaurar · custo: lista, mais uma ação e mais telas, que não cabem nesta change; e o nome de quem assinou fica guardado sem uso.
- Recomendo (a), porque o original é da liga. Ela pede uma exceção na regra de que conteúdo do site se arquiva, e a spec `camada-de-dados` passa a dizê-la.

**Q2. Onde fica o botão no site?**

- (a) Na faixa, depois do aviso, onde o protótipo o põe (desenho 2) · custo: fica perto do lugar de "Fazer inscrição", e quem distingue é o aviso e "para consulta".
- (b) Depois das etapas (desenho 3) · custo: sai do lugar do protótipo, e no celular só aparece depois de rolar.
- Recomendo (a), porque é o protótipo aprovado, e o aviso de inscrições fechadas é lido antes.

**Q3. A página da R1 pergunta ao banco quando?**

- (a) Só com o painel ligado; até lá, é exatamente a de hoje · custo: desligar o painel numa emergência tira também o edital do site.
- (b) Sempre · custo: uma página da R1 passa a depender do banco antes de existir painel.
- Recomendo (a), porque sem painel não há como pôr um edital.

**Q4. Autor e programa dentro do PDF?**

- (a) A tela avisa, e o arquivo vai como está · custo: o nome de quem fez o arquivo pode ir junto, se ninguém limpar antes. O README diz como.
- (b) O portal regrava o arquivo sem eles · custo: uma dependência nova que abre arquivo de fora (a manutenção da mais conhecida está a conferir) e o risco de quebrar
  assinatura e aparência.
- Recomendo (a), porque o edital vai ao ar igual ao que a liga assinou.

## O tempo dos testes do painel

Estimativa sobre o número medido; a conta está no design (D11). Limites: 8,5 min na máquina e 8 no CI.

| Parte | Medido na máquina | Máquina, depois | CI, depois |
| --- | --- | --- | --- |
| Os que rodam juntos | 7 min 19 s | de 7,8 a 8,0 min | de 7,3 a 7,8 min |
| Os em série | 4 min 59 s | de 5,3 a 5,5 min | de 5,5 a 6,2 min; na conta mais dura, até 8,0 |

**A saída escolhida não mexe no CI nem corta teste:** o caminho inteiro roda com os que rodam juntos, num arquivo só; as recusas do PDF ficam nos testes rápidos, sem
navegador; e o WebKit faz 2 dos 4 caminhos. **Cabe na conta provável e fica no limite, sem folga, na mais dura;** a nota 1 do revisor soma perto de 0,1 min e pode
passar um pouco de 8. O CI só se mede no PR. Passar de 8 não o deixa vermelho, mas para a change e vai ao gestor. A segunda saída, uma terceira parte no CI, é do Gabriel.

## Se estourar, o que sai primeiro

1. "Descartar" como tela própria: o próximo envio já substitui o que está à espera.
2. Mais que isso, a change para e vai ao gestor. A conferência do PDF, a troca numa gravação só e as três regras de quem visita não saem.

## Fora de escopo

- **O estado das inscrições, o cronograma e o link do formulário.** Ficam para a `estado-das-inscricoes`, a quinta do grupo
  (gestor, 31/12/2026). Enquanto ela não existir, publicar o edital de um processo novo deixa a página dizendo "Inscrições fechadas" ao lado dele. A confirmação e o README avisam.
- Dizer que um edital é retificação de outro: o número não diferencia.
- Mais de um edital no site, histórico e guardar quem publicou.
- Mexer na inicial, no CI ou no limite de 4 MB do pedido.

## Capacidades

- **Nova:** `edital-em-pdf`.
- **Mudam:** `pagina-processo-seletivo`, `camada-de-dados`, `entrada-no-painel`, `publicacao-do-site`, `painel-de-noticias` (só o menu), `equipe-de-agentes` (os testes por change e o tamanho do grupo, por ordem do Gabriel de 31/12/2026) e `fundacao-e-ci` (só a exceção
  da porta pública).
- **Não mudam:** `pagina-inicial`, `painel-de-eventos` e `escrita-de-conteudo`, cuja regra da origem já vale para toda ação que grava.

## Impacto

- **Banco:** migração `0026`: a tabela `edital`, de uma linha, e o armazenamento `editais`. Em produção, pelo Gabriel, depois da `0024` e da `0025`.
- **Código:** a página do processo seletivo, uma seção nova no painel e duas portas de download.
- **Dependências e CI:** nenhuma mudança.
- **Documentos:** `SEGURANCA.md`, `DADOS-PESSOAIS.md` (§1.8 nova, §2 e §3), `REFERENCIA-VISUAL.md` §7, PLANO e README.
