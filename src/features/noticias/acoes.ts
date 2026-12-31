'use server'

/*
 * CRIAR E SALVAR UMA NOTÍCIA (changes painel-de-noticias, D3 e D5, e imagem-das-noticias, D3 a D5). Qualquer
 * pessoa pode chamar estas ações, por qualquer endereço do painel, sem passar pela tela. Por isso a ordem é
 * sempre a mesma:
 *
 *   1. a guarda, que interrompe quem não pode, e fica fora de `try`. Com o serviço de contas sem resposta, ela
 *      devolve `null`, e a instrução seguinte devolve o formulário, sem ler, abrir nem gravar nada
 *      (painel-de-eventos, D7; tests/barreiras/acoes-e-rotas-com-guarda.test.mjs cobra as duas);
 *   2. a origem do pedido: sem ela, nada se grava, e a foto nem é aberta;
 *   3. a conferência dos campos e da foto, juntas, para a tela mostrar todos os erros de uma vez;
 *   4. só então, o armazenamento e o banco, com a sessão da pessoa.
 *
 * DO PEDIDO SÓ SAEM OS SEIS CAMPOS do formulário e os três da foto: o arquivo, a descrição e a caixa "Tirar a
 * foto". A situação, a ordem, a autoria e o identificador de uma foto não se leem, nem que venham. O
 * identificador e a versão da notícia servem só para achar a linha, e nunca são gravados.
 *
 * O destino é fixo, escolhido pelo lado do pedido: a lista ou, com "Revisar e publicar", a confirmação de
 * publicar (change publicar-noticias, D4). Salvar nunca publica. Nada do que o banco diz vai à tela.
 */
