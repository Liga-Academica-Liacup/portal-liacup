import { NO_AR, PREVIA, PREVIA_COM_R2, R2_LIGADA, registroDe } from '../../playwright.painel.config'
import { readFileSync } from 'node:fs'
import { PAGINAS_PUBLICAS, TODAS_AS_PAGINAS } from '../../src/lib/utils/paginas-publicas'
import {
  CAMPOS_DAS_NOTICIAS,
  chamarAcao,
  FORMAS_DE_CHAMAR,
  FRASES_DAS_ACOES,
} from '../acoes-do-painel'
import { comoJpg, lisa } from '../banco/fotos-geradas'
import {
  entrar,
  expect,
  lerCookies,
  mudarSessao,
  NA_PREVIA,
  NOTICIAS,
  PAINEL,
  test,
  type NoticiaNoBanco,
} from './apoio'
import {
  arquivosDe,
  conferirAsPortas,
  naPorta,
  noPainel,
  prazoDe,
  sessaoDe,
  sessaoSemPapel,
  vigiarOPrazo,
} from './apoio-da-foto'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { linkDaEdicao, MAIS_DE_4_MB } from './apoio-das-noticias'
import { oQueAconteceu, pedidoCerto, QUE_GRAVAM, ehDaSituacao, FEZ } from './pedidos-diretos'

/*
 * AS DUAS PORTAS DA FOTO E OS PEDIDOS SEM A TELA (change imagem-das-noticias, 4.1; spec foto-das-noticias): quem
 * manda a foto direto, sem poder; a R2 desligada; o redimensionador do Next; muitas fotos com a sessão a vencer; e
 * quanto tempo a cópia do navegador ainda mostra uma foto retirada.
 *
 * Uma foto `publicada` é posta direto no banco: aqui só se pede a foto, e quem a abre é o banco, na hora. A data é
 * antiga, para a notícia não entrar nas três da inicial que outros testes leem.
 */
const comFoto = async () => lisa(640, 480).webp().toBuffer()
const ANTIGA = { data_noticia: '2001-01-01' }

/** As duas que gravam conteúdo, e por isso levam a foto. */
const COM_FOTO = QUE_GRAVAM.filter(({ nome }) => !ehDaSituacao(nome))

