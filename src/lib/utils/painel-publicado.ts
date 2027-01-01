/*
 * O INTERRUPTOR DO PAINEL (change entrar-no-painel, D1), num arquivo só.
 *
 * A variável PAINEL_PUBLICADO segue o desenho da R2 (r2-publicada.ts): só o texto exato `true`
 * liga. `TRUE`, ` true`, `1`, `sim`, vazio ou ausente deixam o painel desligado. O SITE_PUBLICADO
 * vence: com o site não publicado, o painel ligado não abre nada.
 *
 * Quem pergunta é o src/proxy.ts, pelo endereço, e as duas guardas
 * (src/lib/supabase/guarda-do-painel.ts), porque uma ação de servidor pode ser chamada por
 * qualquer endereço do site. O passo a passo está no README.
 */
import { ehIdentificador } from './identificador'
/* Só o tipo: aquele arquivo lê o pedido no servidor, e este também vai ao navegador. */
import type { Lado } from './lado-do-pedido'
import { sitePublicado } from './site-publicado'

/*
 * O MESMO LUGAR TEM DOIS NOMES (change enderecos-do-painel, D3):
 *   - o CAMINHO DE DENTRO, fixo, é a pasta da página em src/app. Só serve ao interruptor e à sessão;
 *   - o ENDEREÇO DA TELA é o que a pessoa vê, e depende do lado: `/entrar` em painel.liacup.com.br,
 *     e `/painel/entrar` na prévia. Todo link e todo desvio usa este, por `enderecosDoPainel`.
 */
const CAMINHO_DO_PAINEL = '/painel'
const CAMINHO_DA_ENTRADA = '/painel/entrar'
const CAMINHO_DO_PEDIDO = '/painel/recuperar-senha'
const CAMINHO_DA_TROCA = '/painel/nova-senha'
const CAMINHO_DAS_FOTOS = '/painel/noticias/foto/'
const CAMINHO_DOS_EDITAIS = '/processo-seletivo/edital/'

/** O nome e o único valor do aviso que viaja no endereço (D6). Outro valor é ignorado pela tela. */
export const AVISO_DOS_OUTROS_APARELHOS = 'outros-aparelhos'

/**
 * Os avisos da lista de uma seção, pelo nome (changes painel-de-noticias, D6, e publicar-noticias, D2): os dois de depois
 * de salvar, os quatro de quando a situação mudou e os três de quando não. São os mesmos nas duas seções (change
 * publicar-eventos, D7). A frase é de cada tela, e nunca vem do endereço.
 *
 * - `sem-confirmacao`: o banco não respondeu, e a situação PODE ter mudado.
 * - `mudou-antes`: o conteúdo já não era o que a pessoa viu. Nada foi feito.
 * - `nao-feito`: nada foi feito, com certeza.
 */
export const AVISOS_DA_LISTA_DO_PAINEL = [
  'rascunho-salvo',
  'alteracoes-salvas',
  'publicada',
  'fora-do-ar',
  'arquivada',
  'restaurada',
  'sem-confirmacao',
  'mudou-antes',
  'nao-feito',
] as const

export type AvisoDaLista = (typeof AVISOS_DA_LISTA_DO_PAINEL)[number]

/**
 * As seções do painel que guardam conteúdo (change painel-de-eventos, D2). Seção nova é uma linha aqui, com a pasta
 * dela, o fim do endereço do formulário vazio e os avisos da lista.
 */
const SECOES = {
  noticias: { pasta: 'noticias', novo: 'nova', avisos: AVISOS_DA_LISTA_DO_PAINEL },
  eventos: { pasta: 'eventos', novo: 'novo', avisos: AVISOS_DA_LISTA_DO_PAINEL },
} as const

export type SecaoDoPainel = keyof typeof SECOES
export type AvisoDaSecao<Secao extends SecaoDoPainel> = (typeof SECOES)[Secao]['avisos'][number]
export type AvisoDaListaDeNoticias = AvisoDaSecao<'noticias'>

const comAviso = (endereco: string, aviso: AvisoDaSecao<SecaoDoPainel>) =>
  `${endereco}?aviso=${aviso}`

const daSecao = (prefixo: string, secao: SecaoDoPainel) => {
  const { pasta, novo } = SECOES[secao]
  const lista = `${prefixo}/${pasta}`
  return {
    /** A lista inteira, com os rascunhos, sem busca nem filtro. */
    lista,
    /** Guardou um conteúdo novo. */
    comRascunhoSalvo: comAviso(lista, 'rascunho-salvo'),
    /** Guardou a mudança de um que já existia. */
    comAlteracoesSalvas: comAviso(lista, 'alteracoes-salvas'),
    /** O formulário vazio. */
    novo: `${lista}/${novo}`,
  }
}

export type EnderecosDaSecao = Readonly<ReturnType<typeof daSecao>>

