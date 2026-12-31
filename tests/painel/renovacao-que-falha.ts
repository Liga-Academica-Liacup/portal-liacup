import type { Page } from '@playwright/test'
import { QUE_CAI } from '../../playwright.painel.config'
import { AVISO_SEM_CONTA } from '../../src/lib/utils/aviso-sem-conta'
import { ACOES_SEM_CONTA_DEVOLVEM } from '../acoes-sem-conta.mjs'
import { lisa } from '../banco/fotos-geradas'
import {
  acaoDoBuild,
  acoesDoBuild,
  camposDaAcao,
  chamarAcao,
  DOS_EVENTOS,
  FORMAS_DE_CHAMAR,
  ID_INVENTADO,
  paginasEPortasDoBuild,
} from '../acoes-do-painel'
import type { Resposta } from '../pedido-fora-do-navegador'
import {
  cookiesDaSessao,
  entrar,
  ENTRADA,
  EVENTOS,
  expect,
  lerCookies,
  mudarSessao,
  NA_TROCA_DE_PAGINA,
  NOTICIAS,
  PAINEL,
  PASTA_DO_SITE,
  servico as testemunha,
  test,
  type Conta,
  type NoticiaNoBanco,
} from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { ARQUIVO_DA_RENOVACAO, BALDE_DOS_EDITAIS } from './apoio-do-edital'
import { pdf } from '../banco/pdfs-gerados'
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
 * AS AÇÕES DE SALVAR DEVOLVEM O FORMULÁRIO, E SÓ ELAS (change painel-de-eventos, D7 e Q10 (a)): com JavaScript, na tela
 * que as conhece, a resposta é o que veio no pedido e o aviso, sem mexer no cookie. Ir à entrada ali é falha. Sem
 * JavaScript, vão à entrada. Os nomes são os da barreira, em tests/acoes-sem-conta.mjs.
 *
 * O OUTRO LADO, no segundo caso: quem o serviço de contas RECUSA vai à entrada também ao salvar, das duas formas.
 *
 * Não é um arquivo de teste: quem registra estes casos é a-servico-fora.painel.ts, porque o intermediário é um só.
 */
type Servico = Awaited<ReturnType<typeof abrirIntermediario>>

const A_RENOVACAO = /^POST \/auth\/v1\/token\?grant_type=refresh_token/
/** As que não pedem conta: quem as abre ainda não entrou. Fora destas, toda página e toda ação pede. */
const PAGINAS_SEM_CONTA = ['/painel/entrar', '/painel/recuperar-senha', '/painel/nova-senha']
/** A do download do edital, com o endereço de dentro. */
const PORTA_DO_EDITAL = '/painel/processo-seletivo/arquivo/[arquivo]'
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

/** Se a resposta tem o aviso das ações de salvar, pelo nome ou pela frase. */
const trazOAviso = (corpo: string) =>
  corpo.includes('"sem-conta"') || corpo.includes(AVISO_SEM_CONTA)
/** Todo texto que está dentro de um valor. */
const textosDe = (valor: unknown): string[] =>
  typeof valor === 'string'
    ? [valor]
    : valor && typeof valor === 'object'
      ? Object.values(valor).flatMap(textosDe)
      : []

/**
 * O que há de errado no formulário devolvido: a resposta tem o estado, com o aviso e só com textos que vieram no
 * pedido, e o começo que o Next põe em toda resposta de ação. Nenhuma tela e nenhum cookie.
 */
