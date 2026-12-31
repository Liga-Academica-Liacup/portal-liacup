// @vitest-environment node
/*
 * A CONFERÊNCIA DO PDF DO EDITAL (change edital-como-arquivo, D4), com PDFs feitos por programa e um feito pelo
 * Chromium da suíte, guardado em tests/banco/. No fim, a saída diz quantos foram aceitos e quantos recusados.
 */
import { readFileSync } from 'node:fs'
import { deflateRawSync, deflateSync } from 'node:zlib'
import { afterAll, describe, expect, it, vi } from 'vitest'
import {
  arquivoDe,
  comOutraVersao,
  comPeso,
  comprimida,
  guardaObjetos,
  parte,
  pdf,
} from '../../../tests/banco/pdfs-gerados'
import {
  BYTES_ABERTOS_NO_MAXIMO,
  conferirPdf,
  PARTES_NO_MAXIMO,
  type RecusaDoPdf,
} from './conferir-pdf'
import { PESO_MAXIMO_DO_PDF } from './peso-do-pdf'

const DO_CHROMIUM = readFileSync(
  new URL('../../../tests/banco/pdf-do-chromium.pdf', import.meta.url)
)

const contados = { aceitos: 0, recusados: 0 }
async function conferir(bytes: Buffer | string) {
  const resultado = await conferirPdf(arquivoDe(bytes))
  contados[resultado.ok ? 'aceitos' : 'recusados'] += 1
  return resultado
}
async function aceito(bytes: Buffer) {
  const resultado = await conferir(bytes)
  expect(resultado.ok ? 'aceito' : resultado.motivo).toBe('aceito')
  if (resultado.ok) expect(resultado.bytes.equals(bytes), 'o arquivo mudou').toBe(true)
}
async function recusado(bytes: Buffer | string, motivo: RecusaDoPdf) {
  expect(await conferir(bytes)).toEqual({ ok: false, motivo })
}

afterAll(() => {
  process.stdout.write(
    `Conferência do PDF: ${contados.aceitos} aceitos e ${contados.recusados} recusados\n`
  )
})

const ACAO = '<</S/JavaScript/JS(app.alert\\(1\\))>>'
const LINK =
  '/Annots[<</Type/Annot/Subtype/Link/Rect[0 0 9 9]/A<</S/URI/URI(https://example.com/a/JS/JavaScript)>>>>]'
const ASSINATURA =
  '<</Type/Sig/Filter/Adobe.PPKLite/SubFilter/adbe.pkcs7.detached/ByteRange[0 9 99 9]' +
  '/Contents<30820000>/Name(Pessoa Ficticia)/Reason(HTML/JS)>>'
const CAMPO = '<</Type/Annot/Subtype/Widget/FT/Sig/T(Assinatura 1)/V 5 0 R/Rect[0 0 0 0]/F 132>>'

/* `<41>>>`: o primeiro sinal fecha o código, e os outros dois, a descrição. */
function codigoNoFim(objeto: string): Buffer {
  const dados = deflateSync(Buffer.from(`10 0 ${objeto}`))
  const descricao = `/Type/ObjStm/N 1/First 5/Filter/FlateDecode/Length ${dados.length}/ID<41>`
  return Buffer.concat([
    Buffer.from(`<<${descricao}>>\nstream\n`),
    dados,
    Buffer.from('\nendstream'),
  ])
}

