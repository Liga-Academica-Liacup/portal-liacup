/*
 * OS TEXTOS DA ENTRADA DO PAINEL, num lugar só (change entrar-no-painel, D8). Os do protótipo estão
 * aprovados; os marcados como provisórios esperam a liga.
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
