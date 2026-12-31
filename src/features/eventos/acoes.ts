'use server'

/*
 * CRIAR E SALVAR UM EVENTO (changes painel-de-eventos, D3, D4, D6 e D7, e publicar-eventos, D3). Qualquer pessoa pode
 * chamar estas ações, por qualquer endereço do painel, sem passar pela tela. A ordem é a das notícias:
 *
 *   1. a guarda, que interrompe quem não pode, e fica fora de `try`. Com o serviço de contas sem resposta, ela devolve
 *      `null`, e a instrução seguinte devolve o formulário, sem ler nem gravar nada
 *      (tests/barreiras/acoes-e-rotas-com-guarda.test.mjs cobra as duas);
 *   2. a origem do pedido, e que ele só tenha os campos da nossa tela: senão, nada se grava;
 *   3. ao salvar, o fim que o banco tem na versão aberta: o formulário pode não saber mostrá-lo, e quem decide se ele se
 *      apaga é a pessoa. Sem essa resposta, nada se grava;
 *   4. a conferência de todos os campos juntos, para a tela mostrar todos os erros de uma vez;
 *   5. só então, a gravação, com a sessão da pessoa.
 *
 * `publicado` e `arquivado` nunca vêm do pedido: com eles, ou com qualquer campo a mais, tudo é recusado. O identificador e
 * a versão servem só para achar a linha. O destino é a lista ou, com "Revisar e publicar", a confirmação de publicar: o
 * pedido só diz se quer revisar, por um valor fechado, e outro valor recusa tudo. Salvar nunca publica, e nada do que o
 * banco diz vai à tela.
 */
import { redirect } from 'next/navigation'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ehIdentificador } from '@/lib/utils/identificador'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { pedidoTrazAOrigem } from '@/lib/utils/origem-do-pedido'
import { enderecoDoPasso, enderecosDaSecao } from '@/lib/utils/painel-publicado'
import { ehVersao } from '@/lib/utils/versao-do-conteudo'
import { guardarAlteracoes, guardarEventoNovo, lerQuandoDaVersao } from './dados-do-painel'
import { fimForaDoFormulario } from './regras'
import {
  conferirFormulario,
  estadoDevolvido,
  pedeParaApagarOFim,
  pedeParaRevisar,
  temCampoAMais,
  valoresDigitados,
} from './regras-do-formulario'
import type { AvisoDoFormulario, EstadoDoFormulario, FimForaDoFormulario } from './tipos'

type RestoDoEstado = Partial<Pick<EstadoDoFormulario, 'erros' | 'versao'>> & {
  /** O que o banco disse do fim gravado. Ausente: não se leu. */
  fimFora?: FimForaDoFormulario | null
}

/** O que foi digitado, de volta à tela, com o aviso. */
function naoSalvou(
  formulario: FormData,
  aviso: AvisoDoFormulario,
  { fimFora, ...resto }: RestoDoEstado = {}
): EstadoDoFormulario {
  return estadoDevolvido(formulario, { ...resto, aviso }, fimFora)
}

/** A versão que veio no pedido, se tem a forma certa, para voltar ao campo escondido. */
function versaoDoPedido(formulario: FormData): { versao: string } {
  const versao = formulario.get('versao')
  return { versao: ehVersao(versao) ? versao : '' }
}

/** Leva à confirmação de publicar. O identificador é o que o banco devolveu ou o que já foi conferido. */
const irParaAConfirmacao = async (id: string): Promise<never> =>
  redirect(enderecoDoPasso(await ladoDestePedido(), 'eventos', id, 'publicar'))

/**
 * Guarda um evento novo como rascunho e leva à lista ou à confirmação, ou devolve o que a tela mostra. Para
 * `useActionState`; o estado anterior vem do navegador e não é usado. Campos: os nove de `CAMPOS_DO_FORMULARIO` e, no botão
 * "Revisar e publicar", o de `DESTINO_DO_FORMULARIO`.
 */