describe('o que é aceito, sem nenhum byte mudado', () => {
  const ACEITOS: [string, () => Buffer][] = [
    ['o simples', () => pdf()],
    ['o do Chromium, com texto, link e imagem', () => DO_CHROMIUM],
    ['com o índice comprimido', () => pdf({ indiceComprimido: true })],
    ['com objetos em partes comprimidas', () => pdf({ mais: [guardaObjetos(['<</A 1>>'])] })],
    ['com objetos numa parte sem compressão', () => pdf({ mais: [guardaObjetos(['<</A 1>>'], { fazer: parte })] })], // prettier-ignore
    ['com um link, mesmo com um nome proibido no endereço', () => pdf({ pagina: LINK })],
    ['com o mesmo link numa parte comprimida', () => pdf({ mais: [guardaObjetos([`<<${LINK}>>`])] })], // prettier-ignore
    ['com /OpenAction na primeira página', () => pdf({ catalogo: '/OpenAction[3 0 R/Fit]' })],
    ['com /JSOutraCoisa', () => pdf({ catalogo: '/JSOutraCoisa 1/XFAB 2/OutroJS 3' })],
    ['com /EncryptMetadata, que não é proteção', () => pdf({ catalogo: '/EncryptMetadata true' })],
    ['com um nome que só difere na letra', () => pdf({ catalogo: '/K4 1/js 2/Javascript 3' })],
    ['com um código inválido no nome', () => pdf({ catalogo: '/#4gS 1/J#5 2/JS# 3' })],
    ['com /JS só no conteúdo comprimido da página', () => pdf({ conteudo: comprimida('', '/JS /XFA gs') })], // prettier-ignore
    ['com os bytes de /JS dentro de uma imagem', () => pdf({ mais: [parte('/Subtype/Image', '\x00/JS /Encrypt \xff')] })], // prettier-ignore
    ['assinado, com campo de assinatura', () => pdf({ catalogo: '/AcroForm<</Fields[6 0 R]/SigFlags 3>>', mais: [ASSINATURA, CAMPO] })], // prettier-ignore
    ['com outra versão gravada no fim', () => comOutraVersao(comOutraVersao(pdf(), '<</A 1>>'), ASSINATURA)], // prettier-ignore
    ['com a descrição de uma parte fechada junto de um código', () => pdf({ mais: [codigoNoFim('<</A 1>>')] })], // prettier-ignore
    ['com um parêntese no comentário do começo', () => Buffer.from(pdf({ pagina: LINK }).toString('latin1').replace('%\xe2', '%('), 'latin1')], // prettier-ignore
    ['com uns bytes depois do fim', () => Buffer.concat([pdf(), Buffer.alloc(1_000, 10)])],
    ['com um texto que fala de objetos', () => pdf({ catalogo: '/Title(2 objetivos \\) e \\(HTML/JS\\) \\(a \\( b)' })], // prettier-ignore
    ['com um texto e um comentário que citam um objeto', () => pdf({ catalogo: '/Title(ver 5 0 obj)%endobj\n' })], // prettier-ignore
    ['no teto exato do peso', () => comPeso(PESO_MAXIMO_DO_PDF)],
  ]
  it.each(ACEITOS)('%s', async (_nome, fazer) => aceito(fazer()))
})

