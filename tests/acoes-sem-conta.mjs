/*
 * AS AÇÕES QUE PODEM DEVOLVER O FORMULÁRIO QUANDO O SERVIÇO DE CONTAS NÃO RESPONDE (change painel-de-eventos, D7 e
 * Q10 (a)). Toda outra ação, toda página e toda porta interrompem o pedido.
 *
 * LIDA POR DOIS TESTES: a barreira, que lê o código (tests/barreiras/acoes-e-rotas-com-guarda.test.mjs), e o da
 * renovação que falha, que chama as ações de verdade (tests/painel/renovacao-que-falha.ts).
 *
 * PÔR UM NOME AQUI NÃO BASTA PARA ABRIR UMA SAÍDA NOVA: a barreira traz escritos os quatro que o gestor decidiu, e
 * reprova qualquer outro.
 *
 * `tela` é a página que tem o formulário da ação, com o endereço de dentro.
 */
export const ACOES_SEM_CONTA_DEVOLVEM = [
  {
    arquivo: 'src/features/noticias/acoes.ts',
    acao: 'criarNoticia',
    tela: '/painel/noticias/nova',
  },
  {
    arquivo: 'src/features/noticias/acoes.ts',
    acao: 'salvarNoticia',
    tela: '/painel/noticias/[id]',
  },
  {
    arquivo: 'src/features/eventos/acoes.ts',
    acao: 'criarEvento',
    tela: '/painel/eventos/novo',
  },
  {
    arquivo: 'src/features/eventos/acoes.ts',
    acao: 'salvarEvento',
    tela: '/painel/eventos/[id]',
  },
]
