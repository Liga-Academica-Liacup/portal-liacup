/*
 * A MEMÓRIA DA PORTA PÚBLICA DO EDITAL (change edital-como-arquivo, D6): os bytes do edital do site ficam no servidor
 * enquanto ele for o do site. Sem ela, um arquivo de 3,5 MB pedido sem parar gastaria num dia a cota do mês do Supabase.
 *
 *   - O MESMO ARQUIVO: a cada 60 segundos, só se houver pedido, pergunta-se ao banco qual é o do site. Mudou, os bytes saem.
 *   - OUTRO ARQUIVO: pergunta-se na hora. Sem isso, logo depois de publicar, o botão novo voltaria à página por até um minuto.
 *   - UMA PERGUNTA POR VEZ, e no máximo uma por segundo: quem chega antes disso espera a mesma. É o que impede que endereços
 *     inventados, um atrás do outro, virem um pedido ao banco cada um.
 *
 * A TROCA NO MEIO DE UMA LEITURA: os bytes só se guardam, e só se servem, se depois de lidos aquele ainda é o edital do
 * site. Sem resposta do banco, nada se serve: o arquivo pode ter saído do site.
 *
 * SÓ PARA A PORTA DO SITE. A do painel abre o que está à espera. Vale por servidor, e a Vercel pode ter mais de um.
 */
import type { ArquivoAberto } from '@/lib/supabase/armazenamento'
import { contarAIdade } from '@/lib/utils/contar-a-idade'
import type { Edital, LeituraDoArquivo } from './tipos'

/** Por quanto tempo a resposta do banco vale, contada do começo da pergunta, em milissegundos. */
const PRAZO = 60_000
/** O mínimo entre o começo de duas perguntas. */
const INTERVALO = 1_000

type Resposta = Edital | null | 'indisponivel'
type Memoria = {
  /** O que o banco respondeu por último, sem falha. */
  doSite: { readonly edital: Edital | null; readonly idade: () => number } | null
  desdeAUltima: (() => number) | null
  pergunta: Promise<Resposta> | null
  /** Um arquivo só. */
  bytes: { readonly arquivo: string; readonly conteudo: Blob } | null
  leitura: { readonly arquivo: string; readonly resultado: Promise<ArquivoAberto> } | null
}

/* No servidor, e não neste módulo, como a da foto: o Next pode carregar uma cópia dele para cada página. */
const MEMORIA = Symbol.for('portal-liacup.edital-do-site')
const servidor = globalThis as { [MEMORIA]?: Memoria }
const memoria = () =>
  (servidor[MEMORIA] ??= {
    doSite: null,
    desdeAUltima: null,
    pergunta: null,
    bytes: null,
    leitura: null,
  })

type Fontes = {
  /** Pergunta ao banco qual é o edital do site. Nunca rejeita. */
  readonly perguntar: () => Promise<Resposta>
  /** Lê o arquivo no armazenamento, como visitante. Nunca rejeita. */
  readonly ler: () => Promise<ArquivoAberto>
}

/** Abre o arquivo, se ele é o edital do site. `arquivo` já vem com a forma conferida. */
export async function abrirComMemoria(arquivo: string, fontes: Fontes): Promise<LeituraDoArquivo> {
  const antes = await seForODoSite(arquivo, fontes)
  if (antes.situacao !== 'e-o-do-site') return antes

  const lido = await lerUmaVez(arquivo, fontes)
  if (lido.situacao !== 'aberto') {
    /* Saiu do site depois da última pergunta: a próxima é na hora. */
    if (lido.situacao === 'nao-encontrado') memoria().doSite = null
    return { situacao: lido.situacao }
  }

  const depois = await seForODoSite(arquivo, fontes)
  if (depois.situacao !== 'e-o-do-site') return depois
  return { situacao: 'aberto', bytes: lido.bytes, numero: depois.numero }
}

/** Só pergunta ao banco se a última resposta passou do prazo ou diz outro arquivo. */
async function seForODoSite(arquivo: string, { perguntar }: Fontes) {
  const { doSite } = memoria()
  const vale = doSite && doSite.idade() < PRAZO && doSite.edital?.arquivo === arquivo
  const edital = vale ? doSite.edital : await perguntarUmaVez(perguntar)
  if (edital === 'indisponivel') return { situacao: 'indisponivel' } as const
  return edital?.arquivo === arquivo
    ? ({ situacao: 'e-o-do-site', numero: edital.numero } as const)
    : ({ situacao: 'nao-encontrado' } as const)
}

function perguntarUmaVez(perguntar: Fontes['perguntar']): Promise<Resposta> {
  const guardada = memoria()
  if (guardada.pergunta) return guardada.pergunta
  const nova = fazerAPergunta(perguntar)
  guardada.pergunta = nova
  /* Depois de guardar, e também na rejeição: a pergunta que falha não prende as seguintes. */
  const soltar = () => void (guardada.pergunta = null)
  nova.then(soltar, soltar)
  return nova
}

async function fazerAPergunta(perguntar: Fontes['perguntar']): Promise<Resposta> {
  const guardada = memoria()
  const falta = INTERVALO - (guardada.desdeAUltima?.() ?? INTERVALO)
  if (falta > 0) await new Promise((seguir) => setTimeout(seguir, falta))

  const idade = contarAIdade()
  guardada.desdeAUltima = idade
  const edital = await perguntar()
  if (edital === 'indisponivel') return edital
  guardada.doSite = { edital, idade }
  if (guardada.bytes?.arquivo !== edital?.arquivo) guardada.bytes = null
  return edital
}

/** Os bytes guardados, ou uma leitura só para todos os pedidos juntos. A que falha não se guarda. */
function lerUmaVez(arquivo: string, { ler }: Fontes): Promise<ArquivoAberto> {
  const guardada = memoria()
  if (guardada.bytes?.arquivo === arquivo)
    return Promise.resolve({ situacao: 'aberto', bytes: guardada.bytes.conteudo })
  if (guardada.leitura?.arquivo === arquivo) return guardada.leitura.resultado

  const resultado = ler()
  const nova = { arquivo, resultado }
  guardada.leitura = nova
  const soltar = () => {
    if (guardada.leitura === nova) guardada.leitura = null
  }
  resultado.then((lido) => {
    /* Se o edital do site mudou durante a leitura, estes bytes são os do antigo. */
    if (lido.situacao === 'aberto' && guardada.doSite?.edital?.arquivo === arquivo)
      guardada.bytes = { arquivo, conteudo: lido.bytes }
    soltar()
  }, soltar)
  return resultado
}
