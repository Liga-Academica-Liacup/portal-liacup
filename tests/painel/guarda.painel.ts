import { NO_AR } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { acoesDoBuild, chamarAcao, FORMAS_DE_CHAMAR } from '../acoes-do-painel'
import {
  entrar,
  ENTRADA,
  esperarSemAcesso,
  expect,
  NOME_DO_COOKIE,
  PAINEL,
  PASTA_DO_SITE,
  test,
  type Cenario,
  type Conta,
} from './apoio'

/*
 * A GUARDA, A CADA PEDIDO (spec entrada-no-painel, "Toda página e toda ação do painel conferem quem
 * pede").
 */

/** Uma sessão com a forma certa e um token que ninguém emitiu. */
const inventada = `base64-${Buffer.from(
  JSON.stringify({
    access_token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.eA',
    refresh_token: 'inventado',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: 'x', email: 'inventada@example.com', app_metadata: { papel: 'administrador' } },
  })
).toString('base64url')}`

test('sem sessão, ou com uma inventada: a página não abre, como documento e na troca de página', async ({
  page,
  pedinte,
}) => {
  let respostas = 0
  for (const cookie of ['', `${NOME_DO_COOKIE}=${inventada}`, `${NOME_DO_COOKIE}=lixo`])
    for (const forma of ['documento', 'troca de página']) {
      const url = `${NO_AR.origem}${PAINEL}${forma === 'documento' ? '' : '?_rsc=1'}`
      const cabecalhos: Record<string, string> = forma === 'documento' ? {} : { RSC: '1' }
      const resposta = await pedinte.get(url, {
        maxRedirects: 0,
        headers: { ...cabecalhos, ...(cookie ? { Cookie: cookie } : {}) },
      })
      const corpo = await resposta.text()
      expect(resposta.status() === 200 && !corpo.includes('NEXT_REDIRECT'), forma).toBe(false)
      expect(corpo.includes(TEXTOS_DA_ENTRADA.entrouComo), `${forma}: a página na resposta`).toBe(
        false
      )
      expect(corpo.includes('inventada@'), `${forma}: o e-mail do cookie na resposta`).toBe(false)
      respostas += 1
    }
  await esperarSemAcesso(page)
  console.log(`respostas do painel sem sessão de verdade: ${respostas}, nenhuma com a página`)
})

test('uma sessão de verdade com um caractere trocado não abre', async ({ page, cenario }) => {
  const conta = await cenario.novaConta('administrador')
  await entrar(page, conta)
  const contexto = page.context()
  const [cookie] = (await contexto.cookies(`${NO_AR.origem}${PAINEL}`)).filter(({ name }) =>
    name.startsWith(NOME_DO_COOKIE)
  )
  if (!cookie) throw new Error('a sessão não deixou cookie')
  const sessao = JSON.parse(
    Buffer.from(cookie.value.slice('base64-'.length), 'base64url').toString()
  )
  const [cabeca, miolo, assinatura = ''] = String(sessao.access_token).split('.')
  sessao.access_token = `${cabeca}.${miolo}.${assinatura.replace(/^./, (c) => (c === 'A' ? 'B' : 'A'))}`
  const value = `base64-${Buffer.from(JSON.stringify(sessao)).toString('base64url')}`
  await contexto.addCookies([{ ...cookie, value }])
  await esperarSemAcesso(page, conta)
})

const PERDAS: { nome: string; perder: (c: Cenario, conta: Conta) => Promise<unknown> }[] = [
  { nome: 'banida', perder: (c, conta) => c.banir(conta) },
  { nome: 'apagada', perder: (c, conta) => c.apagar(conta) },
  { nome: 'que perdeu o papel', perder: (c, conta) => c.mudarPapel(conta, null) },
  {
    nome: 'apagada, com o papel devolvido depois,',
    perder: async (c, conta) => {
      await c.apagar(conta)
      await c.mudarPapel(conta, 'administrador')
    },
  },
]
for (const { nome, perder } of PERDAS)
  test(`conta ${nome} com a sessão aberta: recusada no pedido seguinte`, async ({
    page,
    cenario,
  }) => {
    const conta = await cenario.novaConta('administrador')
    await entrar(page, conta)
    await perder(cenario, conta)
    await esperarSemAcesso(page, conta)
  })

test('a ação de sair, chamada sem sessão em cinco endereços, não acontece', async ({
  page,
  pedinte,
  cenario,
}) => {
  const conta = await cenario.novaConta('editor')
  await entrar(page, conta)
  const doPainel = acoesDoBuild(PASTA_DO_SITE).filter(({ nome }) => nome !== 'entrar')
  let chamadas = 0
  for (const acao of doPainel)
    for (const endereco of [PAINEL, '/sobre', ENTRADA, '/painel', '/painel/entrar'])
      for (const forma of FORMAS_DE_CHAMAR) {
        const resposta = await chamarAcao(pedinte, NO_AR.origem + endereco, acao, forma, {})
        const onde = `${acao.nome} em ${endereco}, ${forma}`
        /* Só se há, e nunca o valor: ele seria uma sessão. */
        expect('set-cookie' in resposta.headers(), `${onde}: gravou cookie`).toBe(false)
        chamadas += 1
      }
  expect(doPainel.length, 'ações com a guarda do papel').toBeGreaterThan(0)
  await page.goto(PAINEL)
  await expect(page.getByText(conta.email), 'a sessão de outra pessoa caiu').toBeVisible()
  console.log(`ações: ${doPainel.length} · chamadas sem sessão: ${chamadas} · 0 aconteceram`)
})
