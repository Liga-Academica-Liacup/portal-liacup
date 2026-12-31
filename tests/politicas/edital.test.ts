/*
 * QUEM ALCANÇA O EDITAL (change edital-como-arquivo, D1 e D2; migração 0026). Aqui se fala direto com o
 * banco e com o armazenamento, sem passar pelo portal: quem recusa é o banco.
 *
 * A LINHA É UMA SÓ, e a chave de serviço só a lê: quem prepara é a conta da diretoria, e o serviço é a
 * testemunha. Por isso este arquivo SÓ COMEÇA COM O EDITAL VAZIO OU DE TESTE: havendo outro no projeto, ele
 * para sem tocar em nada. No fim, a linha fica vazia, e o que ele criou sai, também se um caso falhar.
 *
 * TODA RECUSA TEM TESTEMUNHA: sem ela, "não abre" também seria verdade com o arquivo inexistente.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { Database } from '@/lib/supabase/tipos'
import { exigir } from './ambiente'
import {
  apagarArquivosDeTeste,
  apagarContasDe,
  EDITAIS,
  nomeDeTeste,
  nomesNoBalde,
  oQueHaNoProjeto,
  PREFIXO,
} from './arquivos'
import {
  apagarContas,
  clienteAnonimo,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
} from './clientes'
import { contagem, permitiu, recusouCom } from './matriz'

const EMAILS = {
  diretoria: 'edital.diretoria@example.com',
  semPapel: 'edital.sem-papel@example.com',
}
const SEM_CONCESSAO = '42501'
const FORA_DA_REGRA = '23514'
const NAO_ACHOU = '404'
const NEGADO = '403'
const TETO = 3_670_016

/* Não é um PDF de verdade: o armazenamento só confere o tipo declarado. */
const BYTES = Buffer.from('%PDF-1.7 de teste, com conteúdo fictício')
const PDF = { contentType: 'application/pdf', cacheControl: '0' }

type Edital = Database['public']['Tables']['edital']['Row']
type Mudanca = Database['public']['Tables']['edital']['Update']
const CAMPOS = [
  'numero',
  'arquivo',
  'tamanho',
  'espera_numero',
  'espera_arquivo',
  'espera_tamanho',
] as const
const VAZIO = {
  numero: null,
  arquivo: null,
  tamanho: null,
  espera_numero: null,
  espera_arquivo: null,
  espera_tamanho: null,
}
const noSite = (arquivo: string, numero = '02/2026') => ({
  numero,
  arquivo,
  tamanho: BYTES.length,
})
const aEspera = (arquivo: string, numero = '03/2026') => ({
  espera_numero: numero,
  espera_arquivo: arquivo,
  espera_tamanho: BYTES.length,
})

let servico: Cliente
let antes: Awaited<ReturnType<typeof oQueHaNoProjeto>> | undefined
let podeMexer = false
const quem = {} as Record<'visitante' | 'semPapel' | 'diretoria', Cliente>
const inicio = { ...contagem }

/** A linha, lida pelo serviço. */
async function guardado(): Promise<Edital> {
  const { data, error } = await servico.from('edital').select('*')
  if (error) throw new Error(`a testemunha não leu o edital: ${error.message}`)
  const [linha, ...outras] = data
  if (!linha || outras.length > 0) throw new Error(`o edital tem ${data.length} linhas, e não 1`)
  return linha
}

const alterar = (cliente: Cliente, mudanca: Mudanca) =>
  cliente.from('edital').update(mudanca).eq('id', 1).select('id')

async function deixar(mudanca: Mudanca): Promise<void> {
  const { data, error } = await alterar(quem.diretoria, { ...VAZIO, ...mudanca })
  if (error || data.length !== 1) throw new Error(`preparacao falhou: ${error?.message}`)
}

