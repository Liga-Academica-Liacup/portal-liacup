/*
 * A CONTAGEM SÓ ATENDE O SITE (change recuperar-a-senha, D2; migração 0020; spec camada-de-dados).
 *
 * Quem tem só a chave pública chama a função, e ela recusa antes de contar, gravar ou apagar. O
 * registro das provas é fechado ao público e à diretoria. O cliente de serviço só prepara e serve de
 * testemunha. Os limites de cada tipo estão em contagem-de-tentativas.test.ts.
 */
import { randomBytes } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  apagarContas,
  clienteAnonimo,
  clienteAutenticado,
  clienteDeServico,
  semTipos,
  type Cliente,
} from './clientes'
import { contagem, permitiu, recusouCom } from './matriz'
import { apagarProvas, provaSorteada, registrarProva, rotuloSorteado, sha256 } from './prova'

const TETO = 30_000
const HORA = 60 * 60_000
const MARCA = 'teste-da-prova'

const anonimo = clienteAnonimo()
const servico = clienteDeServico()
const prova = provaSorteada()
let rotulo: string
let diretoria: Cliente
const usados: string[] = []

function resumo(): string {
  const novo = randomBytes(32).toString('base64url')
  usados.push(novo)
  return novo
}

/** Chama com os argumentos crus, para poder faltar um. */
const chamar = (argumentos: Record<string, unknown>, cliente: Cliente = anonimo) =>
  semTipos(cliente).rpc('contar_tentativa', argumentos)
function entrar(email_resumido: string, endereco_resumido: string, comProva: unknown = prova) {
  usados.push(sha256(`${email_resumido}.${endereco_resumido}`))
  return chamar({ tipo: 'entrar', email_resumido, endereco_resumido, prova: comProva })
}

async function total(): Promise<number> {
  const { count, error } = await servico
    .from('controle_de_origem')
    .select('id', { count: 'exact', head: true })
  expect(error).toBeNull()
  return count ?? -1
}
async function plantar(quantas: number, momento: string) {
  for (let feitas = 0; feitas < quantas; feitas += 5000) {
    const linhas = Array.from({ length: Math.min(5000, quantas - feitas) }, () => ({
      resumo_do_endereco: MARCA,
      momento,
    }))
    const { error } = await servico.from('controle_de_origem').insert(linhas)
    if (error) throw new Error(`preparação falhou: ${error.code}`)
  }
}

async function limpar() {
  await servico.from('controle_de_origem').delete().eq('resumo_do_endereco', MARCA)
  for (let i = 0; i < usados.length; i += 100) {
    const lote = usados.slice(i, i + 100)
    await servico.from('controle_de_origem').delete().in('resumo_do_endereco', lote)
  }
  await apagarProvas(servico)
}

beforeAll(async () => {
  diretoria = await clienteAutenticado()
  await limpar()
  rotulo = await registrarProva(servico, prova)
}, 120_000)
afterAll(async () => {
  await apagarContas()
  await limpar()
}, 120_000)

