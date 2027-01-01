/*
 * O APOIO DA SUÍTE DO PAINEL (change entrar-no-painel, 4.1). Não é teste.
 *
 * CADA TESTE TEM AS PRÓPRIAS CONTAS E O PRÓPRIO ENDEREÇO DE VISITANTE, e por isso todos rodam ao
 * mesmo tempo. O endereço vai no cabeçalho que a Vercel escreve em produção; os daqui são da faixa
 * 2001:db8::/32, reservada para documentação. O sal é sorteado a cada execução.
 *
 * AO FIM DE CADA TESTE, com sucesso ou com falha: as contas dele saem de vez, as linhas da contagem
 * também, e o que os servidores escreveram não pode trazer e-mail, senha, código de link de troca nem
 * endereço do teste.
 *
 * NO PROJETO DE TESTE, NENHUM LINK DE TROCA É PEDIDO PARA FORA: o teste que o pede para um e-mail com
 * conta fica vermelho ao terminar. A TRAVA COBRE SÓ ESSE PEDIDO, e não o aviso de senha trocada: se ele
 * estiver ligado no projeto, o serviço de contas o manda sozinho a cada troca, e nenhum teste daqui o vê.
 *
 * A SENHA NUNCA APARECE NUMA FALHA: `digitar` troca a mensagem do Playwright, que traz o texto
 * digitado, e nenhum `expect` recebe senha, chave, token ou código.
 */
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { appendFileSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test as base } from '@playwright/test'
import type { BrowserContext, BrowserContextOptions, Locator, Page } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'
import {
  NO_AR,
  PREVIA,
  PREVIA_COM_R2,
  registroDe,
  SERVIDORES,
} from '../../playwright.painel.config'
import { TEXTOS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { TEXTOS_DA_MOLDURA } from '../../src/app/(painel)/textos-da-moldura'
import { enderecoDeQuemVisita } from '../../src/lib/utils/endereco-de-quem-visita'
import { resumirOrigem } from '../../src/lib/utils/resumo-de-origem'
import { abrirPedinte, comOsCookiesDe, type Pedinte } from '../pedido-fora-do-navegador'
import { exigir } from '../politicas/ambiente'
import { BALDE } from '../politicas/arquivos'

/*
 * OS ENDEREÇOS, ESCRITOS AQUI E NÃO PERGUNTADOS AO SITE (change enderecos-do-painel, D3 e D8): se ele
 * errar um, os testes acusam. No endereço do painel, o início é `/`. CUIDADO: ele é o começo de todo
 * endereço, então compare o endereço inteiro, e nunca com `startsWith` nem `**`.
 */
export const PAINEL = '/'
export const ENTRADA = '/entrar'
export const PEDIDO = '/recuperar-senha'
export const TROCA = '/nova-senha'
export const NOTICIAS = '/noticias'
export const NOTICIA_NOVA = '/noticias/nova'
export const EVENTOS = '/eventos'
export const EVENTO_NOVO = '/eventos/novo'
/** A tela do edital e as três confirmações (change edital-como-arquivo, D8). No site, a primeira é a página pública. */
export const EDITAL = '/processo-seletivo'
export const PUBLICAR_O_EDITAL = '/processo-seletivo/publicar'
export const TIRAR_O_EDITAL = '/processo-seletivo/tirar-do-ar'
export const DESCARTAR_O_EDITAL = '/processo-seletivo/descartar'
/** As duas confirmações das inscrições (change estado-das-inscricoes, D7). */
export const PUBLICAR_AS_INSCRICOES = '/processo-seletivo/inscricoes/publicar'
export const TIRAR_AS_INSCRICOES = '/processo-seletivo/inscricoes/tirar-do-ar'
/** As mesmas catorze telas na prévia, que não tem subdomínio. No endereço do painel, não existem. */
export const NA_PREVIA = {
  inicio: '/painel',
  entrada: '/painel/entrar',
  pedido: '/painel/recuperar-senha',
  troca: '/painel/nova-senha',
  noticias: '/painel/noticias',
  nova: '/painel/noticias/nova',
  eventos: '/painel/eventos',
  eventoNovo: '/painel/eventos/novo',
  edital: '/painel/processo-seletivo',
  publicarOEdital: '/painel/processo-seletivo/publicar',
  tirarOEdital: '/painel/processo-seletivo/tirar-do-ar',
  descartarOEdital: '/painel/processo-seletivo/descartar',
  publicarAsInscricoes: '/painel/processo-seletivo/inscricoes/publicar',
  tirarAsInscricoes: '/painel/processo-seletivo/inscricoes/tirar-do-ar',
} as const
export type Telas = { [tela in keyof typeof NA_PREVIA]: string }
const NO_PAINEL: Telas = {
  inicio: PAINEL,
  entrada: ENTRADA,
  pedido: PEDIDO,
  troca: TROCA,
  noticias: NOTICIAS,
  nova: NOTICIA_NOVA,
  eventos: EVENTOS,
  eventoNovo: EVENTO_NOVO,
  edital: EDITAL,
  publicarOEdital: PUBLICAR_O_EDITAL,
  tirarOEdital: TIRAR_O_EDITAL,
  descartarOEdital: DESCARTAR_O_EDITAL,
  publicarAsInscricoes: PUBLICAR_AS_INSCRICOES,
  tirarAsInscricoes: TIRAR_AS_INSCRICOES,
}
const PREVIAS = [PREVIA.origem, PREVIA_COM_R2.origem]
/** Os endereços das telas num servidor de teste. Sem origem, é o do painel no ar. */
export const telasEm = (origem: string): Telas => (PREVIAS.includes(origem) ? NA_PREVIA : NO_PAINEL)
export const CABECALHO_DO_ENDERECO = 'x-vercel-forwarded-for'
/**
 * O que vai no endereço quando se pede uma página como na troca de página, com só o cabeçalho `RSC`. Com outro valor,
 * o Next manda pedir de novo antes de a página rodar, e o teste não provaria nada (change imagem-das-noticias, 4.4).
 */
export const NA_TROCA_DE_PAGINA = '?_rsc'
export const NOME_DO_COOKIE = '__Host-liacup-painel'

export type Conta = { readonly id: string; readonly email: string; readonly senha: string }

/** Uma notícia como está no banco, lida pela testemunha. */
export type NoticiaNoBanco = {
  readonly id: string
  readonly titulo: string
  readonly categoria: string
  readonly resumo: string | null
  readonly data_noticia: string
  readonly fonte: string | null
  readonly link_externo: string | null
  /** O nome do arquivo no armazenamento, e o que se vê nele (change imagem-das-noticias, D1). */
  readonly foto_arquivo: string | null
  readonly foto_descricao: string | null
  readonly publicado: boolean
  readonly arquivado: boolean
  readonly autor_id: string | null
  readonly alterado_em: string
}

/** Um evento como está no banco, lido pela testemunha (change painel-de-eventos, 4.1). */
export type EventoNoBanco = {
  readonly id: string
  readonly titulo: string
  readonly tipo: string | null
  readonly descricao: string | null
  readonly data_evento: string
  readonly data_fim: string | null
  readonly local: string | null
  readonly observacao: string | null
  readonly inscricao_url: string | null
  readonly publicado: boolean
  readonly arquivado: boolean
  readonly autor_id: string | null
  readonly alterado_em: string
}

/**
 * Os mesmos itens, inteiros, numa ordem que não depende do relógio do banco. Para comparar uma lista com mais de um: a
 * leitura vem por `criado_em`, e no banco local o segundo já nasceu com a hora de antes do primeiro (Q17 da change
 * painel-de-eventos; a causa não se sabe). Um item só, ou duas leituras da mesma lista, não precisa.
 */
export const porId = <Item extends { readonly id: string }>(lista: readonly Item[]): Item[] =>
  lista.toSorted((a, b) => (a.id < b.id ? -1 : 1))

const semSessao = { auth: { persistSession: false, autoRefreshToken: false } }
/** Só prepara, limpa e serve de testemunha: nunca é quem pede ao site. */
export const servico = createClient(
  exigir('SUPABASE_TESTE_URL'),
  exigir('SUPABASE_TESTE_SERVICE_ROLE_KEY'),
  semSessao
)
const admin = servico.auth.admin

const PASTA = process.env.SUITE_DO_PAINEL_PASTA ?? ''
/** A cópia compilada do site, de onde vem o identificador de cada ação. */
export const PASTA_DO_SITE = join(PASTA, 'site')
export const LISTA_DE_CONTAS = join(PASTA, 'contas.txt')
/** Uma linha por teste: quantas contas ele criou, e quantos links de troca pediu para elas. */
export const PEDIDOS_DE_LINK = join(PASTA, `pedidos-${process.env.SUITE_DO_PAINEL_EXECUCAO}.txt`)
/** Está no título de toda notícia e de todo evento da suíte: a última conferência procura por ela. */
export const MARCA_DAS_NOTICIAS = `suite-${process.env.SUITE_DO_PAINEL_EXECUCAO}`
const novoEmail = () =>
  `suite-do-painel.${process.env.SUITE_DO_PAINEL_EXECUCAO}.${randomBytes(6).toString('hex')}@example.com`
const novoEndereco = () => {
  const [a, b] = [randomBytes(2).toString('hex'), randomBytes(2).toString('hex')]
  return `2001:db8:${a}:${b}::1`
}
/** O endereço como a contagem o vê: os primeiros 64 bits. */
const rede = (endereco: string) => enderecoDeQuemVisita({ get: () => endereco })

/*
 * A VEZ DE CADA ENTRADA, no projeto de teste. O serviço de contas da hospedagem aceita 150 pedidos de
 * entrada a cada 5 minutos, um a cada 2 segundos, contados pelo endereço de quem pede, que é o desta
 * máquina para todos os testes. Juntos, passam uns 30: em 24/12/2026, a suíte sem esta espera recebeu
 * 42 vezes o 429, e a tela disse "indisponível". No banco local, nenhuma. Uma pasta por entrada: só
 * um processo consegue criar cada uma.
 *
 * GASTAR UM LINK DE TROCA tem outro limite, de 30 a cada 5 minutos, e por isso outra fila.
 */
export const NA_HOSPEDAGEM = exigir('SUPABASE_TESTE_URL').startsWith('https:')
const SEGUIDAS = 26
const FILAS = {
  entrar: { pasta: join(PASTA, 'entradas'), intervalo: 2_100, proxima: 0 },
  link: { pasta: join(PASTA, 'links'), intervalo: 10_100, proxima: 0 },
}

/** Antes de todo pedido que chega ao serviço de contas para entrar, renovar o token ou gastar um link. */
export async function esperarAVez(qual: keyof typeof FILAS = 'entrar') {
  if (!NA_HOSPEDAGEM) return
  const fila = FILAS[qual]
  mkdirSync(fila.pasta, { recursive: true })
  for (; ; fila.proxima += 1)
    try {
      mkdirSync(join(fila.pasta, String(fila.proxima)))
      break
    } catch (erro) {
      if ((erro as NodeJS.ErrnoException).code !== 'EEXIST') throw erro
    }
  const comeco = statSync(join(fila.pasta, '0')).birthtimeMs
  const minhaVez = comeco + Math.max(0, fila.proxima - SEGUIDAS) * fila.intervalo
  await new Promise((pronto) => setTimeout(pronto, Math.max(0, minhaVez - Date.now())))
}

/** Falha sem mostrar a mensagem do serviço de contas, que pode citar a conta. */
async function deuCerto<T extends { error: unknown }>(pedido: PromiseLike<T>, oQue: string) {
  const resposta = await pedido
  if (resposta.error) throw new Error(`a preparação do teste falhou: ${oQue}`)
  return resposta
}

export class Cenario {
  readonly endereco = novoEndereco()
  readonly #enderecos = new Set([this.endereco])
  readonly #emails = new Set<string>()
  readonly #segredos: string[] = []
  readonly #contas: Conta[] = []
  readonly #plantadas = new Set<unknown>()
  readonly #fotos = new Set<string>()
  readonly #marca = `${MARCA_DAS_NOTICIAS}-${randomBytes(4).toString('hex')}`
  #titulos = 0

  /** Uma conta nova, com o papel dado, ou sem papel. */
  async novaConta(papel?: string): Promise<Conta> {
    const email = novoEmail()
    const senha = randomBytes(18).toString('base64url')
    const { data } = await deuCerto(
      admin.createUser({
        email,
        password: senha,
        email_confirm: true,
        app_metadata: papel === undefined ? {} : { papel },
      }),
      'criar a conta'
    )
    if (!data.user) throw new Error('a preparação do teste falhou: conta sem identificador')
    appendFileSync(LISTA_DE_CONTAS, `${data.user.id}\n`)
    const conta = { id: data.user.id, email, senha }
    this.#contas.push(conta)
    this.usarEmail(email)
    this.#segredos.push(senha)
    return conta
  }

  /** Um e-mail que não tem conta, do mesmo tamanho dos que têm. */
  emailSemConta(): string {
    return this.usarEmail(novoEmail())
  }

  usarEmail(email: string): string {
    this.#emails.add(email.toLowerCase())
    return email
  }

  /** Outro visitante. */
  novoEndereco(): string {
    const outro = novoEndereco()
    this.#enderecos.add(outro)
    return outro
  }

  banir(conta: Conta) {
    return deuCerto(admin.updateUserById(conta.id, { ban_duration: '24h' }), 'banir a conta')
  }
  /** A exclusão que o painel do Supabase faz por padrão: a conta fica, sem os dados. */
  apagar(conta: Conta) {
    return deuCerto(admin.deleteUser(conta.id, true), 'apagar a conta')
  }
  mudarPapel(conta: Conta, papel: string | null) {
    return deuCerto(admin.updateUserById(conta.id, { app_metadata: { papel } }), 'mudar o papel')
  }

  /** Um título que só este teste usa. O que tiver a marca dele sai do banco no fim. */
  tituloNovo(texto = 'Notícia'): string {
    this.#titulos += 1
    return `[EXEMPLO] ${texto} ${this.#marca}-${String(this.#titulos).padStart(3, '0')}`
  }

  /** Uma notícia posta direto no banco, da autoria da conta. Sem mais nada, é um rascunho. */
  async novaNoticia(conta: Conta, campos: Partial<NoticiaNoBanco> = {}): Promise<NoticiaNoBanco> {
    const { data } = await deuCerto(
      servico
        .from('noticias')
        .insert({
          titulo: this.tituloNovo(),
          categoria: 'liga',
          resumo: 'O resumo de antes.',
          data_noticia: '2026-12-01',
          autor_id: conta.id,
          ...campos,
        })
        .select()
        .single(),
      'pôr a notícia'
    )
    return data as NoticiaNoBanco
  }

  /** Põe uma foto direto no armazenamento, sem notícia que a use. Devolve o nome do arquivo. */
  async novaFoto(webp: Buffer): Promise<string> {
    const nome = randomUUID()
    this.usarFotos([nome])
    await deuCerto(
      servico.storage.from(BALDE).upload(nome, webp, { contentType: 'image/webp' }),
      'pôr a foto'
    )
    return nome
  }

  /** Fotos que o teste sabe que ficam sem dono: saem no fim. As das notícias dele saem sozinhas. */
  usarFotos(nomes: readonly string[]) {
    for (const nome of nomes) this.#fotos.add(nome)
  }

  /** Muda a notícia por fora da tela, como outra pessoa faria: a versão dela passa a ser outra. */
  async mudarNoticia({ id }: NoticiaNoBanco, campos: Partial<NoticiaNoBanco>) {
    await deuCerto(servico.from('noticias').update(campos).eq('id', id), 'mudar a notícia')
  }

  /** Um evento posto direto no banco, da autoria da conta: um rascunho, às 19h00 de Brasília, sem fim. */
  async novoEvento(conta: Conta, campos: Partial<EventoNoBanco> = {}): Promise<EventoNoBanco> {
    const { data } = await deuCerto(
      servico
        .from('eventos')
        .insert({
          titulo: this.tituloNovo('Evento'),
          data_evento: '2031-08-22T22:00:00Z',
          local: 'O lugar de antes',
          autor_id: conta.id,
          ...campos,
        })
        .select()
        .single(),
      'pôr o evento'
    )
    return data as EventoNoBanco
  }

  /** Muda o evento por fora da tela, como outra pessoa faria. */
  async mudarEvento({ id }: EventoNoBanco, campos: Partial<EventoNoBanco>) {
    await deuCerto(servico.from('eventos').update(campos).eq('id', id), 'mudar o evento')
  }

  /** Os eventos deste teste no banco, do mais antigo ao mais novo. */
  async eventos(): Promise<EventoNoBanco[]> {
    const { data } = await deuCerto(
      servico.from('eventos').select().or(this.#asDesteTeste()).order('criado_em'),
      'ler os eventos'
    )
    return (data ?? []) as EventoNoBanco[]
  }

  /** As notícias deste teste no banco: as das contas dele e as que têm a marca, da mais antiga à nova. */
  async noticias(): Promise<NoticiaNoBanco[]> {
    const { data } = await deuCerto(
      servico.from('noticias').select().or(this.#asDesteTeste()).order('criado_em'),
      'ler as notícias'
    )
    const noticias = (data ?? []) as NoticiaNoBanco[]
    this.usarFotos(noticias.flatMap(({ foto_arquivo }) => foto_arquivo ?? []))
    return noticias
  }

  #asDesteTeste(): string {
    const contas = this.#contas.map(({ id }) => id).join(',')
    return `titulo.like.*${this.#marca}*${contas && `,autor_id.in.(${contas})`}`
  }

  /** Quando a conta entrou pela última vez, para o serviço de contas. `null` se nunca. */
  async ultimaEntrada(conta: Conta): Promise<string | null> {
    const { data } = await deuCerto(admin.getUserById(conta.id), 'ler a conta')
    return data.user?.last_sign_in_at ?? null
  }

  /** Um texto que o registro dos servidores não pode trazer. */
  vigiar(segredo: string): string {
    this.#segredos.push(segredo)
    return segredo
  }

  /** Uma senha nova sorteada, com tantos caracteres. */
  senhaNova(caracteres = 24): string {
    return this.vigiar(randomBytes(caracteres).toString('base64url').slice(0, caracteres))
  }

  /** O código que iria no e-mail, gerado pela administração, sem mandar nada. */
  async novoCodigo({ email }: Conta): Promise<string> {
    const { data } = await deuCerto(
      admin.generateLink({ type: 'recovery', email }),
      'gerar o link de troca'
    )
    const codigo = data.properties?.hashed_token
    if (!codigo) throw new Error('a preparação do teste falhou: link sem código')
    return this.vigiar(codigo)
  }

  /** Um código com a forma certa, que ninguém emitiu. */
  codigoInventado(): string {
    return this.vigiar(randomBytes(28).toString('hex'))
  }

  /** Quem troca a senha conta só pelo endereço. */
  resumoDaTroca(endereco = this.endereco): string {
    return resumirOrigem(`trocar:endereco:${rede(endereco)}`)
  }

  resumos(email: string, endereco = this.endereco, tipo: 'entrar' | 'recuperar' = 'entrar') {
    const doEmail = resumirOrigem(`${tipo}:email:${email.toLowerCase()}`)
    const doEndereco = resumirOrigem(`${tipo}:endereco:${rede(endereco)}`)
    const par = createHash('sha256').update(`${doEmail}.${doEndereco}`).digest('hex')
    return { doEmail, doEndereco, par }
  }

  /** Quantas tentativas a contagem guardou para um resumo. */
  async tentativas(resumo: string): Promise<number> {
    const { count } = await deuCerto(
      servico
        .from('controle_de_origem')
        .select('id', { count: 'exact', head: true })
        .eq('resumo_do_endereco', resumo),
      'ler a contagem'
    )
    return count ?? -1
  }

  /** Põe tentativas de um resumo na contagem, como se já tivessem acontecido. */
  async plantarTentativas(resumo: string, quantas: number, minutosAtras = 1) {
    const momento = new Date(Date.now() - minutosAtras * 60_000).toISOString()
    const linhas = Array.from({ length: quantas }, () => ({ resumo_do_endereco: resumo, momento }))
    const { data } = await deuCerto(
      servico.from('controle_de_origem').insert(linhas).select('id'),
      'plantar tentativas'
    )
    for (const { id } of data ?? []) this.#plantadas.add(id)
  }

  /** Faz as tentativas de um resumo terem acontecido antes. */
  async envelhecerTentativas(resumo: string, minutosAtras: number) {
    const momento = new Date(Date.now() - minutosAtras * 60_000).toISOString()
    await deuCerto(
      servico.from('controle_de_origem').update({ momento }).eq('resumo_do_endereco', resumo),
      'envelhecer tentativas'
    )
  }

  /**
   * Quantos links de troca o site mandou pedir para as contas deste teste. O site só pede o envio
   * depois de a contagem aceitar, e ela guarda uma linha do e-mail: as que o teste não plantou são os
   * pedidos. A data que o serviço de contas guarda não serve: o link gerado pela administração também
   * a escreve, e o envio que ele recusa não.
   */
  async #contarPedidosDeLink(): Promise<number> {
    if (this.#contas.length === 0) return 0
    const resumos = this.#contas.map(
      ({ email }) => this.resumos(email, this.endereco, 'recuperar').doEmail
    )
    /* De 100 em 100: os resumos vão no endereço do pedido, e um teste com quase 200 contas passava do limite dele. */
    let pedidos = 0
    for (let i = 0; i < resumos.length; i += 100) {
      const { data } = await deuCerto(
        servico
          .from('controle_de_origem')
          .select('id')
          .in('resumo_do_endereco', resumos.slice(i, i + 100)),
        'ler os pedidos de link'
      )
      if (!data) throw new Error('a conferência dos pedidos de link não leu a contagem')
      pedidos += data.filter(({ id }) => !this.#plantadas.has(id)).length
    }
    appendFileSync(PEDIDOS_DE_LINK, `${this.#contas.length} ${pedidos}\n`)
    return pedidos
  }

  async encerrar() {
    let pedidos: number
    try {
      pedidos = await this.#contarPedidosDeLink()
    } finally {
      await this.#limpar()
    }
    this.#conferirRegistro()
    if (NA_HOSPEDAGEM && pedidos > 0)
      throw new Error(
        `este teste pediu ${pedidos} link(s) de troca para e-mail com conta: no projeto de teste, ` +
          'nenhum e-mail pode ser pedido para fora'
      )
  }

  async #limpar() {
    /* As fotos que as notícias têm agora entram na lista do que apagar, e só saem depois delas. */
    await this.noticias()
    /* Antes das contas: sem a conta, a notícia ficaria sem autoria, e não se acharia mais. */
    await deuCerto(
      servico.from('noticias').delete().or(this.#asDesteTeste()),
      'apagar as notícias do teste'
    )
    await deuCerto(
      servico.from('eventos').delete().or(this.#asDesteTeste()),
      'apagar os eventos do teste'
    )
    if (this.#fotos.size > 0)
      await deuCerto(
        servico.storage.from(BALDE).remove([...this.#fotos]),
        'apagar as fotos do teste'
      )
    for (const { id } of this.#contas)
      await deuCerto(admin.deleteUser(id), 'apagar a conta do teste')
    const resumos = new Set([...this.#enderecos].map((endereco) => this.resumoDaTroca(endereco)))
    for (const email of this.#emails)
      for (const endereco of this.#enderecos)
        for (const tipo of ['entrar', 'recuperar'] as const)
          for (const resumo of Object.values(this.resumos(email, endereco, tipo)))
            resumos.add(resumo)
    /* Em lotes: a lista vai no endereço do pedido, que tem tamanho máximo. */
    const lista = [...resumos]
    for (let i = 0; i < lista.length; i += 100)
      await deuCerto(
        servico
          .from('controle_de_origem')
          .delete()
          .in('resumo_do_endereco', lista.slice(i, i + 100)),
        'apagar as tentativas do teste'
      )
  }

  #conferirRegistro() {
    const proibidos = [
      ...[...this.#emails].map((valor) => ['um e-mail', valor] as const),
      ...this.#segredos.map((valor) => ['uma senha ou um código', valor] as const),
      ...[...this.#enderecos].map((valor) => ['um endereço', valor.replace('::1', '')] as const),
      ['o texto de uma notícia ou de um evento', this.#marca] as const,
    ]
    for (const { nome } of SERVIDORES) {
      const escrito = readFileSync(registroDe(nome), 'utf8').toLowerCase()
      for (const [oQue, valor] of proibidos)
        if (escrito.includes(valor.toLowerCase()))
          throw new Error(`o servidor ${nome} escreveu ${oQue} deste teste no registro`)
    }
  }
}

/*
 * OS EVENTOS QUE O SITE LÊ DURANTE A SUÍTE INTEIRA (change painel-de-eventos, 4.1). O site guarda a lista dos eventos por
 * cinco minutos, para todos os servidores, e só a larga quando uma ação do painel muda um evento que já existia (change
 * publicar-eventos, D5): um teste que pusesse os dele direto no banco poderia ler a lista guardada por outro, e o "não
 * aparece" ficaria verde sem provar nada. Por isso eles entram antes do primeiro teste de cada processo, e OS QUE NÃO
 * PODEM APARECER ENTRAM PRIMEIRO: a lista que tem o publicado foi lida com os outros dois já no banco. Só no banco local:
 * o projeto de teste também serve às prévias.
 *
 * O PUBLICADO É DE AMANHÃ, e por isso a inicial mostra os próximos, e nunca os últimos. Quem prova os últimos muda a
 * data dele, e a devolve (evento-fixo.ts). Evento que outro teste publica fica com a data DEPOIS da dele, para não o
 * empurrar para fora dos três da inicial.
 *
 * O `id` É FIXO, e quem chega depois não escreve de novo (`ignoreDuplicates`): são vários processos na mesma execução, com o
 * mesmo título. Linha de uma execução interrompida não chega aqui: antes de subir o banco, `conferir`, em
 * scripts/banco-local/funcoes.mjs, roda `stop --no-backup`, que apaga o que sobrou, e sem isso a suíte não começa.
 */
const amanha = () => new Date(Date.now() + 24 * 60 * 60_000).toISOString().slice(0, 10)
const doSite = (fim: string, nome: string, marcas: { publicado: boolean; arquivado: boolean }) => ({
  id: `5e0e0000-0000-4000-8000-00000000000${fim}`,
  titulo: `[EXEMPLO] ${nome} ${MARCA_DAS_NOTICIAS}`,
  data_evento: `${amanha()}T22:00:00Z`,
  ...marcas,
})
export const NO_SITE_DOS_EVENTOS = {
  rascunho: doSite('1', 'Rascunho de evento', { publicado: false, arquivado: false }),
  arquivado: doSite('2', 'Evento arquivado', { publicado: true, arquivado: true }),
  publicado: doSite('3', 'Evento publicado', { publicado: true, arquivado: false }),
}
let eventosDoSite: Promise<void> | undefined
async function porOsEventosDoSite() {
  if (NA_HOSPEDAGEM) return
  const { rascunho, arquivado, publicado } = NO_SITE_DOS_EVENTOS
  for (const linhas of [[rascunho, arquivado], [publicado]])
    await deuCerto(
      servico.from('eventos').upsert(linhas, { ignoreDuplicates: true }),
      'pôr os eventos do site'
    )
}

export type DoTeste = {
  cenario: Cenario
  /**
   * Quem pede sem navegador, com o cabeçalho do endereço. Não use o `request` do Playwright: ele não
   * acha `painel.localhost` em toda máquina.
   */
  pedinte: Pedinte
  /** O mesmo, com os cookies do navegador do teste. */
  pedinteDaPagina: Pedinte
  /** Outro navegador, de outro visitante ou do mesmo, já com o cabeçalho do endereço. */
  abrirOutro: (opcoes?: BrowserContextOptions & { endereco?: string }) => Promise<Page>
}

export const test = base.extend<DoTeste>({
  cenario: async ({}, usar) => {
    await (eventosDoSite ??= porOsEventosDoSite())
    const cenario = new Cenario()
    try {
      await usar(cenario)
    } finally {
      await cenario.encerrar()
    }
  },
  extraHTTPHeaders: async ({ cenario }, usar) => {
    await usar({ [CABECALHO_DO_ENDERECO]: cenario.endereco })
  },
  pedinte: async ({ extraHTTPHeaders }, usar) => {
    await usar(abrirPedinte({ origem: NO_AR.origem, sempre: extraHTTPHeaders ?? {} }))
  },
  pedinteDaPagina: async ({ context, pedinte }, usar) => {
    await usar(comOsCookiesDe(context, pedinte))
  },
  abrirOutro: async ({ browser, cenario, contextOptions }, usar) => {
    const abertos: BrowserContext[] = []
    await usar(async ({ endereco = cenario.endereco, ...opcoes } = {}) => {
      const contexto = await browser.newContext({
        ...contextOptions,
        baseURL: NO_AR.origem,
        extraHTTPHeaders: { [CABECALHO_DO_ENDERECO]: endereco },
        ...opcoes,
      })
      abertos.push(contexto)
      return contexto.newPage()
    })
    for (const contexto of abertos) await contexto.close()
  },
})

export { expect }

export const campoDoEmail = (page: Page) => page.getByLabel(TEXTOS_DA_ENTRADA.email)
/* Pelo nome do campo, o mesmo na entrada e na troca: "Mostrar senha" é outro controle com a palavra. */
export const campoDaSenha = (page: Page) => page.locator('input[name="senha"]')
export const botaoDeEntrar = (page: Page) => page.locator('form button[type="submit"]')
export const avisoGeral = (page: Page) => page.locator('form > [role="alert"]')

/** Preenche sem deixar o texto digitado na mensagem de uma falha. */
export async function digitar(campo: Locator, texto: string) {
  try {
    await campo.fill(texto, { timeout: 10_000 })
  } catch {
    throw new Error('o campo da tela não aceitou o texto (não mostrado)')
  }
}

export async function abrirEntrada(page: Page, origem = '') {
  await page.goto(origem + telasEm(origem).entrada)
  await expect(botaoDeEntrar(page)).toBeVisible()
}

/** Digita e envia, sem esperar o resultado. `consulta: false` se o envio para antes do serviço. */
export async function enviar(
  page: Page,
  email: string,
  senha: string,
  { consulta = true }: { consulta?: boolean } = {}
) {
  await digitar(campoDoEmail(page), email)
  await digitar(campoDaSenha(page), senha)
  if (consulta) await esperarAVez()
  await botaoDeEntrar(page).click()
}

/** Entra pela tela e espera o painel. */
export async function entrar(page: Page, conta: Conta, origem = '') {
  await abrirEntrada(page, origem)
  await enviar(page, conta.email, conta.senha)
  await expect(page, 'a conta certa não chegou ao painel').toHaveURL(
    origem + telasEm(origem).inicio
  )
  await expect(page.getByText(TEXTOS_DA_ENTRADA.entrouComo)).toBeVisible()
}

/**
 * Espera o JavaScript assumir um elemento que o servidor desenhou. ANTES DISSO, a tela já aparece, e o
 * toque nela faz o que faria sem JavaScript: o navegador envia o formulário sozinho. É o que se quer de
 * quem visita, e não o que um teste do comportamento com JavaScript mede. Quem diz que assumiu é a marca
 * que o React põe no elemento.
 */
export async function esperarOJavaScript(alvo: Locator) {
  await expect(async () => {
    const assumiu = await alvo.evaluate((elemento) =>
      Object.keys(elemento).some((nome) => nome.startsWith('__reactProps$'))
    )
    expect(assumiu, 'o JavaScript não assumiu a tela').toBe(true)
  }).toPass({ timeout: 10_000 })
}

/** Até 1024 px, "Sair" e os destinos estão no menu, que se abre por um botão. Acima, não há o que abrir. */
export async function abrirMenu(page: Page) {
  const botao = page.getByRole('button', { name: TEXTOS_DA_MOLDURA.abrirMenu })
  if (!(await botao.isVisible())) return
  await botao.click()
  await expect(page.getByRole('button', { name: TEXTOS_DA_MOLDURA.fecharMenu })).toBeVisible()
}

/** Espera uma recusa na tela, com a frase, e nenhum cookie de sessão. */
export async function esperarRecusa(page: Page, frase: string) {
  await expect(avisoGeral(page)).toContainText(frase)
  await expect(page).toHaveURL(ENTRADA)
  expect(await cookiesDaSessao(page), 'cookies de sessão depois de uma recusa').toEqual([])
}

/** Os nomes dos cookies da sessão neste navegador que valem num endereço. */
export async function cookiesDaSessao(page: Page, origem = NO_AR.origem): Promise<string[]> {
  const todos = await page.context().cookies(`${origem}${PAINEL}`)
  return todos.map(({ name }) => name).filter((nome) => nome.startsWith(NOME_DO_COOKIE))
}

/** Os cookies da sessão neste navegador, inteiros. */
export const lerCookies = async (page: Page, origem = NO_AR.origem) =>
  (await page.context().cookies(origem + PAINEL)).filter(({ name }) =>
    name.startsWith(NOME_DO_COOKIE)
  )

/** Muda a sessão guardada no cookie, sem mudar o token de acesso. */
export async function mudarSessao(
  page: Page,
  mudanca: Record<string, unknown>,
  origem = NO_AR.origem
) {
  const [cookie, ...outros] = await lerCookies(page, origem)
  if (!cookie || outros.length > 0)
    throw new Error(`cookies da sessão: ${outros.length + 1}, e não 1`)
  const sessao = JSON.parse(
    Buffer.from(cookie.value.slice('base64-'.length), 'base64url').toString()
  )
  const value = `base64-${Buffer.from(JSON.stringify({ ...sessao, ...mudanca })).toString('base64url')}`
  await page.context().addCookies([{ ...cookie, value }])
  return value
}

/** Abre o painel e espera ser levado à tela de entrada, sem nada da página do painel e já sem o cookie. */
export async function esperarSemAcesso(page: Page, conta?: Conta) {
  await page.goto(PAINEL)
  await expect(page, 'o painel abriu para quem não devia').toHaveURL(ENTRADA)
  await expect(botaoDeEntrar(page)).toBeVisible()
  const html = await page.content()
  expect(html.includes(TEXTOS_DA_ENTRADA.entrouComo), 'a página do painel na resposta').toBe(false)
  if (conta) expect(html.includes(conta.email), 'o e-mail da conta na resposta').toBe(false)
  const { origin } = new URL(page.url())
  expect(await cookiesDaSessao(page, origin), 'cookies da sessão no fim do caminho').toEqual([])
}
