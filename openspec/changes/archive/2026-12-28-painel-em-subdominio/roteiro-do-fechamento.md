# Roteiro do fechamento · o endereço `painel.liacup.com.br`

Para o gestor ou o Gabriel, **depois do merge do grupo na `main`** e com a implantação de produção terminada. Antes disso, o endereço abriria a
versão antiga do site. Leva uns 15 minutos, mais a espera do DNS.

**Nada disto liga o painel.** Ele continua desligado em produção, e o endereço novo só leva à página inicial do site. O site não depende de nenhum
destes passos.

Fatos lidos na documentação da Vercel em 28/12/2026, com o link de cada um. Os nomes dos menus podem estar um pouco diferentes na tela. Nenhum
passo pede chave, token ou senha de serviço.

## Antes de começar

1. Em `registro.br`, abra o domínio `liacup.com.br` e a zona DNS. **Fotografe ou anote todos os registros que já existem.** Em 28/12/2026, a
   consulta pública mostrava dois que levam ao site, e nenhum para `painel`:

   | Nome | Tipo | Valor |
   | --- | --- | --- |
   | `liacup.com.br` | A | `216.198.79.1` |
   | `www` | CNAME | `5bdfc7ffa1006dfc.vercel-dns-017.com` |

   Se o Resend já tiver sido ligado, há também os registros dele. Se já existir algum com o nome `painel`, pare e avise.

## Parte 1 · O domínio na Vercel, primeiro

A Vercel vem antes para o endereço já ter dono quando o DNS passar a apontar para ela.

2. No projeto do portal, abra _Settings › Environments › Production_ e acrescente o domínio **`painel.liacup.com.br`**
   ([ligar um domínio a um ambiente](https://vercel.com/docs/domains/working-with-domains/add-a-domain-to-environment)). Se a tela for a de
   _Settings › Domains_, o botão é _Add Existing_, e o ambiente é o de **produção**.
3. **Não escolha redirecionamento.** O campo _Redirect to_ fica vazio
   ([redirecionar](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting)): quem decide para onde ir é o próprio site.
4. Se a Vercel perguntar se quer acrescentar também `www.painel.liacup.com.br` ou o domínio principal, recuse.
5. A tela mostra o registro a criar: um **CNAME**, de nome `painel`, com um valor que é **só deste projeto**
   ([acrescentar um domínio](https://vercel.com/docs/domains/working-with-domains/add-a-domain)). Deixe-a aberta. Ela só pede também um TXT se o domínio
   estiver em uso em outra conta da Vercel, o que não é esperado: se pedir, pare e avise.

## Parte 2 · O registro no Registro.br

6. Na zona DNS, **acrescente um registro só**, copiado da tela da Vercel:

   | Nome | Tipo | Valor |
   | --- | --- | --- |
   | `painel` | CNAME | o que a tela da Vercel mostra, letra por letra |

   No nome vai só `painel`. Se o Registro.br recusar o ponto no fim do valor, tire só o ponto.
7. **Não apague nem mude nenhum registro que já existia.** Confira a lista contra a do passo 1 e salve.
8. Espere. Costuma levar minutos, e pode levar horas. O certificado do cadeado a Vercel emite sozinha, depois que o DNS responde
   ([certificados](https://vercel.com/docs/domains/working-with-ssl)).

## Como saber que deu certo

9. Na Vercel, `painel.liacup.com.br` aparece como válido, sem aviso.
10. No navegador, numa janela anônima:
    - `https://painel.liacup.com.br` termina em `https://www.liacup.com.br`, com a página de hoje, e sem aviso de segurança. É assim mesmo: ele leva a
      `liacup.com.br`, que hoje já leva ao `www`;
    - `https://painel.liacup.com.br/entrar` e `https://painel.liacup.com.br/painel/entrar` terminam no mesmo lugar, e nenhuma tela de entrada
      aparece. O segundo é o endereço antigo, que deixou de existir na `enderecos-do-painel`;
    - `https://liacup.com.br` continua levando a `https://www.liacup.com.br`, com a página de hoje.

Ao terminar, responda, se for verdade: **"o domínio painel.liacup.com.br está válido na Vercel, ligado à produção e sem redirecionamento; acrescentei só
o CNAME `painel` no Registro.br; os outros registros estão iguais aos de antes; e o endereço leva ao site, com o cadeado válido"**.

O líder técnico confere por fora e registra: o CNAME na consulta pública; o 307 para `https://liacup.com.br/`, sem nada que fale de painel; o
certificado; e `liacup.com.br` e `www` iguais aos de antes.

## Se der errado

- **O site saiu do ar:** compare a zona com a do passo 1 e volte o que mudou. O CNAME `painel`, sozinho, não alcança o site.
- **O cadeado não aparece depois de algumas horas:** confira se o valor do CNAME é o da tela e se o Registro.br não repetiu `liacup.com.br` no fim dele.
- **Apareceu uma tela de entrada:** o painel está ligado em produção, e não devia. Apague `PAINEL_PUBLICADO` do ambiente _Production_, peça uma nova
  implantação e avise.
- **Para voltar atrás, nesta ordem:** apague o CNAME `painel` no Registro.br e, depois, tire o domínio do projeto em _Settings › Domains › Edit › Remove_
  ([remover](https://vercel.com/docs/domains/working-with-domains/remove-a-domain)). Ao contrário, o nome ficaria apontando para a Vercel sem dono.

## O que fica para depois

A _Site URL_ de produção no Supabase, `https://painel.liacup.com.br`, é o passo 13 do `roteiro-do-resend.md` e vem depois deste. Ligar o painel é da
`aceite-da-r3`.