describe('o que é recusado, cada um com o próprio motivo', () => {
  const inteiro = pdf()
  const texto = inteiro.toString('latin1')
  const trocar = (de: RegExp, para: string) => {
    const novo = texto.replace(de, para)
    expect(novo, 'a troca não pegou').not.toBe(texto)
    return Buffer.from(novo, 'latin1')
  }

  it('o vazio, e o que passa do peso por um byte', async () => {
    await recusado('', 'vazio')
    await recusado(comPeso(PESO_MAXIMO_DO_PDF + 1), 'grande-demais')
  })

  it.each([
    ['uma imagem', '\x89PNG\r\n\x1a\n0000'],
    ['uma página', '<!doctype html><title>edital</title>'],
    ['dois tipos num arquivo só', `<html>\n${texto}`],
    ['um espaço antes', ` ${texto}`],
    ['a marca de texto antes', `\xef\xbb\xbf${texto}`],
    ['outra letra', texto.replace('%PDF-', '%pdf-')],
    ['só o começo do começo', '%PDF'],
  ])('não é PDF: %s', async (_nome, bytes) => {
    await recusado(Buffer.from(bytes, 'latin1'), 'nao-e-pdf')
  })

  it('cortado: em qualquer lugar', async () => {
    const semOFim = inteiro.length - '%%EOF\n'.length
    for (const onde of [5, 100, Math.floor(inteiro.length / 2), semOFim, semOFim + 4])
      await recusado(inteiro.subarray(0, onde), 'cortado')
    await recusado(DO_CHROMIUM.subarray(0, 30_000), 'cortado')
  })
  it.each([
    ['o fim longe do fim', () => Buffer.concat([inteiro, Buffer.alloc(1_100, 10)])],
    ['sem dizer onde está o índice', () => trocar(/startxref/, 'startxxxx')],
    ['sem o número', () => trocar(/startxref\n\d+/, 'startxref\n')],
    ['o índice fora do arquivo', () => trocar(/startxref\n\d+/, 'startxref\n99999999')],
    ['um número sem fim', () => trocar(/startxref\n\d+/, `startxref\n${'9'.repeat(400)}`)],
    ['o índice apontando para um objeto comum', () => trocar(/startxref\n\d+/, 'startxref\n15')],
    ['o índice apontando para o começo', () => trocar(/startxref\n\d+/, 'startxref\n0')],
    ['uma palavra que só começa como o índice', () => trocar(/\nxref\n/, '\nxrefs\n')],
  ])('cortado: %s', async (_nome, fazer) => recusado(fazer(), 'cortado'))

  it.each([
    ['com senha', () => pdf({ trailer: '/Encrypt 9 0 R' })],
    ['com o índice comprimido', () => pdf({ trailer: '/Encrypt 9 0 R', indiceComprimido: true })],
    ['com o nome em código', () => pdf({ trailer: '/#45ncryp#74 9 0 R' })],
    ['e também programa: a proteção vem antes', () => pdf({ catalogo: `/OpenAction${ACAO}`, trailer: '/Encrypt 9 0 R' })], // prettier-ignore
  ])('proteção: %s', async (_nome, fazer) => recusado(fazer(), 'com-protecao'))

  const NOMES = [
    ...['JavaScript', 'JS', 'Launch', 'EmbeddedFile', 'EmbeddedFiles'],
    ...['RichMedia', 'SubmitForm', 'ImportData', 'XFA'],
  ]
  describe.each(NOMES)('/%s', (nome) => {
    const emCodigo = `#${nome.charCodeAt(0).toString(16)}${nome.slice(1)}`
    const todoEmCodigo = [...nome]
      .map((letra) => `#${letra.charCodeAt(0).toString(16).toUpperCase()}`)
      .join('')
    it.each([
      ['num objeto', () => pdf({ mais: [`<</${nome} 1>>`] })],
      ['grudado ao que vem depois', () => pdf({ mais: [`<</S/${nome}/A 1>>`] })],
      ['com uma letra em código', () => pdf({ mais: [`<</${emCodigo} 1>>`] })],
      ['todo em código', () => pdf({ mais: [`<</${todoEmCodigo} 1>>`] })],
      ['na descrição de uma parte', () => pdf({ mais: [comprimida(`/Type/${nome}`, 'x')] })],
      ['numa parte comprimida', () => pdf({ mais: [guardaObjetos(['<<>>', `<</${nome} 1>>`])] })],
      ['numa parte comprimida, em código', () => pdf({ mais: [guardaObjetos([`<</${emCodigo} 1>>`])] })], // prettier-ignore
      ['na versão gravada no fim', () => comOutraVersao(pdf(), `<</${nome} 1>>`)],
    ])('%s', async (_nome, fazer) => recusado(fazer(), 'com-programa'))
  })
})

