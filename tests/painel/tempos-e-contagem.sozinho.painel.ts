import { createClient } from '@supabase/supabase-js'
import { randomBytes } from 'node:crypto'
import type { APIRequestContext, APIResponse } from '@playwright/test'
import { MENSAGENS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { exigir } from '../politicas/ambiente'
import { esperarAVez, expect, NA_HOSPEDAGEM, servico, test, type Cenario } from './apoio'
import { chamarEntrar, chamarPedido, soNoBancoLocal } from './apoio-da-recuperacao'

/*
 * O QUE PRECISA DA MÁQUINA E DO BANCO SÓ PARA SI (change recuperar-a-senha, 4.2; design, D1 e D2). A
 * outra das três fraquezas, a pessoa trancada, está em recuperar.painel.ts.
 */

/* Os números do D1. */
const PISO = 1_000
const DIFERENCA_MAXIMA = 50
/* Vinte pedidos de cada caso: com dez, o acaso de uma máquina ocupada pesa mais que o limiar. No projeto
   de teste, dez, porque o serviço de contas aceita 150 entradas a cada 5 minutos. */
const RODADAS = NA_HOSPEDAGEM ? 5 : 10
/** Quantos pares, um com conta e um sem, saem ao mesmo tempo em cada rodada. */
const PARES = 2

const mediana = (tempos: number[]) => {
  const emOrdem = [...tempos].sort((a, b) => a - b)
  const meio = emOrdem.length / 2
  return ((emOrdem[Math.ceil(meio) - 1] ?? NaN) + (emOrdem[Math.floor(meio)] ?? NaN)) / 2
}

type Pedir = (email: string) => Promise<APIResponse>
type Caso = { nome: string; emails: readonly string[] }

/** Mede os dois casos, alternando quem sai primeiro: o que atrasa a máquina atrasa os dois. */
async function medirTempos(
  oQue: string,
  casos: readonly [Caso, Caso],
  prepararRodada: () => Promise<Pedir>
) {
  const medidos = casos.map((caso) => ({ ...caso, tempos: [] as number[] }))
  for (let rodada = 0; rodada < RODADAS; rodada += 1) {
    const pedir = await prepararRodada()
    const ordem = rodada % 2 === 0 ? medidos : medidos.toReversed()
    await Promise.all(
      Array.from({ length: PARES }, (_, par) =>
        ordem.map(async ({ emails, tempos }) => {
          const email = emails[(rodada * PARES + par) % emails.length] ?? ''
          const inicio = performance.now()
          const resposta = await pedir(email)
          await resposta.body()
          tempos.push(performance.now() - inicio)
          expect(resposta.status()).toBe(200)
        })
      ).flat()
    )
  }
  for (const { nome, tempos } of medidos)
    console.log(
      `tempo ${oQue}, e-mail ${nome}: ${tempos.length} pedidos · mediana ` +
        `${mediana(tempos).toFixed(1)} ms · menor ${Math.min(...tempos).toFixed(1)} · ` +
        `maior ${Math.max(...tempos).toFixed(1)}`
    )
  const [umas = NaN, outras = NaN] = medidos.map(({ tempos }) => mediana(tempos))
  const diferenca = Math.abs(umas - outras)
  console.log(`tempo ${oQue}: diferença entre as medianas ${diferenca.toFixed(1)} ms`)
  const todos = medidos.flatMap(({ tempos }) => tempos)
  expect(todos.length).toBe(2 * RODADAS * PARES)
  expect.soft(Math.min(...todos), 'a resposta mais rápida, em ms').toBeGreaterThanOrEqual(PISO)
  expect.soft(diferenca, 'entre as medianas, em ms').toBeLessThanOrEqual(DIFERENCA_MAXIMA)
}

test('o tempo da recusa da entrada não diz quem tem conta', async ({ request, cenario }) => {
  const casos = [
    { nome: 'com conta', emails: [(await cenario.novaConta('editor')).email] },
    { nome: 'sem conta', emails: [cenario.emailSemConta()] },
  ] as const
  await medirTempos('da recusa', casos, async () => {
    /* A espera da vez fica fora da medida. */
    for (let vez = 0; vez < 2 * PARES; vez += 1) await esperarAVez()
    /* Um endereço por rodada: cinco do mesmo e-mail e endereço é o limite. */
    const endereco = cenario.novoEndereco()
    return (email) => chamarEntrar(request, { email, senha: 'errada' }, { endereco, naVez: true })
  })
})

/* Um e-mail por pedido: a contagem aceita três por hora, e o envio espera 60 s entre dois. */
const UM_POR_PEDIDO = Array.from({ length: RODADAS * PARES })

async function medirPedidos(request: APIRequestContext, cenario: Cenario, caso: Caso) {
  const semConta = { nome: 'sem conta', emails: UM_POR_PEDIDO.map(() => cenario.emailSemConta()) }
  await medirTempos('do pedido do link', [caso, semConta], async () => {
    const endereco = cenario.novoEndereco()
    return (email) => chamarPedido(request, email, { endereco })
  })
}

test('o tempo do pedido do link, no limite e sem conta, também não', async ({
  request,
  cenario,
}) => {
  const { email } = await cenario.novaConta('editor')
  const { doEmail } = cenario.resumos(email, cenario.endereco, 'recuperar')
  await cenario.plantarTentativas(doEmail, 3)
  await medirPedidos(request, cenario, { nome: 'com conta, no limite', emails: [email] })
  expect(await cenario.tentativas(doEmail), 'um pedido passou do limite').toBe(3)
})

soNoBancoLocal(
  'SÓ NO BANCO LOCAL: o tempo do pedido do link, com o e-mail mandado e sem conta, também não',
  async ({ request, cenario }) => {
    const contas = await Promise.all(UM_POR_PEDIDO.map(() => cenario.novaConta('editor')))
    const emails = contas.map(({ email }) => email)
    await medirPedidos(request, cenario, { nome: 'com conta', emails })
  }
)

const TETO = 30_000
const MARCA = 'suite-do-painel-enchimento'
const contagem = () => servico.from('controle_de_origem')

async function esvaziar() {
  const { error } = await contagem().delete().eq('resumo_do_endereco', MARCA)
  if (error) throw new Error(`o enchimento da contagem não foi apagado: ${error.code}`)
}
async function linhas(resumo?: string) {
  const todas = contagem().select('id', { count: 'exact', head: true })
  const { count, error } = await (resumo ? todas.eq('resumo_do_endereco', resumo) : todas)
  if (error || count === null) throw new Error('a contagem não foi lida')
  return count
}

test('com a contagem cheia de linhas recentes, quem só tem a chave pública não a apaga', async ({
  request,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  const { endereco } = cenario
  const { par } = cenario.resumos(conta.email)
  const tentar = async () => {
    const resposta = await chamarEntrar(request, conta, { endereco })
    if (resposta.headers()['x-action-redirect']) return 'entrou'
    return (await resposta.text()).includes(MENSAGENS_DA_ENTRADA.limite) ? 'limite' : 'outra'
  }
  const publico = createClient(exigir('SUPABASE_TESTE_URL'), exigir('SUPABASE_TESTE_ANON_KEY'), {
    auth: { persistSession: false },
  })
  const resumo = () => randomBytes(32).toString('base64url')
  const ha = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString()

  await esvaziar()
  try {
    /* Os cinco erros da vítima são os mais antigos: seriam os primeiros a sair. */
    await cenario.plantarTentativas(par, 5, 12)
    const falta = TETO - (await linhas())
    for (let i = 0; i < falta; i += 5_000) {
      const lote = Array.from({ length: Math.min(5_000, falta - i) }, () => ({
        resumo_do_endereco: MARCA,
        momento: ha(1),
      }))
      const { error } = await contagem().insert(lote)
      if (error) throw new Error(`a preparação do teste falhou: encher a contagem (${error.code})`)
    }
    const antes = { todas: await linhas(), daVitima: await linhas(par), tentativa: await tentar() }

    /* Sem a prova, como antes da 0020, e com uma inventada. */
    const recusas: string[] = []
    let aceitas = 0
    for (let vez = 0; vez < 10; vez += 1)
      for (const prova of [{}, { prova: resumo() }]) {
        const tipo = vez % 2 === 0 ? 'entrar' : 'recuperar'
        const resumos = { email_resumido: resumo(), endereco_resumido: resumo() }
        const r = await publico.rpc('contar_tentativa', { ...prova, tipo, ...resumos })
        if (r.error) recusas.push(r.error.code)
        else aceitas += 1
      }
    const depois = { todas: await linhas(), daVitima: await linhas(par), tentativa: await tentar() }
    console.log(
      `contagem cheia: ${antes.todas} linhas antes e ${depois.todas} depois · com a chave pública: ` +
        `${recusas.length + aceitas} chamadas, ${aceitas} aceitas (${[...new Set(recusas)].join(', ')}) · ` +
        `linhas da vítima ${antes.daVitima} e ${depois.daVitima} · a sexta tentativa dela: ` +
        `${antes.tentativa} e ${depois.tentativa}`
    )
    expect(antes).toEqual({ todas: TETO, daVitima: 5, tentativa: 'limite' })
    expect(depois, 'a contagem mudou').toEqual(antes)
    expect(aceitas, 'chamadas aceitas sem a prova').toBe(0)
    expect(new Set(recusas)).toEqual(new Set(['PGRST202', '42501']))
  } finally {
    await esvaziar()
  }
  expect(await linhas(MARCA), 'sobrou enchimento').toBe(0)
})
