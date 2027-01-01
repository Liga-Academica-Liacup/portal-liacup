import { readFileSync } from 'node:fs'
import { NAO_PUBLICADO, NO_AR, registroDe, SEM_SAL } from '../../playwright.painel.config'
import { MENSAGENS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { acoesDoBuild, camposDaAcao, chamarAcao, FORMAS_DE_CHAMAR } from '../acoes-do-painel'
import { DO_PAINEL_COMO_IMAGEM } from '../dois-enderecos'
import {
  abrirEntrada,
  avisoGeral,
  cookiesDaSessao,
  ENTRADA,
  enviar,
  esperarAVez,
  EVENTO_NOVO,
  EVENTOS,
  expect,
  NA_PREVIA,
  NOTICIA_NOVA,
  NOTICIAS,
  PAINEL,
  PASTA_DO_SITE,
  PUBLICAR_AS_INSCRICOES,
  PUBLICAR_O_EDITAL,
  PEDIDO,
  test,
  TROCA,
} from './apoio'

/*
 * O PAINEL LIGADO, com a contagem quebrada e com o site não publicado (spec entrada-no-painel, "A
 * contagem não funciona"; spec publicacao-do-site). Painel desligado: tests/e2e.
 */

test('sem o sal da contagem, ninguém entra, nem com a senha certa, e o registro diz só o motivo', async ({
  page,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  await abrirEntrada(page, SEM_SAL.origem)
  await enviar(page, conta.email, conta.senha, { consulta: false })
  await expect(avisoGeral(page)).toContainText(MENSAGENS_DA_ENTRADA.indisponivel)
  expect(await cookiesDaSessao(page)).toEqual([])
  expect(await cenario.ultimaEntrada(conta), 'o serviço de contas foi consultado').toBeNull()

  /* Também a prova de que o registro que todo teste confere não está vazio por engano. */
  const doPainel = readFileSync(registroDe(SEM_SAL.nome), 'utf8')
    .split('\n')
    .filter((linha) => linha.includes('[painel]'))
    .map((linha) => linha.trim())
  expect(doPainel.length, 'linhas do painel no registro').toBeGreaterThan(0)
  expect(new Set(doPainel)).toEqual(
    new Set(['[painel] leitura indisponivel: configuração ausente'])
  )
})

test('com o site não publicado, o painel ligado não abre nada, nem por ação direta', async ({
  pedinte,
  cenario,
}) => {
  const conta = await cenario.novaConta('administrador')
  const { origem, origemDoSite } = NAO_PUBLICADO
  const enderecos = [
    ...Object.values(NA_PREVIA),
    '/painel/x',
    ...DO_PAINEL_COMO_IMAGEM,
    '/painel.rsc',
    ENTRADA,
    PEDIDO,
    TROCA,
    NOTICIAS,
    NOTICIA_NOVA,
    EVENTOS,
    EVENTO_NOVO,
    `${ENTRADA}.rsc`,
  ]
  /* `/` fica para o fim: no endereço do site, ele é a página em construção. */
  for (const endereco of enderecos) {
    /* Pelo endereço do site, à raiz dali; pelo do painel, ao site (painel-em-subdominio, D2). */
    for (const [lado, destino] of [
      [origemDoSite, '/'],
      [origem, 'https://liacup.com.br/'],
    ] as const) {
      const resposta = await pedinte.get(lado + endereco, { maxRedirects: 0 })
      const lido = [resposta.status(), resposta.headers()['location']]
      expect(lido, lado + endereco).toEqual([307, destino])
    }
  }

  const inicio = await pedinte.get(origem + PAINEL)
  expect([inicio.status(), inicio.headers()['location']], 'o início do painel').toEqual([
    307,
    'https://liacup.com.br/',
  ])

  const acoes = acoesDoBuild(PASTA_DO_SITE)
  const codigo = await cenario.novoCodigo(conta)
  const daEntrada = { email: conta.email, senha: conta.senha, codigo }
  let chamadas = 0
  for (const acao of acoes)
    for (const endereco of [
      '/',
      '/sobre',
      ENTRADA,
      TROCA,
      NOTICIA_NOVA,
      NA_PREVIA.entrada,
      NA_PREVIA.nova,
      EVENTO_NOVO,
      NA_PREVIA.eventoNovo,
      PUBLICAR_O_EDITAL,
      NA_PREVIA.publicarOEdital,
      PUBLICAR_AS_INSCRICOES,
      NA_PREVIA.publicarAsInscricoes,
      ...DO_PAINEL_COMO_IMAGEM,
    ].flatMap((e) => [origemDoSite + e, origem + e]))
      for (const forma of FORMAS_DE_CHAMAR) {
        const campos = camposDaAcao(acao.nome, daEntrada)
        const resposta = await chamarAcao(pedinte, endereco, acao, forma, campos)
        const onde = `${acao.nome} em ${endereco}, ${forma}`
        /* Só se há, e nunca o valor: ele seria uma sessão. */
        expect('set-cookie' in resposta.headers(), `${onde}: gravou cookie`).toBe(false)
        chamadas += 1
      }
  for (const resumo of [
    cenario.resumos(conta.email).doEndereco,
    cenario.resumos(conta.email, cenario.endereco, 'recuperar').doEndereco,
    cenario.resumoDaTroca(),
  ])
    expect(await cenario.tentativas(resumo), 'tentativas contadas').toBe(0)
  expect(await cenario.ultimaEntrada(conta), 'a conta entrou').toBeNull()

  /* O que daria um falso 0: no servidor com o painel no ar, a mesma chamada entra. */
  const entrar = acoes.find(({ nome }) => nome === 'entrar')
  if (!entrar) throw new Error('a ação de entrar não está no build')
  await esperarAVez()
  await chamarAcao(pedinte, NO_AR.origem + ENTRADA, entrar, 'com JavaScript', daEntrada)
  expect(await cenario.ultimaEntrada(conta), 'a testemunha não entra').not.toBeNull()
  console.log(`site não publicado: ações ${acoes.length} · chamadas ${chamadas} · 0 com efeito`)
})