soNoBancoLocal(
  'a foto mandada sem a tela: sem sessão, sem papel e sem origem, nada se grava e nenhum arquivo fica; e o identificador do pedido não é lido (só no banco local)',
  async ({ page, abrirOutro, pedinte, cenario }) => {
    const conta = await cenario.novaConta('editor')
    await entrar(page, conta)
    const diretoria = await sessaoDe(page, NO_AR.origem)
    const semPapel = await sessaoSemPapel(
      await abrirOutro({ endereco: cenario.novoEndereco() }),
      cenario,
      NO_AR.origem
    )
    const foto = comoJpg(await lisa(640, 480).jpeg().toBuffer())
    const deOutra = await cenario.novaFoto(await comFoto())
    const noticia = await cenario.novaNoticia(conta)
    const mandar = async (
      acao: (typeof COM_FOTO)[number],
      forma: (typeof FORMAS_DE_CHAMAR)[number],
      headers: Record<string, string | undefined>,
      qual: NoticiaNoBanco = noticia
    ) => {
      const { tela, campos } = pedidoCerto(acao.nome, qual, cenario.tituloNovo('Direto'))
      const resposta = await chamarAcao(
        pedinte,
        NO_AR.origem + tela,
        acao,
        forma,
        { ...campos, foto, foto_descricao: 'Mandada direto.', foto_arquivo: deOutra },
        headers
      )
      return oQueAconteceu(resposta)
    }

    let recusados = 0
    for (const acao of COM_FOTO)
      for (const forma of FORMAS_DE_CHAMAR)
        for (const [caso, headers, esperado] of [
          ['sem sessão', {}, 'foi para /entrar'],
          ['sem papel', { cookie: semPapel }, 'foi para /entrar'],
          ['sem origem', { cookie: diretoria, Origin: undefined }, null],
          ['de outro endereço', { cookie: diretoria, Origin: 'https://exemplo.org' }, null],
        ] as const) {
          const onde = `${acao.nome}, ${forma}, ${caso}`
          const aconteceu = await mandar(acao, forma, headers)
          if (esperado) expect(aconteceu, onde).toBe(esperado)
          else expect(aconteceu, onde).not.toContain('foi para')
          expect(await cenario.noticias(), `${onde}: gravou`).toEqual([noticia])
          expect(arquivosDe(conta), `${onde}: a foto ficou guardada`).toEqual([])
          recusados += 1
        }

    /* O que daria um falso 0: o mesmo pedido, com a sessão, grava, e a foto é a enviada, e não a do pedido. */
    let gravados = 0
    for (const acao of COM_FOTO)
      for (const forma of FORMAS_DE_CHAMAR) {
        const nova = await cenario.novaNoticia(conta)
        const antes = arquivosDe(conta)
        expect(await mandar(acao, forma, { cookie: diretoria }, nova)).toBe(FEZ(acao.nome))
        const [guardada, ...outras] = arquivosDe(conta).filter((nome) => !antes.includes(nome))
        expect(outras).toEqual([])
        const donas = (await cenario.noticias()).filter(
          ({ foto_arquivo }) => foto_arquivo === guardada
        )
        expect(donas, `${acao.nome}, ${forma}`).toHaveLength(1)
        gravados += 1
      }
    const usam = (await cenario.noticias()).filter(({ foto_arquivo }) => foto_arquivo === deOutra)
    expect(usam, 'o identificador do pedido foi lido').toEqual([])
    console.log(
      `a foto mandada direto: pedidos recusados ${recusados} · gravaram 0 · arquivos deixados 0 · ` +
        `com a sessão, gravados ${gravados}`
    )
    expect(COM_FOTO).toHaveLength(2)
    expect(recusados).toBe(16)
    expect(gravados).toBe(4)
  }
)