function defeitosDoFormulario(
  resposta: Resposta,
  corpo: string,
  campos: Record<string, string | Blob>
) {
  const defeitos: string[] = []
  if (resposta.status() !== 200) defeitos.push(`respondeu ${resposta.status()}`)
  if ('set-cookie' in resposta.headers()) defeitos.push('mexeu no cookie')
  const linhas = corpo.split('\n').filter((linha) => linha !== '')
  const estados = linhas
    .filter((linha) => /^\w+:\{/.test(linha))
    .map((linha) => JSON.parse(linha.slice(linha.indexOf(':') + 1)) as Record<string, unknown>)
    .filter(({ aviso }) => aviso === 'sem-conta')
  if (estados.length !== 1 || linhas.length !== 2)
    defeitos.push(`${linhas.length} linhas, ${estados.length} com o aviso, e não 2 e 1`)
  const doPedido: unknown[] = ['', 'sem-conta', ...Object.values(campos)]
  const deFora = estados.flatMap(textosDe).filter((texto) => !doPedido.includes(texto))
  if (deFora.length > 0) defeitos.push(`${deFora.length} textos que não vieram no pedido`)
  if (!estados.flatMap(textosDe).includes(String(campos.titulo ?? '')))
    defeitos.push('perdeu o título')
  return defeitos
}

export function aRenovacaoQueFalha(pegar: () => Servico) {
  aContaRecusadaAoSalvar(pegar)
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
      /* Os eventos, pela mesma razão (changes painel-de-eventos e publicar-eventos, 4.1). */
      const evento = await cenario.novoEvento(conta, { local: cenario.tituloNovo('Local') })
      const eventoPublicado = await cenario.novoEvento(conta, { publicado: true })
      const eventoArquivado = await cenario.novoEvento(conta, { arquivado: true })
      const conteudo = [
        ...noticias.flatMap(({ titulo, resumo, foto_descricao }) => [
          titulo,
          resumo ?? titulo,
          foto_descricao ?? titulo,
        ]),
        evento.titulo,
        evento.local ?? evento.titulo,
        eventoPublicado.titulo,
        eventoArquivado.titulo,
        '98/2097',
        '99/2098',
      ]
      /* O edital: a linha vem do intermediário, porque a de verdade é uma só, e a-edital.painel.ts mexe nela agora. O arquivo
         está no armazenamento, e quem pede o abre com a própria conta. */
      const bytes = pdf()
      const balde = testemunha.storage.from(BALDE_DOS_EDITAIS)
      const posto = await balde.upload(ARQUIVO_DA_RENOVACAO, bytes, {
        contentType: 'application/pdf',
      })
      expect(posto.error, 'pôr o PDF').toBeNull()
      servico.inventarEdital({
        numero: '98/2097',
        arquivo: ARQUIVO_DA_RENOVACAO,
        tamanho: bytes.length,
        espera_numero: '99/2098',
        espera_arquivo: ID_INVENTADO,
        espera_tamanho: bytes.length,
        alterado_em: '2026-12-01T12:00:00+00:00',
      })
      const trazConteudo = (corpo: string) =>
        [conta.email, ...conteudo].some((texto) => corpo.includes(texto))
      /** A notícia ou o evento em que cada ação agiria. As que salvam e as que publicam, no rascunho. */
      const ALVOS: Record<string, { id: string; alterado_em: string }> = {
        salvarEvento: evento,
        publicarEvento: evento,
        tirarEventoDoAr: eventoPublicado,
        arquivarEvento: eventoPublicado,
        restaurarEvento: eventoArquivado,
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
        const doEvento = endereco.startsWith('/painel/eventos/') && pedaco === '[id]'
        const valores = doEvento
          ? [evento.id, eventoPublicado.id, eventoArquivado.id]
          : endereco === PORTA_DO_EDITAL
            ? [ARQUIVO_DA_RENOVACAO]
            : trocas[pedaco]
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
        titulo: cenario.tituloNovo('Com o token vencido'),
        email: cenario.emailSemConta(),
        senha: cenario.senhaNova(),
        codigo: cenario.codigoInventado(),
      }
      const antes = { noticias: await cenario.noticias(), eventos: await cenario.eventos() }
      const falhas: string[] = []
      const contados = {
        paginas: 0,
        portas: 0,
        acoes: 0,
        naEntrada: 0,
        devolvidas: 0,
        semAcao: 0,
        renovacoes: 0,
      }
      /* Os da barreira existem no build: um nome mudado não deixa a exigência sem ninguém. */
      const nomesDoBuild = acoes.map(({ nome }) => nome)
      for (const { acao } of ACOES_SEM_CONTA_DEVOLVEM) expect(nomesDoBuild).toContain(acao)
      for (const status of [429, 401]) {
        servico.responder(A_RENOVACAO, status)
        const conferir = (resposta: Resposta, corpo: string, onde: string) => {
          if (trazConteudo(corpo)) falhas.push(`${status}, ${onde}: trouxe conteúdo`)
          if (gravaSessao(resposta)) falhas.push(`${status}, ${onde}: gravou uma sessão`)
        }
        const semOFormulario = (corpo: string, onde: string) => {
          if (trazOAviso(corpo)) falhas.push(`${status}, ${onde}: devolveu o formulário`)
        }
        const pedidos = lugares.flatMap(({ urls, ...lugar }) =>
          urls.map((url) => ({ ...lugar, url }))
        )
        for (const { endereco, url, ehPorta, pedeConta } of pedidos)
          for (const [forma, cabecalhos] of Object.entries(formasDeAbrir)) {
            const resposta = await pedirLugar(url, cookie, cabecalhos)
            const corpo = await resposta.text()
            const onde = `${url}, ${forma}`
            conferir(resposta, corpo, onde)
            semOFormulario(corpo, onde)
            if (ehPorta) {
              contados.portas += 1
              /* A do edital se abre por um botão da tela: sem a conta, leva à entrada, como as telas, e apaga o cookie, o que
                 a entrada também faria (edital-como-arquivo, D5). A da foto é uma imagem, e responde que não existe. */
              if (endereco === PORTA_DO_EDITAL) {
                if (destino(resposta, corpo) !== ENTRADA)
                  falhas.push(`${status}, ${onde}: não levou à entrada`)
                if (/%PDF|application\/pdf/.test(corpo + resposta.headers()['content-type']))
                  falhas.push(`${status}, ${onde}: trouxe o PDF`)
                continue
              }
              if ('set-cookie' in resposta.headers())
                falhas.push(`${status}, ${onde}: mexeu no cookie`)
              if (resposta.status() !== 404 || corpo !== '')
                falhas.push(`${status}, ${onde}: ${resposta.status()}, e não 404 vazio`)
              continue
            }
            contados.paginas += 1
            if (pedeConta && destino(resposta, corpo) !== ENTRADA)
              falhas.push(`${status}, ${onde}: não levou à entrada`)
          }
        for (const acao of acoes) {
          const pedeConta = !ACOES_SEM_CONTA.includes(acao.nome)
          const { id, alterado_em: versao } = ALVOS[acao.nome] ?? rascunho
          const deSalvar = ACOES_SEM_CONTA_DEVOLVEM.find((s) => s.acao === acao.nome)
          const dela = camposDaAcao(acao.nome, { ...campos, id, versao }, { id, versao })
          /** O que a guarda fez nesta ação, à parte: levou à entrada, ou devolveu o formulário. */
          const [naEntrada, devolvidas]: [string[], string[]] = [[], []]
          for (const { endereco, url } of pedeConta
            ? paginas.map(({ endereco, urls }) => ({
                endereco,
                url: urls.find((url) => url.includes(id)) ?? urls[0] ?? '',
              }))
            : [{ endereco: '/painel/entrar', url: ENTRADA }])
            for (const forma of FORMAS_DE_CHAMAR) {
              const alvo = QUE_CAI.origem + url
              const resposta = await chamarAcao(pedinte, alvo, acao, forma, dela, { cookie })
              const corpo = await resposta.text()
              const onde = `${acao.nome} em ${url}, ${forma}`
              contados.acoes += 1
              conferir(resposta, corpo, onde)
              const devolve = deSalvar !== undefined && forma === 'com JavaScript'
              if (!devolve) semOFormulario(corpo, onde)
              if (!pedeConta) continue
              if (naoConhece(resposta, corpo)) contados.semAcao += 1
              else if (devolve) {
                /* Só o formulário. A entrada, aqui, é o texto perdido. */
                const foi = destino(resposta, corpo)
                if (foi !== '/nenhum') falhas.push(`${status}, ${onde}: levou a ${foi}`)
                for (const defeito of defeitosDoFormulario(resposta, corpo, dela))
                  falhas.push(`${status}, ${onde}: ${defeito}`)
                devolvidas.push(endereco)
              } else if (destino(resposta, corpo) === ENTRADA) naEntrada.push(endereco)
              else falhas.push(`${status}, ${onde}: ${resposta.status()}, sem levar à entrada`)
            }
          /* Na tela que a conhece, das duas formas, é a guarda que responde. */
          if (pedeConta && naEntrada.length + devolvidas.length < FORMAS_DE_CHAMAR.length)
            falhas.push(
              `${status}, ${acao.nome}: a guarda levou à entrada ${naEntrada.length} vezes e devolveu ${devolvidas.length}`
            )
          /* E, nas de salvar, na tela do formulário dela, uma de cada. */
          for (const [oQue, onde] of Object.entries({
            devolveu: devolvidas,
            'levou à entrada': naEntrada,
          }))
            if (deSalvar && !onde.includes(deSalvar.tela))
              falhas.push(`${status}, ${acao.nome}: não ${oQue} em ${deSalvar.tela}`)
          contados.naEntrada += naEntrada.length
          contados.devolvidas += devolvidas.length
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
          `pedidos a páginas ${contados.paginas}, a portas ${contados.portas}, a ações ${contados.acoes} (${contados.naEntrada} ` +
          `levadas à entrada, ${contados.devolvidas} com o formulário devolvido, em ${ACOES_SEM_CONTA_DEVOLVEM.length} ações, e ` +
          `${contados.semAcao} em tela que não conhece a ação) · renovações ` +
          `recusadas ${contados.renovacoes} · com o token válido, abriram ${testemunhas} · falhas 0`
      )
      expect(await cenario.noticias(), 'as notícias').toEqual(antes.noticias)
      expect(await cenario.eventos(), 'os eventos').toEqual(antes.eventos)

      const apagado = await balde.remove([ARQUIVO_DA_RENOVACAO])
      expect(apagado.data, 'apagar o PDF').toHaveLength(1)

      /* A sessão não foi gasta: com o serviço de volta, o mesmo cookie se renova e abre. */
      servico.responder(null)
      await page.goto(QUE_CAI.origem + PAINEL)
      await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
    }
  )
}

