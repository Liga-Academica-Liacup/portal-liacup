// @vitest-environment node
/*
 * O TRATAMENTO DA FOTO (change imagem-das-noticias, D3), com a biblioteca de verdade e fotos geradas por
 * programa. `chamadas` conta quantas vezes a biblioteca recebeu o arquivo: 0 é "nem chegou a ela", e 1 é "só o
 * começo foi lido".
 */
import sharp from 'sharp'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  avif,
  bomba,
  comoJpg,
  corEm,
  dadosEscondidos,
  fotoComDados,
  fotoDeMuitoDetalhe,
  lisa,
  pedacosDoWebp,
  pngComQuadros,
  ruido,
  SVG,
  VERMELHO,
  webpComMovimento,
} from '../../../tests/banco/fotos-geradas'
import {
  PESO_MAXIMO_DO_ENVIO,
  PESO_MAXIMO_GUARDADO,
  TEMPO_MAXIMO_DO_TRATAMENTO,
  tratarFoto,
} from './tratar-foto'

const biblioteca = vi.hoisted(() => ({
  chamadas: 0,
  falta: false,
  /** O que acontece ao abrir o começo do arquivo, no lugar do que a biblioteca faria. */
  aoAbrir: null as (() => never) | null,
  /** Dá à redução um trabalho de perto de meio minuto, com um núcleo só, e guarda como ele acabou. */
  lenta: false,
  fim: null as Promise<string> | null,
}))
vi.mock('sharp', async (original) => {
  const { default: real } = await original<typeof import('sharp')>()
  const contada = (...partes: Parameters<typeof real>) => {
    biblioteca.chamadas += 1
    const imagem = real(...partes)
    const { aoAbrir } = biblioteca
    if (aoAbrir) imagem.metadata = aoAbrir
    if (biblioteca.lenta) {
      const trabalhar = imagem.toBuffer.bind(imagem) as (opcoes: object) => Promise<unknown>
      imagem.toBuffer = ((opcoes: object) => {
        imagem.blur({ sigma: 400, precision: 'float' })
        const trabalho = trabalhar(opcoes)
        biblioteca.fim = trabalho.then(
          () => 'terminou',
          (erro: Error) => erro.message
        )
        return trabalho
      }) as typeof imagem.toBuffer
    }
    return imagem
  }
  return {
    get default() {
      if (biblioteca.falta) throw new Error('detalhe-interno-da-biblioteca')
      return Object.assign(contada, real)
    },
  }
})

const contadas = { aceitas: 0, recusadas: 0 }
/** Trata os bytes como se viessem de um "foto.jpg", contando só as chamadas do tratamento. */
async function tratar(bytes: Uint8Array | string) {
  const arquivo = comoJpg(bytes)
  biblioteca.chamadas = 0
  const resultado = await tratarFoto(arquivo)
  const { chamadas } = biblioteca
  contadas[resultado.ok ? 'aceitas' : 'recusadas'] += 1
  return { resultado, chamadas }
}
async function aceita(bytes: Uint8Array): Promise<Buffer> {
  const { resultado } = await tratar(bytes)
  if (!resultado.ok) throw new Error(`a foto foi recusada: ${resultado.motivo}`)
  return resultado.webp
}
const recusada = (motivo: string) => ({ ok: false, motivo })

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterAll(() => {
  process.stdout.write(
    `Tratamento da foto: ${contadas.aceitas} aceitas e ${contadas.recusadas} recusadas\n`
  )
})

