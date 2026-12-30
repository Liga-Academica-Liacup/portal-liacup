'use server'

/*
 * CRIAR E SALVAR UMA NOTÍCIA (change painel-de-noticias, D3 e D5). Qualquer pessoa pode chamar estas
 * ações, por qualquer endereço do painel, sem passar pela tela. Por isso a ordem é sempre a mesma:
 *
 *   1. a guarda, que interrompe quem não pode, e fica fora de `try`;
 *   2. a origem do pedido: sem ela, nada se grava;
 *   3. a conferência dos campos;
 *   4. só então, o banco, com a sessão da pessoa.
 *
 * DO PEDIDO SÓ SAEM OS SEIS CAMPOS do formulário. A situação, a ordem e a autoria não se leem, nem que
 * venham. O identificador e a versão servem só para achar a linha, e nunca são gravados.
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
import { guardarAlteracoes, guardarNoticiaNova } from './dados'
import { conferirFormulario, ehVersao, estadoDaNoticiaNova, valoresDigitados } from './regras'
import { DESTINO_DO_FORMULARIO, type AvisoDoFormulario, type EstadoDoFormulario } from './tipos'

/** O que foi digitado, de volta à tela, com o aviso. */
function naoSalvou(
  formulario: FormData,
  aviso: AvisoDoFormulario,
  resto: Partial<Pick<EstadoDoFormulario, 'erros' | 'versao'>> = {}
): EstadoDoFormulario {
  return { ...estadoDaNoticiaNova(''), valores: valoresDigitados(formulario), aviso, ...resto }
}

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
 * Para `useActionState`; o estado anterior vem do navegador e não é usado. Campos: os seis do formulário.
 */
export async function criarNoticia(
  _anterior: EstadoDoFormulario,
  formulario: FormData
): Promise<EstadoDoFormulario> {
  await exigirPapelDaDiretoria()
  if (!(await pedidoTrazAOrigem())) return naoSalvou(formulario, 'sem-origem')

  const conferencia = conferirFormulario(valoresDigitados(formulario))
  if (!conferencia.aceito) return naoSalvou(formulario, 'invalida', { erros: conferencia.erros })

  const resultado = await guardarNoticiaNova(conferencia.conteudo)
  if (resultado.ok) redirect(await destinoDe(formulario, resultado.id, 'noticiasComRascunhoSalvo'))
  /* Sem resposta, o banco pode ter gravado: a frase manda olhar a lista. */
  return naoSalvou(formulario, resultado.motivo === 'indisponivel' ? 'sem-confirmacao' : 'recusada')
}

/**
 * Guarda a mudança de uma notícia e leva à lista ou à confirmação, ou devolve o que a tela mostra. Campos:
 * os seis do formulário e dois escondidos, `id` e `versao`. A versão volta no estado como veio: é a que a
 * pessoa abriu, e continua a valer no envio seguinte.
 *
 * `indisponivel` é "não houve confirmação": a mudança pode estar no banco, e então o envio seguinte, com a
 * mesma versão, dá `conflito`. `recusada` é "nada foi gravado, com certeza".
 */
export async function salvarNoticia(
  _anterior: EstadoDoFormulario,
  formulario: FormData
): Promise<EstadoDoFormulario> {
  await exigirPapelDaDiretoria()
  const id = formulario.get('id')
  const versao = formulario.get('versao')
  /* Malformados, o pedido não veio da nossa tela, e o banco nem é consultado. */
  const daTela = ehIdentificador(id) && ehVersao(versao)
  const devolver = { versao: ehVersao(versao) ? versao : '' }
  if (!(await pedidoTrazAOrigem())) return naoSalvou(formulario, 'sem-origem', devolver)
  if (!daTela) return naoSalvou(formulario, 'recusada', devolver)

  const conferencia = conferirFormulario(valoresDigitados(formulario))
  if (!conferencia.aceito)
    return naoSalvou(formulario, 'invalida', { ...devolver, erros: conferencia.erros })

  const resultado = await guardarAlteracoes(id, versao, conferencia.conteudo)
  if (resultado.ok) redirect(await destinoDe(formulario, id, 'noticiasComAlteracoesSalvas'))
  /* `invalida` aqui é restrição do banco, sem campo a destacar: o contrato já tinha aceitado. */
  const { motivo } = resultado
  return naoSalvou(formulario, motivo === 'invalida' ? 'recusada' : motivo, devolver)
}
