/*
 * A MEMÓRIA CURTA DA PORTA PÚBLICA DA FOTO (change imagem-das-noticias, D15): cada foto que o site abriu fica na
 * memória do servidor por até 60 segundos. Sem ela, cada variação do mesmo pedido, por `?`, letra codificada ou
 * cabeçalho, passaria pela cópia da Vercel e gastaria a cota do Supabase.
 *
 * SÓ PARA A PORTA DO SITE. A do painel abre rascunhos: uma foto dela guardada aqui passaria a abrir no site.
 *
 * O PRAZO NÃO CRESCE. Os 60 segundos contam do COMEÇO da leitura, quando o banco ainda dizia que a foto era pública,
 * e a resposta só promete o que resta deles.
 *
 * SÓ A FOTO ABERTA SE GUARDA. O 404 e a falha, nunca: a foto recém-publicada aparece na hora.
 *
 * Vale por servidor, e a Vercel pode ter mais de um.
 */
import type { LeituraDaFoto } from './tipos'

/** Quanto uma foto fica guardada, em milissegundos. Aumentar é decisão do gestor (Q4 (a) e Q19). */
const PRAZO = 60_000

/**
 * As 50 da lista do site e uma folga de 10 (Q21 (a)). Com mais fotos em rodízio do que cabem, nenhuma ficaria até ser
 * pedida de novo, e a memória não protegeria nada. Com até 1 MiB cada uma (migração 0023), são no máximo 60 MiB.
 */
export const FOTOS_NO_MAXIMO = 60

/** O que se leu, e há quantos milissegundos a leitura começou. */
type Lida = { readonly leitura: LeituraDaFoto; readonly idade: () => number }
type Guardada = Lida & { readonly alarme: ReturnType<typeof setTimeout> }
type Memoria = {
  /** Da mais antiga para a mais nova. */
  readonly guardadas: Map<string, Guardada>
  readonly emLeitura: Map<string, Promise<Lida>>
}

/* No servidor, e não neste módulo: o Next pode carregar uma cópia dele para cada página. */
const MEMORIA = Symbol.for('portal-liacup.fotos-do-site')
const servidor = globalThis as { [MEMORIA]?: Memoria }
const memoria = () => (servidor[MEMORIA] ??= { guardadas: new Map(), emLeitura: new Map() })

/**
 * Conta o tempo a partir de agora, pelos dois relógios, e vale o que andou mais: a data pode ser acertada para trás, e
 * o outro pode parar enquanto a Vercel suspende o servidor.
 */
function contarAIdade(): () => number {
  const [data, relogio] = [Date.now(), performance.now()]
  return () => Math.max(Date.now() - data, performance.now() - relogio)
}

/** Em segundos inteiros, para baixo. Zero: já não serve. */
const segundosQueRestam = ({ idade }: Lida) => Math.max(0, Math.floor((PRAZO - idade()) / 1000))

export type LeituraComPrazo = {
  readonly leitura: LeituraDaFoto
  /** Por quanto tempo quem recebe a foto pode guardá-la. Zero: não pode. */
  readonly segundos: number
}

/**
 * A foto guardada, ou a que `ler` abrir. `arquivo` já vem conferido. Pedidos juntos da mesma foto esperam uma leitura
 * só. Rejeita se `ler` rejeitar, e o pedido seguinte lê de novo.
 */
export async function abrirComMemoria(
  arquivo: string,
  ler: () => Promise<LeituraDaFoto>
): Promise<LeituraComPrazo> {
  const { guardadas, emLeitura } = memoria()
  const guardada = guardadas.get(arquivo)
  if (guardada && segundosQueRestam(guardada) > 0) return comPrazo(guardada)

  const corrente = emLeitura.get(arquivo)
  if (corrente) return comPrazo(await corrente)

  const nova = lerEGuardar(arquivo, ler)
  emLeitura.set(arquivo, nova)
  /* Depois do `set`, e também na rejeição: a leitura que falha não prende as seguintes. */
  const soltar = () => void emLeitura.delete(arquivo)
  nova.then(soltar, soltar)
  return comPrazo(await nova)
}

const comPrazo = (lida: Lida) => ({ leitura: lida.leitura, segundos: segundosQueRestam(lida) })

async function lerEGuardar(arquivo: string, ler: () => Promise<LeituraDaFoto>): Promise<Lida> {
  const idade = contarAIdade()
  const lida = { leitura: await ler(), idade }
  if (lida.leitura.situacao === 'aberta' && segundosQueRestam(lida) > 0) guardar(arquivo, lida)
  return lida
}

function guardar(arquivo: string, lida: Lida): void {
  const { guardadas } = memoria()
  esquecer(arquivo)
  /* Os bytes saem no fim do prazo mesmo que ninguém peça mais nada, e o alarme não segura o servidor aberto. */
  const alarme = setTimeout(() => esquecer(arquivo), PRAZO - lida.idade())
  alarme.unref()
  guardadas.set(arquivo, { ...lida, alarme })
  const [maisAntiga] = guardadas.keys()
  if (guardadas.size > FOTOS_NO_MAXIMO && maisAntiga) esquecer(maisAntiga)
}

function esquecer(arquivo: string): void {
  const { guardadas } = memoria()
  clearTimeout(guardadas.get(arquivo)?.alarme)
  guardadas.delete(arquivo)
}