describe('o que não é foto nem chega à biblioteca', () => {
  it.each([
    ['um SVG', () => SVG],
    ['um AVIF', avif],
    ['um TIFF', () => lisa(20, 20).tiff().toBuffer()],
    ['um GIF', () => lisa(20, 20).gif().toBuffer()],
    ['um PDF', () => '%PDF-1.7\n1 0 obj'],
    ['um texto', () => 'isto não é uma foto'],
    ['um arquivo de 0 bytes', () => ''],
    ['só o começo da assinatura do PNG', () => Buffer.from([0x89, 0x50, 0x4e])],
    ['um RIFF que não é WebP', () => 'RIFF0000WAVEfmt '],
  ])('%s, com nome e tipo de JPG', async (_, gerar) => {
    expect(await tratar(await gerar())).toEqual({
      resultado: recusada('nao-e-foto'),
      chamadas: 0,
    })
  })

  it('o SVG e o AVIF de cima abrem na biblioteca: quem os recusa é a conferência dos bytes', async () => {
    expect((await sharp(Buffer.from(SVG)).metadata()).format).toBe('svg')
    expect((await sharp(await avif()).metadata()).format).toBe('heif')
  })

  it('acima do peso, nem o conteúdo é lido', async () => {
    const arquivo = comoJpg(Buffer.alloc(PESO_MAXIMO_DO_ENVIO + 1, 0xff))
    const ler = vi.spyOn(arquivo, 'arrayBuffer')
    expect(await tratarFoto(arquivo)).toEqual(recusada('grande-demais'))
    expect(ler).not.toHaveBeenCalled()
  })
})

it.each(['jpeg', 'png', 'webp'] as const)(
  'aceita %s, qualquer que seja o nome, e devolve WebP',
  async (formato) => {
    const webp = await aceita(await lisa(300, 200)[formato]().toBuffer())
    expect(await sharp(webp).metadata()).toMatchObject({ format: 'webp', width: 300, height: 200 })
  }
)

it.each([
  ['um SVG', `RIFF0000WEBP${SVG}`],
  ['nada', 'RIFF0000WEBP'],
])('a assinatura certa, com %s no resto: não abre', async (_, texto) => {
  expect((await tratar(texto)).resultado).toEqual(recusada('nao-abre'))
})

describe('os pontos', () => {
  it('o arquivo pequeno que vira uma imagem gigante é recusado, e só o começo dele é lido', async () => {
    const bytes = await bomba()
    expect(bytes.length).toBeLessThan(1024 * 1024)
    expect(await tratar(bytes)).toEqual({ resultado: recusada('grande-demais'), chamadas: 1 })
  })

  it('50 milhões exatos passam, e um pouco mais, não', async () => {
    const passa = await aceita(await lisa(10_000, 5_000).png().toBuffer())
    expect(await sharp(passa).metadata()).toMatchObject({ width: 800, height: 400 })
    const naoPassa = await tratar(await lisa(10_000, 5_001).png().toBuffer())
    expect(naoPassa.resultado).toEqual(recusada('grande-demais'))
  }, 30_000)
})

describe('a foto incompleta', () => {
  it.each(['jpeg', 'png', 'webp'] as const)('%s cortado: não abre', async (formato) => {
    const inteira = await ruido(200, 150)[formato]().toBuffer()
    await aceita(inteira)
    for (const parte of [0.3, 0.5, 0.9, 0.99]) {
      const cortada = inteira.subarray(0, Math.floor(inteira.length * parte))
      expect((await tratar(cortada)).resultado, `${parte}`).toEqual(recusada('nao-abre'))
    }
  })
})

describe('o movimento', () => {
  it('o WebP e o PNG com dois quadros são recusados', async () => {
    expect((await sharp(await webpComMovimento()).metadata()).pages).toBe(2)
    for (const animada of [await webpComMovimento(), pngComQuadros(2)])
      expect((await tratar(animada)).resultado).toEqual(recusada('com-movimento'))
  })

  it('o PNG de um quadro só é uma foto parada', async () => {
    const webp = await aceita(pngComQuadros(1))
    expect(await sharp(webp).metadata()).toMatchObject({ width: 8, height: 8 })
  })

  it('o PNG com o tamanho de um pedaço falso não trava nem passa do fim', async () => {
    const falso = pngComQuadros(2)
    falso.writeUInt32BE(0xffff_ffff, 8)
    expect((await tratar(falso)).resultado.ok).toBe(false)
  })
})

