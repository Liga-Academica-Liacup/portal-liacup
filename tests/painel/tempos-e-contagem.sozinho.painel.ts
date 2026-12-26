import { createClient } from '@supabase/supabase-js'
import { randomBytes } from 'node:crypto'
import type { APIResponse } from '@playwright/test'
import { MENSAGENS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { exigir } from '../politicas/ambiente'
import { esperarAVez, expect, NA_HOSPEDAGEM, servico, test } from './apoio'
import { chamarEntrar, chamarPedido } from './apoio-da-recuperacao'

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

/** Mede os dois casos, alternando quem sai primeiro: o que atrasa a máquina atrasa os dois. */
async function medirTempos(
  oQue: string,
  emails: { com: string[]; sem: string[] },
  prepararRodada: () => Promise<Pedir>
) {
  const tempos = { com: [] as number[], sem: [] as number[] }
  for (let rodada = 0; rodada < RODADAS; rodada += 1) {
    const pedir = await prepararRodada()
    const ordem = rodada % 2 === 0 ? (['com', 'sem'] as const) : (['sem', 'com'] as const)
    await Promise.all(
      Array.from({ length: PARES }, (_, par) =>
        ordem.map(async (caso) => {
          const email = emails[caso][(rodada * PARES + par) % emails[caso].length] ?? ''
          const inicio = performance.now()
          const resposta = await pedir(email)
          await resposta.body()
          tempos[caso].push(performance.now() - inicio)
          expect(resposta.status()).toBe(200)
        })
      ).flat()
    )
  }
  const diferenca = Math.abs(mediana(tempos.com) - mediana(tempos.sem))
  for (const caso of ['com', 'sem'] as const)
    console.log(
      `tempo ${oQue}, e-mail ${caso} conta: ${tempos[caso].length} pedidos · mediana ` +
        `${mediana(tempos[caso]).toFixed(1)} ms · menor ${Math.min(...tempos[caso]).toFixed(1)} · ` +
        `maior ${Math.max(...tempos[caso]).toFixed(1)}`
    )
  console.log(`tempo ${oQue}: diferença entre as medianas ${diferenca.toFixed(1)} ms`)
  expect(tempos.com.length + tempos.sem.length).toBe(2 * RODADAS * PARES)
  expect
    .soft(Math.min(...tempos.com, ...tempos.sem), 'a resposta mais rápida, em ms')
    .toBeGreaterThanOrEqual(PISO)
  expect.soft(diferenca, 'entre as medianas, em ms').toBeLessThanOrEqual(DIFERENCA_MAXIMA)
}

test('o tempo da recusa da entrada não diz quem tem conta', async ({ request, cenario }) => {
  const emails = {
    com: [(await cenario.novaConta('editor')).email],
    sem: [cenario.emailSemConta()],
  }
  await medirTempos('da recusa', emails, async () => {
    /* A espera da vez fica fora da medida. */
    for (let vez = 0; vez < 2 * PARES; vez += 1) await esperarAVez()
    /* Um endereço por rodada: cinco do mesmo e-mail e endereço é o limite. */
    const endereco = cenario.novoEndereco()
    return (email) => chamarEntrar(request, { email, senha: 'errada' }, { endereco, naVez: true })
  })
})

test('o tempo do pedido do link também não', async ({ request, cenario }) => {
  /* Uma conta por pedido: cada uma recebe mesmo o e-mail, sem esperar os 60 s entre dois. */
  const quantos = Array.from({ length: RODADAS * PARES })
  const contas = await Promise.all(quantos.map(() => cenario.novaConta('editor')))
  const emails = {
    com: contas.map(({ email }) => email),
    sem: quantos.map(() => cenario.emailSemConta()),
  }
  await medirTempos('do pedido do link', emails, async () => {
    const endereco = cenario.novoEndereco()
    return (email) => chamarPedido(request, email, { endereco })
  })
})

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