soNoBancoLocal(
  'com as páginas da R2 desligadas, a porta pública responde 404 à foto de uma publicada, também com extensão; a do painel abre (só no banco local)',
  async ({ page, abrirOutro, pedinte, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const foto_arquivo = await cenario.novaFoto(await comFoto())
    await cenario.novaNoticia(conta, {
      ...ANTIGA,
      publicado: true,
      foto_arquivo,
      foto_descricao: 'Uma mancha.',
    })
    const outra = await abrirOutro({ endereco: cenario.novoEndereco() })
    let pedidas = 0
    for (const { origem, origemDoSite } of [
      NO_AR,
      { origem: PREVIA.origem, origemDoSite: PREVIA.origem },
    ]) {
      await entrar(page, conta, origem)
      const diretoria = await sessaoDe(page, origem)
      for (const fim of ['', '.png', '.webp', '.jpg', '?x=1'])
        for (const cookie of ['', diretoria]) {
          const onde = `${origemDoSite}, "${fim}", ${cookie ? 'com' : 'sem'} sessão`
          const resposta = await pedinte.get(origemDoSite + naPorta(foto_arquivo) + fim, {
            headers: cookie ? { cookie } : {},
          })
          expect(resposta.status(), onde).toBe(404)
          expect(resposta.headers()['content-type'] ?? '', onde).not.toContain('image/')
          pedidas += 1
        }
      const doPainel = await pedinte.get(origem + noPainel(origem, foto_arquivo), {
        headers: { cookie: diretoria },
      })
      expect(doPainel.status(), `${origem}: a porta do painel`).toBe(200)
    }

    /* O que daria um falso 404: com a R2 ligada, a mesma foto abre. Com extensão, nem assim. */
    await entrar(page, conta, R2_LIGADA.origem)
    const quem = {
      diretoria: await sessaoDe(page, R2_LIGADA.origem),
      semPapel: await sessaoSemPapel(outra, cenario, R2_LIGADA.origem),
    }
    const comEla = await conferirAsPortas(R2_LIGADA, quem, foto_arquivo, 'no-ar', 'R2 ligada')
    const comExtensao = await pedinte.get(`${R2_LIGADA.origemDoSite}${naPorta(foto_arquivo)}.png`)
    expect(comExtensao.status(), 'com a R2 ligada, e extensão').toBe(404)
    console.log(
      `a R2 desligada: pedidos à porta pública ${pedidas} · abriram 0 · com ela ligada, ${comEla} respostas certas`
    )
    expect(pedidas).toBe(20)
  }
)

/*
 * O REDIMENSIONADOR DO NEXT guardaria a foto por 4 horas, também depois de retirada (D2). A lista do que ele
 * aceita se prova em tests/barreiras/otimizador-de-imagens.test.ts com a função do Next; aqui, no site compilado.
 */
soNoBancoLocal(
  'o redimensionador do Next recusa a foto no endereço do site e no do painel, e continua a entregar a logo e o ícone do e-mail (só no banco local)',
  async ({ page, pedinte, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const foto_arquivo = await cenario.novaFoto(await comFoto())
    await cenario.novaNoticia(conta, {
      ...ANTIGA,
      publicado: true,
      foto_arquivo,
      foto_descricao: 'Uma mancha.',
    })
    let recusadas = 0
    let entregues = 0
    for (const { origem, origemDoSite } of [
      R2_LIGADA,
      { origem: PREVIA_COM_R2.origem, origemDoSite: PREVIA_COM_R2.origem },
    ]) {
      await entrar(page, conta, origem)
      const headers = { cookie: await sessaoDe(page, origem) }
      /* A foto abre pela porta dela: a recusa é do redimensionador, e não da foto. */
      expect((await pedinte.get(origemDoSite + naPorta(foto_arquivo))).status()).toBe(200)
      for (const endereco of new Set([origemDoSite, origem])) {
        const pedir = (url: string, largura = 640) =>
          pedinte.get(`${endereco}/_next/image?url=${encodeURIComponent(url)}&w=${largura}&q=75`, {
            headers,
          })
        for (const url of [
          naPorta(foto_arquivo),
          `${NA_PREVIA.noticias}/foto/${foto_arquivo}`,
          `${naPorta(foto_arquivo)}.png`,
          `${origemDoSite}${naPorta(foto_arquivo)}`,
          `${origem}${noPainel(origem, foto_arquivo)}`,
        ]) {
          const resposta = await pedir(url)
          expect(resposta.status(), `${endereco}: ${url}`).toBe(400)
          expect((await resposta.body()).length, `${endereco}: ${url}`).toBeLessThan(200)
          recusadas += 1
        }
        for (const url of ['/logo-liacup-256.png', '/icone-email-gmail.png']) {
          const resposta = await pedir(url, 256)
          expect(resposta.status(), `${endereco}: ${url}`).toBe(200)
          expect(resposta.headers()['content-type'], url).toMatch(/^image\//)
          entregues += 1
        }
      }
    }
    console.log(`o redimensionador: fotos recusadas ${recusadas} · imagens do site ${entregues}`)
    expect(recusadas).toBe(15)
    expect(entregues).toBe(6)
  }
)

/*
 * MUITAS FOTOS DE UMA VEZ, COM O TOKEN VENCIDO: cada pedido o renova, e o serviço de contas só aceita o token de
 * renovação repetido por dez segundos. Por isso, no fim, passa-se desse tempo, vence-se o token de novo, e a
 * sessão que ficou no navegador ainda tem de valer.
 */
soNoBancoLocal(
  'oito fotos do painel ao mesmo tempo, com a sessão a vencer: todas abrem, e a sessão continua (só no banco local)',
  async ({ page, pedinte, cenario }) => {
    test.slow()
    const conta = await cenario.novaConta('editor')
    const foto_arquivo = await cenario.novaFoto(await comFoto())
    const { titulo } = await cenario.novaNoticia(conta, {
      foto_arquivo,
      foto_descricao: 'Uma mancha.',
    })
    await entrar(page, conta)
    await page.goto(NOTICIAS)
    const vencida = { expires_at: Math.floor(Date.now() / 1000) - 60 }
    const antes = await mudarSessao(page, vencida)

    /* No navegador, com a página aberta. */
    const abriram = await page.evaluate(
      (endereco) =>
        Promise.all(
          Array.from(
            { length: 8 },
            (_, i) =>
              new Promise<boolean>((pronta) => {
                const foto = new Image()
                foto.onload = () => pronta(foto.naturalWidth > 0)
                foto.onerror = () => pronta(false)
                foto.src = `${endereco}?n=${i}`
                document.body.append(foto)
              })
          )
        ),
      naPorta(foto_arquivo)
    )
    expect(abriram, 'fotos que abriram').toEqual(Array(8).fill(true))
    const [cookie, ...outros] = await lerCookies(page)
    expect(outros).toHaveLength(0)
    expect(cookie !== undefined && cookie.value !== antes, 'o token não foi renovado').toBe(true)

    /* E todas mesmo ao mesmo tempo, com o mesmo cookie vencido. */
    const mesma = { cookie: `${cookie?.name}=${await mudarSessao(page, vencida)}` }
    const juntas = await Promise.all(
      Array.from({ length: 8 }, () =>
        pedinte.get(NO_AR.origem + naPorta(foto_arquivo), { headers: mesma })
      )
    )
    expect(juntas.map((resposta) => resposta.status())).toEqual(Array(8).fill(200))
    const renovaram = juntas.filter((resposta) => 'set-cookie' in resposta.headers()).length
    expect(renovaram, 'respostas que renovaram a sessão').toBe(8)

    await page.goto(NOTICIAS)
    await expect(linkDaEdicao(page, titulo)).toBeVisible()
    await new Promise((pronto) => setTimeout(pronto, 11_000))
    await mudarSessao(page, vencida)
    await page.goto(PAINEL)
    await expect(page.getByRole('main').getByText(conta.email)).toBeVisible()
    console.log(
      `sessão a vencer: fotos ${abriram.length + juntas.length} · abriram todas · sessões perdidas 0`
    )
  }
)

/*
 * UM PEDIDO GRANDE A UMA PÁGINA PÚBLICA, SEM AÇÃO NENHUMA (change imagem-das-noticias, 4.5; guardião, A1). O limite de
 * 4 MB das ações vale para o site inteiro, e qualquer um pode mandar um formulário a qualquer página.
 */
test('um formulário com arquivo, abaixo e acima de 4 MB, mandado a cada página pública: nada do painel responde nem se grava', async ({
  pedinte,
  cenario,
}) => {
  const porStatus: Record<string, number> = {}
  const falhas: string[] = []
  const alvos = [
    ...PAGINAS_PUBLICAS.map(({ endereco }) => ({ endereco, origemDoSite: NO_AR.origemDoSite })),
    ...TODAS_AS_PAGINAS.map(({ endereco }) => ({ endereco, origemDoSite: R2_LIGADA.origemDoSite })),
  ]
  for (const { endereco, origemDoSite } of alvos)
    for (const [tamanho, bytes] of [
      ['abaixo', 3_900_000],
      ['acima', MAIS_DE_4_MB],
    ] as const)
      for (const origem of ['certa', 'nenhuma', 'outra'] as const) {
        const multipart = new FormData()
        for (const [nome, valor] of Object.entries(CAMPOS_DAS_NOTICIAS))
          multipart.append(nome, valor)
        multipart.set('titulo', cenario.tituloNovo('Sem ação'))
        multipart.append('foto', new Blob([new Uint8Array(bytes)]), 'foto.jpg')
        const Origin = { certa: origemDoSite, nenhuma: '', outra: 'http://outro-site.example' }[
          origem
        ]
        const onde = `${tamanho}, origem ${origem}, ${endereco}`
        const resposta = await pedinte.post(origemDoSite + endereco, {
          multipart,
          headers: Origin ? { Origin } : {},
        })
        const corpo = await resposta.text()
        /* Acima do limite, ou vindo de outro site, o Next interrompe com erro. Abaixo, diz que o pedido não serve. */
        const esperado = tamanho === 'acima' || origem === 'outra' ? 500 : 400
        if (resposta.status() !== esperado)
          falhas.push(`${onde}: ${resposta.status()}, e não ${esperado}`)
        porStatus[resposta.status()] = (porStatus[resposta.status()] ?? 0) + 1
        if ('set-cookie' in resposta.headers()) falhas.push(`${onde}: gravou cookie`)
        if (FRASES_DAS_ACOES.some((frase) => corpo.includes(frase)))
          falhas.push(`${onde}: uma ação respondeu`)
        if (/painel/i.test(corpo)) falhas.push(`${onde}: cita o painel`)
      }
  console.log(
    `formulário com arquivo a página pública: status ${JSON.stringify(porStatus)} · falhas ${falhas.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(porStatus).toEqual({ 400: 2 * alvos.length, 500: 4 * alvos.length })
  expect(await cenario.noticias(), 'gravou uma notícia').toEqual([])
})

/*
 * AS 12 HORAS E A FOTO (Q12; docs/SEGURANCA.md §3): com o token válido, quem estende é a página, e a foto não grava
 * nada. Se o token venceu e se renova bem no pedido da foto, o cookie novo sai com as 12 horas inteiras.
 */
soNoBancoLocal(
  'as 12 horas da sessão no pedido da foto: com o token válido, o cookie não muda; vencido, sai um novo com as 12 horas inteiras (só no banco local)',
  async ({ page, cenario }) => {
    const conta = await cenario.novaConta('editor')
    const foto_arquivo = await cenario.novaFoto(await comFoto())
    await entrar(page, conta)
    const agora = () => Date.now() / 1000
    /** Como se faltassem 10 minutos para o navegador apagar o cookie, e a foto fosse pedida. */
    const abrirAFoto = async () => {
      await page
        .context()
        .addCookies((await lerCookies(page)).map((c) => ({ ...c, expires: agora() + 600 })))
      const [antes] = await lerCookies(page)
      const status = await page.evaluate(
        async (url) => (await fetch(url, { cache: 'no-store' })).status,
        naPorta(foto_arquivo)
      )
      const [depois] = await lerCookies(page)
      expect(status).toBe(200)
      return {
        mudou: depois?.value !== antes?.value,
        faltam: Math.round((depois?.expires ?? 0) - agora()),
      }
    }
    const valido = await abrirAFoto()
    await mudarSessao(page, { expires_at: Math.floor(agora()) - 60 })
    const vencido = await abrirAFoto()
    console.log(
      `segundos até o cookie vencer, depois da foto: com o token válido, ${valido.faltam}; vencido, ${vencido.faltam}`
    )
    expect(valido.mudou, 'a foto trocou o cookie com o token válido').toBe(false)
    expect(valido.faltam, 'a foto estendeu a sessão').toBeLessThanOrEqual(600)
    expect(vencido.mudou, 'o token não se renovou').toBe(true)
    expect(Math.abs(vencido.faltam - 12 * 60 * 60), 'fora das 12 h').toBeLessThan(60)
  }
)

/*
 * QUANTO UMA FOTO RETIRADA AINDA ABRE, NO RELÓGIO DE VERDADE: 60 segundos da LEITURA, na memória do servidor e na cópia do
 * navegador (Q4 (a) e Q19). Quem a viu mais tarde não ganha 60 novos: por isso o navegador só a pede cinco segundos
 * depois da leitura. A cópia da Vercel não existe aqui, e não se mede.
 */
soNoBancoLocal(
  'a memória do servidor e a cópia do navegador: a foto retirada ainda abre, e por 60 segundos da leitura no máximo (só no banco local)',
  async ({ page, pedinte, cenario }) => {
    test.slow()
    const conta = await cenario.novaConta('editor')
    const foto_arquivo = await cenario.novaFoto(await comFoto())
    const noticia = await cenario.novaNoticia(conta, {
      ...ANTIGA,
      publicado: true,
      foto_arquivo,
      foto_descricao: 'Uma mancha.',
    })
    const url = R2_LIGADA.origemDoSite + naPorta(foto_arquivo)
    await page.goto(`${R2_LIGADA.origemDoSite}/sobre`)
    const semCopia = async () => (await pedinte.get(url)).status()
    const noNavegador = () =>
      page.evaluate(async (alvo) => {
        const resposta = await fetch(alvo)
        return { status: resposta.status, copia: resposta.headers.get('cache-control') ?? '' }
      }, url)

    const leitura = performance.now()
    const desdeALeitura = () => (performance.now() - leitura) / 1000
    const conferirOPrazo = vigiarOPrazo()
    const lida = await pedinte.get(url)
    expect(lida.status()).toBe(200)
    conferirOPrazo(prazoDe(lida.headers()['cache-control'], 'a leitura'), 'a leitura')
    await new Promise((pronto) => setTimeout(pronto, 5_000))
    const vista = await noNavegador()
    expect(vista.status).toBe(200)
    const prometido = prazoDe(vista.copia, 'no navegador')
    conferirOPrazo(prometido, 'no navegador')

    await cenario.mudarNoticia(noticia, { publicado: false })
    expect(await semCopia(), 'a memória do servidor').toBe(200)
    expect((await noNavegador()).status, 'a cópia do navegador').toBe(200)

    const fechou: { servidor?: number; navegador?: number } = {}
    while ((!fechou.servidor || !fechou.navegador) && desdeALeitura() < 75) {
      await new Promise((pronto) => setTimeout(pronto, 500))
      if (!fechou.servidor && (await semCopia()) === 404) fechou.servidor = desdeALeitura()
      if (!fechou.navegador && (await noNavegador()).status === 404)
        fechou.navegador = desdeALeitura()
    }
    console.log(
      `a foto retirada deixa de abrir, em segundos desde a leitura: sem cópia, ${fechou.servidor?.toFixed(1)} · para ` +
        `quem a viu aos 5, com ${prometido} prometidos, ${fechou.navegador?.toFixed(1)}`
    )
    for (const [onde, quando] of [
      ['na memória do servidor', fechou.servidor],
      ['na cópia do navegador', fechou.navegador],
    ] as const) {
      expect(quando, `${onde}: a foto ainda abre`).toBeDefined()
      expect(quando, onde).toBeGreaterThan(50)
      expect(quando, onde).toBeLessThan(62)
    }
  }
)

/* O que os servidores escrevem quando uma foto não abre não pode dizer qual. */
test('uma foto que não existe: 404 no painel, e o registro não traz o identificador', async ({
  page,
  cenario,
  pedinteDaPagina,
}) => {
  await entrar(page, await cenario.novaConta('editor'))
  const inventada = 'aaaaaaaa-0000-4000-8000-00000000f070'
  for (const nome of [inventada, `${inventada}.webp`, 'malformado'])
    expect(
      (await pedinteDaPagina.get(`${NO_AR.origem}/noticias/foto/${nome}`)).status(),
      nome
    ).toBe(404)
  expect(readFileSync(registroDe(NO_AR.nome), 'utf8').includes(inventada)).toBe(false)
})