describe('os dados escondidos', () => {
  it('a entrada tem localização, aparelho, data e orientação, e a saída não tem nenhum', async () => {
    const entrada = await fotoComDados()
    expect(await dadosEscondidos(entrada)).toMatchObject({
      aparelho: 'Aparelho de teste',
      data: '2026:12:30 10:00:00',
      graus: 15,
      orientacao: 6,
    })
    const saida = await aceita(entrada)
    expect(await dadosEscondidos(saida)).toEqual({
      aparelho: undefined,
      data: undefined,
      graus: undefined,
      orientacao: undefined,
      outros: 0,
    })
    expect(pedacosDoWebp(saida)).toEqual(['VP8 '])
    expect(saida.includes('Aparelho')).toBe(false)
  })

  it('a saída fica na posição em que a foto foi tirada', async () => {
    const saida = await aceita(await fotoComDados())
    expect(await sharp(saida).metadata()).toMatchObject({ width: 675, height: 1200 })
    /* O vermelho estava em cima, à esquerda, com a foto deitada: em pé, ele vai para a direita. */
    const [direita, esquerda] = [await corEm(saida, 600, 100), await corEm(saida, 60, 100)]
    expect(direita[0]).toBeGreaterThan(150)
    expect(esquerda[0]).toBeLessThan(100)
  })
})

it.each([1, 2, 3, 4, 5, 6, 7, 8])(
  'a orientação %i fica como a biblioteca a poria',
  async (orientation) => {
    const canto = await lisa(80, 30, VERMELHO).png().toBuffer()
    const entrada = await lisa(200, 100)
      .composite([{ input: canto, left: 0, top: 0 }])
      .withMetadata({ orientation })
      .png()
      .toBuffer()
    const certa = await sharp(entrada).autoOrient().webp({ quality: 80 }).toBuffer()
    expect((await aceita(entrada)).equals(certa)).toBe(true)
  }
)

describe('as cores saem no padrão da internet', () => {
  const perto = (cor: number[], { r, g, b }: typeof VERMELHO) =>
    [r, g, b].forEach((certo, n) => expect(Math.abs((cor[n] ?? 999) - certo)).toBeLessThan(15))

  it('de uma foto com perfil próprio, como as do iPhone', async () => {
    const doIphone = await lisa(40, 40, VERMELHO).withIccProfile('p3').png().toBuffer()
    /* Sem ler o perfil, os números da entrada são outros: há o que converter. */
    const crus = await sharp(doIphone, { ignoreIcc: true }).raw().toBuffer()
    expect(Math.abs(crus[0]! - VERMELHO.r)).toBeGreaterThan(10)
    const saida = await aceita(doIphone)
    perto([...(await sharp(saida, { ignoreIcc: true }).raw().toBuffer())], VERMELHO)
    expect((await sharp(saida).metadata()).icc).toBeUndefined()
  })

  it('de uma foto de gráfica, em CMYK', async () => {
    const cmyk = await lisa(40, 40, VERMELHO).toColourspace('cmyk').jpeg().toBuffer()
    expect((await sharp(cmyk).metadata()).space).toBe('cmyk')
    const saida = await aceita(cmyk)
    expect((await sharp(saida).metadata()).space).toBe('srgb')
    perto(await corEm(saida, 5, 5), VERMELHO)
  })
})