describe('os disfarces', () => {
  const PROGRAMA = `<</A${ACAO}>>`
  const OBJETO = `9 0 obj ${PROGRAMA} endobj`
  it.each([
    ['depois de um parêntese que não fecha', () => pdf({ solto: `(\n${OBJETO}\n` })],
    ['dentro de um texto', () => pdf({ solto: `(\n9 0 obj <</S/JavaScript>> endobj\n)` })],
    ['num comentário', () => pdf({ solto: `%${OBJETO}\n` })],
    ['depois de um parêntese num comentário', () => pdf({ solto: `% (\n${OBJETO}\n% )\n` })],
    ['depois de uma parte que não acaba', () => pdf({ solto: `<<>>\nstream\n${OBJETO}\n` })],
    ['dentro de um texto, com um comentário antes de obj', () => pdf({ solto: `(\n9 0 %x\nobj <</S/JavaScript>> endobj\n)` })], // prettier-ignore
    ['dentro de um texto, com o número colado', () => pdf({ solto: `(\n9 0obj <</S/JavaScript>> endobj\n)` })], // prettier-ignore
    ['entre códigos que parecem abrir e fechar um texto', () => pdf({ catalogo: `/A<(>/B${ACAO}/C<)>` })], // prettier-ignore
    ['entre códigos que parecem um comentário', () => pdf({ catalogo: `/A<%(>/B${ACAO}/C<)>` })],
    ['depois de um sinal de fechar sem par', () => pdf({ solto: `<>>stream\nendstream(${ACAO})` })], // prettier-ignore
    ['entre comentários que parecem uma parte', () => pdf({ catalogo: `%>>stream\n/B${ACAO}%endstream\n` })], // prettier-ignore
    ['depois de um comentário que fecha a descrição', () => pdf({ catalogo: `%>>\nstream\n/B${ACAO}%endstream\n` })], // prettier-ignore
    ['entre textos que parecem uma parte', () => pdf({ catalogo: `/A(9 0 obj<<>>stream)/B${ACAO}/C(endstream)` })], // prettier-ignore
    ['entre palavras soltas que parecem uma parte', () => pdf({ catalogo: `/A<<>>stream\n/B${ACAO} endstream` })], // prettier-ignore
  ])('um programa %s', async (_nome, fazer) => recusado(fazer(), 'com-programa'))

  const ESCONDIDO = [PROGRAMA]
  const DADOS = deflateSync(Buffer.from(`10 0 ${PROGRAMA}`))
  /* Uma palavra que parece acabar ou começar um objeto, no meio da descrição, não apaga o que ela já disse. */
  describe.each(['obj', 'endobj', 'endstream'])('%s no meio da descrição da parte', (palavra) => {
    it.each([
      ['num texto', `/X(9 0 obj ${palavra})`],
      ['num texto, com o número colado', `/X(9 0obj ${palavra})`],
      ['num comentário', `%${palavra}\n`],
      ['solta', `/X 9 0 ${palavra} `],
      ['depois de um comentário que fecha a descrição', `%>>\n 9 0 ${palavra} `],
      ['depois de um código com um comentário falso', `/X<%>/Y 9 0 ${palavra} `],
    ])('%s', async (_nome, meio) => {
      const TIPO = '/Type/ObjStm/N 1/First 5'
      for (const descricao of [
        `/Filter/FlateDecode${meio}${TIPO}`,
        `${TIPO}${meio}/Filter/FlateDecode`,
        `/N 1/First 5${meio}/Filter/FlateDecode`,
        `/N 1${meio}/First 5/Filter/FlateDecode`,
      ])
        await recusado(pdf({ mais: [parte(descricao, DADOS)] }), 'com-programa')
    })
  })

  /* `endstreamX` acaba o conteúdo, mas não o objeto: o que ele disse antes continua valendo. */
  const depoisDaFalsa = (antes: string | Buffer) =>
    Buffer.concat([
      Buffer.from(typeof antes === 'string' ? `<<${antes}` : antes),
      Buffer.from('endstreamX/Type/ObjStm/N 1/First 5>>stream\n'),
      DADOS,
      Buffer.from('\nendstream'),
    ])
  it.each([
    ['sem compressão', () => guardaObjetos(ESCONDIDO, { fazer: parte })],
    ['sem dizer o tipo', () => comprimida('/N 1/First 5', `10 0 ${PROGRAMA}`)],
    ['com o tipo em código', () => comprimida('/Type/Obj#53tm/N 1/First 5', `10 0 ${PROGRAMA}`)],
    ['com a compressão numa lista', () => parte('/Type/ObjStm/N 1/First 5/Filter [ /FlateDecode ]', deflateSync(Buffer.from(`10 0 ${PROGRAMA}`)))], // prettier-ignore
    ['com a descrição fechada junto de um código', () => codigoNoFim(PROGRAMA)],
    ['com um comentário antes do conteúdo', () => Buffer.from(guardaObjetos(ESCONDIDO).toString('latin1').replace('>>\nstream', '>>%x\nstream'), 'latin1')], // prettier-ignore
    ['sem dizer o tipo, com uma palavra antes do conteúdo', () => Buffer.from(comprimida('/N 1/First 5', `10 0 ${PROGRAMA}`).toString('latin1').replace('>>\nstream', '>> x\nstream'), 'latin1')], // prettier-ignore
    ['com a compressão dita antes de uma parte falsa', () => depoisDaFalsa('/Filter/FlateDecode/A<<>>stream\n')], // prettier-ignore
    ['com a compressão dita na parte anterior', () => depoisDaFalsa(comprimida('/ObjStm', '10 0 <</A 1>>').subarray(0, -'\nendstream'.length))], // prettier-ignore
    ['com outra parte falsa dentro', () => guardaObjetos([`<<>>stream ${PROGRAMA} endstream`])],
  ])('numa parte de objetos %s', async (_nome, fazer) => {
    await recusado(pdf({ mais: [fazer()] }), 'com-programa')
  })
})

