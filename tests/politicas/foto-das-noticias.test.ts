/*
 * QUEM ALCANÇA A FOTO DE UMA NOTÍCIA (change imagem-das-noticias, D1; migração 0023). Aqui se fala
 * direto com o armazenamento, sem passar pelo portal: quem recusa é o banco.
 *
 * RODA TAMBÉM SOZINHO NO PROJETO DE TESTE (Q8 (a)), porque há relato de regra que funciona na máquina e
 * recusa tudo na hospedagem. Por isso este arquivo:
 *   - só cria, entra e apaga conta `@example.com`. Não troca senha, não pede link e não manda e-mail;
 *   - limpa o que criou mesmo quando um caso falha, e antes de começar, o que uma execução
 *     interrompida deixou;
 *   - diz, no fim, quantas permissões e recusas exerceu, e quantas contas, notícias, baldes e fotos havia
 *     no projeto antes e depois. Diferentes, falha.
 *
 * TODA RECUSA TEM TESTEMUNHA: o cliente de serviço abre o arquivo no mesmo instante. Sem isso, "não
 * abre" também seria verdade com o arquivo inexistente.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { exigir } from './ambiente'
import {
  apagarArquivosDeTeste,
  apagarContasDe,
  BALDE,
  nomeDeTeste,
  nomesNoBalde,
  oQueHaNoProjeto,
  PREFIXO,
} from './arquivos'
import {
  apagarConta,
  apagarContas,
  clienteAnonimo,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
} from './clientes'
import { MARCA } from './colecoes'
import { contagem, permitiu, recusouCom } from './matriz'
import { limpar } from './preparo'

const EMAILS = {
  diretoria: 'foto.diretoria@example.com',
  semPapel: 'foto.sem-papel@example.com',
  queSaiu: 'foto.que-saiu@example.com',
}
const NAO_ACHOU = '404'
const NEGADO = '403'
const MIB = 1_048_576

/* Não é foto de ninguém nem imagem de verdade: o armazenamento só confere o tipo declarado. */
const BYTES = Buffer.from('RIFF0000WEBP de teste')
const WEBP = { contentType: 'image/webp', cacheControl: '0' }

let servico: Cliente
let antes: Awaited<ReturnType<typeof oQueHaNoProjeto>> | undefined
const quem = {} as Record<'visitante' | 'semPapel' | 'diretoria', Cliente>
const inicio = { ...contagem }

async function limparTudo() {
  await limpar(servico, ['noticias'])
  /* O arquivo antes da conta: o serviço de contas pode recusar apagar quem ainda é dono de um. */
  await apagarArquivosDeTeste(servico)
  await apagarContas()
  await apagarContasDe(servico, Object.values(EMAILS))
}

beforeAll(async () => {
  servico = clienteDeServico()
  await limparTudo()
  antes = await oQueHaNoProjeto(servico)
  quem.visitante = clienteAnonimo()
  quem.semPapel = (await criarConta(EMAILS.semPapel)).cliente
  quem.diretoria = (await criarConta(EMAILS.diretoria, 'editor')).cliente
}, 120_000)

