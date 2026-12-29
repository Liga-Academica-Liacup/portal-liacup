/*
 * O NAVEGADOR IMITADO dos testes da sessão contra o serviço de contas de verdade (change
 * recuperar-a-senha). Os cookies do aparelho em uso, no lugar do `cookies()` do Next.
 *
 * É UM SÓ, NESTE ARQUIVO, porque a suíte do banco roda sem isolamento entre os arquivos
 * (vitest.banco.config.mts): com um em cada teste, o código já carregado pelo primeiro continuaria
 * gravando no navegador dele, e o segundo leria outro.
 */
export const navegador = { aparelho: new Map<string, string>() }

/** O que entra no lugar de `next/headers`. */
export const cabecalhosDoNext = {
  /** O pedido chega pelo endereço do painel: no do site, a guarda recusa antes de perguntar. */
  headers: async () => new Headers({ host: 'painel.localhost:3000' }),
  cookies: async () => ({
    getAll: () => [...navegador.aparelho].map(([name, value]) => ({ name, value })),
    set: (nome: string, valor: string, { maxAge }: { maxAge: number }) => {
      if (maxAge === 0) navegador.aparelho.delete(nome)
      else navegador.aparelho.set(nome, valor)
    },
  }),
}
