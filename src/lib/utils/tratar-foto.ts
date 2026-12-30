/*
 * O TRATAMENTO DA FOTO que alguém da diretoria envia (change imagem-das-noticias, D3). Do que chega sai uma
 * versão nova, menor e sem nenhum dado escondido: nem o lugar, nem o aparelho, nem a data. O arquivo
 * original nunca é guardado.
 *
 * SÓ NO SERVIDOR, dentro de uma ação e depois da guarda e da origem. A biblioteca de imagem abre um arquivo
 * que veio de fora: quem não é da diretoria não pode chegar até ela.
 *
 * A ORDEM É PARTE DA SEGURANÇA: o peso; os primeiros bytes; as dimensões, lidas do começo do arquivo; o
 * movimento; e só então a foto é aberta inteira. A biblioteca também abre SVG e AVIF: por isso ela nem é
 * carregada antes de os bytes dizerem que é JPG, PNG ou WebP. O nome e o tipo que o navegador declara não
 * são lidos.
 *
 * UMA FOTO POR VEZ EM CADA SERVIDOR, e com hora para acabar. A pior foto aceita leva o processo a 702 MB sozinha, e
 * oito na fila, a até 817 MB; duas abertas juntas passam de metade dos 2 GB do servidor (medido em 30/12/2026). A
 * exceção: se a biblioteca não parar na hora, a foto seguinte só espera mais 10 segundos por ela, e então podem ser
 * duas.
 *
 * Nada do arquivo vai ao registro, nem a mensagem da biblioteca.
 */

/** Quanto o arquivo enviado pode pesar. O pedido inteiro cabe em 4 MB (next.config.ts). */
export const PESO_MAXIMO_DO_ENVIO = 3.5 * 1024 * 1024

/** Quanto a foto guardada pode pesar: o mesmo limite do balde (migração 0023). */
export const PESO_MAXIMO_GUARDADO = 1024 * 1024

/** Quantos pontos a foto enviada pode ter. Um arquivo pequeno pode virar uma imagem gigante ao abrir. */
const PONTOS_NO_MAXIMO = 50_000_000

/**
 * O maior tamanho da foto guardada, já em pé. A largura é a que conta: o cartão corta a foto para preenchê-la, e com
 * o limite no lado maior uma foto em pé sairia estreita e seria esticada (Q24 da imagem-das-noticias).
 */
const LARGURA_MAXIMA = 800
const ALTURA_MAXIMA = 1_200

/**
 * O tratamento inteiro, em milissegundos, com a espera pela vez. Na máquina em que se mediu, oito fotos na fila, das
 * que passam pelos quatro degraus de qualidade, levam até 17,5 s dos 20: cerca de 2,2 s cada. Num servidor três vezes
 * mais lento, três dão perto de 19,7 s: cabem, mas sem folga. A função da Vercel para em 300 segundos.
 */
export const TEMPO_MAXIMO_DO_TRATAMENTO = 20_000

/**
 * Quanto a foto seguinte espera, depois da hora, por uma que não parou. A biblioteca para entre um pedaço e outro da
 * imagem, e abrir um PNG entrelaçado é um pedaço só. Depois disto, a fila anda de qualquer jeito.
 */
const ESPERA_POR_QUEM_NAO_PAROU = 10_000

/** O peso que se busca, para a lista abrir depressa no celular. Não é limite: a foto que não chega a ele é aceita. */
const PESO_DESEJADO = 90 * 1024

/**
 * Cada qualidade só é usada se, com a anterior, a foto passar do peso desejado. A última é o piso: nela, o texto
 * pequeno de um cartaz ainda se lê no celular.
 */
const QUALIDADES = [80, 70, 60, 50] as const
const PISO = 50

/**
 * Acima disto na primeira qualidade, vai-se direto ao piso: as do meio não chegariam ao peso desejado (da primeira ao
 * piso, o peso não caiu à metade em nenhuma foto medida), e na pior foto custam quase um segundo da fila.
 */
const PESO_SEM_CHANCE = 3 * PESO_DESEJADO

