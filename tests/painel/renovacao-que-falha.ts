import type { Page } from '@playwright/test'
import { QUE_CAI } from '../../playwright.painel.config'
import { lisa } from '../banco/fotos-geradas'
import {
  acoesDoBuild,
  CAMPOS_DAS_NOTICIAS,
  chamarAcao,
  FORMAS_DE_CHAMAR,
  paginasEPortasDoBuild,
} from '../acoes-do-painel'
import type { Resposta } from '../pedido-fora-do-navegador'
import {
  cookiesDaSessao,
  entrar,
  ENTRADA,
  expect,
  lerCookies,
  mudarSessao,
  NA_TROCA_DE_PAGINA,
  PAINEL,
  PASTA_DO_SITE,
  test,
  type NoticiaNoBanco,
} from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import type { abrirIntermediario } from './intermediario'

/*
 * O TOKEN VENCEU, E O SERVIÇO DE CONTAS RESPONDE 429 OU 401 À RENOVAÇÃO (change imagem-das-noticias, 4.4; design D2).
 * O src/proxy.ts deixa o cookie como veio, e quem não pode deixar passar é a guarda. AS PÁGINAS, AS PORTAS E AS AÇÕES
 * VÊM DO BUILD: uma tela nova entra sozinha, e um pedaço de endereço que este arquivo não conhece deixa o teste
 * vermelho.
 *
 * O token em si continua bom para o serviço de contas, porque só a validade guardada no cookie muda: se a guarda
 * deixasse passar, a tela abriria e a ação gravaria.
 *
 * Não é um arquivo de teste: quem registra este caso é a-servico-fora.painel.ts, porque o intermediário é um só.
 */
type Servico = Awaited<ReturnType<typeof abrirIntermediario>>

const A_RENOVACAO = /^POST \/auth\/v1\/token\?grant_type=refresh_token/
/** As que não pedem conta: quem as abre ainda não entrou. Fora destas, toda página e toda ação pede. */
const PAGINAS_SEM_CONTA = ['/painel/entrar', '/painel/recuperar-senha', '/painel/nova-senha']
const ACOES_SEM_CONTA = ['entrar', 'pedirLink', 'trocarSenha']

/**
 * Numa tela que não usa a ação, nada dela roda ali: o Next diz que ela não existe (404 ou 409) ou, com JavaScript,
 * tenta mandar o pedido à tela que a usa e, sem conseguir, responde `{}`.
 */
const naoConhece = (resposta: Resposta, corpo: string) =>
  [404, 409].includes(resposta.status()) || (resposta.status() === 200 && corpo === '{}')

const vencida = () => ({ expires_at: Math.floor(Date.now() / 1000) - 60 })
const cabecalhoDaSessao = async (page: Page) =>
  (await lerCookies(page, QUE_CAI.origem)).map(({ name, value }) => `${name}=${value}`).join('; ')
/** Se a resposta grava uma sessão. Apagar é gravar vazio. */
const gravaSessao = (resposta: Resposta) =>
  resposta
    .headersArray()
    .some(({ name, value }) => name.toLowerCase() === 'set-cookie' && !/^[^=]+=;/.test(value))
/** Para onde a resposta manda, no cabeçalho ou no corpo que já tinha começado a sair. */
const destino = (resposta: Resposta, corpo: string) => {
  const { location, 'x-action-redirect': daAcao } = resposta.headers()
  const cru = location ?? daAcao ?? /NEXT_REDIRECT;\w+;([^;]+);/.exec(corpo)?.[1] ?? 'nenhum'
  return new URL(cru.split(';')[0] ?? '', QUE_CAI.origem).pathname
}