beforeAll(async () => {
  servico = clienteDeServico()
  const { arquivo, espera_arquivo } = await guardado()
  const alheio = [arquivo, espera_arquivo].some((nome) => nome && !nome.startsWith(PREFIXO))
  if (alheio) throw new Error('há um edital que não é de teste neste projeto: nada foi tocado')
  podeMexer = true

  await apagarContasDe(servico, Object.values(EMAILS))
  antes = await oQueHaNoProjeto(servico, EDITAIS)
  quem.visitante = clienteAnonimo()
  quem.semPapel = (await criarConta(EMAILS.semPapel)).cliente
  quem.diretoria = (await criarConta(EMAILS.diretoria, 'editor')).cliente
  await deixar(VAZIO)
  await apagarArquivosDeTeste(servico, EDITAIS)
  antes = { ...antes, arquivos: (await nomesNoBalde(servico, '', EDITAIS)).length }
}, 120_000)

afterAll(async () => {
  if (!podeMexer) return
  const falhas: string[] = []
  const tentar = (passo: () => Promise<void>) =>
    passo().catch((erro: Error) => void falhas.push(erro.message))
  /* A linha antes da conta, que é quem a esvazia; o arquivo antes da conta, que pode ser dona dele. */
  await tentar(() => deixar(VAZIO))
  await tentar(() => apagarArquivosDeTeste(servico, EDITAIS))
  await tentar(apagarContas)
  await tentar(() => apagarContasDe(servico, Object.values(EMAILS)))
  const depois = await oQueHaNoProjeto(servico, EDITAIS)
  console.log(
    `\n  edital · permissoes: ${contagem.permissoes - inicio.permissoes}` +
      ` · recusas: ${contagem.recusas - inicio.recusas}` +
      `\n  no projeto, depois: contas ${depois.contas}, baldes ${depois.baldes}, editais ${depois.arquivos}\n`
  )
  expect(depois, falhas.join('; ')).toEqual(antes)
  expect(await guardado(), falhas.join('; ')).toMatchObject(VAZIO)
}, 120_000)

type Resposta = { error: { message: string } | null }

/** O armazenamento recusou, e pelo motivo esperado: um erro de rede não é recusa. */
function recusouNoArmazenamento({ error }: Resposta, motivo: string, oQue: string): void {
  contagem.recusas += 1
  const { name, statusCode } = (error ?? {}) as { name?: string; statusCode?: string }
  expect({ name, statusCode }, `deveria recusar: ${oQue}`).toEqual({
    name: 'StorageApiError',
    statusCode: motivo,
  })
}

const editais = (cliente: Cliente) => cliente.storage.from(EDITAIS)
const abrir = (cliente: Cliente, nome: string) => editais(cliente).download(nome)
const existe = async (nome: string) => (await nomesNoBalde(servico, '', EDITAIS)).includes(nome)

/** Um arquivo no balde, posto pelo serviço: o envio pela diretoria tem os próprios casos. */
async function arquivoNovo(): Promise<string> {
  const nome = nomeDeTeste()
  const { error } = await editais(servico).upload(nome, BYTES, PDF)
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  return nome
}

/** As duas formas de apagar do serviço: a de vários, que a biblioteca usa, e a de um. */
async function tentarApagar(cliente: Cliente, nome: string): Promise<number> {
  const varios = await editais(cliente).remove([nome])
  if (varios.error) throw new Error(`o pedido de apagar quebrou: ${varios.error.message}`)
  const publica = exigir('SUPABASE_TESTE_ANON_KEY')
  const { data } = await cliente.auth.getSession()
  const um = await fetch(
    `${exigir('SUPABASE_TESTE_URL').replace(/\/$/, '')}/storage/v1/object/${EDITAIS}/${nome}`,
    {
      method: 'DELETE',
      headers: {
        apikey: publica,
        Authorization: `Bearer ${data.session?.access_token ?? publica}`,
      },
    }
  )
  return varios.data.length + (um.ok ? 1 : 0)
}