describe('o tamanho e o peso', () => {
  it.each([
    ['deitada', 2400, 1000, 800, 333],
    ['em pé, de 3 por 4: a largura é a do cartão', 1500, 2000, 800, 1067],
    ['em pé, muito alta: quem limita é a altura', 1000, 2400, 500, 1200],
    ['no limite', 800, 1200, 800, 1200],
    ['deitada, no limite antigo', 1200, 800, 800, 533],
    ['mais larga que o limite, e baixa', 900, 90, 800, 80],
    ['pequena, que não cresce', 300, 200, 300, 200],
  ])('%s', async (_, largura, altura, width, height) => {
    const saida = await aceita(await lisa(largura, altura).jpeg().toBuffer())
    expect(await sharp(saida).metadata()).toMatchObject({ width, height })
  })

  it.each([1, 2, 3, 4, 5, 6, 7, 8])(
    'com a orientação %i, o limite vale para a foto já em pé',
    async (orientation) => {
      const entrada = await lisa(2000, 1500).withMetadata({ orientation }).jpeg().toBuffer()
      const [width, height] = orientation < 5 ? [800, 600] : [800, 1067]
      expect(await sharp(await aceita(entrada)).metadata()).toMatchObject({ width, height })
    }
  )

  /* Ruído sem perda, do tamanho em que cada qualidade é a primeira que chega ao peso desejado. */
  it.each([
    ['80, se já cabe', 300, 80, true],
    ['70', 360, 70, true],
    ['60', 390, 60, true],
    ['50', 420, 50, true],
    ['50, o piso, também se não cabe nem nele: é aceita', 500, 50, false],
  ])('a qualidade baixa até a foto chegar a 90 KB: %s', async (_, largura, quality, cabe) => {
    const entrada = await ruido(largura, 400).png().toBuffer()
    const saida = await aceita(entrada)
    expect(saida.equals(await sharp(entrada).webp({ quality }).toBuffer())).toBe(true)
    expect(saida.length <= 90 * 1024).toBe(cabe)
    if (quality === 80) return
    const anterior = await sharp(entrada)
      .webp({ quality: quality + 10 })
      .toBuffer()
    expect(anterior.length).toBeGreaterThan(90 * 1024)
  })

  it('a que passa muito do peso vai direto ao piso: as qualidades do meio só gastariam a fila', async () => {
    const pesada = await ruido(800, 1200).png().toBuffer()
    const quaseCabe = await ruido(500, 400).png().toBuffer()
    const gravar = vi.spyOn(Object.getPrototypeOf(lisa(1, 1)) as ReturnType<typeof lisa>, 'webp')
    const usadas = () => gravar.mock.calls.splice(0).map(([opcoes]) => opcoes?.quality)
    await aceita(pesada)
    expect(usadas()).toEqual([80, 50])
    await aceita(quaseCabe)
    expect(usadas()).toEqual([80, 70, 60, 50])
    gravar.mockRestore()
  })

  /* O fundo transparente sorteado é o que mais pesa: o WebP não o simplifica. */
  const comTransparencia = async (altura: number) => {
    const fundo = await ruido(800, 1200).png().toBuffer()
    const recorte = await ruido(800, altura, 4).png().toBuffer()
    return sharp(fundo)
      .ensureAlpha()
      .composite([{ input: recorte, left: 0, top: 0, blend: 'dest-out' }])
      .webp({ quality: 95 })
      .toBuffer()
  }

  it('a que passa de 1 MiB com a primeira qualidade cabe com a última', async () => {
    const entrada = await comTransparencia(650)
    const primeira = await sharp(entrada).webp({ quality: 80 }).toBuffer()
    expect(primeira.length).toBeGreaterThan(PESO_MAXIMO_GUARDADO)
    expect(entrada.length).toBeLessThan(PESO_MAXIMO_DO_ENVIO)
    const { resultado, chamadas } = await tratar(entrada)
    expect(resultado.ok && resultado.webp.length).toBeLessThanOrEqual(PESO_MAXIMO_GUARDADO)
    expect(resultado.ok).toBe(true)
    /* O começo, a foto inteira e a cópia pequena, que serve a todas as qualidades. */
    expect(chamadas).toBe(3)
  }, 30_000)

  it('a que passa também com a última é recusada', async () => {
    const { resultado, chamadas } = await tratar(await comTransparencia(1200))
    expect(resultado).toEqual(recusada('grande-demais'))
    expect(chamadas).toBe(3)
  }, 30_000)

  it('uma foto grande e com muito detalhe: o peso e o tempo', async () => {
    const entrada = await fotoDeMuitoDetalhe()
    expect(entrada.length).toBeLessThan(PESO_MAXIMO_DO_ENVIO)
    const inicio = performance.now()
    const saida = await aceita(entrada)
    const ms = Math.round(performance.now() - inicio)
    const kb = (bytes: Buffer) => `${Math.round(bytes.length / 1024)} KB`
    process.stdout.write(`Foto de 4000 × 3000, de ${kb(entrada)} para ${kb(saida)} em ${ms} ms\n`)
    expect(saida.length).toBeLessThanOrEqual(PESO_MAXIMO_GUARDADO)
  }, 30_000)
})

