# Proposta · enderecos-do-painel

14 tarefas. O texto supõe a opção recomendada na Q1.

**Lugar no grupo:** é a terceira e última do segundo grupo, na branch `claude/project-thread-tpvf0x`, a partir do `d12860f`. **Fecha o grupo, com
o PR único.** A `painel-de-noticias` abre o terceiro grupo, depois do merge.

## Por quê

O painel já mora em `painel.liacup.com.br`, mas os endereços dele repetem a palavra: `painel.liacup.com.br/painel/entrar`. Gabriel, 28/12/2026
13:51: "Acho que como o subdomnio já é painel, nao precisa dele depois do /. acho que ficaria melhor painel.dominio/entrar apenas". O domínio
ainda não existe, e ninguém tem o endereço antigo: trocar agora não quebra link nenhum.

## Regras desta change

- **A. Nada muda para quem visita.** O site continua em construção em produção, e o painel, desligado.
- **B. Nenhuma escrita, conta ou dado pessoal em produção por agente.** Contas só no banco local e no projeto de teste.
- **C. A separação da `painel-em-subdominio` não afrouxa:** a guarda, o cookie, os cabeçalhos, o painel desligado e o lado do site ficam iguais.
- **D. Valor esperado de teste** só muda pela lista do design (D8) ou pela regra da Q5 (a) da irmã: acompanha um comportamento escrito nestas
  specs, não tira conferência nenhuma e vai listado no Portão 2, com o teste, o de, o para e a spec.

## O que muda

| Tela | Em `painel.liacup.com.br`, hoje | Depois | Na prévia, sem mudança |
| --- | --- | --- | --- |
| Início do painel | `/painel`; e `/` desvia para ele | `/`, sem desvio | `/painel` |
| Entrada | `/painel/entrar` | `/entrar` | `/painel/entrar` |
| Pedir o link | `/painel/recuperar-senha` | `/recuperar-senha` | `/painel/recuperar-senha` |
| Criar a senha nova | `/painel/nova-senha` | `/nova-senha` | `/painel/nova-senha` |
| `/painel/...` | abre | página não encontrada (Q1) | abre |

1. **Os endereços sem o prefixo**, no endereço do painel. A pasta do código não muda: o interruptor acha a página por dentro.
2. **Os links e os desvios** seguem o lugar por onde a pessoa chegou, calculados num lugar só.
3. **O link do e-mail** da troca de senha leva a `/nova-senha`.
4. **"Voltar para a entrada"** na tela "Recuperar a senha" quando falta internet, com o texto que já existe (Q7 (a) da irmã).
5. **Dois textos de código:** o comentário de `src/features/entrada/tipos.ts` e o README de `src/app/(painel)`.
6. **O fechamento do grupo:** o PR, as sete obrigações do PLANO, o merge e o roteiro do domínio, já com os endereços novos.

No endereço do site, `/entrar` é um endereço que não existe, como qualquer outro. Com o painel desligado, nada muda: o 307 ao site.

## Critérios de aceite

1. Cada tela abre pelo endereço curto, por link, por desvio e pelo e-mail, sem passar por `/painel/...`. O teste foi visto falhando antes.
2. No endereço do painel, `/painel/...` responde igual a um endereço que não existe.
3. Na prévia, os endereços e os links continuam com `/painel`, e cada tela abre.
4. No endereço do site e com o painel desligado, as respostas são as de antes, e a lista de endereços conferidos só cresce.
5. As duas barreiras de código reprovam o mesmo defeito escrito na forma nova.
6. As páginas públicas com 0 pixels diferentes, e as telas do painel também, fora a da Q7 (a).
7. A suíte inteira com código 0 e nenhum caso a menos que na base; no PR, o CI verde.

## PEDE AO GABRIEL

- **Antes do Portão 2 local, pelo gestor:** o aval a uma tela, "Recuperar a senha" sem internet, antes e depois, em 390 e 1280.
- **No projeto de teste do Supabase, ele ou o gestor, sem segurar a change:** o modelo novo do e-mail, "Reset Password", colado do arquivo.
- **Depois do merge, ele ou o gestor:** o domínio na Vercel e, em seguida, o CNAME no Registro.br, pelo roteiro.

## Questões para o Portão 1

**Q1 (gestor). O que `painel.liacup.com.br/painel/...` responde, com o painel no ar.**

- (a) Página não encontrada, igual a qualquer endereço que não existe · custo: quem digitar o endereço por hábito, ou o copiar de uma prévia,
  vê a página não encontrada, com o botão para o começo do painel.
- (b) Desvio para o endereço curto · custo: mais uma regra e mais um teste para manter; o código do link da senha passaria por mais um endereço; e
  esses endereços responderiam diferente dos que não existem.
- Recomendo (a), porque o domínio nunca existiu e ninguém tem o endereço antigo. Ela sai de graça do desenho, sem regra própria.

## Para o gestor saber

- **A prévia não prova os endereços curtos.** Ela continua com `/painel`. A prova fica na máquina e no CI, e a primeira na Vercel será em
  produção, com o painel ligado. Por isso entra na lista da `aceite-da-r3`: cada tela, os links, entrar e sair pelos endereços curtos.
- **O ensaio achou um defeito que o desenho simples teria:** depois de entrar, a tela mostrava a página inicial do site, porque o Next busca `/` por
  dentro, pelo endereço do site. Uma marca no pedido resolve, e só sabe fechar (design, D1). Na Vercel, isso só se prova com o domínio e o painel
  ligado; a simulação passou.
- **O sha da irmã ainda tem `/painel/entrar`** porque a decisão entrou na ponte às 13:55, depois de o líder técnico já a ter lido.
- **O roteiro do Resend** já manda colar o modelo do arquivo. Muda só o endereço da prova, no fim dele.

## Fora de escopo

Mudar a pasta do código; endereço curto na prévia; `liacup.com.br/entrar`; ligar o painel ou publicar o site; qualquer conta em produção; o
Resend; as telas de notícias; o que as ações que gravam fazem sem `Origin` (`painel-de-noticias`); as skills do OpenSpec; e qualquer texto novo
de tela.

## Capacidades

- **`publicacao-do-site`:** 1 requisito novo e 3 modificados.
- **`entrada-no-painel`:** 2 modificados.
- **`cabecalhos-de-seguranca`:** 1 modificado.

## Impacto

- **Código:** `src/proxy.ts`, `src/lib/utils/`, `src/lib/supabase/`, `src/app/(painel)/`, `src/features/entrada/`,
  `supabase/modelos/troca-de-senha.html` e `tests/`.
- **Nenhuma dependência nova, nenhuma migração, nenhuma variável de ambiente nova, nenhuma mudança no CI.**
- **Documentos:** README, `SEGURANCA.md`, PLANO, `REFERENCIA-VISUAL.md` e os roteiros arquivados do fechamento e do Resend.
- **Guardião:** checklist inteiro, porque o diff toca a sessão, a guarda e o interruptor.