const comecandoPor = (prefixo: string) => ({
  /** O início do painel. */
  inicio: prefixo || '/',
  /** Trocou a senha, e o serviço de contas não confirmou que os outros saíram. */
  inicioComAviso: `${prefixo || '/'}?aviso=${AVISO_DOS_OUTROS_APARELHOS}`,
  /** A tela de entrada: para onde vai quem é recusado. */
  entrada: `${prefixo}/entrar`,
  /** Saiu deste aparelho, e o serviço de contas não confirmou os outros. */
  entradaComAviso: `${prefixo}/entrar?aviso=${AVISO_DOS_OUTROS_APARELHOS}`,
  /** A tela que pede o link de troca da senha. */
  pedido: `${prefixo}/recuperar-senha`,
  /** A tela da senha nova, aberta pelo link do e-mail com `?codigo=`. */
  troca: `${prefixo}/nova-senha`,
  /** A lista das notícias, com os rascunhos. Na prévia, `/noticias` continua a ser a página pública. */
  noticias: daSecao(prefixo, 'noticias').lista,
  /** Guardou uma notícia nova. */
  noticiasComRascunhoSalvo: daSecao(prefixo, 'noticias').comRascunhoSalvo,
  /** Guardou a mudança de uma notícia que já existia. */
  noticiasComAlteracoesSalvas: daSecao(prefixo, 'noticias').comAlteracoesSalvas,
  /** O formulário vazio. */
  noticiaNova: daSecao(prefixo, 'noticias').novo,
})

export type EnderecosDoPainel = Readonly<ReturnType<typeof comecandoPor>>

/** O que vem antes de todo endereço do painel: nada, ou `/painel` na prévia. */
const prefixoDo = (lado: Lado) => (lado === 'junto' ? CAMINHO_DO_PAINEL : '')

const NO_ENDERECO_DO_PAINEL: EnderecosDoPainel = comecandoPor(prefixoDo('painel'))
const NA_PREVIA: EnderecosDoPainel = comecandoPor(prefixoDo('junto'))

/**
 * Os endereços das telas para quem chegou por este lado. Os destinos são fixos: o pedido escolhe o
 * lado, e nunca escreve o endereço. Serve ao servidor e ao navegador.
 */
export function enderecosDoPainel(lado: Lado): EnderecosDoPainel {
  return lado === 'junto' ? NA_PREVIA : NO_ENDERECO_DO_PAINEL
}

/** Os endereços de uma seção, para quem serve a mais de uma. */
export function enderecosDaSecao(lado: Lado, secao: SecaoDoPainel): EnderecosDaSecao {
  return daSecao(prefixoDo(lado), secao)
}

/**
 * As telas do processo seletivo (change edital-como-arquivo, D8). O edital não é uma lista de itens, e por isso não está em
 * `SECOES`: tem uma tela e três confirmações, sem identificador.
 */
export function enderecosDoProcessoSeletivo(lado: Lado) {
  const tela = `${prefixoDo(lado)}/processo-seletivo`
  return {
    tela,
    publicar: `${tela}/publicar`,
    'tirar-do-ar': `${tela}/tirar-do-ar`,
    descartar: `${tela}/descartar`,
  } as const
}

/** As das inscrições (change estado-das-inscricoes, D7): a mesma tela do edital, e duas confirmações só delas. */
export function enderecosDasInscricoes(lado: Lado) {
  const { tela } = enderecosDoProcessoSeletivo(lado)
  return {
    tela,
    publicar: `${tela}/inscricoes/publicar`,
    'tirar-do-ar': `${tela}/inscricoes/tirar-do-ar`,
  } as const
}

/**
 * O endereço da edição de um conteúdo. O identificador é conferido, porque ele pode ter vindo do
 * endereço ou de um formulário: o que não tem a forma do que o banco cria leva à lista, e nunca entra
 * no endereço (AS-05).
 *
 * É uma função à parte, e não mais um campo de `enderecosDoPainel`, para aquele objeto continuar só
 * com textos: assim uma página pode passá-lo inteiro a um componente do navegador.
 */
export function enderecoDaEdicao(lado: Lado, secao: SecaoDoPainel, id: string): string {
  const { lista } = enderecosDaSecao(lado, secao)
  return ehIdentificador(id) ? `${lista}/${id}` : lista
}

/** O endereço da edição de uma notícia. */
export function enderecoDaNoticia(lado: Lado, id: string): string {
  return enderecoDaEdicao(lado, 'noticias', id)
}

/** A lista inteira, sem busca nem filtro, com o aviso. Quem escolhe o aviso é a ação, e não o pedido. */
export function enderecoDaListaComAviso<Secao extends SecaoDoPainel>(
  lado: Lado,
  secao: Secao,
  aviso: AvisoDaSecao<Secao>
): string {
  return comAviso(enderecosDaSecao(lado, secao).lista, aviso)
}

/** O aviso que o endereço da lista pede (`?aviso=`), se for um dos da seção; senão, nenhum. */
export function avisoDoEndereco<Secao extends SecaoDoPainel>(
  secao: Secao,
  valor: unknown
): AvisoDaSecao<Secao> | null {
  const avisos: readonly AvisoDaSecao<Secao>[] = SECOES[secao].avisos
  return avisos.find((aviso) => aviso === valor) ?? null
}