afterAll(async () => {
  const falhas: string[] = []
  /* Duas vezes: se um passo da primeira falhar, os seguintes ainda têm a segunda. */
  for (let vez = 0; vez < 2; vez += 1) {
    await limparTudo().catch((erro: Error) => falhas.push(erro.message))
  }
  const depois = await oQueHaNoProjeto(servico)
  const texto = (n: typeof antes) =>
    n
      ? `contas ${n.contas}, noticias ${n.noticias}, baldes ${n.baldes}, fotos ${n.arquivos}`
      : 'nao medido'
  console.log(
    `\n  foto das noticias · permissoes: ${contagem.permissoes - inicio.permissoes}` +
      ` · recusas: ${contagem.recusas - inicio.recusas}` +
      `\n  no projeto, antes: ${texto(antes)}` +
      `\n  no projeto, depois: ${texto(depois)}\n`
  )
  /* O que conta é o que sobrou. O motivo de um passo que falhou vai na mensagem. */
  expect(depois, falhas.join('; ')).toEqual(antes)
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

const fotos = (cliente: Cliente) => cliente.storage.from(BALDE)
const abrir = (cliente: Cliente, nome: string) => fotos(cliente).download(nome)

async function existe(nome: string): Promise<boolean> {
  return (await nomesNoBalde(servico)).includes(nome)
}

/** Um arquivo no balde, posto pelo serviço: o envio pela diretoria tem os próprios casos. */
async function arquivoNovo(): Promise<string> {
  const nome = nomeDeTeste()
  const { error } = await fotos(servico).upload(nome, BYTES, WEBP)
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  return nome
}

type Situacao = { publicado: boolean; arquivado: boolean }
const PUBLICADA: Situacao = { publicado: true, arquivado: false }

async function mudar(id: string, mudanca: Partial<Situacao> | { foto_arquivo: string }) {
  const { error } = await servico.from('noticias').update(mudanca).eq('id', id)
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
}

async function noticiaCom(nome: string, situacao: Situacao): Promise<string> {
  const { data, error } = await servico
    .from('noticias')
    .insert({
      titulo: MARCA,
      categoria: 'liga',
      foto_arquivo: nome,
      foto_descricao: 'Uma imagem de teste',
      ...situacao,
    })
    .select('id')
    .single()
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  return data.id
}

/** As duas formas de apagar do serviço: a de vários, que a biblioteca usa, e a de um. */
async function tentarApagar(cliente: Cliente, nome: string): Promise<number> {
  const varios = await fotos(cliente).remove([nome])
  if (varios.error) throw new Error(`o pedido de apagar quebrou: ${varios.error.message}`)
  const publica = exigir('SUPABASE_TESTE_ANON_KEY')
  const { data } = await cliente.auth.getSession()
  const um = await fetch(
    `${exigir('SUPABASE_TESTE_URL').replace(/\/$/, '')}/storage/v1/object/${BALDE}/${nome}`,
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

/*
 * As quatro situações. A "tirada do ar" passa pelo ar antes. A arquivada vem nas duas formas: com
 * `publicado` falso, que é a do painel, e verdadeiro, que é a antiga e a que mais arrisca vazar.
 */
const SITUACOES: [string, Situacao, boolean][] = [
  ['em rascunho', { publicado: false, arquivado: false }, false],
  ['publicada', PUBLICADA, true],
  ['tirada do ar', { publicado: false, arquivado: false }, false],
  ['arquivada', { publicado: false, arquivado: true }, false],
  ['arquivada ainda com a marca de publicada', { publicado: true, arquivado: true }, false],
]

describe.each(SITUACOES)('a foto de uma notícia %s', (nomeDaSituacao, situacao, noSite) => {
  let nome: string

  beforeAll(async () => {
    nome = await arquivoNovo()
    const id = await noticiaCom(nome, nomeDaSituacao === 'tirada do ar' ? PUBLICADA : situacao)
    await mudar(id, situacao)
  })

  it(`${noSite ? 'abre' : 'não abre'} para quem visita, nunca para a conta sem papel, e sempre para a diretoria`, async () => {
    const testemunha = await abrir(servico, nome)
    expect(testemunha.error, 'preparacao falhou: o arquivo nem existe').toBeNull()

    const visita = await abrir(quem.visitante, nome)
    const dados = await fotos(quem.visitante).info(nome)
    if (noSite) {
      permitiu(visita, `visitante abre: ${nomeDaSituacao}`)
      permitiu(dados, `visitante le os dados do arquivo: ${nomeDaSituacao}`)
      expect(await visita.data?.text()).toBe(BYTES.toString())
      expect(visita.data?.type).toBe('image/webp')
      /* O armazenamento conta tamanho e datas, e não quem enviou (LB-30). */
      expect(JSON.stringify(dados.data)).not.toMatch(/owner|dono/i)
    } else {
      recusouNoArmazenamento(visita, NAO_ACHOU, `visitante abre: ${nomeDaSituacao}`)
      recusouNoArmazenamento(dados, NAO_ACHOU, `visitante le os dados: ${nomeDaSituacao}`)
    }

    /* Depois do visitante, de propósito: uma cópia no caminho não pode servir a quem não pode. */
    const semPapel = await abrir(quem.semPapel, nome)
    recusouNoArmazenamento(semPapel, NAO_ACHOU, `conta sem papel abre: ${nomeDaSituacao}`)
    permitiu(await abrir(quem.diretoria, nome), `diretoria abre: ${nomeDaSituacao}`)

    const publico = await fetch(fotos(quem.visitante).getPublicUrl(nome).data.publicUrl)
    contagem.recusas += 1
    expect(publico.ok, `o endereco publico abriu: ${nomeDaSituacao}`).toBe(false)
  })

  it('ninguém a apaga enquanto a notícia a usa, nem a diretoria', async () => {
    for (const [papel, cliente] of Object.entries(quem)) {
      await naoApagou(cliente, nome, `${papel} apaga a foto em uso, ${nomeDaSituacao}`)
    }
  })
})

describe('o que ninguém faz, com a foto publicada, que é o caso mais aberto', () => {
  let nome: string

  beforeAll(async () => {
    nome = await arquivoNovo()
    await noticiaCom(nome, PUBLICADA)
  })

  it.each(['visitante', 'semPapel', 'diretoria'] as const)(
    '%s: assinar um endereço, gravar por cima, copiar, mover e mexer no balde',
    async (papel) => {
      const cliente = quem[papel]
      const arquivos = fotos(cliente)
      const recusa = (r: Resposta, motivo: string, oQue: string) =>
        recusouNoArmazenamento(r, motivo, `${papel}: ${oQue}`)

      /* O serviço assina a mesma foto: o que muda é só a regra. */
      expect((await fotos(servico).createSignedUrl(nome, 60)).error).toBeNull()
      recusa(await arquivos.createSignedUrl(nome, 31_536_000), NAO_ACHOU, 'assinar')
      const varias = await arquivos.createSignedUrls([nome], 31_536_000)
      contagem.recusas += 1
      expect(varias.data?.map(({ signedUrl }) => signedUrl) ?? [null]).toEqual([null])
      recusa(await arquivos.createSignedUploadUrl(nomeDeTeste()), NEGADO, 'assinar um envio')

      recusa(
        await arquivos.upload(nome, BYTES, { ...WEBP, upsert: true }),
        NEGADO,
        'gravar por cima'
      )
      recusa(await arquivos.update(nome, BYTES, WEBP), NEGADO, 'alterar o arquivo')
      recusa(await arquivos.copy(nome, nomeDeTeste()), NAO_ACHOU, 'copiar')
      recusa(await arquivos.move(nome, nomeDeTeste()), NAO_ACHOU, 'mover')

      recusa(await cliente.storage.getBucket(BALDE), NAO_ACHOU, 'ler o balde')
      /* Com os limites de hoje: se um dia o pedido for aceito, este teste não abre o balde. */
      const deHoje = { public: false, fileSizeLimit: MIB, allowedMimeTypes: ['image/webp'] }
      recusa(await cliente.storage.updateBucket(BALDE, deHoje), NAO_ACHOU, 'mudar o balde')
      recusa(await cliente.storage.createBucket(nomeDeTeste()), NEGADO, 'criar um balde')

      const depois = await abrir(servico, nome)
      expect(await depois.data?.text(), 'o arquivo mudou').toBe(BYTES.toString())
    }
  )

  it('só a diretoria lista', async () => {
    expect(await existe(nome), 'preparacao falhou: o arquivo nem existe').toBe(true)
    for (const papel of ['visitante', 'semPapel'] as const) {
      const { data } = await fotos(quem[papel]).list('', { limit: 1000 })
      contagem.recusas += 1
      expect(data ?? [], `${papel} lista`).toEqual([])
    }
    const daDiretoria = await fotos(quem.diretoria).list('', { limit: 1000 })
    permitiu(daDiretoria, 'diretoria lista')
    expect(daDiretoria.data?.map((arquivo) => arquivo.name)).toContain(nome)
  })
})

describe('enviar e apagar', () => {
  it('só a diretoria envia, e só ela apaga o arquivo que nenhuma notícia usa', async () => {
    for (const papel of ['visitante', 'semPapel'] as const) {
      const alheio = nomeDeTeste()
      const envio = await fotos(quem[papel]).upload(alheio, BYTES, WEBP)
      recusouNoArmazenamento(envio, NEGADO, `${papel} envia`)
      expect(await existe(alheio)).toBe(false)
    }
    const nome = nomeDeTeste()
    permitiu(await fotos(quem.diretoria).upload(nome, BYTES, WEBP), 'diretoria envia')
    recusouNoArmazenamento(
      await abrir(quem.visitante, nome),
      NAO_ACHOU,
      'visitante abre o arquivo sem noticia'
    )
    await naoApagou(quem.visitante, nome, 'visitante apaga o arquivo sem noticia')
    await naoApagou(quem.semPapel, nome, 'conta sem papel apaga o arquivo sem noticia')

    expect(await tentarApagar(quem.diretoria, nome), 'a diretoria nao apagou').toBe(1)
    permitiu({ error: null }, 'diretoria apaga o arquivo sem noticia')
    expect(await existe(nome)).toBe(false)
  })

  it('trocada a foto, a antiga passa a poder ser apagada, e a nova não', async () => {
    const [antiga, nova] = [await arquivoNovo(), await arquivoNovo()]
    const id = await noticiaCom(antiga, { publicado: false, arquivado: false })
    await naoApagou(quem.diretoria, antiga, 'diretoria apaga a antiga antes da troca')
    const troca = await quem.diretoria
      .from('noticias')
      .update({ foto_arquivo: nova })
      .eq('id', id)
      .select('foto_arquivo')
      .single()
    permitiu(troca, 'diretoria troca a foto')
    expect(troca.data?.foto_arquivo).toBe(nova)
    expect(await tentarApagar(quem.diretoria, antiga), 'a antiga nao saiu').toBe(1)
    permitiu({ error: null }, 'diretoria apaga a antiga')
    await naoApagou(quem.diretoria, nova, 'diretoria apaga a nova')
  })

  it.each([
    ['o nome não é um uuid', `${PREFIXO} foto da festa.webp`, BYTES, WEBP, NEGADO],
    ['o nome tem extensão', `${nomeDeTeste()}.webp`, BYTES, WEBP, NEGADO],
    ['o nome tem maiúsculas', nomeDeTeste().toUpperCase(), BYTES, WEBP, NEGADO],
    ['o arquivo vai numa pasta', `${PREFIXO}/${nomeDeTeste()}`, BYTES, WEBP, NEGADO],
    ['o tipo é PNG', nomeDeTeste(), BYTES, { ...WEBP, contentType: 'image/png' }, '415'],
    ['o tipo é SVG', nomeDeTeste(), BYTES, { ...WEBP, contentType: 'image/svg+xml' }, '415'],
    ['passa de 1 MiB por um byte', nomeDeTeste(), Buffer.alloc(MIB + 1), WEBP, '413'],
  ])('a diretoria é recusada quando %s', async (oQue, nome, corpo, opcoes, motivo) => {
    const envio = await fotos(quem.diretoria).upload(nome, corpo, opcoes)
    recusouNoArmazenamento(envio, motivo, oQue)
  })

  it('com 1 MiB exato, aceita', async () => {
    const envio = await fotos(quem.diretoria).upload(nomeDeTeste(), Buffer.alloc(MIB), WEBP)
    permitiu(envio, 'diretoria envia 1 MiB')
  })

  it('apagada a conta de quem enviou, a foto continua', async () => {
    const conta = await criarConta(EMAILS.queSaiu, 'editor')
    const nome = nomeDeTeste()
    permitiu(await fotos(conta.cliente).upload(nome, BYTES, WEBP), 'quem vai sair envia')
    await apagarConta(conta)
    permitiu(await abrir(quem.diretoria, nome), 'diretoria abre a foto de quem saiu')
    /* O token de quem saiu ainda não venceu, e já não vale. */
    recusouNoArmazenamento(await abrir(conta.cliente, nome), NAO_ACHOU, 'quem saiu abre')
  })
})

describe('as duas colunas da notícia', () => {
  const FORA_DA_REGRA = '23514'
  const REPETIDA = '23505'
  const gravar = (conteudo: { foto_arquivo?: string; foto_descricao?: string }) =>
    quem.diretoria.from('noticias').insert({ titulo: MARCA, categoria: 'liga', ...conteudo })

  it.each([
    ['só a foto', { foto_arquivo: nomeDeTeste() }],
    ['só a descrição', { foto_descricao: 'Uma roda' }],
    ['a descrição vazia', { foto_arquivo: nomeDeTeste(), foto_descricao: '' }],
    ['a descrição só de espaços', { foto_arquivo: nomeDeTeste(), foto_descricao: ' \t\n' }],
    ['201 caracteres', { foto_arquivo: nomeDeTeste(), foto_descricao: 'x'.repeat(201) }],
  ])('o banco recusa %s', async (oQue, conteudo) => {
    recusouCom(await gravar(conteudo), FORA_DA_REGRA, `diretoria grava ${oQue}`)
  })

  it('aceita as duas, com 200 caracteres, e recusa a mesma foto em outra notícia', async () => {
    const conteudo = { foto_arquivo: nomeDeTeste(), foto_descricao: 'x'.repeat(200) }
    permitiu(await gravar(conteudo), 'diretoria grava a foto e a descricao')
    recusouCom(await gravar(conteudo), REPETIDA, 'diretoria repete a foto em outra noticia')
  })

  it('quem visita lê as duas na publicada, e não as grava', async () => {
    const nome = nomeDeTeste()
    const id = await noticiaCom(nome, PUBLICADA)
    const lida = await quem.visitante
      .from('noticias')
      .select('foto_arquivo, foto_descricao')
      .eq('id', id)
      .single()
    permitiu(lida, 'visitante le a foto e a descricao')
    expect(lida.data).toEqual({ foto_arquivo: nome, foto_descricao: 'Uma imagem de teste' })
    const escrita = await quem.visitante
      .from('noticias')
      .update({ foto_descricao: 'outra' })
      .eq('id', id)
    recusouCom(escrita, '42501', 'visitante grava a descricao')
  })

  /*
   * O endereço de imagem antigo, que a 0025 apagou (change publicar-eventos, D6). A testemunha é o mesmo pedido com uma
   * coluna que existe: sem ela, uma recusa por outro motivo passaria por "não existe".
   */
  it('a coluna antiga não existe: quem visita não a lê, e a diretoria não grava nela', async () => {
    const NAO_EXISTE = { ler: '42703', gravar: 'PGRST204' }
    const ENDERECO = 'https://example.com/a.png'
    const titulo = `${MARCA} endereço antigo`
    const id = await noticiaCom(nomeDeTeste(), PUBLICADA)
    const ler = (coluna: string) =>
      semTipos(quem.visitante).from('noticias').select(`id, ${coluna}`).eq('id', id)
    const criarCom = (coluna: string) =>
      semTipos(quem.diretoria)
        .from('noticias')
        .insert({ titulo, categoria: 'liga', [coluna]: ENDERECO })
    const mudarCom = (coluna: string) =>
      semTipos(quem.diretoria)
        .from('noticias')
        .update({ titulo, [coluna]: ENDERECO })
        .eq('id', id)
    const comOTitulo = async () => {
      const { data, error } = await servico.from('noticias').select('id').eq('titulo', titulo)
      expect(error).toBeNull()
      return data?.length
    }

    recusouCom(await ler('imagem_url'), NAO_EXISTE.ler, 'visitante le o endereco antigo')
    recusouCom(await criarCom('imagem_url'), NAO_EXISTE.gravar, 'diretoria cria com o antigo')
    recusouCom(await mudarCom('imagem_url'), NAO_EXISTE.gravar, 'diretoria grava o antigo')
    expect(await comOTitulo(), 'algo foi gravado').toBe(0)

    permitiu(await ler('link_externo'), 'visitante le o link')
    permitiu(await criarCom('link_externo'), 'diretoria cria com o link')
    permitiu(await mudarCom('link_externo'), 'diretoria grava o link')
    expect(await comOTitulo()).toBe(2)
  })
})

/*
 * A cópia que o próprio Supabase guarda no caminho, só na hospedagem. O envio pede validade zero; aqui
 * se mede se a foto vista duas vezes ainda abre depois de a notícia sair do ar, e por quanto tempo.
 */
it('tirada do ar, a foto que já tinha sido vista deixa de abrir, e volta ao publicar de novo', async () => {
  const LIMITE = 60_000
  const nome = await arquivoNovo()
  const id = await noticiaCom(nome, PUBLICADA)
  for (const vez of ['primeira', 'segunda'])
    permitiu(await abrir(quem.visitante, nome), `visitante abre pela ${vez} vez`)

  await mudar(id, { publicado: false })
  const saiu = performance.now()
  let fechou = await abrir(quem.visitante, nome)
  while (!fechou.error && performance.now() - saiu < LIMITE) {
    await new Promise((pronto) => setTimeout(pronto, 500))
    fechou = await abrir(quem.visitante, nome)
  }
  console.log(
    fechou.error
      ? `  a foto retirada deixou de abrir em ${Math.round(performance.now() - saiu)} ms`
      : `  a foto retirada ainda abre depois de ${LIMITE} ms`
  )
  recusouNoArmazenamento(fechou, NAO_ACHOU, 'visitante abre a foto retirada')

  await mudar(id, { publicado: true })
  permitiu(await abrir(quem.visitante, nome), 'visitante abre a foto publicada de novo')
}, 120_000)