describe('a parte de objetos que não se consegue abrir é recusada, mesmo sem nada proibido', () => {
  const LIMPO = '10 0 <</A 1>>'
  const dados = deflateSync(Buffer.from(LIMPO))
  const DESCRICAO = '/Type/ObjStm/N 1/First 5'
  it.each([
    ['cortada', () => parte(`${DESCRICAO}/Filter/FlateDecode`, dados.subarray(0, 8))],
    ['com a soma errada', () => parte(`${DESCRICAO}/Filter/FlateDecode`, Buffer.concat([dados.subarray(0, -1), Buffer.from([dados.at(-1)! ^ 1])]))], // prettier-ignore
    ['que não está comprimida', () => parte(`${DESCRICAO}/Filter/FlateDecode`, LIMPO)],
    ['sem o cabeçalho da compressão', () => parte(`${DESCRICAO}/Filter/FlateDecode`, deflateRawSync(Buffer.from(LIMPO)))], // prettier-ignore
    ['com outra compressão', () => parte(`${DESCRICAO}/Filter/LZWDecode`, LIMPO)],
    ['com duas compressões', () => parte(`${DESCRICAO}/Filter[/FlateDecode/ASCIIHexDecode]`, dados)], // prettier-ignore
    ['com a compressão dita duas vezes', () => parte(`${DESCRICAO}/Filter/FlateDecode/Filter/FlateDecode`, dados)], // prettier-ignore
    ['com a compressão noutro objeto', () => parte(`${DESCRICAO}/Filter 9 0 R`, dados)],
    ['com parâmetros', () => parte(`${DESCRICAO}/Filter/FlateDecode/DecodeParms<</Predictor 12>>`, dados)], // prettier-ignore
    ['com o conteúdo noutro arquivo', () => parte(`${DESCRICAO}/F(outro.pdf)`, LIMPO)],
    ['sem o conteúdo', () => Buffer.from(`<<${DESCRICAO}>>`)],
  ])('%s', async (_nome, fazer) => recusado(pdf({ mais: [fazer()] }), 'com-programa'))
})