async function naoApagou(cliente: Cliente, nome: string, oQue: string): Promise<void> {
  contagem.recusas += 1
  expect(await existe(nome), `preparacao falhou: o arquivo nem existe (${oQue})`).toBe(true)
  expect(await tentarApagar(cliente, nome), `apagou o que nao devia: ${oQue}`).toBe(0)
  expect(await existe(nome), `apagou o que nao devia: ${oQue}`).toBe(true)
}

async function apagou(nome: string, oQue: string): Promise<void> {
  expect(await tentarApagar(quem.diretoria, nome), `nao apagou: ${oQue}`).toBe(1)
  permitiu({ error: null }, oQue)
  expect(await existe(nome), `nao apagou: ${oQue}`).toBe(false)
}

describe('a linha do edital, com um no site e um à espera', () => {
  const site = nomeDeTeste()
  const espera = nomeDeTeste()

  beforeAll(() => deixar({ ...noSite(site), ...aEspera(espera) }))

  it('quem visita lê o lugar do site, e só ele', async () => {
    const lida = await quem.visitante.from('edital').select('numero, arquivo, tamanho')
    permitiu(lida, 'visitante le o edital do site')
    expect(lida.data).toEqual([noSite(site)])
  })

  it.each(['espera_numero', 'espera_arquivo', 'espera_tamanho', 'alterado_em', 'id', '*'])(
    'quem visita não lê: %s',
    async (coluna) => {
      expect(await guardado()).toMatchObject(aEspera(espera))
      const lida = await semTipos(quem.visitante).from('edital').select(coluna)
      recusouCom(lida, SEM_CONCESSAO, `visitante le ${coluna}`)
    }
  )

  it('quem visita não descobre o da espera por um filtro nem pela ordem', async () => {
    const pergunta = () => quem.visitante.from('edital').select('numero')
    recusouCom(await pergunta().eq('espera_arquivo', espera), SEM_CONCESSAO, 'visitante filtra')
    recusouCom(await pergunta().order('espera_numero'), SEM_CONCESSAO, 'visitante ordena')
  })

  it('a conta sem papel não lê nada, e a diretoria lê tudo', async () => {
    const semPapel = await quem.semPapel.from('edital').select('*')
    contagem.recusas += 1
    expect(semPapel.error, 'a leitura quebrou, em vez de ser recusada').toBeNull()
    expect(semPapel.data, 'a conta sem papel leu o edital').toEqual([])
    const daDiretoria = await quem.diretoria.from('edital').select('*').single()
    permitiu(daDiretoria, 'diretoria le o edital')
    expect(daDiretoria.data).toEqual(await guardado())
  })

  it('quem visita e a conta sem papel não alteram campo nenhum', async () => {
    const linha = await guardado()
    for (const campo of CAMPOS) {
      const mudanca = { [campo]: null }
      const visita = await semTipos(quem.visitante).from('edital').update(mudanca).eq('id', 1)
      recusouCom(visita, SEM_CONCESSAO, `visitante altera ${campo}`)
      const semPapel = await semTipos(quem.semPapel).from('edital').update(mudanca).eq('id', 1)
      contagem.recusas += 1
      expect(semPapel.error, `a alteracao quebrou, em vez de ser recusada: ${campo}`).toBeNull()
    }
    expect(await guardado(), 'alterou o que nao devia').toEqual(linha)
  })

  it('a diretoria não grava as colunas do banco', async () => {
    const linha = await guardado()
    const mudancas = [{ id: 2 }, { alterado_em: '2020-01-01T00:00:00Z' }]
    for (const mudanca of mudancas) {
      const r = await quem.diretoria.from('edital').update(mudanca).eq('id', 1)
      recusouCom(r, SEM_CONCESSAO, `diretoria grava ${Object.keys(mudanca)[0]}`)
    }
    expect(await guardado()).toEqual(linha)
  })

  it('ninguém cria outra linha nem apaga a que existe, nem com a chave de serviço', async () => {
    const linha = await guardado()
    for (const [papel, cliente] of Object.entries({ ...quem, servico })) {
      const criada = await cliente.from('edital').insert({ id: 2 })
      recusouCom(criada, SEM_CONCESSAO, `${papel} cria outra linha`)
      const apagada = await cliente.from('edital').delete().eq('id', 1)
      recusouCom(apagada, SEM_CONCESSAO, `${papel} apaga a linha`)
    }
    const doServico = await alterar(servico, { numero: '09/2026' })
    recusouCom(doServico, SEM_CONCESSAO, 'a chave de servico altera')
    expect(await guardado()).toEqual(linha)
  })
})

