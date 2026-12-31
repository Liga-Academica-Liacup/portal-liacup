import type { Page } from '@playwright/test'
import { NO_AR } from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { acoesDoBuild, chamarAcao, FORMAS_DE_CHAMAR, SESSAO_INVENTADA } from '../acoes-do-painel'
import {
  entrar,
  ENTRADA,
  esperarAVez,
  esperarSemAcesso,
  expect,
  mudarSessao,
  NA_TROCA_DE_PAGINA,
  NOME_DO_COOKIE,
  PAINEL,
  PASTA_DO_SITE,
  test,
  type Cenario,
  type Conta,
} from './apoio'
import { abrirTroca, enviarTroca, esperarNoPainel } from './apoio-da-recuperacao'

/*
 * A GUARDA, A CADA PEDIDO (spec entrada-no-painel, "Toda página e toda ação do painel conferem quem
 * pede").
 */

test('sem sessão, ou com uma inventada: a página não abre, como documento e na troca de página', async ({
  page,
  pedinte,
}) => {
  let respostas = 0
  for (const cookie of ['', `${NOME_DO_COOKIE}=${SESSAO_INVENTADA}`, `${NOME_DO_COOKIE}=lixo`])
    for (const forma of ['documento', 'troca de página']) {
      const url = `${NO_AR.origem}${PAINEL}${forma === 'documento' ? '' : NA_TROCA_DE_PAGINA}`
      const cabecalhos: Record<string, string> = forma === 'documento' ? {} : { RSC: '1' }
      const resposta = await pedinte.get(url, {
        maxRedirects: 0,
        headers: { ...cabecalhos, ...(cookie ? { Cookie: cookie } : {}) },
      })
      const corpo = await resposta.text()
      /* Quem respondeu foi a guarda, e não o Next antes dela. */
      const { location = '' } = resposta.headers()
      expect(location === ENTRADA || corpo.includes('NEXT_REDIRECT'), `${forma}: ${location}`).toBe(
        true
      )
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

/*
 * O MESMO, COM O TOKEN JÁ VENCIDO (change imagem-das-noticias, 4.4): aqui quem recebe a recusa é a renovação, no
 * src/proxy.ts, que só apaga a sessão se for recusa mesmo. "Sair" e a troca da senha são feitos em outro aparelho.
 */
const COM_O_TOKEN_VENCIDO: {
  nome: string
  perder: (c: Cenario, conta: Conta, outro: Page) => Promise<unknown>
}[] = [
  ...PERDAS.map(({ nome, perder }) => ({
    nome: `conta ${nome.replace(/,$/, '')}`,
    perder,
  })),
  {
    nome: '"Sair" em outro aparelho',
    perder: async (_c, conta, outro) => {
      await entrar(outro, conta)
      await outro.getByRole('button', { name: TEXTOS_DA_ENTRADA.sair }).click()
      await expect(outro).toHaveURL(ENTRADA)
    },
  },
  {
    nome: 'senha trocada em outro aparelho',
    perder: async (c, conta, outro) => {
      await abrirTroca(outro, await c.novoCodigo(conta))
      await enviarTroca(outro, c.senhaNova())
      await esperarNoPainel(outro, conta)
    },
  },
]
for (const { nome, perder } of COM_O_TOKEN_VENCIDO)
  test(`${nome}, com o token já vencido: recusada no pedido seguinte, e o cookie sai`, async ({
    page,
    cenario,
    abrirOutro,
  }) => {
    const conta = await cenario.novaConta('administrador')
    await entrar(page, conta)
    await perder(cenario, conta, await abrirOutro({ endereco: cenario.novoEndereco() }))
    await esperarAVez()
    await mudarSessao(page, { expires_at: Math.floor(Date.now() / 1000) - 60 })
    await esperarSemAcesso(page, conta)
  })

/* As duas ações das notícias, com os campos que as fariam gravar: pedidos-das-noticias.painel.ts. */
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
  await expect(
    page.getByRole('main').getByText(conta.email),
    'a sessão de outra pessoa caiu'
  ).toBeVisible()
  console.log(`ações: ${doPainel.length} · chamadas sem sessão: ${chamadas} · 0 aconteceram`)
})