describe('sem a prova do site', () => {
  it('sem prova, com a errada, vazia ou enorme: recusada, e nada se grava nem se apaga', async () => {
    /* Uma linha vencida é a testemunha: contar uma tentativa a apagaria. */
    await plantar(1, new Date(Date.now() - 25 * HORA).toISOString())
    const antes = await total()
    const base = { tipo: 'entrar', email_resumido: resumo(), endereco_resumido: resumo() }
    const recusadas: [string, Record<string, unknown>, string][] = [
      ['sem prova', base, 'PGRST202'],
      ['prova nula', { ...base, prova: null }, '22023'],
      ['prova vazia', { ...base, prova: '' }, '22023'],
      ['prova enorme', { ...base, prova: 'x'.repeat(100_000) }, '22023'],
      ['prova errada', { ...base, prova: provaSorteada() }, '42501'],
      ['o resumo guardado no lugar da prova', { ...base, prova: sha256(prova) }, '22023'],
      ['prova errada, em trocar', { tipo: 'trocar', endereco_resumido: resumo() }, 'PGRST202'],
    ]
    for (const [caso, argumentos, codigo] of recusadas) {
      const r = await chamar(argumentos)
      recusouCom(r, codigo, `contagem: ${caso}`)
      const dito = JSON.stringify(r.error)
      for (const valor of Object.values(argumentos))
        if (typeof valor === 'string' && valor.length > 9)
          expect(dito.includes(valor), `${caso}: a recusa repete o que recebeu`).toBe(false)
    }
    const errada = await chamar({ ...base, prova: provaSorteada() })
    recusouCom(errada, '42501', 'contagem: prova errada, outra vez')
    expect(errada.error?.message).toBe('tentativa sem a prova do site')
    expect(await total(), 'linhas gravadas ou apagadas pelas recusas').toBe(antes)
    process.stdout.write(`linhas gravadas pelas chamadas recusadas: ${(await total()) - antes}\n`)

    /* A testemunha é boa: com a prova, a linha vencida sai. */
    permitiu(await entrar(resumo(), resumo()), 'contagem: com a prova')
    const vencidas = await servico
      .from('controle_de_origem')
      .select('id')
      .eq('resumo_do_endereco', MARCA)
    expect(vencidas.data).toEqual([])
  })

  it('a forma antiga, de três argumentos, não existe mais', async () => {
    for (const cliente of [anonimo, diretoria, servico]) {
      const antiga = { tipo: 'entrar', email_resumido: resumo(), endereco_resumido: resumo() }
      recusouCom(await chamar(antiga, cliente), 'PGRST202', 'contagem: a forma antiga')
    }
  })

  it('a tabela cheia de linhas recentes: a chave pública não zera o limite de uma vítima', async () => {
    const [vitima, endereco] = [resumo(), resumo()]
    for (let i = 0; i < 5; i += 1) expect((await entrar(vitima, endereco)).data).toBe(true)
    await plantar(TETO, new Date().toISOString())
    const antes = await total()
    expect(antes).toBeGreaterThan(TETO)
    for (let i = 0; i < 20; i += 1) {
      const inventada = { tipo: 'entrar', email_resumido: resumo(), endereco_resumido: resumo() }
      const r = await chamar(i % 2 ? inventada : { ...inventada, prova: provaSorteada() })
      recusouCom(r, i % 2 ? 'PGRST202' : '42501', 'contagem: encher a tabela')
    }
    expect(await total()).toBe(antes)
    const sexta = await entrar(vitima, endereco)
    expect(sexta.error).toBeNull()
    expect(sexta.data, 'a sexta tentativa da vítima passou').toBe(false)
    contagem.recusas += 1
  }, 120_000)
})

describe('o registro das provas', () => {
  it('dois ambientes contam; apagar um não afeta o outro, e o apagado para', async () => {
    const outra = provaSorteada()
    const doOutro = await registrarProva(servico, outra)
    permitiu(await entrar(resumo(), resumo(), outra), 'contagem: o segundo ambiente')
    permitiu(await entrar(resumo(), resumo()), 'contagem: o primeiro ambiente')
    await servico.from('prova_da_contagem').delete().eq('rotulo', doOutro)
    recusouCom(await entrar(resumo(), resumo(), outra), '42501', 'contagem: ambiente apagado')
    permitiu(await entrar(resumo(), resumo()), 'contagem: o primeiro continua')
  })

  it('o banco recusa a prova em claro, e guarda só o sha256 dela', async () => {
    const novo = { rotulo: rotuloSorteado(), resumo_da_prova: provaSorteada() }
    recusouCom(await servico.from('prova_da_contagem').insert(novo), '23514', 'prova em claro')
    const { data } = await servico
      .from('prova_da_contagem')
      .select('resumo_da_prova')
      .eq('rotulo', rotulo)
      .single()
    /* Comparado antes do `expect`, para a prova não sair numa falha. */
    expect(data?.resumo_da_prova === sha256(prova), 'o resumo guardado').toBe(true)
    expect(data?.resumo_da_prova === prova, 'a prova em claro').toBe(false)
  })

  it('nem o público nem a diretoria leem, criam, alteram ou apagam; o serviço não altera', async () => {
    const ler = async () =>
      (await servico.from('prova_da_contagem').select('*').eq('rotulo', rotulo)).data
    const antes = await ler()
    expect(antes, 'preparação falhou: a prova não está registrada').toHaveLength(1)
    const mudanca = { resumo_da_prova: sha256('outra') }
    for (const [nome, cliente] of [
      ['anônimo', anonimo],
      ['diretoria', diretoria],
    ] as const) {
      const tabela = () => cliente.from('prova_da_contagem')
      const nova = { rotulo: rotuloSorteado(), ...mudanca }
      const tentativas = {
        lê: await tabela().select('rotulo'),
        'lê o resumo': await tabela().select('resumo_da_prova').eq('rotulo', rotulo),
        cria: await tabela().insert(nova),
        altera: await tabela().update(mudanca).eq('rotulo', rotulo),
        apaga: await tabela().delete().eq('rotulo', rotulo),
      }
      for (const [oQue, r] of Object.entries(tentativas)) {
        recusouCom(r, '42501', `prova da contagem: ${nome} ${oQue}`)
        expect(r.data).toBeNull()
      }
    }
    const alterada = await servico.from('prova_da_contagem').update(mudanca).eq('rotulo', rotulo)
    recusouCom(alterada, '42501', 'prova da contagem: a chave de serviço altera')
    const depois = await ler()
    expect(JSON.stringify(depois) === JSON.stringify(antes), 'o registro mudou').toBe(true)
  })
})