/**
 * Os passos que pedem confirmação, como aparecem no fim do endereço (change publicar-noticias, D3): cada um
 * é uma pasta em src/app/(painel)/painel/<seção>/[id]. Restaurar não pede.
 */
export const PASSOS_COM_CONFIRMACAO = ['publicar', 'tirar-do-ar', 'arquivar'] as const

export type PassoComConfirmacao = (typeof PASSOS_COM_CONFIRMACAO)[number]

/**
 * O endereço da confirmação de um passo. O identificador é conferido como o da edição, e o passo só entra
 * se for um dos três: qualquer outra coisa leva à lista (AS-05).
 */
export function enderecoDoPasso(
  lado: Lado,
  secao: SecaoDoPainel,
  id: string,
  passo: PassoComConfirmacao
): string {
  if (!ehIdentificador(id) || !PASSOS_COM_CONFIRMACAO.includes(passo))
    return enderecosDaSecao(lado, secao).lista
  return `${enderecoDaEdicao(lado, secao, id)}/${passo}`
}

/** O endereço da confirmação de um passo de uma notícia. */
export function enderecoDaConfirmacao(lado: Lado, id: string, passo: PassoComConfirmacao): string {
  return enderecoDoPasso(lado, 'noticias', id, passo)
}

/**
 * O campo que leva o formulário à confirmação de publicar, em vez da lista (change publicar-noticias, D4): o `name` e o
 * `value` do botão "Revisar e publicar". O que outro valor faz é de cada seção.
 */
export const DESTINO_DO_FORMULARIO = { campo: 'destino', revisar: 'revisar-e-publicar' } as const

/** O caminho de dentro do que foi pedido em painel.liacup.com.br: `/entrar` é `/painel/entrar`. */
export function caminhoDeDentro(pedido: string): string {
  return pedido === '/' ? CAMINHO_DO_PAINEL : `${CAMINHO_DO_PAINEL}${pedido}`
}

/** Diz se o valor da variável PAINEL_PUBLICADO liga o painel. */
export function painelPublicado(valor: string | undefined): boolean {
  return valor === 'true'
}

/** Diz se o painel está no ar: o site publicado e o painel ligado, lidos a cada chamada. */
export function painelNoAr(
  valorDoSite: string | undefined = process.env.SITE_PUBLICADO,
  valorDoPainel: string | undefined = process.env.PAINEL_PUBLICADO
): boolean {
  return sitePublicado(valorDoSite) && painelPublicado(valorDoPainel)
}

/**
 * O caminho decodificado, parte por parte: um pedaço que não decodifica (`%zz`) fica como veio,
 * sem esconder os outros.
 */
function decodificar(caminho: string): string {
  return caminho.replace(/(?:%[0-9a-f]{2})+/gi, (trecho) => {
    try {
      return decodeURIComponent(trecho)
    } catch {
      return trecho
    }
  })
}

/**
 * Diz se o caminho de dentro é do painel: `/painel`, o que vem abaixo (`/painel/...`) e os arquivos
 * dele (`/painel.rsc`, `/painel.html`), também em forma codificada (`/p%61inel`).
 */
export function enderecoDoPainel(caminho: string): boolean {
  return [caminho, decodificar(caminho)].some(
    (forma) =>
      forma === CAMINHO_DO_PAINEL ||
      forma.startsWith(`${CAMINHO_DO_PAINEL}/`) ||
      forma.startsWith(`${CAMINHO_DO_PAINEL}.`)
  )
}

/** O caminho para comparar com um endereço exato: decodificado e sem a barra do fim. */
const paraComparar = (caminho: string) => decodificar(caminho).replace(/\/$/, '')

/** Diz se o caminho de dentro é o da tela de entrada. */
export function ehAEntradaDoPainel(caminho: string): boolean {
  return paraComparar(caminho) === CAMINHO_DA_ENTRADA
}

/** O mesmo, para as duas telas da recuperação: pedir o link e criar a senha nova. */
export function ehDaRecuperacao(caminho: string): boolean {
  const endereco = paraComparar(caminho)
  return endereco === CAMINHO_DO_PEDIDO || endereco === CAMINHO_DA_TROCA
}

/**
 * Diz se o caminho é o da porta PÚBLICA do edital, que só existe com o painel no ar (change edital-como-arquivo, D5). Não é
 * um endereço do painel: no dele, a porta é outra.
 */
export function ehAPortaDoEdital(caminho: string): boolean {
  return decodificar(caminho).startsWith(CAMINHO_DOS_EDITAIS)
}

/** O mesmo, para a porta da foto de uma notícia, que não é uma tela. */
export function ehAPortaDaFoto(caminho: string): boolean {
  return paraComparar(caminho).startsWith(CAMINHO_DAS_FOTOS)
}