describe('o que o banco recusa gravar, mesmo da diretoria', () => {
  const [site, espera] = [nomeDeTeste(), nomeDeTeste()]
  const inteiro = { ...noSite(site), ...aEspera(espera) }

  beforeAll(() => deixar(inteiro))

  const NUMEROS = [
    '',
    '2/2026',
    '02/26',
    '02-2026',
    ' 02/2026',
    '02/2026\n',
    '02/2026 x',
    'a2/2026',
  ]
  const RECUSADAS: [string, Mudanca, string][] = [
    ...CAMPOS.map((campo): [string, Mudanca, string] => [
      `um lugar sem ${campo}`,
      { [campo]: null },
      campo.startsWith('espera') ? 'edital_da_espera_inteiro' : 'edital_do_site_inteiro',
    ]),
    ['o mesmo arquivo nos dois', { espera_arquivo: site }, 'edital_arquivos_diferentes'],
    ...NUMEROS.flatMap((numero): [string, Mudanca, string][] => [
      [`o número ${JSON.stringify(numero)} no site`, { numero }, 'edital_numero_na_forma'],
      [
        `o número ${JSON.stringify(numero)} à espera`,
        { espera_numero: numero },
        'edital_espera_numero_na_forma',
      ],
    ]),
    ...[-1, 0, TETO + 1].flatMap((tamanho): [string, Mudanca, string][] => [
      [`${tamanho} bytes no site`, { tamanho }, 'edital_tamanho_no_limite'],
      [`${tamanho} bytes à espera`, { espera_tamanho: tamanho }, 'edital_espera_tamanho_no_limite'],
    ]),
  ]
  it.each(RECUSADAS)('%s', async (oQue, mudanca, restricao) => {
    const linha = await guardado()
    const r = await alterar(quem.diretoria, mudanca)
    recusouCom(r, FORA_DA_REGRA, `diretoria grava ${oQue}`)
    expect(r.error?.message, 'recusou por outra restricao').toContain(`"${restricao}"`)
    expect(await guardado()).toEqual(linha)
  })

  it('aceita de 1 byte a 3.670.016, nos dois lugares', async () => {
    for (const mudanca of [
      { tamanho: 1, espera_tamanho: TETO },
      { tamanho: TETO, espera_tamanho: 1 },
    ]) {
      permitiu(await alterar(quem.diretoria, mudanca), `diretoria grava ${JSON.stringify(mudanca)}`)
      expect(await guardado()).toMatchObject(mudanca)
    }
  })
})

describe('publicar é uma gravação só', () => {
  it('com a versão de agora troca os dois lugares, e com uma antiga não muda nada', async () => {
    const [antigo, novo] = [nomeDeTeste(), nomeDeTeste()]
    await deixar({ ...noSite(antigo), ...aEspera(novo) })
    const { alterado_em: versao } = await guardado()
    const publicar = () =>
      quem.diretoria
        .from('edital')
        .update({ ...VAZIO, ...noSite(novo, '03/2026') })
        .eq('id', 1)
        .eq('alterado_em', versao)
        .select('id')

    const primeira = await publicar()
    permitiu(primeira, 'diretoria publica')
    expect(primeira.data).toHaveLength(1)
    const depois = await guardado()
    expect(depois).toMatchObject({ ...VAZIO, ...noSite(novo, '03/2026') })
    expect(depois.alterado_em).not.toBe(versao)

    const segunda = await publicar()
    contagem.recusas += 1
    expect([segunda.error, segunda.data], 'a versao antiga gravou').toEqual([null, []])
    expect(await guardado()).toEqual(depois)
  })
})

