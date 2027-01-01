/*
 * CHAMAR UMA AÇÃO DO PAINEL SEM PASSAR PELA TELA (change entrar-no-painel, 4.1 e 4.2).
 *
 * Uma ação de servidor atende por POST em qualquer endereço do site: quem tem o identificador dela a
 * chama direto. Usam este arquivo o e2e, com o painel desligado, e a suíte do painel, com ele no ar,
 * que prova que o pedido montado aqui funciona de fato.
 *
 * O IDENTIFICADOR VEM DO BUILD, na lista que o próprio Next escreve: ação nova entra sozinha.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO } from '../src/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  AVISOS_DO_FORMULARIO,
  ERROS_DA_FOTO,
  ERROS_DOS_CAMPOS,
  TEXTOS_DA_FOTO,
} from '../src/features/noticias/conteudo'
import {
  AVISOS_DA_LISTA as AVISOS_DA_LISTA_DOS_EVENTOS,
  AVISOS_DO_FORMULARIO as AVISOS_DO_FORMULARIO_DO_EVENTO,
  ERROS_DOS_CAMPOS as ERROS_DO_EVENTO,
} from '../src/features/eventos/conteudo'
import {
  AVISOS_DO_EDITAL,
  ERRO_DO_NUMERO,
  ERROS_DO_ARQUIVO,
  TEXTOS_DO_ENVIO,
} from '../src/features/edital/conteudo'
import {
  AVISOS_AO_SALVAR,
  AVISOS_DAS_INSCRICOES,
  ERROS_DOS_CAMPOS as ERROS_DAS_INSCRICOES,
} from '../src/features/processo-seletivo/conteudo-do-painel'
import { AVISO_SEM_CONTA } from '../src/lib/utils/aviso-sem-conta'
import { arquivoDe, pdf } from './banco/pdfs-gerados'
import type { OpcoesDoEnvio, Resposta } from './pedido-fora-do-navegador'

export type Acao = { readonly id: string; readonly nome: string; readonly arquivo: string }

/** Todas as ações de servidor do site compilado em `raiz`. */
export function acoesDoBuild(raiz: string): Acao[] {
  const lista = JSON.parse(
    readFileSync(join(raiz, '.next', 'server', 'server-reference-manifest.json'), 'utf8')
  ) as { node: Record<string, { exportedName?: string; filename?: string }> }
  return Object.entries(lista.node).map(([id, { exportedName, filename }]) => ({
    id,
    nome: exportedName ?? 'sem nome',
    arquivo: filename ?? 'sem arquivo',
  }))
}

/**
 * Todas as páginas e portas do site compilado em `raiz`, com o endereço de dentro (`/painel/noticias/[id]`).
 * Porta é a rota que responde sem tela, como a da foto.
 */
export function paginasEPortasDoBuild(raiz: string): { endereco: string; ehPorta: boolean }[] {
  const rotas = JSON.parse(
    readFileSync(join(raiz, '.next', 'app-path-routes-manifest.json'), 'utf8')
  ) as Record<string, string>
  return Object.entries(rotas).map(([arquivo, endereco]) => ({
    endereco,
    ehPorta: arquivo.endsWith('/route'),
  }))
}

/** A ação de um nome, ou falha. */
export function acaoDoBuild(raiz: string, nome: string): Acao {
  const achadas = acoesDoBuild(raiz).filter((acao) => acao.nome === nome)
  if (achadas.length !== 1 || !achadas[0])
    throw new Error(`o build tem ${achadas.length} ações com o nome "${nome}", e não 1`)
  return achadas[0]
}

/**
 * Três endereços que o `matcher` do src/proxy.ts isenta, por terminarem numa extensão de imagem: ali
 * não há interruptor. Os dois últimos são a edição como se pede no endereço do painel. Hoje a ação nem começa
 * neles: quem responde é a página não encontrada, que não usa ação nenhuma, e o Next diz "ação não
 * encontrada" (409 ou 404) antes da guarda (28/12/2026, no Next 16.5.3). Se um dia ela usar uma, ou o Next
 * mudar, o que sobra é a guarda.
 *
 * ABAIXO DE `/painel` NÃO HÁ ISENÇÃO (painel-de-noticias, Q12 (a), 29/12/2026): `/painel/noticias/x.png`
 * está com os outros endereços do painel, em `DO_PAINEL_COMO_IMAGEM` (tests/dois-enderecos.ts).
 */
export const ENDERECOS_SEM_INTERRUPTOR = ['/x.png', '/noticias/x.png', '/eventos/x.png'] as const

/**
 * O que faz as seis ações das notícias agirem (change painel-de-noticias, 4.1): os seis campos, certos, e
 * os dois escondidos, com a forma do que o banco escreve. Sem eles, elas parariam nos campos, e "não
 * aconteceu nada" não provaria nada. As quatro que mudam a situação (change publicar-noticias, D2) só leem
 * os dois escondidos.
 */