describe('os tetos do que se abre', () => {
  const cheia = (bytes: number) => comprimida('/Type/ObjStm/N 0/First 0', Buffer.alloc(bytes, 32))

  it(`até ${PARTES_NO_MAXIMO} partes, aceita; com uma a mais, recusa`, async () => {
    const partes = (quantas: number) => Array.from({ length: quantas }, () => cheia(1))
    await aceito(pdf({ mais: partes(PARTES_NO_MAXIMO) }))
    await recusado(pdf({ mais: partes(PARTES_NO_MAXIMO + 1) }), 'com-programa')
  })
  it('até 16 MiB abertos, na soma das partes, aceita; com um byte a mais, recusa', async () => {
    expect(BYTES_ABERTOS_NO_MAXIMO).toBe(16_777_216)
    const metade = BYTES_ABERTOS_NO_MAXIMO / 2
    await aceito(pdf({ mais: [cheia(BYTES_ABERTOS_NO_MAXIMO)] }))
    await aceito(pdf({ mais: [cheia(metade), cheia(metade)] }))
    await recusado(pdf({ mais: [cheia(BYTES_ABERTOS_NO_MAXIMO + 1)] }), 'com-programa')
    await recusado(pdf({ mais: [cheia(metade), cheia(metade), cheia(1)] }), 'com-programa')
  })
  it('sem compressão, os bytes também contam', async () => {
    const aberta = parte('/Type/ObjStm/N 0/First 0', Buffer.alloc(1_000, 32))
    await recusado(pdf({ mais: [cheia(BYTES_ABERTOS_NO_MAXIMO - 999), aberta] }), 'com-programa')
  })
  it('o teto vale enquanto abre: 256 MiB em 256 KB são recusados sem ocupar a memória', async () => {
    const bomba = pdf({ mais: [cheia(2 ** 28)] })
    expect(bomba.length).toBeLessThan(PESO_MAXIMO_DO_PDF)
    const antes = process.memoryUsage().arrayBuffers
    let maior = antes
    const original = Buffer.concat
    /* A descompressão junta os pedaços aqui: é onde se vê quanto ela chegou a abrir. */
    const espiar = ((...partes: Parameters<typeof Buffer.concat>) => {
      maior = Math.max(maior, process.memoryUsage().arrayBuffers)
      return original(...partes)
    }) as typeof Buffer.concat
    Buffer.concat = espiar
    try {
      await recusado(bomba, 'com-programa')
    } finally {
      Buffer.concat = original
    }
    maior = Math.max(maior, process.memoryUsage().arrayBuffers)
    expect(maior - antes).toBeLessThan(64 * 1024 * 1024)
  }, 30_000)
})

/*
 * Cada um enche o arquivo até o teto com o que faria uma leitura descuidada voltar ao mesmo lugar muitas vezes. O
 * limite é folgado, para a máquina ocupada: o custo ao quadrado passaria dele por muito.
 */
describe('um arquivo no teto, feito para demorar', () => {
  const LIMITE = 5_000
  const encher = (padrao: string) => (bytes: number) =>
    padrao.repeat(Math.ceil(bytes / padrao.length)).slice(0, bytes)
  const HOSTIS: [string, string][] = [
    ['parênteses que não fecham', '('],
    ['textos dentro de textos', '(a)('],
    ['partes que não acabam', '<<>>stream '],
    ['nomes de uma letra', '/J'],
    ['nomes em código', '/#4a#53x'],
    ['um nome só', 'a'],
    ['espaços', ' '],
    ['objetos num texto', '(1 obj '],
    ['descrições', '<</Type/ObjStm/N 1/First 2/Filter [ '],
    ['comentários', '%('],
    ['índices', 'startxref 0 '],
    ['fechamentos', '>'],
  ]
  it.each(HOSTIS)('%s', async (_nome, padrao) => {
    const bytes = comPeso(PESO_MAXIMO_DO_PDF, encher(padrao))
    const comeco = performance.now()
    await conferir(bytes)
    expect(performance.now() - comeco).toBeLessThan(LIMITE)
  })

  /*
   * O arquivo que prendia o servidor (G-01), sem relógio: conta quantas vezes um byte dele é lido. `endstreamX` acaba o
   * conteúdo e não o objeto: a descrição de todas as partes começa antes do enchimento. Lida de novo a cada parte,
   * seriam mais de 1.000 leituras por byte; ao passar do teto, a contagem para a conferência.
   */
  const LEITURAS_POR_BYTE = 20
  const PARTES = '<</ObjStm>>stream\nendstreamX'.repeat(PARTES_NO_MAXIMO)
  it.each([
    ['espaços', ' '],
    ['nomes curtos', '/J'],
  ])(
    `${PARTES_NO_MAXIMO} partes com a mesma descrição, cheia de %s`,
    async (_nome, padrao) => {
      const bytes = comPeso(
        PESO_MAXIMO_DO_PDF,
        (quantos) => encher(padrao)(quantos - PARTES.length) + PARTES
      )
      const { leituras, ok } = await contarLeituras(bytes, LEITURAS_POR_BYTE * bytes.length)
      expect(leituras / bytes.length).toBeLessThan(LEITURAS_POR_BYTE)
      expect(leituras, 'a contagem não viu o arquivo').toBeGreaterThan(bytes.length)
      expect(ok).toBe(true)
    },
    120_000
  )
})