/** O que há de errado com a foto. */
export type RecusaDaFoto = 'nao-e-foto' | 'nao-abre' | 'grande-demais' | 'com-movimento'

/** `sem-vez`: o tempo acabou na fila, a foto nem começou a ser tratada, e o problema não é dela. */
export type FotoTratada =
  | { readonly ok: true; readonly webp: Buffer }
  | { readonly ok: false; readonly motivo: RecusaDaFoto | 'sem-vez' }

const recusar = <Motivo extends RecusaDaFoto | 'sem-vez'>(motivo: Motivo) =>
  ({ ok: false, motivo }) as const

const ASSINATURA_DO_JPG = Buffer.from([0xff, 0xd8, 0xff])
const ASSINATURA_DO_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const comecaCom = (bytes: Buffer, assinatura: Buffer) =>
  bytes.subarray(0, assinatura.length).equals(assinatura)
const trecho = (bytes: Buffer, inicio: number, fim: number) => bytes.toString('latin1', inicio, fim)

const ehPng = (bytes: Buffer) => comecaCom(bytes, ASSINATURA_DO_PNG)
const ehWebp = (bytes: Buffer) => trecho(bytes, 0, 4) === 'RIFF' && trecho(bytes, 8, 12) === 'WEBP'

/**
 * Se o PNG tem mais de um quadro. A biblioteca só enxerga o primeiro, e não avisa: quem diz é o pedaço
 * `acTL`, que vem antes da imagem. Cada pedaço é o tamanho, o nome, o conteúdo e quatro bytes de conferência.
 */
function pngComMovimento(bytes: Buffer): boolean {
  let onde = ASSINATURA_DO_PNG.length
  while (onde + 12 <= bytes.length) {
    const nome = trecho(bytes, onde + 4, onde + 8)
    if (nome === 'IDAT') return false
    if (nome === 'acTL') return bytes.readUInt32BE(onde + 8) > 1
    onde += 12 + bytes.readUInt32BE(onde)
  }
  return false
}

/**
 * Confere a foto e devolve a versão que se guarda, ou o motivo da recusa. Passou do tempo: `sem-vez`, se ainda estava
 * na fila, ou `nao-abre`, se já era tratada. Nunca rejeita.
 * `tempoMaximo` só se passa no teste.
 */
export async function tratarFoto(
  arquivo: Blob,
  tempoMaximo: number = TEMPO_MAXIMO_DO_TRATAMENTO
): Promise<FotoTratada> {
  const hora = performance.now() + tempoMaximo
  if (arquivo.size > PESO_MAXIMO_DO_ENVIO) return recusar('grande-demais')
  const bytes = Buffer.from(await arquivo.arrayBuffer())
  if (!comecaCom(bytes, ASSINATURA_DO_JPG) && !ehPng(bytes) && !ehWebp(bytes))
    return recusar('nao-e-foto')

  let comecou = false
  const tratada = naVez(hora, () => {
    comecou = true
    return abrirEReduzir(bytes, hora)
  })
  return (await ateAHora(tratada, hora)) ?? recusar(comecou ? 'nao-abre' : 'sem-vez')
}

/* ---------- UMA POR VEZ ------------------------------------------------------------------- */

/** No servidor, e não neste módulo: o Next pode carregar uma cópia dele para cada página. */
const FILA = Symbol.for('portal-liacup.fila-das-fotos')
const servidor = globalThis as { [FILA]?: Promise<unknown> }

/**
 * Faz o trabalho quando o anterior acabar de verdade, e não quando a resposta dele voltar: é a biblioteca que ocupa a
 * memória. Quem chega à vez depois da hora nem começa. Nada prende a fila: nem erro, nem quem não acaba.
 */
function naVez(hora: number, trabalho: () => Promise<FotoTratada>): Promise<FotoTratada> {
  const feito = (servidor[FILA] ?? Promise.resolve()).then(() =>
    performance.now() < hora ? trabalho() : recusar('sem-vez')
  )
  servidor[FILA] = ateAHora(feito, hora + ESPERA_POR_QUEM_NAO_PAROU).catch(() => null)
  return feito
}