export const ID_INVENTADO = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
export const CAMPOS_DAS_NOTICIAS = {
  titulo: '[EXEMPLO] Notícia mandada direto',
  categoria: 'liga',
  resumo: '[EXEMPLO] Um resumo.',
  data_noticia: '2026-12-29',
  fonte: '',
  link_externo: '',
  id: ID_INVENTADO,
  versao: '2026-12-29T12:00:00.123456+00:00',
}

/**
 * O mesmo, para as seis dos eventos (changes painel-de-eventos, D3, e publicar-eventos, D3): os nove campos e os dois
 * escondidos. AS DUAS DO FORMULÁRIO RECUSAM UM CAMPO QUE NÃO SEJA DA TELA DELAS: com o e-mail, a senha ou o resumo junto,
 * parariam aí. As quatro da situação só leem os dois escondidos.
 */
export const DO_FORMULARIO_DOS_EVENTOS: readonly string[] = ['criarEvento', 'salvarEvento']
export const DA_SITUACAO_DOS_EVENTOS: readonly string[] = [
  'publicarEvento',
  'tirarEventoDoAr',
  'arquivarEvento',
  'restaurarEvento',
]
export const DOS_EVENTOS: readonly string[] = [
  ...DO_FORMULARIO_DOS_EVENTOS,
  ...DA_SITUACAO_DOS_EVENTOS,
]
export const CAMPOS_DOS_EVENTOS = {
  titulo: '[EXEMPLO] Evento mandado direto',
  data: '2031-08-22',
  tipo: 'Roda de conversa',
  descricao: '[EXEMPLO] Uma descrição.',
  local: 'Sala de aula',
  inicio: '19:00',
  fim: '21:00',
  observacao: 'Aberto ao público',
  inscricao_url: '',
  id: ID_INVENTADO,
  versao: '2026-12-29T12:00:00.123456+00:00',
}

/**
 * As quatro do edital (change edital-como-arquivo, D8). As três dos passos só leem a versão, e a de enviar, também o número
 * e o PDF. A versão daqui não é a de nenhuma linha: com sessão, elas perguntam ao banco, e param em "mudou antes".
 */
export const PASSOS_COM_ACAO: readonly string[] = [
  'publicarEdital',
  'tirarEditalDoAr',
  'descartarEdital',
]
export const DO_EDITAL: readonly string[] = ['enviarEdital', ...PASSOS_COM_ACAO]
export const CAMPOS_DO_EDITAL = {
  numero: '02/2026',
  arquivo: arquivoDe(pdf()),
  versao: '2026-12-29T12:00:00.123456+00:00',
}

/**
 * As três das inscrições (change estado-das-inscricoes, D4). As duas dos passos só leem a versão, e a de salvar, também os
 * sete campos, certos. A versão, como a do edital, não é a de nenhuma linha.
 */
export const PASSOS_DAS_INSCRICOES_COM_ACAO: readonly string[] = [
  'publicarInscricoes',
  'tirarInscricoesDoAr',
]
export const DAS_INSCRICOES: readonly string[] = [
  'salvarInscricoes',
  ...PASSOS_DAS_INSCRICOES_COM_ACAO,
]
export const CAMPOS_DAS_INSCRICOES = {
  inicio: '2031-08-14',
  fim: '2031-08-21',
  fim_hora: '23:59',
  entrevistas_inicio: '2031-08-24',
  entrevistas_fim: '2031-08-28',
  resultado: '2031-08-31',
  formulario: 'https://forms.gle/Exemplo',
  versao: '2026-12-29T12:00:00.123456+00:00',
}

/**
 * O que faz UMA ação agir, para quem chama todas com o mesmo pedido: às dos eventos, às do edital e às das inscrições, só o que é delas, com o
 * título do pedido nas primeiras; às outras, o pedido inteiro.
 */
export function camposDaAcao(
  nome: string,
  doPedido: Record<string, string>,
  doEvento: { id: string; versao: string } = CAMPOS_DOS_EVENTOS
): Record<string, string | Blob> {
  if (DO_EDITAL.includes(nome)) return CAMPOS_DO_EDITAL
  if (DAS_INSCRICOES.includes(nome)) return CAMPOS_DAS_INSCRICOES
  if (!DOS_EVENTOS.includes(nome)) return { ...CAMPOS_DAS_NOTICIAS, ...doPedido }
  const { id, versao } = doEvento
  return { ...CAMPOS_DOS_EVENTOS, id, versao, titulo: doPedido.titulo ?? CAMPOS_DOS_EVENTOS.titulo }
}

/** Uma sessão com a forma certa e um token que ninguém emitiu: com ela, a guarda pergunta por quem pede. */
export const SESSAO_INVENTADA = `base64-${Buffer.from(
  JSON.stringify({
    access_token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.eA',
    refresh_token: 'inventado',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: 'x', email: 'inventada@example.com', app_metadata: { papel: 'administrador' } },
  })
).toString('base64url')}`

