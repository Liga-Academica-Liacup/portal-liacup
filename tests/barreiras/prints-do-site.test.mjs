/*
 * @vitest-environment node
 *
 * O teste da porta dos prints (change limpeza-do-ci-e-processo-2, D6, C-R1-12).
 *
 * Um servidor de teste ocupa a 3002, num endereço local de cada vez, e responde 200 a tudo: é
 * o programa que a rotina fotografaria no lugar do site. O scripts/prints-do-site.mjs roda
 * como processo e tem de terminar como não verificado, nomeando a porta, sem print nenhum e
 * sem pedir página nenhuma ao servidor de teste.
 *
 * A porta livre não se mede aqui, porque pede o site compilado, e o CI roda estes testes antes
 * do build: quem a mede é o passo `npm run prints:site`, que precisa terminar com código 0.
 *
 * A rotina apaga a pasta dos prints antes de conferir a porta: rodar este teste apaga os prints
 * da última execução, em test-results/, que é ignorada.
 */
import { spawn } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'

const RAIZ = fileURLToPath(new URL('../..', import.meta.url))
const PASTA = join(RAIZ, 'test-results', 'prints-do-site')
const PORTA = 3002
const LIMITE = 60_000

const enderecosDaMaquina = Object.values(networkInterfaces()).flatMap((lista) =>
  (lista ?? []).map(({ address }) => address)
)
// Máquina sem IPv6 não tem o ::1; o contador diz quantos endereços foram medidos.
const ENDERECOS = ['127.0.0.1', '::1'].filter((endereco) => enderecosDaMaquina.includes(endereco))

let medidos = 0

function ocupar(endereco) {
  const visitas = []
  const servidor = createServer((pedido, resposta) => {
    visitas.push(pedido.url)
    resposta.end('<!doctype html><title>outro programa</title>')
  })
  return new Promise((pronto, falhou) => {
    servidor.once('error', falhou)
    servidor.listen({ port: PORTA, host: endereco, ipv6Only: endereco === '::1' }, () =>
      pronto({ servidor, visitas })
    )
  })
}

function rodarPrints() {
  return new Promise((pronto) => {
    const processo = spawn(process.execPath, [join(RAIZ, 'scripts', 'prints-do-site.mjs')], {
      cwd: RAIZ,
    })
    let saida = ''
    processo.stdout.on('data', (parte) => (saida += parte))
    processo.stderr.on('data', (parte) => (saida += parte))
    processo.once('close', (codigo) => pronto({ codigo, saida }))
  })
}

describe('a porta 3002 já em uso', () => {
  it.each(ENDERECOS)(
    'por um programa em %s: não verificado, nomeando a porta, sem print',
    async (endereco) => {
      const { servidor, visitas } = await ocupar(endereco)
      try {
        const { codigo, saida } = await rodarPrints()
        expect(codigo, saida).toBe(1)
        expect(saida).toContain('NÃO VERIFICADO')
        expect(saida).toContain('A porta 3002 já está em uso')
        expect(visitas).toEqual([])
        expect(readdirSync(PASTA)).toEqual([])
        medidos++
      } finally {
        servidor.closeAllConnections()
        await new Promise((pronto) => servidor.close(pronto))
      }
    },
    LIMITE
  )
})

/*
 * process.stdout, e não console.log: o Vitest esconde o console.log, e o contador
 * precisa aparecer na saída de `npm test` (o mesmo de src/lib/utils/site-publicado.test.ts).
 */
afterAll(() => {
  process.stdout.write(`endereços da porta dos prints medidos: ${medidos}
`)
})

// Roda por último no arquivo: a ordem dos testes de um arquivo é a de declaração.
it('a porta dos prints foi medida em pelo menos um endereço', () => {
  expect(medidos).toBeGreaterThan(0)
})
