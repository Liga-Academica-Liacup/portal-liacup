/*
 * T024 — os TRES clientes dos testes de politica, com papeis que nao se misturam.
 *
 * | Cliente        | Papel                                                     |
 * | -------------- | --------------------------------------------------------- |
 * | anonimo        | exerce as celulas da coluna "Anonimo" da matriz            |
 * | autenticado    | exerce as celulas da coluna "Diretoria"                    |
 * | de servico     | SO preparacao e limpeza. Nunca no que esta sendo verificado |
 *
 * A SEPARACAO DO CLIENTE DE SERVICO E O QUE IMPEDE O TESTE DE MENTIR. Ele ignora
 * todas as politicas. Se preparar E verificar, ignora as politicas dos dois
 * lados: a suite fica verde com o banco inteiro aberto, e ninguem descobre.
 *
 * TUDO AQUI APONTA PARA O PROJETO DE TESTE. Nenhuma funcao deste arquivo le a
 * NEXT_PUBLIC_SUPABASE_URL nem a SUPABASE_SERVICE_ROLE_KEY, que sao as de
 * producao — um teste que apaga dado precisa ser incapaz de encontrar producao,
 * nao apenas evita-la por convencao.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { randomBytes } from 'node:crypto'
import type { Database } from '@/lib/supabase/tipos'
import { exigir } from './ambiente'

export type Cliente = SupabaseClient<Database>

const semSessao = { auth: { persistSession: false, autoRefreshToken: false } }

/** Quem visita o site sem ter entrado em lugar nenhum. */
export function clienteAnonimo(): Cliente {
  return createClient<Database>(
    exigir('SUPABASE_TESTE_URL'),
    exigir('SUPABASE_TESTE_ANON_KEY'),
    semSessao
  )
}

/**
 * IGNORA as politicas. So preparacao e limpeza — se aparecer dentro de um
 * `expect`, o teste deixou de testar politica.
 */
export function clienteDeServico(): Cliente {
  return createClient<Database>(
    exigir('SUPABASE_TESTE_URL'),
    exigir('SUPABASE_TESTE_SERVICE_ROLE_KEY'),
    semSessao
  )
}

/*
 * A senha e sorteada a cada execucao e vive so na memoria deste processo: nao
 * esta no .env, nao esta no repositorio e nao aparece em log. Uma credencial de
 * teste versionada e uma credencial real com um rotulo tranquilizador.
 */
const EMAIL_DE_TESTE = 'diretoria.teste@example.com'

/** As contas que este processo criou e ainda nao apagou. */
const contasCriadas = new Set<string>()

export type Conta = { id: string; cliente: Cliente }

/**
 * Cria uma conta `@example.com`, com o papel dado pela chave de servico, e entra
 * com ela. A conta de mesmo e-mail que uma execucao interrompida deixou e apagada
 * antes: ela poderia ter outro papel. Quem cria apaga com `apagarContas`.
 */
export async function criarConta(email: string, papel?: string): Promise<Conta> {
  if (!email.endsWith('@example.com')) throw new Error('Conta de teste so com @example.com.')
  const admin = clienteDeServico().auth.admin
  const senha = `t${randomBytes(18).toString('base64url')}`

  const { data: lista, error: erroDaLista } = await admin.listUsers({ perPage: 1000 })
  if (erroDaLista) throw new Error(`Nao foi possivel listar as contas: ${erroDaLista.message}`)
  for (const antiga of lista.users.filter((u) => u.email === email)) {
    const { error } = await admin.deleteUser(antiga.id)
    if (error) throw new Error(`Nao foi possivel apagar a conta antiga: ${error.message}`)
  }

  const { data, error } = await admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    ...(papel === undefined ? {} : { app_metadata: { papel } }),
  })
  if (error) throw new Error(`Nao foi possivel criar a conta de teste: ${error.message}`)
  contasCriadas.add(data.user.id)

  const cliente = clienteAnonimo()
  const entrada = await cliente.auth.signInWithPassword({ email, password: senha })
  if (entrada.error) {
    throw new Error(`Nao foi possivel autenticar a conta de teste: ${entrada.error.message}`)
  }
  return { id: data.user.id, cliente }
}

/** Alguem da diretoria, autenticado: uma conta com papel que abre o banco. */
export async function clienteAutenticado(): Promise<Cliente> {
  return (await criarConta(EMAIL_DE_TESTE, 'administrador')).cliente
}

/** Apaga toda conta criada por este processo. Vai no `afterAll`, antes da limpeza. */
export async function apagarContas(): Promise<void> {
  const admin = clienteDeServico().auth.admin
  const falhas: string[] = []
  for (const id of [...contasCriadas]) {
    const { error } = await admin.deleteUser(id)
    if (error) falhas.push(error.message)
    else contasCriadas.delete(id)
  }
  if (falhas.length > 0) throw new Error(`Sobrou conta de teste: ${falhas.join('; ')}`)
}

/**
 * O MESMO cliente, visto sem os tipos do esquema.
 *
 * Os ajudantes da matriz recebem o nome da tabela como VALOR — e o que permite
 * escrever as celulas uma vez e roda-las nas onze colecoes, em vez de onze
 * copias que envelhecem em ritmos diferentes. Os tipos gerados descrevem cada
 * tabela separadamente, entao um nome que so existe em tempo de execucao nao tem
 * como ser conferido por eles.
 *
 * ISTO NAO AFROUXA O CAMINHO DE PRODUCAO. `features/<dominio>/dados.ts` continua
 * inteiramente tipado, e a T020 mostra o `verificar:tipos` recusando uma coluna
 * inexistente la. O que se abre aqui e o codigo dos testes, onde o nome da
 * tabela e, por desenho, um dado.
 */
export function semTipos(cliente: Cliente): SupabaseClient {
  return cliente as unknown as SupabaseClient
}
