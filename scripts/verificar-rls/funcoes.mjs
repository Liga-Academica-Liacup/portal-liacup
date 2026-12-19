/*
 * O mascaramento do scripts/verificar-rls.mjs, aqui para o teste alcancar sem rodar o
 * script (change papeis-da-diretoria-no-banco, D3).
 *
 * Nada com cara de credencial atravessa daqui para a tela, mesmo vindo de uma mensagem de
 * erro que nao controlamos.
 */
export const mascarar = (texto) =>
  String(texto ?? '')
    .replace(/postgres(ql)?:\/\/[^\s"']*/gi, '<CONEXAO-OCULTA>')
    .replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9._-]+/g, '<TOKEN-OCULTO>')
    .replace(/sb_secret_[A-Za-z0-9_-]+/g, '<TOKEN-OCULTO>')
    .replace(/sbp_[A-Za-z0-9]+/g, '<TOKEN-OCULTO>')
