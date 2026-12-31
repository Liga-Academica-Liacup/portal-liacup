// @vitest-environment node
/*
 * O TAMANHO DO PEDIDO DE UMA AÇÃO (change imagem-das-noticias, D4; Q3 (a)): a foto mais pesada que o portal
 * aceita tem de caber no pedido, com os textos junto, e o pedido tem de caber no que a Vercel aceita. Vale para
 * todas as ações, também a de entrar. Quem prova a recusa num site de pé é a suíte do painel.
 */
import { expect, it } from 'vitest'
import nextConfig from '../../next.config'
import { PESO_MAXIMO_DO_ENVIO } from '../../src/lib/utils/tratar-foto'

const MB = 1024 * 1024
/** O que a Vercel aceita num pedido. */
const DA_VERCEL = 4.5 * MB
/** Os textos no maior tamanho, com sobra para o que o formulário acrescenta: medida folgada. */
const DOS_TEXTOS = 100 * 1024

it('o limite é de 4 MB, e a foto de 3,5 MB cabe nele com os textos', () => {
  const limite = nextConfig.experimental?.serverActions?.bodySizeLimit
  expect(limite).toBe('4mb')
  expect(PESO_MAXIMO_DO_ENVIO).toBe(3.5 * MB)
  expect(PESO_MAXIMO_DO_ENVIO + DOS_TEXTOS).toBeLessThan(4 * MB)
  expect(4 * MB).toBeLessThan(DA_VERCEL)
})

it('as duas opções que escrevem instruções a agentes continuam desligadas (AS-17)', () => {
  expect(nextConfig.agentRules).toBe(false)
  expect(nextConfig.experimental?.agentUpgrade).toBe(false)
  /* Nenhuma outra opção experimental entrou junto. */
  expect(Object.keys(nextConfig.experimental ?? {}).sort()).toEqual([
    'agentUpgrade',
    'serverActions',
  ])
  expect(Object.keys(nextConfig.experimental?.serverActions ?? {})).toEqual(['bodySizeLimit'])
})
