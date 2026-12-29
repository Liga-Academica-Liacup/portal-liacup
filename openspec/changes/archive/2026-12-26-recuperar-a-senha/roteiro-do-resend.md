# Roteiro do Resend · o e-mail da troca de senha

Para o Gabriel, **antes da `aceite-da-r3`**. Não segura o PR deste grupo. Sem ele, em produção, ninguém da diretoria recebe o link: o
serviço de e-mail do próprio Supabase só entrega à equipe do projeto.

Fatos lidos na documentação em 26/12/2026, com o link de cada um. Os nomes dos menus podem estar um pouco diferentes na tela.

**Nenhuma chave vai para a conversa, para a ponte, para captura de tela ou para arquivo.** A chave do Resend só passa pela área de
transferência, da tela do Resend para a do Supabase. **Antes de copiá-la**, em _Configurações › Sistema › Área de transferência_ do Windows,
desligue o histórico e o compartilhamento entre dispositivos: com eles, a chave ficaria guardada.

## Parte 1 · O Resend e o domínio

1. Crie a conta em `resend.com`, no plano gratuito, com o e-mail da liga (`liacup.unb@gmail.com`) e verificação em duas etapas. O plano dá
   100 e-mails por dia e 3.000 por mês ([preços](https://resend.com/pricing)). A conta é da liga, e não sua, para passar de gestão em gestão.
2. Em _Domains › Add Domain_, ponha `liacup.com.br` e escolha a região **São Paulo (`sa-east-1`)**. Trocar de região depois pede apagar o
   domínio e começar de novo ([regiões](https://resend.com/docs/dashboard/domains/regions)). O envio sai de São Paulo, mas os dados da conta
   ficam nos Estados Unidos.
3. Deixe **desligados** o rastreio de abertura e o de clique. O de clique trocaria o endereço do link por um do Resend, e o próprio Resend
   recomenda não usá-lo em troca de senha ([domínios](https://resend.com/docs/dashboard/domains/introduction)).
4. O Resend mostra os registros a criar. Deixe essa tela aberta.

## Parte 2 · Os registros no Registro.br

O DNS do `liacup.com.br` é o do próprio Registro.br (conferido em 26/12/2026). Hoje ele não tem MX, TXT nem DMARC, então nada precisa ser
trocado, só acrescentado. Não achei página oficial do Registro.br com este passo; o caminho abaixo vem de um
[guia da Hostinger](https://www.hostinger.com/support/?p=9887) e de um da
[Locaweb](https://www.locaweb.com.br/ajuda/wiki/como-acessar-a-zona-de-dns-na-registro-br-registro-de-dominio).

5. Em `registro.br`, abra o domínio e a configuração da zona DNS, no modo avançado. **Antes de mudar qualquer coisa, anote ou fotografe
   os registros que já existem.** São eles que levam o endereço ao site.
6. Acrescente, copiando da tela do Resend, letra por letra:
   - o **DKIM**, que prova que o e-mail é nosso;
   - o **SPF** e o de **retorno**, em geral um TXT e um MX no nome `send`.
7. Acrescente o **DMARC**: tipo TXT, nome `_dmarc`, valor `v=DMARC1; p=none;`. Ele começa só observando, como o Resend recomenda
   ([DMARC](https://resend.com/docs/dashboard/domains/dmarc)).
8. **Não apague nem mude nenhum registro que já existia.** Salve e abra `liacup.com.br`: a página em construção tem de continuar lá.
9. De volta ao Resend, peça a verificação. Costuma levar minutos e pode levar até 72 horas
   ([adicionar domínio](https://resend.com/docs/add-a-domain)). Só siga com o domínio como _Verified_.
10. Em _API Keys_, crie uma chave com o nome `supabase-producao`, permissão **só de envio** (_Sending access_) e **só** para `liacup.com.br`
    ([chaves](https://resend.com/docs/create-an-api-key)). Ela aparece uma vez: copie e vá direto ao passo 11.

## Parte 3 · O Supabase de produção

11. No projeto de **produção**, em _Authentication › Emails › SMTP Settings_, ligue o SMTP próprio
    ([guia](https://resend.com/docs/send-with-supabase-smtp)):

    | Campo | Valor |
    | --- | --- |
    | Remetente | `nao-responda@liacup.com.br` |
    | Nome do remetente | `Portal LIACUP` |
    | Host | `smtp.resend.com` |
    | Porta | `465` |
    | Usuário | `resend` |
    | Senha | a chave do passo 10 |

    Depois de colar a chave, copie uma palavra qualquer por cima dela.

12. Em _Authentication › Emails › Templates_, no modelo **Reset Password**:
    - assunto: `Troca de senha do painel LIACUP`;
    - corpo: o conteúdo inteiro de `supabase/modelos/troca-de-senha.html`, no lugar do que está
      lá. **Não use o `ConfirmationURL`** do modelo original: programas de e-mail abrem os links sozinhos, e aquele se gasta ao ser aberto.

    No modelo **Magic Link**, que o portal não usa, mas que alguém de fora pode fazer o Supabase mandar:
    - assunto: `Pedido que o portal não usa`;
    - corpo: `O painel da LIACUP não usa este tipo de acesso. Se você recebeu este e-mail, não precisa fazer nada.`, **sem link nenhum**.

    Nos outros modelos, não mexa.
13. Em _Authentication › URL Configuration_, _Site URL_: **`https://painel.liacup.com.br`**, sem barra no fim (definido na change
    `painel-em-subdominio`, 28/12/2026). É ele que entra no link do e-mail. Não ponha `liacup.com.br`: ali o painel não abre. Antes deste
    passo, o endereço precisa estar no ar, pelo `roteiro-do-fechamento.md` daquela change.
    Em _Redirect URLs_, na mesma tela: a lista fica **vazia**. Se houver algum endereço, apague; um com `*` ou que não seja nosso daria a outra pessoa
    a entrada na conta ([documentação](https://supabase.com/docs/guides/auth/auth-email-passwordless)).
14. Em _Authentication › Sign In / Providers › Email_:
    - validade do link (_Email OTP Expiration_): **3600** segundos, 1 hora;
    - **tamanho do código (_Email OTP Length_): 10**, o máximo. **Não pule este.** O link é calculado a partir do e-mail e desse código
      ([código-fonte](https://github.com/supabase/auth/blob/master/internal/crypto/crypto.go)); com os 6 dígitos de fábrica, quem sabe o e-mail
      de alguém da diretoria tem uma chance real de adivinhar o link;
    - tamanho mínimo da senha: **12**;
    - exigência de tipos de caractere: **nenhuma**. O site só diz o tamanho, e outra regra viraria "Não foi possível trocar a senha agora".
15. A proteção contra senha vazada só existe no plano pago ([senhas](https://supabase.com/docs/guides/auth/password-security)). Se um dia for
    ligada, avise antes: a recusa dela vem depois de o link se gastar, e a tela precisa de uma frase própria.
16. Em _Authentication › Rate Limits_, confira 30 e-mails por hora, o valor que o Supabase põe ao ligar o SMTP próprio
    ([SMTP](https://supabase.com/docs/guides/auth/auth-smtp)).

## Como saber que deu certo

A prova é da `aceite-da-r3`, com a primeira conta: pedir o link em `https://painel.liacup.com.br/recuperar-senha`, receber o e-mail do remetente certo, fora do
spam, com o link em `https://painel.liacup.com.br/nova-senha`, trocar a senha e entrar.

Ao terminar, responda, se for verdade: **"o Resend está verificado, o Supabase de produção envia por ele, o código tem 10 dígitos, o modelo Magic Link está sem link, a Site URL é `https://painel.liacup.com.br`, sem barra no fim, e a lista Redirect URLs está vazia"**.

## Se der errado

- **O site saiu do ar depois do passo 6:** volte os registros anotados no passo 5.
- **O domínio não verifica:** confira se o Registro.br não repetiu o `liacup.com.br` no fim do nome de algum registro.
- **A chave vazou, ou alguém saiu com ela:** apague-a em _API Keys_, crie outra e refaça o passo 11.
