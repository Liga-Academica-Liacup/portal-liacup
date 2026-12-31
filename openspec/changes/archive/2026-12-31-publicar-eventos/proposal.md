# Proposta · publicar-eventos

15 tarefas, no limite e sem folga. O texto supõe as opções recomendadas nas Qn.

**Lugar no grupo:** segunda de três changes do quarto grupo, na branch `feat/r3-eventos-e-edital`, a partir do `de029fa`. Não fecha o grupo e não abre PR: o PR único
é da `edital-como-arquivo`.

## Por quê

A diretoria já escreve eventos no painel, mas ainda não consegue pô-los no site. Esta change entrega publicar, tirar do ar, arquivar e restaurar, com os mesmos passos e
as mesmas palavras das notícias. O tipo, a hora de fim e a observação, que o painel já guarda, passam a aparecer para quem visita.

## Regras desta change

- **A. Em produção nada muda agora.** O site continua em construção, e o painel, desligado. O que muda são as páginas da R2 e o painel, vistos na prévia.
- **B. Nenhuma escrita, conta ou dado pessoal em produção por agente.** Contas e exemplos fictícios, só no projeto de teste e no banco local.
- **C. As telas de notícias não mudam,** fora o lugar do "!" no erro de duas linhas ou mais. Prova: 0 pixels diferentes no resto.
- **D. Valor esperado de teste** só muda pela lista do design (D10), sem tirar conferência nenhuma.

## O que muda

| Tela | Em `painel.liacup.com.br` | Na prévia |
| --- | --- | --- |
| Confirmar a publicação | `/eventos/<identificador>/publicar` | `/painel/eventos/<identificador>/publicar` |
| Confirmar a retirada | `/eventos/<identificador>/tirar-do-ar` | `/painel/eventos/<identificador>/tirar-do-ar` |
| Confirmar o arquivamento | `/eventos/<identificador>/arquivar` | `/painel/eventos/<identificador>/arquivar` |

1. **As quatro ações**, em ícones na lista. Publicar, tirar do ar e arquivar pedem confirmação, com o cartão como fica no site. Restaurar é direto e volta sempre como
   rascunho; arquivar tira a marca de publicado.
2. **O evento que já passou** também se publica. A confirmação diz que ele aparece em "Anteriores".
3. **"Revisar e publicar"** no evento novo e no rascunho.
4. **O site muda na visita seguinte** ao publicar, tirar do ar, arquivar e salvar um evento que já está lá, em `/eventos` e na inicial.
5. **O cartão de `/eventos` e a linha da inicial** ganham o tipo e a hora de fim; a observação, só o cartão (Q1).
6. **A migração `0025`** apaga `noticias.imagem_url`, sem uso desde a `0023`, e se recusa se houver algum valor.
7. **As pendências:** o "!" no alto do erro, e as três notas da última revisão.

## Como fica o cartão mais cheio