/** As frases que as ações do painel escrevem na tela: numa resposta, dizem que uma delas agiu. */
export const FRASES_DAS_ACOES: readonly string[] = [
  ...Object.values(MENSAGENS_DA_ENTRADA),
  ...Object.values(MENSAGENS_DA_RECUPERACAO),
  ...Object.values(AVISOS_DO_FORMULARIO),
  AVISO_SEM_CONTA,
  ...Object.values(AVISOS_DA_LISTA),
  ERROS_DOS_CAMPOS.obrigatorio,
  ERROS_DOS_CAMPOS.categoria,
  ERROS_DOS_CAMPOS.data,
  ERROS_DOS_CAMPOS.endereco,
  ...Object.values(ERROS_DA_FOTO),
  TEXTOS_DA_FOTO.naoGuardada,
  /* As dos eventos que não são iguais às das notícias (change painel-de-eventos, D9). */
  ...Object.values(AVISOS_DO_FORMULARIO_DO_EVENTO),
  ERROS_DO_EVENTO.hora,
  ERROS_DO_EVENTO.fimAntes,
  ERROS_DO_EVENTO.fimSemInicio,
  /* E as das quatro que mudam a situação deles (change publicar-eventos, D9). */
  ...Object.values(AVISOS_DA_LISTA_DOS_EVENTOS),
  /* As do edital (change edital-como-arquivo, D9). */
  ...Object.values(AVISOS_DO_EDITAL),
  ERRO_DO_NUMERO,
  ...Object.values(ERROS_DO_ARQUIVO),
  ...Object.values(TEXTOS_DO_ENVIO.avisos),
  /* As das inscrições (change estado-das-inscricoes, D9). */
  ...Object.values(AVISOS_DAS_INSCRICOES),
  ...Object.values(AVISOS_AO_SALVAR),
  ERROS_DAS_INSCRICOES.hora,
  ERROS_DAS_INSCRICOES.link,
  ERROS_DAS_INSCRICOES.linkDeEditar,
]

/** As duas formas em que o navegador chama uma ação: com JavaScript e pelo formulário puro. */
export const FORMAS_DE_CHAMAR = ['com JavaScript', 'pelo formulário'] as const
export type FormaDeChamar = (typeof FORMAS_DE_CHAMAR)[number]

const ESTADO_VAZIO = { email: '', erros: { email: null, senha: null }, aviso: null }

/** As que mudam a situação: quatro de uma notícia (change publicar-noticias, D2) e quatro de um evento. */
export const DA_SITUACAO: readonly string[] = [
  'publicarNoticia',
  'tirarNoticiaDoAr',
  'arquivarNoticia',
  'restaurarNoticia',
  ...DA_SITUACAO_DOS_EVENTOS,
]
/**
 * As que recebem SÓ o formulário. As outras recebem antes o estado da tela, e com ele no lugar do
 * formulário estas parariam num erro: "não aconteceu nada" não provaria nada.
 */
const SO_O_FORMULARIO = [...DA_SITUACAO, ...PASSOS_COM_ACAO, ...PASSOS_DAS_INSCRICOES_COM_ACAO]

/**
 * Chama a ação em `endereco`, com os campos dados, sem seguir redirecionamento. `headers` vence: quem
 * troca o `Host` troca também o `Origin`, senão é a conferência de origem do Next que recusa. Com o
 * valor `undefined`, o cabeçalho não vai.
 */
export function chamarAcao<R extends Resposta>(
  request: { post: (url: string, opcoes: OpcoesDoEnvio) => Promise<R> },
  endereco: string,
  { id, nome: nomeDaAcao }: Pick<Acao, 'id' | 'nome'>,
  forma: FormaDeChamar,
  campos: Record<string, string | Blob>,
  headers: Record<string, string | undefined> = {}
): Promise<R> {
  const origem = new URL(endereco).origin
  /* Um FormData, e não um objeto: a ordem das partes conta, e o "0" tem de ser a última. */
  const partes = new FormData()
  const soOFormulario = SO_O_FORMULARIO.includes(nomeDaAcao)
  if (forma === 'com JavaScript') {
    for (const [nome, valor] of Object.entries(campos)) partes.append(`_1_${nome}`, valor)
    partes.append('0', JSON.stringify(soOFormulario ? ['$K1'] : [ESTADO_VAZIO, '$K1']))
  } else if (soOFormulario) {
    partes.append(`$ACTION_ID_${id}`, '')
    for (const [nome, valor] of Object.entries(campos)) partes.append(nome, valor)
  } else {
    partes.append('$ACTION_REF_1', '')
    partes.append('$ACTION_1:0', JSON.stringify({ id, bound: '$@1' }))
    partes.append('$ACTION_1:1', JSON.stringify([ESTADO_VAZIO]))
    for (const [nome, valor] of Object.entries(campos)) partes.append(nome, valor)
  }
  const daForma: Record<string, string> =
    forma === 'com JavaScript'
      ? { Accept: 'text/x-component', 'Next-Action': id }
      : { Accept: 'text/html' }
  const todos = Object.entries({ ...daForma, Origin: origem, ...headers })
  return request.post(endereco, {
    maxRedirects: 0,
    headers: Object.fromEntries(
      todos.filter((par): par is [string, string] => par[1] !== undefined)
    ),
    multipart: partes,
  })
}