describe('uma por vez, e com hora para acabar', () => {
  const NAO_ABRE = recusada('nao-abre')
  const umaFoto = async () => comoJpg(await lisa(20, 20).png().toBuffer())
  /** Prende na biblioteca as fotos que chegarem a ela, até `soltar`, que as recusa com um erro. */
  function prender() {
    let soltar = () => {}
    const presa = new Promise<never>((_, recusar) => {
      soltar = () => recusar(new Error('detalhe-interno-da-biblioteca'))
    })
    biblioteca.aoAbrir = () => presa as never
    /* Gerar as fotos também passa pela biblioteca: a conta começa aqui. */
    biblioteca.chamadas = 0
    return soltar
  }
  /** Dá tempo de a foto chegar à biblioteca, se nada a segurar. */
  const umPouco = () => new Promise((resolver) => setTimeout(resolver, 100))

  afterEach(() => {
    vi.useRealTimers()
    Object.assign(biblioteca, { aoAbrir: null, lenta: false, fim: null })
  })

  it('duas ao mesmo tempo: a segunda só chega à biblioteca quando a primeira acaba, também com erro', async () => {
    const foto = await umaFoto()
    const soltar = prender()
    const primeira = tratarFoto(foto)
    /* A segunda só entra com a primeira já na biblioteca: no mesmo instante, o Vitest entrega a ela a de verdade,
       que não conta. */
    await vi.waitUntil(() => biblioteca.chamadas > 0)
    const segunda = tratarFoto(foto)
    await umPouco()
    expect(biblioteca.chamadas).toBe(1)
    biblioteca.aoAbrir = null
    soltar()
    expect(await primeira).toEqual(NAO_ABRE)
    expect(await segunda).toMatchObject({ ok: true })
  })

  it('a fila é do servidor: outra cópia do módulo espera na mesma', async () => {
    vi.resetModules()
    const outra = await import('./tratar-foto')
    expect(outra.tratarFoto).not.toBe(tratarFoto)
    const foto = await umaFoto()
    const soltar = prender()
    const primeira = tratarFoto(foto)
    await vi.waitUntil(() => biblioteca.chamadas > 0)
    const segunda = outra.tratarFoto(foto)
    await umPouco()
    expect(biblioteca.chamadas).toBe(1)
    soltar()
    await Promise.all([primeira, segunda])
  })

  it('a espera conta no tempo: quem passa da hora na fila é recusada, e nunca chega à biblioteca', async () => {
    const foto = await umaFoto()
    const soltar = prender()
    const primeira = tratarFoto(foto)
    await vi.waitUntil(() => biblioteca.chamadas > 0)
    /* E o motivo é a fila, e não a foto (Q20). */
    expect(await tratarFoto(foto, 50)).toEqual(recusada('sem-vez'))
    /* O alarme pode tocar um instante antes da hora. */
    await umPouco()
    soltar()
    await primeira
    await umPouco()
    expect(biblioteca.chamadas).toBe(1)
  })

  it('quem ainda espera quando a hora passa, com a da frente presa, também ouve que foi a fila', async () => {
    const fotos = [await umaFoto(), await umaFoto()]
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
    const soltar = prender()
    const primeira = tratarFoto(fotos[0]!)
    await vi.waitUntil(() => biblioteca.chamadas > 0)
    const segunda = tratarFoto(fotos[1]!)
    await vi.advanceTimersByTimeAsync(TEMPO_MAXIMO_DO_TRATAMENTO)
    expect([await primeira, await segunda]).toEqual([NAO_ABRE, recusada('sem-vez')])
    soltar()
    await vi.advanceTimersByTimeAsync(100)
    expect(biblioteca.chamadas).toBe(1)
  })

  it('a vez que chega depois da hora, antes de o alarme tocar: também é a fila', async () => {
    const fotos = [await umaFoto(), await umaFoto()]
    const soltar = prender()
    const primeira = tratarFoto(fotos[0]!)
    await vi.waitUntil(() => biblioteca.chamadas > 0)
    const segunda = tratarFoto(fotos[1]!)
    const depois = performance.now() + TEMPO_MAXIMO_DO_TRATAMENTO
    const relogio = vi.spyOn(performance, 'now').mockReturnValue(depois)
    soltar()
    expect([await primeira, await segunda]).toEqual([NAO_ABRE, recusada('sem-vez')])
    relogio.mockRestore()
    expect(biblioteca.chamadas).toBe(1)
  })

  it('a que nunca acaba é recusada na hora dela, e a fila anda 10 segundos depois', async () => {
    const fotos = [await umaFoto(), await umaFoto()]
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
    prender()
    const vistas: unknown[] = []
    void tratarFoto(fotos[0]!).then((resultado) => vistas.push(resultado))
    await vi.waitUntil(() => biblioteca.chamadas > 0)
    await vi.advanceTimersByTimeAsync(TEMPO_MAXIMO_DO_TRATAMENTO - 1_000)
    expect(vistas).toEqual([])
    await vi.advanceTimersByTimeAsync(1_000)
    expect(vistas).toEqual([NAO_ABRE])

    biblioteca.aoAbrir = null
    const segunda = tratarFoto(fotos[1]!)
    await vi.advanceTimersByTimeAsync(8_000)
    expect(biblioteca.chamadas).toBe(1)
    await vi.advanceTimersByTimeAsync(2_000)
    expect(await segunda).toMatchObject({ ok: true })
  })

  it('passou da hora no meio: a biblioteca para de trabalhar, e a foto seguinte sai', async () => {
    const grande = comoJpg(await lisa(1200, 1200).jpeg().toBuffer())
    Object.assign(biblioteca, { lenta: true, chamadas: 0 })
    const nucleos = sharp.concurrency()
    sharp.concurrency(1)
    const inicio = performance.now()
    expect(await tratarFoto(grande, 900)).toEqual(NAO_ABRE)
    expect(performance.now() - inicio).toBeLessThan(2_000)
    /* Quem diz que parou é a biblioteca: sem o limite, ela diria "terminou", muitos segundos depois. */
    expect(await biblioteca.fim).toMatch(/^timeout: \d+% complete/)
    process.stdout.write(`A biblioteca parou em ${Math.round(performance.now() - inicio)} ms\n`)
    /* O começo e a foto inteira: a cópia pequena nem começou. */
    expect(biblioteca.chamadas).toBe(2)
    sharp.concurrency(nucleos)
    biblioteca.lenta = false
    expect(await tratarFoto(await umaFoto())).toMatchObject({ ok: true })
  }, 60_000)

  it('o tempo máximo cabe com folga nos 300 segundos da função na Vercel', () => {
    expect(TEMPO_MAXIMO_DO_TRATAMENTO).toBe(20_000)
  })
})

it('sem a biblioteca no servidor: recusa, com uma linha fixa no registro', async () => {
  const bytes = await lisa(20, 20).png().toBuffer()
  biblioteca.falta = true
  const { resultado } = await tratar(bytes)
  biblioteca.falta = false
  expect(resultado).toEqual(recusada('nao-abre'))
  expect(vi.mocked(console.error).mock.calls).toEqual([
    ['[foto] a biblioteca de imagem nao carregou'],
  ])
})
