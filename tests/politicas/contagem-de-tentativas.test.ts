/*
 * A CONTAGEM DE TENTATIVAS (changes entrar-no-painel, D5, e recuperar-a-senha, D2 e Q4; migrações
 * 0019 e 0020; spec camada-de-dados).
 *
 * A função é aberta ao público de propósito, com o poder do dono. Aqui se prova o que ela deixa
 * passar, o que recusa, o que apaga, e que a tabela continua fechada para quem a chama. Os resumos
 * são sorteados, como faria quem não tem o sal. O cliente de serviço só prepara, envelhece as
 * linhas e serve de testemunha. Toda chamada daqui leva a prova do site; sem ela, é com
 * prova-da-contagem.test.ts.
 */
import { createHash, randomBytes } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  apagarContas,
  clienteAnonimo,
  clienteAutenticado,
  clienteDeServico,
  type Cliente,
} from './clientes'
import { contagem, invisivelPara, permitiu, recusou } from './matriz'
import { apagarProvas, provaSorteada, registrarProva } from './prova'

const TETO = 30_000
const RODADAS = 10
const MINUTO = 60_000
const HORA = 60 * MINUTO

const anonimo = clienteAnonimo()
const servico = clienteDeServico()
const prova = provaSorteada()
let diretoria: Cliente
const usados = new Set<string>()

/** Um resumo sorteado, com a forma do verdadeiro. */
function resumo(): string {
  const novo = randomBytes(32).toString('base64url')
  usados.add(novo)
  return novo
}
function par(email: string, endereco: string): string {
  const doPar = createHash('sha256').update(`${email}.${endereco}`).digest('hex')
  usados.add(doPar)
  return doPar
}

async function tentar(tipo: string, email: string, endereco: string, cliente = anonimo) {
  par(email, endereco)
  return cliente.rpc('contar_tentativa', {
    prova,
    tipo,
    email_resumido: email,
    endereco_resumido: endereco,
  })
}

/** Célula de permissão ou de recusa: o que a função respondeu. */
async function responde(esperado: boolean, tipo: string, email: string, endereco: string) {
  const r = await tentar(tipo, email, endereco)
  expect(r.error).toBeNull()
  if (esperado) contagem.permissoes += 1
  else contagem.recusas += 1
  expect(r.data, `${tipo}: deveria responder ${esperado}`).toBe(esperado)
}

const quantas = async (resumos?: string[]) => {
  const base = servico.from('controle_de_origem').select('id', { count: 'exact', head: true })
  const { count, error } = await (resumos ? base.in('resumo_do_endereco', resumos) : base)
  expect(error).toBeNull()
  return count
}

async function plantar(linhas: { resumo_do_endereco: string; momento?: string }[]) {
  for (let i = 0; i < linhas.length; i += 5000) {
    const { error } = await servico.from('controle_de_origem').insert(linhas.slice(i, i + 5000))
    if (error) throw new Error(`preparação falhou: ${error.message}`)
  }
}
const ha = (milissegundos: number) => new Date(Date.now() - milissegundos).toISOString()

async function limpar() {
  const lista = [...usados]
  for (let i = 0; i < lista.length; i += 100)
    await servico
      .from('controle_de_origem')
      .delete()
      .in('resumo_do_endereco', lista.slice(i, i + 100))
  await servico.from('controle_de_origem').delete().like('resumo_do_endereco', 'teste-%')
}

/** Trocar a senha não diz e-mail nenhum. */
const trocar = (endereco: string) =>
  anonimo.rpc('contar_tentativa', { prova, tipo: 'trocar', endereco_resumido: endereco })

beforeAll(async () => {
  diretoria = await clienteAutenticado()
  await apagarProvas(servico)
  await registrarProva(servico, prova)
}, 120_000)

afterAll(async () => {
  await apagarContas()
  await limpar()
  await apagarProvas(servico)
  expect(await quantas([...usados].slice(0, 100))).toBe(0)
  expect(await quantas(['teste-mais-antiga', 'teste-enchimento']), 'sobrou enchimento').toBe(0)
}, 120_000)