Os desenhos estão em `C:\Projetos\liacup-ponte\previa-publicar-eventos\`, em 390 e 1280.

- **Em `/eventos`, cabe sem mudar o desenho:** o tipo acima do título; depois do local e da hora, a observação e, na linha de baixo, "Inscrição prévia".
- **Na inicial, o lugar da etiqueta passa a ter duas,** o tipo e "Inscrição prévia", uma embaixo da outra. A observação é a Q1, e o tipo comprido, a Q2.

## Critérios de aceite

1. Uma pessoa com conta publica, corrige, tira do ar, arquiva e restaura um evento pelas telas, com e sem JavaScript, no computador e no celular.
2. O site mostra cada mudança na visita seguinte nos quatro lugares: "Próximos", "Anteriores", próximos da inicial e últimos da inicial.
3. Restaurar nunca põe o evento no site, nem o que foi arquivado antes desta regra, ainda marcado como publicado.
4. Pedido sem sessão, sem papel, sem origem, com versão antiga ou fora da situação de partida não muda nada; campo a mais numa ação de situação não é usado.
5. Nenhuma combinação de tipo, fim, observação e inscrição deixa linha vazia.
6. A `0025` se recusa com um valor gravado; o caminho de volta está ensaiado; e o site do `b6c9734` funciona com o banco sem a coluna.
7. As telas novas com 0 violações do axe, 0 rolagem nas nove janelas e alvos de 44 px.
8. A suíte inteira com código 0 e nenhum caso a menos que na base. Nenhuma parte do painel passa de 8 min no CI nem de 8,5 na máquina.

## Questões para o Portão 1

**Q1. A observação na inicial.** O protótipo só a mostra em `/eventos`; o PLANO e a sua decisão 1 falam das duas páginas.

- (a) A inicial mostra o tipo, o fim e "Inscrição prévia"; a observação fica só em `/eventos` · custo: quem só vê a inicial não lê, por exemplo, "Aberto ao público", e o
  PLANO fica atendido em parte nesse ponto.
- (b) A observação também na inicial, numa linha embaixo do local · custo: uma linha que o protótipo não tem, cartões mais altos no bloco escuro, até 120 caracteres em
  cada um, e um ponto a mais para o aval do Gabriel.
- Recomendo (a), porque é o que o protótipo aprovado mostra, e "Ver agenda completa" leva a ela.

**Q2. O tipo comprido na inicial, em 1280.** Com 60 caracteres, a etiqueta numa linha só toma quase metade do cartão e espreme o título (terceira linha do desenho).

- (a) A coluna das etiquetas ganha uma largura máxima, e o tipo comprido quebra em duas ou três linhas · custo: um token novo, e uma etiqueta mais alta nesses casos. Os
  tipos curtos, como "Roda de conversa", ficam iguais ao desenho.
- (b) Sem limite, como no desenho · custo: o título quebra antes da hora.
- (c) Baixar o limite do tipo, de 60 para perto de 30 · custo: outra migração, porque a `0024` já não se edita, e um tipo cortado também em `/eventos`, onde cabe.
- Recomendo (a). Nada some, e o título continua sendo o maior texto do cartão.

## O tempo dos testes do painel

Estimativa, sobre o número medido. A conta está no design (D11).

| Parte | Medido na máquina | Máquina, depois | CI, depois |
| --- | --- | --- | --- |
| Os que rodam juntos | 6 min 17 s | de 6,9 a 7,2 min | de 6,5 a 7,0 min |
| Os em série | 3 min 56 s | de 5,4 a 6,0 min | de 6,2 a 7,1 min |

**A conta não passa do limite,** mas a folga cai para perto de 1 minuto no CI. Se uma parte passar, a change para e vai ao gestor. A `edital-como-arquivo` começa com
essa folga curta.

## Se estourar, o que sai primeiro

1. As pendências (o "!" e as três notas), que passam à `edital-como-arquivo`.
2. A `0025`, com a palavra do gestor. A coluna sem uso não atrapalha nada.

As quatro ações, a prova de restaurar e os quatro lugares do site não saem.

## O que fica para o fim do grupo, com o Gabriel

O aval das telas e dos textos novos (D9); e a `0024` e a `0025` em produção, nesta ordem, antes do merge. Nada disso segura o Portão 2 local. Os prints vão ao gestor
antes da revisão do diff.

## Fora de escopo

- O PDF do edital: `edital-como-arquivo`.
- "Excluir", evento de mais de um dia e foto em evento.
- Publicar com data marcada, avisar alguém da mudança e guardar quem publicou.
- Mostrar o tipo e a observação na lista do painel.
- Mexer no CI ou dividir os testes em mais partes.

## Capacidades

- **Nova:** nenhuma.
- **Mudam:** `painel-de-eventos`, `pagina-eventos`, `pagina-inicial`, `leitura-de-noticias-e-eventos`, `escrita-de-conteudo`, `camada-de-dados`, `entrada-no-painel` e
  `publicacao-do-site`.
- **Não muda:** `painel-de-noticias`.

## Impacto

- **Banco:** migração `0025`, que apaga uma coluna. Em produção, pelo Gabriel, no fim do grupo.
- **Código:** as ações e as telas de eventos, a leitura pública dos eventos, e as peças da confirmação fora das notícias.
- **Dependências e CI:** nenhuma mudança.
- **Documentos:** `SEGURANCA.md` §3, `DADOS-PESSOAIS.md` §1.7, `REFERENCIA-VISUAL.md` §7, PLANO e README.
