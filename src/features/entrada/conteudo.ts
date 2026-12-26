/*
 * OS TEXTOS DA ENTRADA DO PAINEL E DA RECUPERAÇÃO DA SENHA, num lugar só (changes entrar-no-painel
 * e recuperar-a-senha, D8 das duas). Os do protótipo estão aprovados; os marcados como provisórios
 * esperam a liga.
 */
export const TEXTOS_DA_ENTRADA = {
  titulo: 'Painel LIACUP',
  subtitulo: 'Acesso restrito à diretoria',
  email: 'E-mail',
  senha: 'Senha',
  entrar: 'Entrar no painel',
  voltar: 'Voltar ao site',
  /* Provisórios. */
  mostrar: 'Mostrar senha',
  ocultar: 'Ocultar senha',
  entrando: 'Entrando',
  entrouComo: 'Você entrou como',
  sair: 'Sair',
  esqueci: 'Esqueci minha senha',
} as const

/** As frases de quando não se entra. Todas provisórias. */
export const MENSAGENS_DA_ENTRADA = {
  emailInvalido: 'Digite um e-mail válido.',
  semSenha: 'Digite a senha.',
  /* Uma frase só para senha errada, e-mail sem conta, conta banida e conta apagada. */
  recusada: 'E-mail ou senha incorretos.',
  semAcesso: 'Esta conta não tem acesso ao painel. Fale com quem administra o portal.',
  limite: 'Muitas tentativas. Espere 15 minutos e tente de novo.',
  indisponivel: 'Não foi possível entrar agora. Tente de novo em alguns minutos.',
} as const

/** As duas telas da recuperação. Todos provisórios. */
export const TEXTOS_DA_RECUPERACAO = {
  /* O pedido, em /painel/recuperar-senha. */
  tituloDoPedido: 'Recuperar a senha',
  instrucao: 'Digite o e-mail da sua conta do painel.',
  enviarLink: 'Enviar o link',
  enviando: 'Enviando',
  voltarParaEntrada: 'Voltar para a entrada',
  /* A troca, em /painel/nova-senha. */
  tituloDaTroca: 'Criar uma senha nova',
  senhaNova: 'Senha nova',
  ajudaDaSenha: 'Pelo menos 12 caracteres. Uma frase serve.',
  trocar: 'Trocar a senha',
  trocando: 'Trocando',
  pedirOutro: 'Pedir outro link',
} as const

/** As respostas da recuperação e do "Sair". Todas provisórias. */
export const MENSAGENS_DA_RECUPERACAO = {
  /* Uma só, com ou sem conta, com o limite estourado e com o envio falhando. */
  respostaUnica:
    'Se este e-mail tem conta no painel, o link chega em alguns minutos e vale por 1 hora. Procure também no spam. Se você já pediu há pouco, use o link do último e-mail.',
  pedidoIndisponivel: 'Não foi possível pedir o link agora. Tente de novo em alguns minutos.',
  senhaCurta: 'A senha precisa de pelo menos 12 caracteres.',
  senhaLonga: 'A senha é longa demais. Use uma menor.',
  linkVencido: 'Este link não vale mais. Peça outro.',
  limiteDaTroca: 'Muitas tentativas. Espere 1 hora e tente de novo.',
  trocaIndisponivel:
    'Não foi possível trocar a senha agora. Tente de novo e, se o link não funcionar mais, peça outro.',
  trocouMasOutros: 'A senha foi trocada. Os outros aparelhos podem continuar abertos.',
  aindaNaoSaiu: 'Você ainda não saiu. Confira a internet e tente de novo.',
  saiuMasOutros: 'Você saiu neste aparelho. Os outros podem continuar abertos.',
} as const