export async function criarEvento(
  _anterior: EstadoDoFormulario,
  formulario: FormData
): Promise<EstadoDoFormulario> {
  const conta = await exigirPapelDaDiretoria('semConta')
  if (!conta) return naoSalvou(formulario, 'sem-conta')
  if (!(await pedidoTrazAOrigem())) return naoSalvou(formulario, 'sem-origem')
  if (temCampoAMais(formulario)) return naoSalvou(formulario, 'recusada')

  const conferencia = conferirFormulario(valoresDigitados(formulario))
  if (!conferencia.aceito) return naoSalvou(formulario, 'invalida', { erros: conferencia.erros })

  const resultado = await guardarEventoNovo(conferencia.conteudo)
  if (resultado.ok) {
    if (pedeParaRevisar(formulario)) await irParaAConfirmacao(resultado.id)
    redirect(enderecosDaSecao(await ladoDestePedido(), 'eventos').comRascunhoSalvo)
  }
  /* Sem resposta, o banco pode ter gravado: a frase manda olhar a lista. */
  return naoSalvou(formulario, resultado.motivo === 'indisponivel' ? 'sem-confirmacao' : 'recusada')
}

/**
 * Guarda a mudança de um evento e leva à lista ou à confirmação, ou devolve o que a tela mostra. Campos: os de criar, os
 * dois escondidos, `id` e `versao`, e, só se há um fim que a tela não mostra, os de `CAMPOS_DO_FIM_GRAVADO`. A versão volta
 * no estado como veio: é a que a pessoa abriu, e continua a valer no envio seguinte.
 *
 * No evento que já está no site, a tela não tem "Revisar e publicar", e o destino não vale: vai à lista.
 */
export async function salvarEvento(
  _anterior: EstadoDoFormulario,
  formulario: FormData
): Promise<EstadoDoFormulario> {
  const conta = await exigirPapelDaDiretoria('semConta')
  if (!conta) return naoSalvou(formulario, 'sem-conta', versaoDoPedido(formulario))
  const id = formulario.get('id')
  const versao = formulario.get('versao')
  const devolver = versaoDoPedido(formulario)
  if (!(await pedidoTrazAOrigem())) return naoSalvou(formulario, 'sem-origem', devolver)
  /* O pedido não veio da nossa tela, e o banco nem é consultado. */
  if (!ehIdentificador(id) || !ehVersao(versao) || temCampoAMais(formulario))
    return naoSalvou(formulario, 'recusada', devolver)

  const digitados = valoresDigitados(formulario)
  const leitura = await lerQuandoDaVersao(id, versao)
  if (leitura.situacao === 'indisponivel') return naoSalvou(formulario, 'indisponivel', devolver)
  if (leitura.situacao === 'mudou') {
    /* Os erros dos campos valem de qualquer jeito, e vêm primeiro, como nas notícias. */
    const campos = conferirFormulario(digitados)
    return campos.aceito
      ? naoSalvou(formulario, 'conflito', devolver)
      : naoSalvou(formulario, 'invalida', { ...devolver, erros: campos.erros })
  }

  const { quando: gravado, publicado } = leitura
  const comOFim = { ...devolver, fimFora: fimForaDoFormulario(gravado) }
  const apagarOFim = pedeParaApagarOFim(formulario)
  const conferencia = conferirFormulario(digitados, { gravado, apagarOFim })
  if (!conferencia.aceito)
    return naoSalvou(formulario, 'invalida', { ...comOFim, erros: conferencia.erros })

  const resultado = await guardarAlteracoes(id, versao, conferencia.conteudo)
  if (resultado.ok) {
    if (pedeParaRevisar(formulario) && !publicado) await irParaAConfirmacao(id)
    redirect(enderecosDaSecao(await ladoDestePedido(), 'eventos').comAlteracoesSalvas)
  }
  /* `invalida` aqui é restrição do banco, sem campo a destacar: o contrato já tinha aceitado. */
  const { motivo } = resultado
  return naoSalvou(formulario, motivo === 'invalida' ? 'recusada' : motivo, comOFim)
}