describe('os arquivos, com um no site e um à espera', () => {
  let site: string
  let espera: string
  let solto: string

  beforeAll(async () => {
    ;[site, espera, solto] = [await arquivoNovo(), await arquivoNovo(), await arquivoNovo()]
  })
  beforeEach(() => deixar({ ...noSite(site), ...aEspera(espera) }))

  it('quem visita abre o do site, com os mesmos bytes', async () => {
    const visita = await abrir(quem.visitante, site)
    permitiu(visita, 'visitante abre o do site')
    expect(await visita.data?.text()).toBe(BYTES.toString())
    expect(visita.data?.type).toBe('application/pdf')
    permitiu(await editais(quem.visitante).info(site), 'visitante le os dados do arquivo do site')
  })

  it.each(['o que está à espera', 'o que ninguém usa'])(
    'quem visita não abre %s, com o nome certo',
    async (qual) => {
      const nome = qual === 'o que está à espera' ? espera : solto
      expect((await abrir(servico, nome)).error, 'preparacao falhou: nem existe').toBeNull()
      recusouNoArmazenamento(await abrir(quem.visitante, nome), NAO_ACHOU, `visitante abre ${qual}`)
      const dados = await editais(quem.visitante).info(nome)
      recusouNoArmazenamento(dados, NAO_ACHOU, `visitante le os dados: ${qual}`)
    }
  )

  it('o endereço público não abre nenhum, a conta sem papel também não, e a diretoria abre todos', async () => {
    for (const [qual, nome] of Object.entries({ site, espera, solto })) {
      const publico = await fetch(editais(quem.visitante).getPublicUrl(nome).data.publicUrl)
      contagem.recusas += 1
      expect(publico.ok, `o endereco publico abriu: ${qual}`).toBe(false)
      const semPapel = await abrir(quem.semPapel, nome)
      recusouNoArmazenamento(semPapel, NAO_ACHOU, `conta sem papel abre: ${qual}`)
      permitiu(await abrir(quem.diretoria, nome), `diretoria abre: ${qual}`)
    }
  })

  it('ninguém apaga um arquivo em uso, nem a diretoria', async () => {
    for (const [papel, cliente] of Object.entries(quem)) {
      await naoApagou(cliente, site, `${papel} apaga o do site`)
      await naoApagou(cliente, espera, `${papel} apaga o da espera`)
    }
  })

  it.each(['visitante', 'semPapel', 'diretoria'] as const)(
    '%s: não assina endereço, não grava por cima, não copia, não move e não mexe no balde',
    async (papel) => {
      const cliente = quem[papel]
      const arquivos = editais(cliente)
      const recusa = (r: Resposta, motivo: string, oQue: string) =>
        recusouNoArmazenamento(r, motivo, `${papel}: ${oQue}`)

      for (const nome of [site, espera]) {
        /* O serviço assina o mesmo arquivo: o que muda é só a regra. */
        expect((await editais(servico).createSignedUrl(nome, 60)).error).toBeNull()
        recusa(await arquivos.createSignedUrl(nome, 31_536_000), NAO_ACHOU, 'assinar')
        recusa(
          await arquivos.upload(nome, BYTES, { ...PDF, upsert: true }),
          NEGADO,
          'gravar por cima'
        )
        recusa(await arquivos.update(nome, BYTES, PDF), NEGADO, 'alterar o arquivo')
        recusa(await arquivos.copy(nome, nomeDeTeste()), NAO_ACHOU, 'copiar')
        recusa(await arquivos.move(nome, nomeDeTeste()), NAO_ACHOU, 'mover')
        const depois = await abrir(servico, nome)
        expect(await depois.data?.text(), 'o arquivo mudou').toBe(BYTES.toString())
      }
      recusa(await arquivos.createSignedUploadUrl(nomeDeTeste()), NEGADO, 'assinar um envio')
      recusa(await cliente.storage.getBucket(EDITAIS), NAO_ACHOU, 'ler o balde')
      /* Com os limites de hoje: se um dia o pedido for aceito, este teste não abre o balde. */
      const deHoje = { public: false, fileSizeLimit: TETO, allowedMimeTypes: ['application/pdf'] }
      recusa(await cliente.storage.updateBucket(EDITAIS, deHoje), NAO_ACHOU, 'mudar o balde')
    }
  )

  it('só a diretoria lista', async () => {
    for (const papel of ['visitante', 'semPapel'] as const) {
      const { data } = await editais(quem[papel]).list('', { limit: 1000 })
      contagem.recusas += 1
      expect(data ?? [], `${papel} lista`).toEqual([])
    }
    const daDiretoria = await editais(quem.diretoria).list('', { limit: 1000 })
    permitiu(daDiretoria, 'diretoria lista')
    expect(daDiretoria.data?.map(({ name }) => name)).toEqual(
      expect.arrayContaining([site, espera, solto])
    )
  })

  it('trocado o edital, quem visita abre o novo e não o antigo, que passa a poder ser apagado', async () => {
    const [antigo, novo] = [await arquivoNovo(), await arquivoNovo()]
    await deixar({ ...noSite(antigo), ...aEspera(novo) })
    permitiu(await abrir(quem.visitante, antigo), 'visitante abre antes da troca')
    await deixar(noSite(novo, '03/2026'))
    recusouNoArmazenamento(
      await abrir(quem.visitante, antigo),
      NAO_ACHOU,
      'visitante abre o antigo'
    )
    permitiu(await abrir(quem.visitante, novo), 'visitante abre o novo')
    await naoApagou(quem.diretoria, novo, 'diretoria apaga o novo')
    await naoApagou(quem.visitante, antigo, 'visitante apaga o antigo')
    await naoApagou(quem.semPapel, antigo, 'conta sem papel apaga o antigo')
    await apagou(antigo, 'diretoria apaga o antigo')
  })
})

