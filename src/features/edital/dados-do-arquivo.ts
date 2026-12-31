/*
 * O ARQUIVO DO EDITAL no armazenamento `editais` (change edital-como-arquivo, D3, D5 e D6): abrir, para as duas portas, e
 * guardar, apagar e limpar, para as ações. Quem decide o que cada um pode é o banco (migração 0026).
 *
 * No registro, só linhas fixas: nem o nome do arquivo, nem o número, nem o que o armazenamento disse.
 */
import { after } from 'next/server'
import {
  abrirArquivo,
  apagarArquivos,
  apagarSemDono,
  guardarArquivo,
} from '@/lib/supabase/armazenamento'
import { abrirBancoDaSessao } from '@/lib/supabase/banco-da-sessao'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { ehIdentificador } from '@/lib/utils/identificador'
import { DOMINIO, perguntarOEditalDoSite } from './dados'
import { lerOEditalAgora } from './dados-do-painel'
import { abrirComMemoria } from './memoria-do-edital'
import type { LeituraDoArquivo } from './tipos'

const BALDE = 'editais'

const registrar = (oQue: string) => console.error(`[${DOMINIO}] ${oQue}`)

/* ---------- ABRIR (D5) -------------------------------------------------------------------- */

const abrir = async (...pedido: Parameters<typeof abrirArquivo>) => {
  const aberto = await abrirArquivo(...pedido)
  if (aberto.situacao === 'indisponivel') registrar('arquivo nao aberto')
  return aberto
}

/**
 * O edital do site, como quem visita o vê, sem ler sessão nem cookie. O malformado nem pergunta ao banco. O que saiu, o
 * inventado, o malformado e o que está à espera dão a mesma resposta. Nunca lança.
 */
export async function abrirEditalDoSite(arquivo: string): Promise<LeituraDoArquivo> {
  if (!ehIdentificador(arquivo)) return { situacao: 'nao-encontrado' }
  return abrirComMemoria(arquivo, {
    perguntar: perguntarOEditalDoSite,
    ler: () => abrir(BALDE, arquivo, async () => criarClienteDeLeituraPublica()),
  })
}

/** Um dos dois arquivos da linha, com a conta de quem pede e sempre lido de novo. Só depois da guarda. Nunca lança. */
export async function abrirEditalDoPainel(arquivo: string): Promise<LeituraDoArquivo> {
  if (!ehIdentificador(arquivo)) return { situacao: 'nao-encontrado' }
  const linha = await lerOEditalAgora()
  if (linha.situacao === 'indisponivel') return linha
  const edital = [linha.noSite, linha.aEspera].find((um) => um?.arquivo === arquivo)
  if (!edital) return { situacao: 'nao-encontrado' }
  const aberto = await abrir(BALDE, arquivo, () => abrirBancoDaSessao())
  return aberto.situacao === 'aberto'
    ? { ...aberto, numero: edital.numero }
    : { situacao: aberto.situacao }
}

/* ---------- GUARDAR E APAGAR (D3) --------------------------------------------------------- */

/** Guarda o PDF já conferido e devolve o nome sorteado, ou `null`. Os bytes não mudam. */
export async function guardarPdf(bytes: Buffer): Promise<string | null> {
  const arquivo = await guardarArquivo(BALDE, bytes, 'application/pdf')
  if (!arquivo) registrar('arquivo nao guardado')
  return arquivo
}

/** Apaga e diz se saiu. O que não saiu fica sem dono, até a limpeza. */
export async function apagarPdf(arquivo: string): Promise<boolean> {
  const apagou = await apagarArquivos(BALDE, [arquivo])
  if (!apagou) registrar('arquivo nao apagado')
  return apagou
}

/* ---------- OS ARQUIVOS SEM DONO (D3) ----------------------------------------------------- */

/** Depois de toda mudança gravada. Ela já está no banco: nada daqui pode dizer à pessoa o contrário. */
export function limparDepoisDaResposta(): void {
  try {
    after(() => apagarEditaisSemDono())
  } catch {
    registrar('arquivos sem dono nao apagados')
  }
}

/**
 * Apaga os arquivos com mais de 24 horas que nenhum dos dois lugares usa. Se a leitura da linha for velha, o banco ainda
 * recusa apagar o que está em uso. Se algo falhar, a próxima mudança do edital tenta de novo. `agora` só se passa no teste. Nunca
 * lança.
 */
export async function apagarEditaisSemDono(agora: number = Date.now()): Promise<void> {
  if (!(await apagarSemDono(BALDE, emUso, agora))) registrar('arquivos sem dono nao apagados')
}

async function emUso(): Promise<Set<string> | null> {
  const linha = await lerOEditalAgora()
  if (linha.situacao === 'indisponivel') return null
  return new Set([linha.noSite, linha.aEspera].flatMap((edital) => edital?.arquivo ?? []))
}
