import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { Page } from '@playwright/test'
import { MENSAGENS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { lerCredencialDoPrototipo, PROTOTIPO } from '../credencial-do-prototipo.mjs'
import {
  abrirEntrada,
  avisoGeral,
  entrar,
  enviar,
  expect,
  PAINEL,
  test,
  type Cenario,
} from './apoio'

/*
 * A CREDENCIAL DE DEMONSTRAÇÃO DO PROTÓTIPO NÃO ENTRA (LB-22). Ela é lida do protótipo na hora, e
 * nada aqui mostra o valor: a tentativa só devolve o que aconteceu.
 *
 * Os dois últimos testes são o RP-12 permanente: com um protótipo falso, fora do repositório, a
 * mesma tentativa diz "abriu" para uma credencial que entra e "nada foi conferido" sem nenhuma.
 */

type Situacao = 'recusada' | 'abriu' | 'nada foi conferido'

async function tentarACredencial(page: Page, raiz: string, cenario: Cenario): Promise<Situacao> {
  const [email, senha] = lerCredencialDoPrototipo(readFileSync(join(raiz, PROTOTIPO), 'utf8'))
  if (!email || !senha) return 'nada foi conferido'
  cenario.usarEmail(email)
  cenario.vigiar(senha)
  await abrirEntrada(page)
  await enviar(page, email, senha)
  const recusa = avisoGeral(page).filter({ hasText: MENSAGENS_DA_ENTRADA.recusada })
  const painel = page.waitForURL((url) => url.pathname === PAINEL).then(() => 'abriu' as const)
  return Promise.race([recusa.waitFor().then(() => 'recusada' as const), painel])
}

/** Um protótipo com o texto dado, numa pasta temporária que some no fim. */
async function comPrototipo<T>(texto: string, usar: (raiz: string) => Promise<T>): Promise<T> {
  const raiz = mkdtempSync(join(tmpdir(), 'prototipo-falso-'))
  try {
    mkdirSync(dirname(join(raiz, PROTOTIPO)), { recursive: true })
    writeFileSync(join(raiz, PROTOTIPO), texto)
    return await usar(raiz)
  } finally {
    rmSync(raiz, { recursive: true, force: true })
  }
}

test('a credencial do protótipo é recusada, e uma conta com papel entra', async ({
  page,
  cenario,
  abrirOutro,
}) => {
  expect(await tentarACredencial(page, process.cwd(), cenario)).toBe('recusada')
  await entrar(await abrirOutro(), await cenario.novaConta('editor'))
})

test('uma credencial que entra é vista: a tentativa diz que abriu', async ({ page, cenario }) => {
  const { email, senha } = await cenario.novaConta('editor')
  const texto = `const LOGIN_DEMO = { email: "${email}", senha: "${senha}" }`
  expect(await comPrototipo(texto, (raiz) => tentarACredencial(page, raiz, cenario))).toBe('abriu')
})

test('um protótipo sem a credencial é visto: nada foi conferido', async ({ page, cenario }) => {
  expect(
    await comPrototipo('<html></html>', (raiz) => tentarACredencial(page, raiz, cenario))
  ).toBe('nada foi conferido')
})