describe('os limites de entrar, em 15 minutos', () => {
  it('5 do mesmo e-mail e endereço passam, e a sexta não; de outro endereço, passa', async () => {
    const [email, endereco] = [resumo(), resumo()]
    for (let i = 0; i < 5; i += 1) await responde(true, 'entrar', email, endereco)
    await responde(false, 'entrar', email, endereco)
    /* A recusada não foi registrada: 5 de cada resumo. */
    expect(await quantas([email, endereco, par(email, endereco)])).toBe(15)
    await responde(true, 'entrar', email, resumo())
    await responde(true, 'entrar', resumo(), endereco)
  })

  it('20 do mesmo endereço, e a 21ª não', async () => {
    const endereco = resumo()
    for (let i = 0; i < 20; i += 1) await responde(true, 'entrar', resumo(), endereco)
    await responde(false, 'entrar', resumo(), endereco)
  })

  it('30 do mesmo e-mail, e a 31ª não', async () => {
    const email = resumo()
    for (let i = 0; i < 30; i += 1) await responde(true, 'entrar', email, resumo())
    await responde(false, 'entrar', email, resumo())
  })

  it('passados 15 minutos da mais antiga, volta a passar', async () => {
    const [email, endereco] = [resumo(), resumo()]
    const doPar = par(email, endereco)
    const linhas = [14, 13, 12, 11].map((m) => ({
      resumo_do_endereco: doPar,
      momento: ha(m * MINUTO),
    }))
    await plantar([...linhas, { resumo_do_endereco: doPar, momento: ha(16 * MINUTO) }])
    await responde(true, 'entrar', email, endereco)
    await responde(false, 'entrar', email, endereco)
  })
})

describe('os limites de recuperar, em 1 hora', () => {
  it('3 do mesmo e-mail, 10 do mesmo endereço, e a janela é de 1 hora', async () => {
    const email = resumo()
    for (let i = 0; i < 3; i += 1) await responde(true, 'recuperar', email, resumo())
    await responde(false, 'recuperar', email, resumo())
    const endereco = resumo()
    for (let i = 0; i < 10; i += 1) await responde(true, 'recuperar', resumo(), endereco)
    await responde(false, 'recuperar', resumo(), endereco)
    const antigo = resumo()
    await plantar(
      [59, 58, 57].map((m) => ({ resumo_do_endereco: antigo, momento: ha(m * MINUTO) }))
    )
    await responde(false, 'recuperar', antigo, resumo())
    const vencido = resumo()
    await plantar(
      [61, 62, 63].map((m) => ({ resumo_do_endereco: vencido, momento: ha(m * MINUTO) }))
    )
    await responde(true, 'recuperar', vencido, resumo())
  })
})

describe('o limite de trocar, em 1 hora', () => {
  it('10 do mesmo endereço, uma linha por envio, e a janela é de 1 hora', async () => {
    const endereco = resumo()
    for (let i = 0; i < 10; i += 1) {
      const r = await trocar(endereco)
      permitiu(r, 'trocar: dentro do limite')
      expect(r.data).toBe(true)
    }
    expect(await quantas([endereco]), 'só o endereço, sem par').toBe(10)
    const decimaPrimeira = await trocar(endereco)
    expect(decimaPrimeira.error).toBeNull()
    expect(decimaPrimeira.data).toBe(false)
    contagem.recusas += 1
    expect(await quantas([endereco]), 'a recusada não se registra').toBe(10)

    const [quase, vencido] = [resumo(), resumo()]
    await plantar(
      Array.from({ length: 10 }, (_, i) => [
        { resumo_do_endereco: quase, momento: ha((59 - i) * MINUTO) },
        { resumo_do_endereco: vencido, momento: ha((61 + i) * MINUTO) },
      ]).flat()
    )
    expect((await trocar(quase)).data).toBe(false)
    contagem.recusas += 1
    const livre = await trocar(vencido)
    permitiu(livre, 'trocar: passada 1 hora')
    expect(livre.data).toBe(true)
  })
})