/** Confere o arquivo com os bytes trocados por um espião, que conta cada leitura e desiste ao passar do teto. */
async function contarLeituras(bytes: Buffer, teto: number) {
  let leituras = 0
  const contar = (quantas: number) => {
    leituras += quantas
    if (leituras > teto) throw new Error('leu demais')
  }
  const espiar = (alvo: Buffer): Buffer =>
    new Proxy(alvo, {
      get(_alvo, chave) {
        const valor: unknown = Reflect.get(alvo, chave, alvo)
        if (typeof valor === 'number') {
          if (chave !== 'length') contar(1)
          return valor
        }
        if (typeof valor !== 'function') return valor
        return (...args: unknown[]) => {
          const volta: unknown = Reflect.apply(valor, alvo, args)
          if (chave === 'subarray') return espiar(volta as Buffer)
          /* A busca anda do ponto pedido até o que achou, ou até a ponta. */
          if (chave === 'indexOf')
            contar((Number(volta) < 0 ? alvo.length : Number(volta)) - Number(args[1] ?? 0))
          if (chave === 'lastIndexOf')
            contar(Number(args[1] ?? alvo.length) - Math.max(0, Number(volta)))
          return volta
        }
      },
    })
  const original = Buffer.from
  const arquivo = arquivoDe(bytes)
  const conteudo = await arquivo.arrayBuffer()
  arquivo.arrayBuffer = async () => conteudo
  const troca = vi
    .spyOn(Buffer, 'from')
    .mockImplementation(((...args: [ArrayBuffer]) =>
      args[0] === conteudo ? espiar(original(conteudo)) : original(...args)) as typeof Buffer.from)
  try {
    return { ok: (await conferirPdf(arquivo)).ok, leituras }
  } finally {
    troca.mockRestore()
  }
}

it('o arquivo que não se consegue ler é recusado, e nada escapa', async () => {
  const arquivo = arquivoDe(pdf())
  arquivo.arrayBuffer = () => Promise.reject(new Error('detalhe interno'))
  expect(await conferirPdf(arquivo)).toEqual({ ok: false, motivo: 'cortado' })
})

it('o arquivo grande demais nem é lido', async () => {
  const arquivo = arquivoDe(Buffer.alloc(PESO_MAXIMO_DO_PDF + 1))
  let leituras = 0
  arquivo.arrayBuffer = async () => {
    leituras += 1
    return new ArrayBuffer(0)
  }
  expect(await conferirPdf(arquivo)).toEqual({ ok: false, motivo: 'grande-demais' })
  expect(leituras).toBe(0)
})

it('o nome e o tipo declarados não contam', async () => {
  expect((await conferirPdf(arquivoDe(pdf(), 'foto.png', 'image/png'))).ok).toBe(true)
})

it('o peso é o mesmo do armazenamento e da tabela', () => {
  const migracao = readFileSync(
    new URL('../../../supabase/migrations/0026_edital_em_pdf.sql', import.meta.url),
    'utf8'
  )
  expect(migracao).toContain(`check (tamanho between 1 and ${PESO_MAXIMO_DO_PDF})`)
  expect(migracao).toContain(`check (espera_tamanho between 1 and ${PESO_MAXIMO_DO_PDF})`)
  expect(migracao).toContain(`false, ${PESO_MAXIMO_DO_PDF}, array['application/pdf']`)
})