describe('enviar', () => {
  it('só a diretoria envia', async () => {
    for (const papel of ['visitante', 'semPapel'] as const) {
      const alheio = nomeDeTeste()
      const envio = await editais(quem[papel]).upload(alheio, BYTES, PDF)
      recusouNoArmazenamento(envio, NEGADO, `${papel} envia`)
      expect(await existe(alheio)).toBe(false)
    }
    const nome = nomeDeTeste()
    permitiu(await editais(quem.diretoria).upload(nome, BYTES, PDF), 'diretoria envia')
    await apagou(nome, 'diretoria apaga o que ninguem usa')
  })

  it.each([
    ['o nome não é um uuid', `${PREFIXO} edital.pdf`, BYTES, PDF, NEGADO],
    ['o nome tem extensão', `${nomeDeTeste()}.pdf`, BYTES, PDF, NEGADO],
    ['o nome tem maiúsculas', nomeDeTeste().toUpperCase(), BYTES, PDF, NEGADO],
    ['o arquivo vai numa pasta', `${PREFIXO}/${nomeDeTeste()}`, BYTES, PDF, NEGADO],
    ['o tipo é WebP', nomeDeTeste(), BYTES, { ...PDF, contentType: 'image/webp' }, '415'],
    ['o tipo é HTML', nomeDeTeste(), BYTES, { ...PDF, contentType: 'text/html' }, '415'],
    ['passa do teto por um byte', nomeDeTeste(), Buffer.alloc(TETO + 1), PDF, '413'],
  ])('a diretoria é recusada quando %s', async (oQue, nome, corpo, opcoes, motivo) => {
    const envio = await editais(quem.diretoria).upload(nome, corpo, opcoes)
    recusouNoArmazenamento(envio, motivo, oQue)
  })

  it('no teto exato, aceita', async () => {
    const envio = await editais(quem.diretoria).upload(nomeDeTeste(), Buffer.alloc(TETO), PDF)
    permitiu(envio, 'diretoria envia no teto')
  })
})