describe('o que fica guardado', () => {
  it('a linha com mais de 24 horas some na tentativa seguinte, de outra pessoa', async () => {
    const [velha, nova] = [resumo(), resumo()]
    await plantar([
      { resumo_do_endereco: velha, momento: ha(24 * HORA + MINUTO) },
      { resumo_do_endereco: nova, momento: ha(23 * HORA) },
    ])
    await responde(true, 'entrar', resumo(), resumo())
    expect(await quantas([velha])).toBe(0)
    expect(await quantas([nova])).toBe(1)
  })

  it('só entra o que tem a forma de um resumo, e só dos três tipos', async () => {
    const antes = await quantas()
    for (const [tipo, email, endereco] of [
      ['entrar', 'pessoa@example.com', resumo()],
      ['entrar', resumo(), '203.0.113.7'],
      ['entrar', resumo(), 'x'.repeat(5000)],
      ['entrar', resumo(), `${resumo()}\n`],
      ['outro', resumo(), resumo()],
      ['entrar', null, resumo()],
      ['recuperar', null, resumo()],
      ['trocar', resumo(), resumo()],
      [null, resumo(), resumo()],
      ['entrar', resumo(), null],
    ] as [string, string, string][]) {
      const r = await tentar(tipo, email, endereco)
      recusou(r, `contagem fora da forma: ${tipo}`)
      expect(r.error?.code).toBe('22023')
    }
    expect(await quantas()).toBe(antes)
  })

  it('no teto, saem as mais antigas, e dez ao mesmo tempo não passam do limite', async () => {
    const [vitima, endereco] = [resumo(), resumo()]
    for (let i = 0; i < 5; i += 1) await responde(true, 'entrar', vitima, endereco)
    const cheia = Array.from({ length: TETO }, (_, i) => ({
      resumo_do_endereco: i < 10 ? 'teste-mais-antiga' : 'teste-enchimento',
      momento: ha(i < 10 ? 23 * HORA : 2 * HORA),
    }))
    await plantar(cheia)
    expect(await quantas()).toBeGreaterThan(TETO)
    await responde(true, 'entrar', resumo(), resumo())
    expect(await quantas()).toBe(TETO)
    expect(await quantas(['teste-mais-antiga'])).toBe(0)
    /* As recentes ficam: o limite de quem já tinha tentado continua valendo. */
    await responde(false, 'entrar', vitima, endereco)
    await responde(true, 'entrar', resumo(), resumo())
    expect(await quantas()).toBe(TETO)

    /*
     * Dez ao mesmo tempo, e só cinco passam. É aqui, com a tabela cheia, porque cada contagem demora
     * mais e as dez se cruzam de fato: com a tabela vazia, este teste passava até sem a trava.
     */
    for (let rodada = 0; rodada < RODADAS; rodada += 1) {
      const [email, origem] = [resumo(), resumo()]
      const respostas = await Promise.all(
        Array.from({ length: 10 }, () => tentar('entrar', email, origem))
      )
      expect(respostas.map(({ error }) => error)).toEqual(Array(10).fill(null))
      expect(respostas.filter(({ data }) => data === true)).toHaveLength(5)
      contagem.permissoes += 5
      contagem.recusas += 5
    }
  }, 120_000)
})

describe('quem alcança o quê', () => {
  it('só a chave pública chama a função: nem a diretoria nem a chave de serviço', async () => {
    permitiu(await tentar('entrar', resumo(), resumo()), 'contagem: anônimo chama')
    for (const [nome, cliente] of [
      ['diretoria', diretoria],
      ['chave de serviço', servico],
    ] as const) {
      const r = await tentar('entrar', resumo(), resumo(), cliente)
      recusou(r, `contagem: ${nome} chama`)
      expect(r.error?.code).toBe('42501')
      /* Com a prova certa: quem recusa é a concessão, e não a função. */
      expect(r.error?.message).toMatch(/permission denied/)
    }
  })

  it('nem o anônimo nem a diretoria leem, criam, alteram ou apagam os registros', async () => {
    const [email, endereco] = [resumo(), resumo()]
    await tentar('entrar', email, endereco)
    const { data } = await servico
      .from('controle_de_origem')
      .select('id, momento')
      .eq('resumo_do_endereco', email)
      .single()
    expect(data, 'preparação falhou: nada foi registrado').not.toBeNull()
    const { id } = data!
    for (const [nome, cliente] of [
      ['anônimo', anonimo],
      ['diretoria', diretoria],
    ] as const) {
      const tabela = () => cliente.from('controle_de_origem')
      await invisivelPara(cliente, servico, 'controle_de_origem', id, `registro: ${nome} lê`)
      recusou(await tabela().select('id'), `registro: ${nome} lê a lista`)
      recusou(await tabela().insert({ resumo_do_endereco: resumo() }), `registro: ${nome} cria`)
      recusou(
        await tabela()
          .update({ momento: ha(HORA) })
          .eq('id', id),
        `registro: ${nome} altera`
      )
      recusou(await tabela().delete().eq('id', id), `registro: ${nome} apaga`)
    }
    const depois = await servico.from('controle_de_origem').select('momento').eq('id', id).single()
    expect(depois.data?.momento).toBe(data!.momento)
  })
})
