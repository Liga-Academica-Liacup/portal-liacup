# pagina-noticias

## MODIFIED Requirements

### Requirement: A página de Notícias chega pronta do servidor, sem depender de JavaScript

A página SHALL esperar a leitura no servidor e chegar pronta, com a lista ou o estado, com JavaScript ou sem, e NÃO SHALL
mostrar carregando (Q13 (a) do gestor, 21/12/2026). O padrão dos estados SHALL manter a variante carregando, que diz só ao
leitor de tela o aviso de quem a usa, para uso fora de /noticias.

#### Scenario: Sem JavaScript

- **WHEN** a pessoa abre /noticias com o JavaScript desligado
- **THEN** a lista, o vazio, a categoria vazia e o indisponível aparecem como com JavaScript
- **AND** o "Tentar de novo" recarrega a página e, com o banco de volta, a lista aparece

#### Scenario: A leitura demora

- **WHEN** o banco demora a responder, dentro dos 5 s da camada
- **THEN** a página chega depois, já com a lista, sem carregando nem cartão fantasma, e nada muda de lugar depois de
  aberta