/**
 * QUEM O SERVIÇO DE CONTAS RECUSA, AO SALVAR (Q10 (a), condição 5): a entrada, sem o formulário, das duas formas. Sem
 * sessão, e sem o papel com o token ainda bom, estão também em pedidos-das-noticias.painel.ts e em
 * portas-da-foto.painel.ts; a renovação recusada e a conta banida só se provavam em páginas (guarda.painel.ts).
 */
function aContaRecusadaAoSalvar(pegar: () => Servico) {
  soNoBancoLocal(
    'salvar com a renovação recusada, com a conta banida e sem o papel: a entrada, sem o formulário, com e sem JavaScript, e nada se grava (só no banco local)',
    async ({ page, pedinte, cenario, abrirOutro }) => {
      const servico = pegar()
      /** Entra num navegador só dela, e devolve o cookie. */
      const sessaoNova = async (conta: Conta, mudanca?: Record<string, unknown>) => {
        const dela = await abrirOutro({
          baseURL: QUE_CAI.origem,
          endereco: cenario.novoEndereco(),
        })
        await entrar(dela, conta)
        if (mudanca) await mudarSessao(dela, mudanca, QUE_CAI.origem)
        return cabecalhoDaSessao(dela)
      }
      const [conta, banida, semPapel] = await Promise.all([
        cenario.novaConta('editor'),
        cenario.novaConta('editor'),
        cenario.novaConta('editor'),
      ])
      await entrar(page, conta)
      const casos = [
        {
          caso: 'a renovação responde 400',
          cookie: await sessaoNova(conta, vencida()),
          status: 400,
        },
        {
          caso: 'a renovação recusada pelo serviço de verdade',
          cookie: await sessaoNova(conta, { ...vencida(), refresh_token: 'nao-vale' }),
        },
        { caso: 'a conta banida', cookie: await sessaoNova(banida) },
        { caso: 'a conta sem o papel', cookie: await sessaoNova(semPapel) },
      ]
      await cenario.banir(banida)
      await cenario.mudarPapel(semPapel, null)

      const noticia = await cenario.novaNoticia(conta)
      const evento = await cenario.novoEvento(conta)
      const noBanco = async () => [...(await cenario.noticias()), ...(await cenario.eventos())]
      const chamar = async (
        nome: string,
        tela: string,
        forma: (typeof FORMAS_DE_CHAMAR)[number],
        cookie: string
      ) => {
        const alvo = DOS_EVENTOS.includes(nome) ? evento.id : noticia.id
        const { alterado_em: versao } = (await noBanco()).find(({ id }) => id === alvo) ?? {
          alterado_em: '',
        }
        const url = QUE_CAI.origem + tela.slice('/painel'.length).replace('[id]', alvo)
        const doPedido = { titulo: cenario.tituloNovo('Recusada'), id: alvo, versao }
        const campos = camposDaAcao(nome, doPedido, { id: alvo, versao })
        const acao = acaoDoBuild(PASTA_DO_SITE, nome)
        const resposta = await chamarAcao(pedinte, url, acao, forma, campos, { cookie })
        return { resposta, corpo: await resposta.text() }
      }

      const antes = await noBanco()
      const falhas: string[] = []
      const contados = { chamadas: 0, naEntrada: 0, devolvidas: 0, recusas: 0 }
      for (const { caso, cookie, status } of casos) {
        servico.responder(status ? A_RENOVACAO : null, status)
        for (const { acao, tela } of ACOES_SEM_CONTA_DEVOLVEM)
          for (const forma of FORMAS_DE_CHAMAR) {
            const { resposta, corpo } = await chamar(acao, tela, forma, cookie)
            const onde = `${acao}, ${forma}, ${caso}`
            contados.chamadas += 1
            if (destino(resposta, corpo) === ENTRADA) contados.naEntrada += 1
            else falhas.push(`${onde}: ${resposta.status()}, sem levar à entrada`)
            if (trazOAviso(corpo)) {
              contados.devolvidas += 1
              falhas.push(`${onde}: devolveu o formulário`)
            }
            if (gravaSessao(resposta)) falhas.push(`${onde}: gravou uma sessão`)
          }
        if (!status) continue
        contados.recusas = servico.barrados()
        /* Cada pedido tentou renovar, e recebeu o 400. */
        expect(contados.recusas, 'renovações com 400').toBeGreaterThanOrEqual(
          ACOES_SEM_CONTA_DEVOLVEM.length * FORMAS_DE_CHAMAR.length
        )
      }
      servico.responder(null)
      expect(falhas, `${falhas.length} falhas\n${falhas.join('\n')}`).toEqual([])
      expect(await noBanco(), 'gravou').toEqual(antes)
      expect(contados.chamadas).toBe(4 * ACOES_SEM_CONTA_DEVOLVEM.length * 2)

      /* O que daria um falso 0: os mesmos pedidos, com a sessão boa, gravam. */
      const boa = await cabecalhoDaSessao(page)
      let gravaram = 0
      for (const { acao, tela } of ACOES_SEM_CONTA_DEVOLVEM)
        for (const forma of FORMAS_DE_CHAMAR) {
          const { resposta, corpo } = await chamar(acao, tela, forma, boa)
          expect(destino(resposta, corpo), `a testemunha ${acao}, ${forma}`).toBe(
            DOS_EVENTOS.includes(acao) ? EVENTOS : NOTICIAS
          )
          gravaram += 1
        }
      expect(await noBanco(), 'a testemunha não gravou').not.toEqual(antes)
      console.log(
        `recusada ao salvar: casos ${casos.length} · chamadas ${contados.chamadas} · levadas à entrada ` +
          `${contados.naEntrada} · formulários devolvidos ${contados.devolvidas} · renovações com 400 ` +
          `${contados.recusas} · com a sessão boa, gravaram ${gravaram}`
      )
    }
  )
}
