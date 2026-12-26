/*
 * AS CONTAS DA SUÍTE DO PAINEL (change entrar-no-painel, 4.1): contar as do projeto e apagar as da
 * suíte, e nunca outra.
 *
 * Uma conta é da suíte pelo e-mail, que começa pelo PREFIXO, ou por estar na lista que os testes
 * escrevem ao criar cada uma. A lista existe porque a exclusão suave troca o e-mail da conta.
 *
 * Nenhuma mensagem do serviço de contas sai daqui.
 */
import { createClient } from '@supabase/supabase-js'
import { existsSync, readFileSync, rmSync } from 'node:fs'

export const PREFIXO = 'suite-do-painel.'
const POR_PAGINA = 200

/** `criar` só é passado pelo teste. */
export function abrirContas(
  { endereco, secreta },
  { execucao, lista },
  { criar = createClient } = {}
) {
  const { admin } = criar(endereco, secreta, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth

  async function listar() {
    const todas = []
    for (let page = 1; ; page += 1) {
      const { data, error } = await admin.listUsers({ page, perPage: POR_PAGINA })
      if (error) throw new Error('a listagem de contas falhou')
      if (data.users.length === 0) return todas
      todas.push(...data.users)
    }
  }

  const daLista = () =>
    existsSync(lista) ? readFileSync(lista, 'utf8').split('\n').filter(Boolean) : []

  /** Apaga de vez as que ainda existem, e diz quantas eram. */
  async function apagar(ehDaSuite) {
    const alvos = (await listar()).filter(ehDaSuite)
    for (const { id } of alvos) {
      const { error } = await admin.deleteUser(id)
      if (error) throw new Error('uma conta da suíte não foi apagada')
    }
    return alvos.length
  }

  return {
    quantas: async () => (await listar()).length,
    /** As de uma execução interrompida, de qualquer execução. */
    apagarSobras: async () => {
      const ids = new Set(daLista())
      const apagadas = await apagar(({ id, email }) => ids.has(id) || email?.startsWith(PREFIXO))
      rmSync(lista, { force: true })
      return apagadas
    },
    apagarDaExecucao: async () => {
      const ids = new Set(daLista())
      const doNome = `${PREFIXO}${execucao}.`
      return {
        criadas: ids.size,
        apagadas: await apagar(({ id, email }) => ids.has(id) || email?.startsWith(doNome)),
      }
    },
  }
}