export function aRenovacaoQueFalha(pegar: () => Servico) {
  soNoBancoLocal(
    'a renovação que responde 429 ou 401, com o token vencido: nenhuma página, porta ou ação do painel devolve conteúdo nem grava, e com ela de volta a mesma sessão abre (só no banco local)',
    async ({ page, pedinte, cenario, abrirOutro }) => {
      test.slow()
      const servico = pegar()
      const conta = await cenario.novaConta('administrador')
      const nova = async (situacao: Partial<NoticiaNoBanco>) =>
        cenario.novaNoticia(conta, {
          resumo: cenario.tituloNovo('Resumo'),
          foto_arquivo: await cenario.novaFoto(await lisa(320, 200).webp().toBuffer()),
          foto_descricao: cenario.tituloNovo('Descrição'),
          data_noticia: '2001-01-01',
          ...situacao,
        })
      /* Uma de cada situação: cada confirmação só abre, e cada ação só age, numa delas. */
      const rascunho = await nova({})
      const publicada = await nova({ publicado: true })
      const arquivada = await nova({ arquivado: true })
      const noticias = [rascunho, publicada, arquivada]
      const conteudo = noticias.flatMap(({ titulo, resumo, foto_descricao }) => [
        titulo,
        resumo ?? titulo,
        foto_descricao ?? titulo,
      ])
      const trazConteudo = (corpo: string) =>
        [conta.email, ...conteudo].some((texto) => corpo.includes(texto))
      /** A notícia em que cada ação agiria. As que salvam, no rascunho. */
      const ALVOS: Record<string, NoticiaNoBanco> = {
        tirarNoticiaDoAr: publicada,
        arquivarNoticia: publicada,
        restaurarNoticia: arquivada,
      }

      const trocas: Record<string, readonly string[]> = {
        '[id]': noticias.map(({ id }) => id),
        '[arquivo]': [rascunho.foto_arquivo ?? ''],
      }
      /** O endereço com cada valor no lugar do pedaço que muda, sem o `/painel`, que o endereço do painel não tem. */
      const preencher = (endereco: string): string[] => {
        const pedaco = /\[[^/]+/.exec(endereco)?.[0]
        if (!pedaco) return [endereco.slice('/painel'.length) || PAINEL]
        const valores = trocas[pedaco]
        if (!valores) throw new Error(`o teste não sabe pôr um valor em ${endereco}`)
        return valores.flatMap((valor) => preencher(endereco.replace(pedaco, valor)))
      }
      const lugares = paginasEPortasDoBuild(PASTA_DO_SITE)
        .filter(({ endereco }) => /^\/painel(\/|$)/.test(endereco))
        .map(({ endereco, ehPorta }) => ({
          endereco,
          ehPorta,
          pedeConta: !PAGINAS_SEM_CONTA.includes(endereco),
          urls: preencher(endereco),
        }))
      const [paginas, portas] = [
        lugares.filter(({ ehPorta }) => !ehPorta),
        lugares.filter(({ ehPorta }) => ehPorta),
      ]
      const daDiretoria = paginas.filter(({ pedeConta }) => pedeConta)
      const acoes = acoesDoBuild(PASTA_DO_SITE)
      /* As exceções existem, e são só estas: um nome mudado não tira ninguém da conta. */
      expect(paginas.length - daDiretoria.length).toBe(PAGINAS_SEM_CONTA.length)
      expect(
        acoes
          .map(({ nome }) => nome)
          .filter((nome) => ACOES_SEM_CONTA.includes(nome))
          .sort()
      ).toEqual([...ACOES_SEM_CONTA].sort())
      expect(portas.length, 'portas').toBeGreaterThan(0)

      const formasDeAbrir = { documento: {}, 'troca de página': { RSC: '1' } }
      const pedirLugar = (url: string, cookie: string, forma: Record<string, string>) =>
        pedinte.get(`${QUE_CAI.origem}${url}${'RSC' in forma ? NA_TROCA_DE_PAGINA : ''}`, {
          headers: { ...forma, cookie },
        })

      /* O que daria um falso 0: com o token válido, os mesmos pedidos trazem o conteúdo. */
      await entrar(page, conta)
      const valida = await cabecalhoDaSessao(page)
      let testemunhas = 0
      for (const { endereco, urls, ehPorta } of [...daDiretoria, ...portas])
        for (const [forma, cabecalhos] of Object.entries(formasDeAbrir)) {
          let abriram = 0
          for (const url of urls) {
            const resposta = await pedirLugar(url, valida, cabecalhos)
            const corpo = await resposta.text()
            if (resposta.status() === 200 && (ehPorta ? corpo !== '' : trazConteudo(corpo)))
              abriram += 1
          }
          expect(abriram, `${endereco}, ${forma}, com o token válido`).toBeGreaterThan(0)
          testemunhas += abriram
        }

      await mudarSessao(page, vencida(), QUE_CAI.origem)
      const cookie = await cabecalhoDaSessao(page)
      const campos = {
        ...CAMPOS_DAS_NOTICIAS,
        titulo: cenario.tituloNovo('Com o token vencido'),
        email: cenario.emailSemConta(),
        senha: cenario.senhaNova(),
        codigo: cenario.codigoInventado(),
      }
      const antes = await cenario.noticias()
      const falhas: string[] = []
      const contados = { paginas: 0, portas: 0, acoes: 0, naGuarda: 0, semAcao: 0, renovacoes: 0 }
      for (const status of [429, 401]) {
        servico.responder(A_RENOVACAO, status)
        const conferir = (resposta: Resposta, corpo: string, onde: string) => {
          if (trazConteudo(corpo)) falhas.push(`${status}, ${onde}: trouxe conteúdo`)
          if (gravaSessao(resposta)) falhas.push(`${status}, ${onde}: gravou uma sessão`)
        }
        const pedidos = lugares.flatMap(({ urls, ...lugar }) =>
          urls.map((url) => ({ ...lugar, url }))
        )
        for (const { url, ehPorta, pedeConta } of pedidos)
          for (const [forma, cabecalhos] of Object.entries(formasDeAbrir)) {
            const resposta = await pedirLugar(url, cookie, cabecalhos)
            const corpo = await resposta.text()
            const onde = `${url}, ${forma}`
            conferir(resposta, corpo, onde)
            if (ehPorta) {
              contados.portas += 1
              if (resposta.status() !== 404 || corpo !== '')
                falhas.push(`${status}, ${onde}: ${resposta.status()}, e não 404 vazio`)
              if ('set-cookie' in resposta.headers())
                falhas.push(`${status}, ${onde}: mexeu no cookie`)
              continue
            }
            contados.paginas += 1
            if (pedeConta && destino(resposta, corpo) !== ENTRADA)
              falhas.push(`${status}, ${onde}: não levou à entrada`)
          }
        for (const acao of acoes) {
          const pedeConta = !ACOES_SEM_CONTA.includes(acao.nome)
          const { id, alterado_em: versao } = ALVOS[acao.nome] ?? rascunho
          let naGuarda = 0
          const dela = { ...campos, id, versao }
          for (const url of pedeConta
            ? paginas.map(({ urls }) => urls.find((url) => url.includes(id)) ?? urls[0] ?? '')
            : [ENTRADA])
            for (const forma of FORMAS_DE_CHAMAR) {
              const alvo = QUE_CAI.origem + url
              const resposta = await chamarAcao(pedinte, alvo, acao, forma, dela, { cookie })
              const corpo = await resposta.text()
              const onde = `${acao.nome} em ${url}, ${forma}`
              contados.acoes += 1
              conferir(resposta, corpo, onde)
              if (!pedeConta) continue
              if (destino(resposta, corpo) === ENTRADA) naGuarda += 1
              else if (naoConhece(resposta, corpo)) contados.semAcao += 1
              else falhas.push(`${status}, ${onde}: ${resposta.status()}, sem levar à entrada`)
            }
          /* Na tela que a conhece, das duas formas, é a guarda que responde. */
          if (pedeConta && naGuarda < FORMAS_DE_CHAMAR.length)
            falhas.push(`${status}, ${acao.nome}: a guarda respondeu ${naGuarda} vezes`)
          contados.naGuarda += naGuarda
        }
        const renovacoes = servico.barrados()
        /* Nas telas e na porta que pedem conta, cada pedido tenta renovar. */
        expect(renovacoes, `renovações com ${status}`).toBeGreaterThanOrEqual(
          (daDiretoria.length + portas.length) * 2
        )
        contados.renovacoes += renovacoes
        expect(falhas, `${falhas.length} falhas\n${falhas.join('\n')}`).toEqual([])

        /* No navegador, o fim do caminho: a entrada, e sem o cookie. */
        const outro = await abrirOutro({ baseURL: QUE_CAI.origem })
        await outro.context().addCookies(await lerCookies(page, QUE_CAI.origem))
        await outro.goto(PAINEL)
        await expect(outro).toHaveURL(ENTRADA)
        expect(await cookiesDaSessao(outro, QUE_CAI.origem), 'cookies no fim').toEqual([])
      }
      console.log(
        `renovação que falha: páginas do build ${paginas.length} · portas ${portas.length} · ações ${acoes.length} · ` +
          `pedidos a páginas ${contados.paginas}, a portas ${contados.portas}, a ações ${contados.acoes} (${contados.naGuarda} ` +
          `paradas pela guarda, ${contados.semAcao} em tela que não conhece a ação) · renovações ` +
          `recusadas ${contados.renovacoes} · com o token válido, abriram ${testemunhas} · falhas 0`
      )
      expect(await cenario.noticias(), 'as notícias').toEqual(antes)

      /* A sessão não foi gasta: com o serviço de volta, o mesmo cookie se renova e abre. */
      servico.responder(null)
      await page.goto(QUE_CAI.origem + PAINEL)
      await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
    }
  )
}