/** O que a promessa der, ou `null` se a hora passar antes. Não para o que ela está fazendo. */
function ateAHora<T>(promessa: Promise<T>, hora: number): Promise<T | null> {
  let alarme: ReturnType<typeof setTimeout>
  const passou = new Promise<null>((resolver) => {
    alarme = setTimeout(() => resolver(null), hora - performance.now())
  })
  return Promise.race([promessa, passou]).finally(() => clearTimeout(alarme))
}

/**
 * O que falta, para a biblioteca parar sozinha. Ela só conta segundos inteiros, e 0 seria "sem limite". Depois da
 * hora, lança: nenhuma etapa começa.
 */
function oQueFalta(hora: number): { seconds: number } {
  const falta = hora - performance.now()
  if (falta <= 0) throw new Error('passou da hora')
  return { seconds: Math.ceil(falta / 1000) }
}

/* ---------- O TRATAMENTO ------------------------------------------------------------------ */

async function abrirEReduzir(bytes: Buffer, hora: number): Promise<FotoTratada> {
  const sharp = await carregarBiblioteca()
  if (!sharp) return recusar('nao-abre')
  try {
    /* Lê só o começo do arquivo. Sem o limite aqui, para dizer "grande demais" em vez de "não abre". */
    const {
      width,
      height,
      pages = 1,
      orientation = 1,
    } = await sharp(bytes, { limitInputPixels: false }).metadata()
    if (width * height > PONTOS_NO_MAXIMO) return recusar('grande-demais')
    if (pages > 1 || (ehPng(bytes) && pngComMovimento(bytes))) return recusar('com-movimento')

    /* `failOn`: sem ele, a foto cortada sairia com a parte que falta em cinza. Saem só os pontos, sem dado nenhum
       da entrada, e as cores no padrão da internet, o sRGB. A foto só é virada depois, já pequena: virando aqui,
       a biblioteca a abriria inteira antes de começar a contar o tempo. Por isso, se ela ainda vai girar um quarto
       de volta, a largura e a altura máximas entram trocadas. */
    const { espelhar, girar } = comoPorEmPe(orientation)
    const trocaOsLados = girar === 90 || girar === 270
    const { data, info } = await sharp(bytes, {
      limitInputPixels: PONTOS_NO_MAXIMO,
      failOn: 'error',
    })
      .resize({
        width: trocaOsLados ? ALTURA_MAXIMA : LARGURA_MAXIMA,
        height: trocaOsLados ? LARGURA_MAXIMA : ALTURA_MAXIMA,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .timeout(oQueFalta(hora))
      .raw()
      .toBuffer({ resolveWithObject: true })

    const { width: largura, height: altura, channels } = info
    const pequena = sharp(data, { raw: { width: largura, height: altura, channels } })
      .flop(espelhar)
      .rotate(girar)
    let webp = Buffer.alloc(0)
    for (const quality of QUALIDADES) {
      if (webp.length > PESO_SEM_CHANCE && quality !== PISO) continue
      webp = await pequena.clone().webp({ quality }).timeout(oQueFalta(hora)).toBuffer()
      if (webp.length <= PESO_DESEJADO) break
    }
    return webp.length <= PESO_MAXIMO_GUARDADO ? { ok: true, webp } : recusar('grande-demais')
  } catch {
    return recusar('nao-abre')
  }
}

/** A orientação que a câmera anota, de 1 a 8: primeiro espelha, depois gira. */
const comoPorEmPe = (orientacao: number) => ({
  espelhar: [2, 4, 5, 7].includes(orientacao),
  girar: [0, 0, 180, 180, 270, 90, 90, 270][orientacao - 1] ?? 0,
})

/** Carregada só aqui: se ela faltar no servidor, só a foto para, e não o formulário inteiro. */
async function carregarBiblioteca() {
  try {
    return (await import('sharp')).default
  } catch {
    console.error('[foto] a biblioteca de imagem nao carregou')
    return null
  }
}
