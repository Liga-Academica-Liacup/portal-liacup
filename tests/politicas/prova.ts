/*
 * A PROVA DO SITE, para os testes que contam tentativas (change recuperar-a-senha, D2). Não é teste.
 *
 * O sal é sorteado na memória, como a suíte do painel faz, e o registro nasce e morre no arquivo de
 * teste que o pede. SÓ MEXE NOS RÓTULOS QUE COMEÇAM PELO PREFIXO: no mesmo projeto ficam o das
 * prévias e o da suíte do painel.
 */
import { createHash, randomBytes } from 'node:crypto'
import { provaDaContagem } from '@/lib/utils/prova-da-contagem'
import type { Cliente } from './clientes'

const PREFIXO = 'suite-de-politicas-'

export const sha256 = (texto: string) => createHash('sha256').update(texto).digest('hex')
export const provaSorteada = () => provaDaContagem(randomBytes(32).toString('base64url'))
export const rotuloSorteado = () => `${PREFIXO}${randomBytes(4).toString('hex')}`

/** Registra a prova como o script registra, e devolve o rótulo dela. */
export async function registrarProva(servico: Cliente, prova: string): Promise<string> {
  const rotulo = rotuloSorteado()
  const { error } = await servico
    .from('prova_da_contagem')
    .insert({ rotulo, resumo_da_prova: sha256(prova) })
  if (error) throw new Error(`a prova da contagem não foi registrada (${error.code})`)
  return rotulo
}

/** Apaga as provas destes testes, inclusive as de uma execução interrompida. */
export async function apagarProvas(servico: Cliente): Promise<void> {
  const { error } = await servico.from('prova_da_contagem').delete().like('rotulo', `${PREFIXO}%`)
  if (error) throw new Error(`sobrou prova da contagem destes testes (${error.code})`)
}