import { redirect } from 'next/navigation'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ehIdentificador } from '@/lib/utils/identificador'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { pedidoTrazAOrigem } from '@/lib/utils/origem-do-pedido'
import { enderecoDaConfirmacao, enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { tratarFoto } from '@/lib/utils/tratar-foto'
import { ehVersao } from '@/lib/utils/versao-do-conteudo'
import { criarComFoto, fotoDaVersao, salvarComFoto } from './dados-da-foto'
import { conferirFormulario, estadoDaNoticiaNova, valoresDigitados } from './regras'
import { conferirFoto, dependeDaGuardada, estadoDoPedido, pedidoDaFoto } from './regras-da-foto'
import {
  DESTINO_DO_FORMULARIO,
  type AvisoDoFormulario,
  type ConteudoDaNoticia,
  type EstadoDaFoto,
  type EstadoDoFormulario,
  type MudancaDaFoto,
} from './tipos'

type RestoDoEstado = Partial<Pick<EstadoDoFormulario, 'erros' | 'versao'>> & {
  /** O que muda na parte da foto, se o pedido trouxe os campos dela. */
  foto?: Partial<EstadoDaFoto>
}

/** O que foi digitado, de volta à tela, com o aviso. */
function naoSalvou(
  formulario: FormData,
  aviso: AvisoDoFormulario,
  { foto = {}, ...resto }: RestoDoEstado = {}
): EstadoDoFormulario {
  const pedido = pedidoDaFoto(formulario)
  return {
    ...estadoDaNoticiaNova(''),
    valores: valoresDigitados(formulario),
    aviso,
    ...resto,
    ...(pedido ? { foto: { ...estadoDoPedido(pedido), ...foto } } : {}),
  }
}

/** A versão que veio no pedido, se tem a forma certa, para voltar ao campo escondido. */
function versaoDoPedido(formulario: FormData): { versao: string } {
  const versao = formulario.get('versao')
  return { versao: ehVersao(versao) ? versao : '' }
}

type Conferencia =
  | {
      readonly aceito: true
      readonly conteudo: ConteudoDaNoticia
      readonly foto: MudancaDaFoto
    }
  | { readonly aceito: false; readonly estado: EstadoDoFormulario }

/**
 * Confere os campos e a foto. Chame só depois da guarda e da origem: é aqui que o arquivo é aberto.
 * `lerGuardada` diz que foto a notícia já tem, `conflito` se ela mudou desde que a pessoa a abriu, ou `null` se
 * o banco não respondeu; só é chamada se preciso.
 */
async function conferir(
  formulario: FormData,
  devolver: RestoDoEstado,
  lerGuardada: () => ReturnType<typeof fotoDaVersao>
): Promise<Conferencia> {
  const campos = conferirFormulario(valoresDigitados(formulario))
  const pedido = pedidoDaFoto(formulario)
  const tratada = pedido?.arquivo ? await tratarFoto(pedido.arquivo) : null
  const guardada = pedido && dependeDaGuardada(pedido) ? await lerGuardada() : NENHUMA_GUARDADA
  /* Sem saber se há foto, não dá para conferir a descrição. Nada foi gravado, e a leitura não
     diz por que falhou: vale a frase do banco sem resposta, com a versão salva. Só acontece ao editar. */
  if (guardada === null)
    return { aceito: false, estado: naoSalvou(formulario, 'indisponivel', devolver) }
  /* A foto de agora não é a que a pessoa viu: o erro da foto diria uma causa falsa. Os erros dos outros campos
     valem de qualquer jeito, e vêm primeiro. */
  if (guardada === 'conflito') {
    const estado = campos.aceito
      ? naoSalvou(formulario, 'conflito', devolver)
      : naoSalvou(formulario, 'invalida', { ...devolver, erros: campos.erros })
    return { aceito: false, estado }
  }

  const foto = pedido ? conferirFoto(pedido, tratada, guardada.arquivo !== null) : SEM_MEXER_NA_FOTO
  if (campos.aceito && foto.aceito)
    return { aceito: true, conteudo: campos.conteudo, foto: foto.mudanca }
  /* A fila não é culpa da foto. Com outro campo errado, ele vem primeiro, e a foto se envia de novo com ele. */
  if (campos.aceito && !foto.aceito && foto.naoGuardada) {
    const estado = naoSalvou(formulario, 'recusada', { ...devolver, ...FOTO_NAO_GUARDADA })
    return { aceito: false, estado }
  }
  const erros = {
    ...(campos.aceito ? {} : { erros: campos.erros }),
    ...(foto.aceito ? {} : { foto: { erros: foto.erros } }),
  }
  return { aceito: false, estado: naoSalvou(formulario, 'invalida', { ...devolver, ...erros }) }
}

const NENHUMA_GUARDADA = { arquivo: null }
const SEM_MEXER_NA_FOTO = { aceito: true, mudanca: { fazer: 'nada' } } as const

/** O armazenamento não guardou a foto, ou ela não saiu da fila: a notícia não foi gravada. */
const FOTO_NAO_GUARDADA = { foto: { naoGuardada: true } }

/**
 * Para onde ir depois de salvar. O pedido só diz se quer revisar, por um nome fechado; o identificador é o
 * que o banco devolveu ou o que já foi conferido.
 */
async function destinoDe(
  formulario: FormData,
  id: string,
  lista: 'noticiasComRascunhoSalvo' | 'noticiasComAlteracoesSalvas'
): Promise<string> {
  const lado = await ladoDestePedido()
  const { campo, revisar } = DESTINO_DO_FORMULARIO
  return formulario.get(campo) === revisar
    ? enderecoDaConfirmacao(lado, id, 'publicar')
    : enderecosDoPainel(lado)[lista]
}

/**
 * Guarda uma notícia nova como rascunho e leva à lista ou à confirmação, ou devolve o que a tela mostra.
 * Para `useActionState`; o estado anterior vem do navegador e não é usado. Campos: os seis do formulário e os
 * três da foto (`CAMPOS_DA_FOTO`).
 */
export async function criarNoticia(
  _anterior: EstadoDoFormulario,
  formulario: FormData
): Promise<EstadoDoFormulario> {
  const conta = await exigirPapelDaDiretoria('semConta')
  if (!conta) return naoSalvou(formulario, 'sem-conta')
  if (!(await pedidoTrazAOrigem())) return naoSalvou(formulario, 'sem-origem')

  const conferencia = await conferir(formulario, {}, async () => NENHUMA_GUARDADA)
  if (!conferencia.aceito) return conferencia.estado

  const resultado = await criarComFoto(conferencia.conteudo, conferencia.foto)
  if (resultado.ok) redirect(await destinoDe(formulario, resultado.id, 'noticiasComRascunhoSalvo'))
  if (resultado.motivo === 'foto-nao-guardada')
    return naoSalvou(formulario, 'recusada', FOTO_NAO_GUARDADA)
  /* Sem resposta, o banco pode ter gravado: a frase manda olhar a lista. */
  return naoSalvou(formulario, resultado.motivo === 'indisponivel' ? 'sem-confirmacao' : 'recusada')
}

/**
 * Guarda a mudança de uma notícia e leva à lista ou à confirmação, ou devolve o que a tela mostra. Campos:
 * os seis do formulário, os três da foto (`CAMPOS_DA_FOTO`) e dois escondidos, `id` e `versao`. A versão
 * volta no estado como veio: é a que a pessoa abriu, e continua a valer no envio seguinte.
 *
 * `indisponivel` é "não houve confirmação": a mudança pode estar no banco, e então o envio seguinte, com a
 * mesma versão, dá `conflito`. Vem também se a leitura da foto guardada falha antes: aí nada foi gravado, e
 * o envio seguinte pode salvar. `recusada` é "nada foi gravado, com certeza".
 */
export async function salvarNoticia(
  _anterior: EstadoDoFormulario,
  formulario: FormData
): Promise<EstadoDoFormulario> {
  const conta = await exigirPapelDaDiretoria('semConta')
  if (!conta) return naoSalvou(formulario, 'sem-conta', versaoDoPedido(formulario))
  const id = formulario.get('id')
  const versao = formulario.get('versao')
  /* Malformados, o pedido não veio da nossa tela, e o banco nem é consultado. */
  const daTela = ehIdentificador(id) && ehVersao(versao)
  const devolver = versaoDoPedido(formulario)
  if (!(await pedidoTrazAOrigem())) return naoSalvou(formulario, 'sem-origem', devolver)
  if (!daTela) return naoSalvou(formulario, 'recusada', devolver)

  const conferencia = await conferir(formulario, devolver, () => fotoDaVersao(id, versao))
  if (!conferencia.aceito) return conferencia.estado

  const resultado = await salvarComFoto(id, versao, conferencia.conteudo, conferencia.foto)
  if (resultado.ok) redirect(await destinoDe(formulario, id, 'noticiasComAlteracoesSalvas'))
  /* `invalida` aqui é restrição do banco, sem campo a destacar: o contrato já tinha aceitado. */
  const { motivo } = resultado
  if (motivo === 'foto-nao-guardada')
    return naoSalvou(formulario, 'recusada', { ...devolver, ...FOTO_NAO_GUARDADA })
  return naoSalvou(formulario, motivo === 'invalida' ? 'recusada' : motivo, devolver)
}
